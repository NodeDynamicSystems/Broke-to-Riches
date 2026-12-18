import SwiftUI

@main
struct BrokeToRichesApp: App {
    var body: some Scene {
        WindowGroup {
            GameWebView()
                .ignoresSafeArea()
                .background(Color(red: 0.973, green: 0.980, blue: 0.988)) // #f8fafc
                .preferredColorScheme(.light)
        }
    }
}
