import Foundation;
import Testing;

@testable import BSL;

///
/// Deployment Link Tests.
///
/// Covers the link helpers the list relies on: search matching, shortcode
/// sorting, the shortened destination, and the redirect status names.
///
/// - Since: 2.2.0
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
    /// - Since: 2.2.0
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
    /// - Since: 2.2.0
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
    /// Deployment Link Tests - Matches the full short link.
    ///
    /// Search must match a pasted short link with its scheme, ignoring case,
    /// while a short link on another path must not match.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func matchesFullShortLink() {
        let link = DeploymentLink(
            shortcode: "/docs",
            httpResponse: 302,
            redirectURL: "https://bsl.cbnventures.io/",
            brandedURL: "https://go.example.com/docs"
        );

        #expect(link.matches(searchQuery: "https://go.example.com/docs"));
        #expect(link.matches(searchQuery: " HTTPS://GO.EXAMPLE.COM/DOCS "));
        #expect(!link.matches(searchQuery: "https://go.example.com/blog"));
    }

    ///
    /// Deployment Link Tests - Matches the short link host and path.
    ///
    /// Search must match the short link without its scheme, the way rows and
    /// the copy toast show it.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func matchesShortLinkHostAndPath() {
        let link = DeploymentLink(
            shortcode: "/docs",
            httpResponse: 302,
            redirectURL: "https://bsl.cbnventures.io/",
            brandedURL: "https://go.example.com/docs"
        );

        #expect(link.matches(searchQuery: "go.example.com/docs"));
        #expect(link.matches(searchQuery: "Go.Example.com"));
        #expect(!link.matches(searchQuery: "go.example.com/blog"));
    }

    ///
    /// Deployment Link Tests - Sorts shortcodes naturally.
    ///
    /// Numbered shortcodes must sort by value, so /docs2 lands before /docs10
    /// the way Finder orders names.
    ///
    /// - Since: 2.2.0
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
    /// - Since: 2.2.0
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
    /// - Since: 2.2.0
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

    ///
    /// Deployment Link Tests - Labels editor redirect codes.
    ///
    /// The link editor's code picker reads like the detail screen's Redirect
    /// row, such as "301 · Moved Permanently", on every platform.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func labelsEditorRedirectCodes() {
        let expectedTitles: [Int: String] = [
            301: "301 · Moved Permanently",
            302: "302 · Found",
            303: "303 · See Other",
            307: "307 · Temporary Redirect",
            308: "308 · Permanent Redirect",
        ];

        for redirectCode in LinkDraft.redirectCodes {
            #expect(LinkDraft.redirectCodeTitle(redirectCode) == expectedTitles[redirectCode]);
        }
    }

    ///
    /// Deployment Link Tests - Classifies redirect permanence.
    ///
    /// 301 and 308 must read as permanent, and 302, 303, 307, or anything
    /// unexpected as temporary, which picks the badge color.
    ///
    /// - Since: 2.2.0
    ///
    @Test
    internal func classifiesRedirectPermanence() {
        let expectedPermanence: [Int: Bool] = [
            301: true,
            302: false,
            303: false,
            307: false,
            308: true,
            399: false,
        ];

        for (statusCode, isPermanent) in expectedPermanence {
            let link = DeploymentLinkTests.makeLink(shortcode: "/status", httpResponse: statusCode);
            let expectedTitle = (isPermanent) ? "Permanent" : "Temporary";

            #expect(link.isPermanentRedirect == isPermanent);
            #expect(DeploymentLink.isPermanentRedirect(httpResponse: statusCode) == isPermanent);
            #expect(link.redirectPermanenceTitle == expectedTitle);
        }
    }

    ///
    /// Deployment Link Tests - Builds the redirect status line.
    ///
    /// The detail screen's redirect row must join the code, its standard
    /// name, and its permanence.
    ///
    /// - Since: 2.2.0
    ///
    @Test
    internal func buildsRedirectStatusLine() {
        let permanentLink = DeploymentLinkTests.makeLink(shortcode: "/github", httpResponse: 301);
        let temporaryLink = DeploymentLinkTests.makeLink(shortcode: "/careers", httpResponse: 307);

        #expect(permanentLink.redirectStatusLine == "301 Moved Permanently · Permanent");
        #expect(temporaryLink.redirectStatusLine == "307 Temporary Redirect · Temporary");
    }

    ///
    /// Deployment Link Tests - Shortens the short link for rows.
    ///
    /// Rows and the copy toast show the short link without its scheme, while
    /// the stored value keeps it for copying.
    ///
    /// - Since: 2.2.0
    ///
    @Test
    internal func shortensDisplayBrandedURL() {
        let link = DeploymentLinkTests.makeLink(shortcode: "/github");

        #expect(link.displayBrandedURL == "example.com/github");
        #expect(link.brandedURL == "https://example.com/github");
        #expect(DeploymentLink.withoutScheme("HTTP://example.com/") == "example.com");
        #expect(DeploymentLink.withoutScheme("example.com/docs") == "example.com/docs");
    }
}
