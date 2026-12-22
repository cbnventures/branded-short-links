import Foundation;

///
/// Demo Deployment Service.
///
/// Builds the sample deployment behind "Try the Demo", shaped like a real
/// links response but made on the device without any network request.
///
/// - Since: 2.2.0
///
internal enum DemoDeploymentService {
    ///
    /// Demo Deployment Service - Base URL.
    ///
    /// Reserved example domain the sample short links use, so a demo link can
    /// never be mistaken for a live deployment.
    ///
    /// - Since: 2.2.0
    ///
    internal static let baseURL: String = "https://example.com";

    ///
    /// Demo Deployment Service - Worker name.
    ///
    /// Worker name shown for the sample deployment, matching the default
    /// worker_name in the configuration docs.
    ///
    /// - Since: 2.2.0
    ///
    internal static let workerName: String = "branded-short-links";

    ///
    /// Demo Deployment Service - Response.
    ///
    /// Complete sample links response, using the same types the links
    /// endpoint decodes into.
    ///
    /// - Since: 2.2.0
    ///
    internal static var response: DeploymentLinksResponse {
        return DemoDeploymentService.response(links: DemoDeploymentService.sampleLinks);
    }

    ///
    /// Demo Deployment Service - Response with links.
    ///
    /// Sample links response holding the given links, such as the demo's
    /// links after an edit. The demo acts as a Database-mode Worker.
    ///
    /// - Parameter links: Links.
    ///
    /// - Returns: The response.
    ///
    /// - Since: UNRELEASED
    ///
    internal static func response(links: [DeploymentLink]) -> DeploymentLinksResponse {
        let deployment = DeploymentSummary(
            name: DemoDeploymentService.workerName,
            baseURL: DemoDeploymentService.baseURL,
            fallbackURL: DemoDeploymentService.baseURL,
            mode: DeploymentMode.database.rawValue,
            apiV2: true
        );

        return DeploymentLinksResponse(
            apiVersion: DeploymentLinksService.supportedAPIVersion,
            deployment: deployment,
            links: links
        );
    }

    ///
    /// Demo Deployment Service - Sample links.
    ///
    /// Short links to public CBN Ventures pages, spread across every redirect
    /// status code and including nested shortcodes. Each one has an ID, an
    /// ETag, and fixed sample clicks, so the demo can be edited.
    ///
    /// - Since: 2.2.0
    ///
    internal static var sampleLinks: [DeploymentLink] {
        return [
            DemoDeploymentService.makeLink(shortcode: "/docs", httpResponse: 302, redirectURL: "https://bsl.cbnventures.io/"),
            DemoDeploymentService.makeLink(shortcode: "/github", httpResponse: 301, redirectURL: "https://github.com/cbnventures"),
            DemoDeploymentService.makeLink(shortcode: "/releases", httpResponse: 307, redirectURL: "https://github.com/cbnventures/branded-short-links/releases"),
            DemoDeploymentService.makeLink(shortcode: "/npm", httpResponse: 301, redirectURL: "https://www.npmjs.com/package/branded-short-links"),
            DemoDeploymentService.makeLink(shortcode: "/sponsor", httpResponse: 302, redirectURL: "https://github.com/sponsors/cbnventures"),
            DemoDeploymentService.makeLink(shortcode: "/donate", httpResponse: 303, redirectURL: "https://www.paypal.com/biz/profile/cbnventures"),
            DemoDeploymentService.makeLink(shortcode: "/youtube", httpResponse: 301, redirectURL: "https://www.youtube.com/@cbnventures"),
            DemoDeploymentService.makeLink(shortcode: "/linkedin", httpResponse: 308, redirectURL: "https://www.linkedin.com/company/cbnventures/"),
            DemoDeploymentService.makeLink(shortcode: "/social/x", httpResponse: 302, redirectURL: "https://x.com/cbnventures"),
            DemoDeploymentService.makeLink(shortcode: "/social/instagram", httpResponse: 302, redirectURL: "https://www.instagram.com/cbnventures/"),
            DemoDeploymentService.makeLink(shortcode: "/apps/google-play", httpResponse: 307, redirectURL: "https://play.google.com/store/apps/dev?id=6419450160526226105"),
        ];
    }

    ///
    /// Demo Deployment Service - Make link.
    ///
    /// Builds one sample link, deriving the branded URL from the base URL and
    /// shortcode the same way the Worker does.
    ///
    /// - Parameter shortcode: Shortcode.
    /// - Parameter httpResponse: HTTP response.
    /// - Parameter redirectURL: Redirect URL.
    ///
    /// - Returns: The sample link.
    ///
    /// - Since: 2.2.0
    ///
    private static func makeLink(shortcode: String, httpResponse: Int, redirectURL: String) -> DeploymentLink {
        let brandedURL = "\(DemoDeploymentService.baseURL)\(shortcode)";
        let sampleClicks = DemoEditingService.sampleClicks(linkID: shortcode, days: ClickRange.sevenDays.rawValue, hasClicks: true, today: Date());

        return DeploymentLink(
            shortcode: shortcode,
            httpResponse: httpResponse,
            redirectURL: redirectURL,
            brandedURL: brandedURL,
            databaseID: shortcode,
            etag: "demo-etag\(shortcode)",
            clicksSevenDays: sampleClicks.total
        );
    }
}
