import Foundation;
import Testing;

@testable import BSL;

///
/// Deployment Link Tests.
///
/// Covers the link helpers the list relies on: search matching, shortcode
/// sorting, the shortened destination, and the redirect status names.
///
/// - Since: 2.1.2
///
internal struct DeploymentLinkTests {
    ///
    /// Deployment Link Tests - Make link.
    ///
    /// Builds a link on example.com for a test, deriving the branded URL the
    /// way the Worker does.
    ///
    /// - Parameter shortcode: Shortcode.
    /// - Parameter httpResponse: HTTP response.
    /// - Parameter redirectURL: Redirect URL.
    ///
    /// - Returns: The test link.
    ///
    /// - Since: 2.1.2
    ///
    private static func makeLink(shortcode: String, httpResponse: Int = 301, redirectURL: String = "https://example.org/") -> DeploymentLink {
        return DeploymentLink(
            shortcode: shortcode,
            httpResponse: httpResponse,
            redirectURL: redirectURL,
            brandedURL: "https://example.com\(shortcode)"
        );
    }

    ///
    /// Deployment Link Tests - Filters by shortcode and destination.
    ///
    /// Search must match either the shortcode or the destination, ignoring
    /// case, and an empty query must keep every link.
    ///
    /// - Since: 2.1.2
    ///
    @Test
    internal func filtersByShortcodeAndDestination() {
        let links = [
            DeploymentLinkTests.makeLink(shortcode: "/github", redirectURL: "https://github.com/yourname"),
            DeploymentLinkTests.makeLink(shortcode: "/docs", redirectURL: "https://docs.example.org/start"),
            DeploymentLinkTests.makeLink(shortcode: "/news", redirectURL: "https://blog.example.org/"),
        ];
        let shortcodeMatches = DeploymentLink.filtered(links, matching: "GIT");
        let destinationMatches = DeploymentLink.filtered(links, matching: "blog.example");
        let emptyQueryMatches = DeploymentLink.filtered(links, matching: "  ");
        let noMatches = DeploymentLink.filtered(links, matching: "missing");

        #expect(shortcodeMatches.map { link in link.shortcode } == ["/github"]);
        #expect(destinationMatches.map { link in link.shortcode } == ["/news"]);
        #expect(emptyQueryMatches.count == links.count);
        #expect(noMatches.isEmpty);
    }

    ///
    /// Deployment Link Tests - Sorts shortcodes naturally.
    ///
    /// Numbered shortcodes must sort by value, so /docs2 lands before /docs10
    /// the way Finder orders names.
    ///
    /// - Since: 2.1.2
    ///
    @Test
    internal func sortsShortcodesNaturally() {
        let links = [
            DeploymentLinkTests.makeLink(shortcode: "/docs10"),
            DeploymentLinkTests.makeLink(shortcode: "/docs2"),
            DeploymentLinkTests.makeLink(shortcode: "/about"),
        ];
        let sortedLinks = DeploymentLink.sortedByShortcode(links);

        #expect(sortedLinks.map { link in link.shortcode } == ["/about", "/docs2", "/docs10"]);
    }

    ///
    /// Deployment Link Tests - Shortens the destination for rows.
    ///
    /// Rows drop the scheme and a trailing slash from the destination, while
    /// the stored value stays exactly as configured.
    ///
    /// - Since: 2.1.2
    ///
    @Test
    internal func shortensDisplayRedirectURL() {
        let secureLink = DeploymentLinkTests.makeLink(shortcode: "/github", redirectURL: "https://github.com/cbnventures/");
        let plainLink = DeploymentLinkTests.makeLink(shortcode: "/old", redirectURL: "HTTP://example.org/path?ref=bsl");

        #expect(secureLink.displayRedirectURL == "github.com/cbnventures");
        #expect(secureLink.redirectURL == "https://github.com/cbnventures/");
        #expect(plainLink.displayRedirectURL == "example.org/path?ref=bsl");
    }

    ///
    /// Deployment Link Tests - Names redirect statuses.
    ///
    /// Each status code must show its standard name from the configuration
    /// docs, with a generic name for anything unexpected.
    ///
    /// - Since: 2.1.2
    ///
    @Test
    internal func namesRedirectStatuses() {
        let expectedTitles: [Int: String] = [
            301: "Moved Permanently",
            302: "Found",
            303: "See Other",
            307: "Temporary Redirect",
            308: "Permanent Redirect",
            399: "Redirect",
        ];

        for (statusCode, expectedTitle) in expectedTitles {
            let link = DeploymentLinkTests.makeLink(shortcode: "/status", httpResponse: statusCode);

            #expect(link.redirectStatusTitle == expectedTitle);
            #expect(!link.redirectStatusSummary.isEmpty);
        }
    }
}
