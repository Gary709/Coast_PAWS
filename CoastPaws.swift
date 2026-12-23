import SwiftUI
import WebKit
@main struct CoastPaws: App {
    var body: some Scene { WindowGroup { Atlas() } }
}
struct Atlas: UIViewRepresentable {
    class Delegate: NSObject, WKNavigationDelegate {
        var startURL: URL?
        private var retries = 0
        func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
            guard let url = startURL, retries < 2 else { return }
            retries += 1
            DispatchQueue.main.asyncAfter(deadline: .now() + Double(retries)) { [weak webView] in
                webView?.loadFileURL(url, allowingReadAccessTo: Bundle.main.resourceURL!.appendingPathComponent("dist"))
            }
        }
        func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            if let url = action.request.url, url.scheme == "https" {
                if action.navigationType == .linkActivated { UIApplication.shared.open(url) }
                decisionHandler(.cancel)
            } else { decisionHandler(.allow) }
        }
    }
    func makeCoordinator() -> Delegate { Delegate() }
    func makeUIView(context: Context) -> WKWebView {
        let web = WKWebView()
        web.navigationDelegate = context.coordinator
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.scrollView.bounces = false
        let root = Bundle.main.resourceURL!.appendingPathComponent("dist")
        var url = URLComponents(url: root.appendingPathComponent("index.html"), resolvingAgainstBaseURL: false)!
        if let region = CommandLine.arguments.first(where: { ["kutti","kutti-offline","changes","botany","botany-road","botany-offline","silver","silver-road","kyeemagh","kyeemagh-offline","sydney","sydney-offline","anna", "anna-road", "anna-offline", "southcoast", "eurobodalla", "shoalhaven", "callala", "narrawallee", "callala-road", "narrawallee-road", "narrawallee-offline"].contains($0) }) {
            url.fragment = region
        }
        context.coordinator.startURL = url.url
        web.loadFileURL(url.url!, allowingReadAccessTo: root)
        return web
    }
    func updateUIView(_ web: WKWebView, context: Context) {}
}
