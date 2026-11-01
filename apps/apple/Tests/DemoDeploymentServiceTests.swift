import Foundation;
import Testing;

@testable import BSL;

///
/// Demo Deployment Service Tests.
///
/// Checks that the built-in demo looks like a real deployment: valid
/// shortcodes, Worker-style branded URLs, and every redirect status.
///
/// - Since: 2.1.2
///
internal struct DemoDeploymentServiceTests {
    ///
    /// Demo Deployment Service Tests - Uses the reserved example domain.
    ///
    /// Demo links must live on example.com so they can never be mistaken for,
    /// or collide with, a live deployment.
    ///
    /// - Since: 2.1.2
    ///
    @Test
    internal func usesReservedExampleDomain() {
        let response = DemoDeploymentService.response;

        #expect(response.apiVersion == DeploymentLinksService.supportedAPIVersion);
        #expect(response.deployment.baseURL == "https://example.com");
        #expect(response.deployment.displayHost == "example.com");
        #expect(response.deployment.name == DemoDeploymentService.workerName);
    }

    ///
    /// Demo Deployment Service Tests - Builds branded URLs like the Worker.
    ///
    /// Every branded URL must be the base URL followed by the shortcode,
    /// exactly as the Worker builds it for real deployments.
    ///
    /// - Since: 2.1.2
    ///
    @Test
    internal func buildsBrandedURLsLikeWorker() {
        let response = DemoDeploymentService.response;

        #expect(!response.links.isEmpty);

        for link in response.links {
            #expect(link.brandedURL == "\(response.deployment.baseURL)\(link.shortcode)");
            #expect(link.openableBrandedURL != nil);
        }
    }

    ///
    /// Demo Deployment Service Tests - Uses valid shortcodes and URLs.
    ///
    /// Shortcodes must be unique root paths, and every destination must be
    /// an HTTPS URL the app can open.
    ///
    /// - Since: 2.1.2
    ///
    @Test
    internal func usesValidShortcodesAndDestinations() {
        let response = DemoDeploymentService.response;
        let shortcodes = response.links.map { link in link.shortcode };
        let uniqueShortcodes = Set(shortcodes);

        #expect(uniqueShortcodes.count == shortcodes.count);

        for link in response.links {
            #expect(link.shortcode.hasPrefix("/"));
            #expect(!link.shortcode.hasSuffix("/"));
            #expect(link.redirectURL.hasPrefix("https://"));
            #expect(link.openableRedirectURL != nil);
        }
    }

    ///
    /// Demo Deployment Service Tests - Covers every redirect status.
    ///
    /// The demo should show each status the schema allows, and nothing else,
    /// so every redirect title appears somewhere.
    ///
    /// - Since: 2.1.2
    ///
    @Test
    internal func coversEveryRedirectStatus() {
        let response = DemoDeploymentService.response;
        let statusCodes = Set(response.links.map { link in link.httpResponse });
        let allowedStatusCodes: Set<Int> = [
            301,
            302,
            303,
            307,
            308,
        ];

        #expect(statusCodes == allowedStatusCodes);
    }
}
