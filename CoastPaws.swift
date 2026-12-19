import SwiftUI
import WebKit
@main struct CoastPaws: App {
    var body: some Scene { WindowGroup { Atlas() } }
}
struct Atlas: UIViewRepresentable {
    class Delegate: NSObject, WKNavigationDelegate {
        private var didRecover = false
        func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
            guard !didRecover else { return }
            didRecover = true
            webView.reload()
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
        if let region = CommandLine.arguments.first(where: { ["eurobodalla", "shoalhaven", "callala", "narrawallee", "callala-road", "narrawallee-road", "narrawallee-offline"].contains($0) }) {
            url.fragment = region
        }
        web.loadFileURL(url.url!, allowingReadAccessTo: root)
        return web
    }
    func updateUIView(_ web: WKWebView, context: Context) {}
}
