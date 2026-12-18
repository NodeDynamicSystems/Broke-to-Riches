import SwiftUI
import WebKit

/// Hosts the bundled index.html game in a full-screen WKWebView.
///
/// - Shows the game's alert() and confirm() dialogs as native iOS alerts
///   (WKWebView silently ignores them otherwise).
/// - Mirrors the game's save (localStorage key "brokeToRiches") into UserDefaults,
///   so progress survives even if iOS clears web storage.
struct GameWebView: UIViewRepresentable {
    static let saveKey = "brokeToRiches"

    func makeCoordinator() -> Coordinator { Coordinator() }

    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.websiteDataStore = .default()
        config.allowsInlineMediaPlayback = true

        let controller = config.userContentController
        controller.add(context.coordinator, name: "saveGame")
        controller.add(context.coordinator, name: "resetGame")
        // Shared Live Auction (CloudKit). Replies go straight back to the page as a Promise.
        controller.addScriptMessageHandler(context.coordinator.auction, contentWorld: .page, name: "auction")
        context.coordinator.installRestoreScript(on: controller)

        let webView = WKWebView(frame: .zero, configuration: config)
        webView.uiDelegate = context.coordinator
        webView.navigationDelegate = context.coordinator
        webView.isOpaque = false
        webView.backgroundColor = UIColor(red: 0.973, green: 0.980, blue: 0.988, alpha: 1)
        webView.allowsLinkPreview = false
        webView.allowsBackForwardNavigationGestures = false
        webView.scrollView.bounces = false
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.scrollView.delegate = context.coordinator
        context.coordinator.webView = webView

        if let url = Bundle.main.url(forResource: "index", withExtension: "html") {
            webView.loadFileURL(url, allowingReadAccessTo: url.deletingLastPathComponent())
        }
        return webView
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}

    final class Coordinator: NSObject, WKUIDelegate, WKNavigationDelegate, WKScriptMessageHandler, UIScrollViewDelegate {
        weak var webView: WKWebView?
        let auction = AuctionBridge()

        override init() {
            super.init()
            // Flush any pending save when the app leaves the foreground.
            NotificationCenter.default.addObserver(self, selector: #selector(flushSave),
                                                   name: UIApplication.willResignActiveNotification, object: nil)
        }

        @objc private func flushSave() {
            webView?.evaluateJavaScript("typeof flushSave === 'function' && flushSave();", completionHandler: nil)
        }

        // MARK: Save bridge

        /// Runs before the game's own script: restores the native copy of the save
        /// into localStorage if web storage is empty, and forwards every save to native.
        func installRestoreScript(on controller: WKUserContentController) {
            controller.removeAllUserScripts()
            var savedLiteral = "null"
            if let saved = UserDefaults.standard.string(forKey: GameWebView.saveKey),
               let data = try? JSONEncoder().encode(saved),
               let literal = String(data: data, encoding: .utf8) {
                savedLiteral = literal
            }
            let js = """
            (function () {
              var KEY = "\(GameWebView.saveKey)";
              var nativeSave = \(savedLiteral);
              var justReset = false;
              try { justReset = sessionStorage.getItem("btr_reset") === "1"; sessionStorage.removeItem("btr_reset"); } catch (e) {}
              try {
                if (!justReset && nativeSave !== null && localStorage.getItem(KEY) === null) {
                  localStorage.setItem(KEY, nativeSave);
                }
              } catch (e) {}
              var origSet = Storage.prototype.setItem;
              var origRemove = Storage.prototype.removeItem;
              Storage.prototype.setItem = function (k, v) {
                origSet.call(this, k, v);
                if (this === window.localStorage && k === KEY) {
                  try { window.webkit.messageHandlers.saveGame.postMessage(String(v)); } catch (e) {}
                }
              };
              Storage.prototype.removeItem = function (k) {
                origRemove.call(this, k);
                if (this === window.localStorage && k === KEY) {
                  try { sessionStorage.setItem("btr_reset", "1"); } catch (e) {}
                  try { window.webkit.messageHandlers.resetGame.postMessage(""); } catch (e) {}
                }
              };
            })();
            """
            controller.addUserScript(WKUserScript(source: js, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }

        func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
            switch message.name {
            case "saveGame":
                guard let json = message.body as? String else { return }
                UserDefaults.standard.set(json, forKey: GameWebView.saveKey)
                installRestoreScript(on: userContentController)
            case "resetGame":
                UserDefaults.standard.removeObject(forKey: GameWebView.saveKey)
                installRestoreScript(on: userContentController)
            default:
                break
            }
        }

        // MARK: Native alert / confirm

        func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String,
                     initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
            let alert = UIAlertController(title: nil, message: message, preferredStyle: .alert)
            alert.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler() })
            if !present(alert, from: webView) { completionHandler() }
        }

        func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String,
                     initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
            let alert = UIAlertController(title: nil, message: message, preferredStyle: .alert)
            alert.addAction(UIAlertAction(title: "Cancel", style: .cancel) { _ in completionHandler(false) })
            alert.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler(true) })
            if !present(alert, from: webView) { completionHandler(false) }
        }

        func webView(_ webView: WKWebView, runJavaScriptTextInputPanelWithPrompt prompt: String, defaultText: String?,
                     initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (String?) -> Void) {
            let alert = UIAlertController(title: nil, message: prompt, preferredStyle: .alert)
            alert.addTextField { $0.text = defaultText }
            alert.addAction(UIAlertAction(title: "Cancel", style: .cancel) { _ in completionHandler(nil) })
            alert.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler(alert.textFields?.first?.text) })
            if !present(alert, from: webView) { completionHandler(nil) }
        }

        private func present(_ alert: UIAlertController, from webView: WKWebView) -> Bool {
            guard var top = webView.window?.rootViewController else { return false }
            while let next = top.presentedViewController { top = next }
            top.present(alert, animated: true)
            return true
        }

        // MARK: Keep it feeling like an app

        func viewForZooming(in scrollView: UIScrollView) -> UIView? { nil }

        func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
            webView.reload()
        }

        func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                     decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            // Keep the game in-app; open any external links in Safari.
            if let url = navigationAction.request.url, url.scheme == "http" || url.scheme == "https" {
                UIApplication.shared.open(url)
                decisionHandler(.cancel)
                return
            }
            decisionHandler(.allow)
        }
    }
}
