import SwiftUI
import WebKit
import CoreLocation
@main struct CoastPaws: App {
    var body: some Scene { WindowGroup { Atlas() } }
}
struct Atlas: UIViewRepresentable {
    @MainActor class Delegate: NSObject, WKNavigationDelegate, WKScriptMessageHandlerWithReply, @preconcurrency CLLocationManagerDelegate {
        private lazy var manager: CLLocationManager = {
            let location = CLLocationManager()
            location.desiredAccuracy = kCLLocationAccuracyNearestTenMeters
            location.delegate = self
            return location
        }()
        private var pending: ((Any?, String?) -> Void)?
        private var timeout: DispatchWorkItem?

        func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage,
                                   replyHandler: @escaping (Any?, String?) -> Void) {
            guard message.frameInfo.isMainFrame, let url = message.frameInfo.request.url,
                  url.isFileURL, url.path == startURL?.path, pending == nil else {
                replyHandler(nil, "Unavailable")
                return
            }
            pending = replyHandler
            if manager.authorizationStatus == .notDetermined {
                manager.requestWhenInUseAuthorization()
            } else {
                locationManagerDidChangeAuthorization(manager)
            }
        }

        func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
            guard pending != nil else { return }
            switch manager.authorizationStatus {
            case .authorizedAlways, .authorizedWhenInUse:
                guard timeout == nil else { return }
                let timer = DispatchWorkItem { [weak self] in self?.finish(["error": "timeout"]) }
                timeout = timer
                DispatchQueue.main.asyncAfter(deadline: .now() + 12, execute: timer)
                manager.startUpdatingLocation()
            case .notDetermined: break
            default: finish(["error": "denied"])
            }
        }

        func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
            guard let fix = locations.last, fix.horizontalAccuracy >= 0,
                  abs(fix.timestamp.timeIntervalSinceNow) < 30 else { return }
            finish(["lat": fix.coordinate.latitude, "lng": fix.coordinate.longitude,
                    "accuracy": fix.horizontalAccuracy])
        }

        func locationManager(_ manager: CLLocationManager, didFailWithError error: Error) {
            if (error as? CLError)?.code == .locationUnknown { return }
            finish(["error": (error as? CLError)?.code == .denied ? "denied" : "unavailable"])
        }

        private func finish(_ result: [String: Any]) {
            manager.stopUpdatingLocation()
            timeout?.cancel()
            timeout = nil
            let reply = pending
            pending = nil
            reply?(result, nil)
        }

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
        let config = WKWebViewConfiguration()
        config.userContentController.addScriptMessageHandler(context.coordinator, contentWorld: .page, name: "locate")
        let web = WKWebView(frame: .zero, configuration: config)
        web.navigationDelegate = context.coordinator
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.scrollView.bounces = false
        let root = Bundle.main.resourceURL!.appendingPathComponent("dist")
        var url = URLComponents(url: root.appendingPathComponent("index.html"), resolvingAgainstBaseURL: false)!
        if let region = CommandLine.arguments.first(where: { ["central","central-offline","northentrance","northentrance-offline","kutti","kutti-offline","changes","botany","botany-road","botany-offline","silver","silver-road","kyeemagh","kyeemagh-offline","sydney","sydney-offline","anna", "anna-road", "anna-offline", "southcoast", "eurobodalla", "shoalhaven", "callala", "narrawallee", "callala-road", "narrawallee-road", "narrawallee-offline"].contains($0) }) {
            url.fragment = region
        }
        context.coordinator.startURL = url.url
        web.loadFileURL(url.url!, allowingReadAccessTo: root)
        return web
    }
    func updateUIView(_ web: WKWebView, context: Context) {}
}
