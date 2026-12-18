import Foundation
import CloudKit
import WebKit

/// Shared Live Auction backed by the CloudKit *public* database.
///
/// Every bid is an append-only `Bid` record:
///   epoch (Int64, queryable + sortable)  - the 3-hour window number
///   lotId (String)
///   amount (Double, sortable)
///   playerId (String)                    - random per-install ID
///   playerName (String)                  - the bidder name the player chose
///
/// The game (JavaScript) works out the winner of each window from these records,
/// so nobody ever has to edit someone else's record.
final class AuctionBridge: NSObject, WKScriptMessageHandlerWithReply {
    static let containerID = "iCloud.com.nodedynamics.BrokeToRiches"
    private static let recordType = "Bid"
    private static let keys: [CKRecord.FieldKey] = ["epoch", "lotId", "amount", "playerId", "playerName"]

    /// Only touch CloudKit when the app was signed with the iCloud entitlement
    /// (CKContainer traps at runtime otherwise). Set in Info.plist by project.yml.
    private static var cloudEnabled: Bool {
        (Bundle.main.object(forInfoDictionaryKey: "BTRCloudKitEnabled") as? Bool) == true
    }

    private lazy var container = CKContainer(identifier: Self.containerID)
    private var db: CKDatabase { container.publicCloudDatabase }

    private var playerId: String {
        let key = "btr_playerId"
        if let id = UserDefaults.standard.string(forKey: key) { return id }
        let id = UUID().uuidString
        UserDefaults.standard.set(id, forKey: key)
        return id
    }

    func userContentController(_ userContentController: WKUserContentController,
                               didReceive message: WKScriptMessage,
                               replyHandler: @escaping (Any?, String?) -> Void) {
        guard let body = message.body as? [String: Any], let action = body["action"] as? String else {
            replyHandler(nil, "Bad request")
            return
        }
        Task { @MainActor in
            do {
                let result = try await self.handle(action, body)
                replyHandler(result, nil)
            } catch {
                replyHandler(nil, Self.describe(error))
            }
        }
    }

    private func handle(_ action: String, _ body: [String: Any]) async throws -> Any {
        switch action {
        case "status":
            guard Self.cloudEnabled else {
                return ["available": false, "playerId": playerId, "reason": "Bidding against other players is coming soon."]
            }
            let status = try await container.accountStatus()
            guard status == .available else {
                let reason: String
                switch status {
                case .noAccount: reason = "Sign in to iCloud in Settings to bid against other players."
                case .restricted: reason = "iCloud is restricted on this iPhone."
                case .temporarilyUnavailable: reason = "iCloud is temporarily unavailable."
                default: reason = "iCloud isn't available right now."
                }
                return ["available": false, "playerId": playerId, "reason": reason]
            }
            // Confirms the shared database and its Bid schema are reachable.
            do {
                _ = try await fetch(NSPredicate(format: "epoch == %@", NSNumber(value: -1)), limit: 1)
            } catch {
                return ["available": false, "playerId": playerId, "reason": "Online auction isn't reachable: " + Self.describe(error)]
            }
            return ["available": true, "playerId": playerId]

        case "bids":
            let epoch = int(body["epoch"])
            let limit = max(1, min(int(body["limit"], default: 25), 100))
            let bids = try await fetch(NSPredicate(format: "epoch == %@", NSNumber(value: epoch)),
                                       sort: [NSSortDescriptor(key: "amount", ascending: false)], limit: limit)
            return ["bids": bids]

        case "bidsRange":
            let from = int(body["from"]), to = int(body["to"])
            let bids = try await fetch(NSPredicate(format: "epoch >= %@ AND epoch < %@", NSNumber(value: from), NSNumber(value: to)),
                                       limit: 5000)
            return ["bids": bids]

        case "placeBid":
            guard Self.cloudEnabled else { throw BridgeError.message("This build doesn't include iCloud.") }
            let amount = (body["amount"] as? NSNumber)?.doubleValue ?? 0
            let lotId = (body["lotId"] as? String) ?? ""
            let name = String(((body["playerName"] as? String) ?? "Player").prefix(24))
            guard amount > 0, !lotId.isEmpty else { throw BridgeError.message("Invalid bid.") }
            let record = CKRecord(recordType: Self.recordType)
            record["epoch"] = int(body["epoch"]) as CKRecordValue
            record["lotId"] = lotId as CKRecordValue
            record["amount"] = amount as CKRecordValue
            record["playerId"] = playerId as CKRecordValue
            record["playerName"] = name as CKRecordValue
            _ = try await db.save(record)
            return ["ok": true]

        default:
            throw BridgeError.message("Unknown action \(action)")
        }
    }

    private func fetch(_ predicate: NSPredicate, sort: [NSSortDescriptor] = [], limit: Int) async throws -> [[String: Any]] {
        let query = CKQuery(recordType: Self.recordType, predicate: predicate)
        query.sortDescriptors = sort
        var out: [[String: Any]] = []
        func add(_ results: [(CKRecord.ID, Result<CKRecord, Error>)]) {
            for (_, result) in results { if case .success(let record) = result { out.append(Self.json(record)) } }
        }
        var page = try await db.records(matching: query, desiredKeys: Self.keys, resultsLimit: min(limit, 200))
        add(page.matchResults)
        while let cursor = page.queryCursor, out.count < limit {
            page = try await db.records(continuingMatchFrom: cursor, desiredKeys: Self.keys, resultsLimit: 200)
            add(page.matchResults)
        }
        return out
    }

    private static func json(_ r: CKRecord) -> [String: Any] {
        [
            "epoch": (r["epoch"] as? NSNumber)?.intValue ?? 0,
            "lotId": (r["lotId"] as? String) ?? "",
            "amount": (r["amount"] as? NSNumber)?.doubleValue ?? 0,
            "playerId": (r["playerId"] as? String) ?? "",
            "playerName": (r["playerName"] as? String) ?? "Player",
            "created": (r.creationDate?.timeIntervalSince1970 ?? 0) * 1000,
        ]
    }

    private func int(_ v: Any?, default d: Int = 0) -> Int { (v as? NSNumber)?.intValue ?? d }

    private enum BridgeError: LocalizedError {
        case message(String)
        var errorDescription: String? { if case .message(let m) = self { return m }; return nil }
    }

    private static func describe(_ error: Error) -> String {
        if let ck = error as? CKError {
            switch ck.code {
            case .notAuthenticated: return "Sign in to iCloud to bid against other players."
            case .networkUnavailable, .networkFailure: return "You're offline."
            case .serviceUnavailable, .requestRateLimited, .zoneBusy: return "iCloud is busy. Try again in a moment."
            case .permissionFailure: return "iCloud didn't allow this action."
            case .unknownItem, .invalidArguments: return "The online auction isn't set up yet."
            default: break
            }
        }
        return error.localizedDescription
    }
}
