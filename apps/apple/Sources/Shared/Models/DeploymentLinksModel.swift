import Foundation;

///
/// Deployment Links Response.
///
/// Decoded body of the private links endpoint. The tracker list is never
/// decoded, so tracker secrets are dropped instead of kept in memory.
///
/// - Since: 2.2.0
///
internal struct DeploymentLinksResponse: Decodable, Hashable, Sendable {
    ///
    /// Deployment Links Response - API version.
    ///
    /// Version of the app API that shaped this body. The client only accepts
    /// the version it was built against.
    ///
    /// - Since: 2.2.0
    ///
    internal let apiVersion: Int;

    ///
    /// Deployment Links Response - Deployment.
    ///
    /// Worker name, base URL, and fallback URL describing the deployment the
    /// links belong to.
    ///
    /// - Since: 2.2.0
    ///
    internal let deployment: DeploymentSummary;

    ///
    /// Deployment Links Response - Links.
    ///
    /// Every link item configured on the deployment, in the order the Worker
    /// returned them.
    ///
    /// - Since: 2.2.0
    ///
    internal let links: [DeploymentLink];

    ///
    /// Deployment Links Response.Coding Keys.
    ///
    /// Maps the decoded properties to the endpoint's snake case keys and
    /// leaves the "trackers" key out on purpose.
    ///
    /// - Since: 2.2.0
    ///
    private enum CodingKeys: String, CodingKey {
        ///
        /// Deployment Links Response.Coding Keys - API version.
        ///
        /// Reads the app API version from the "api_version" key of the
        /// endpoint's body.
        ///
        /// - Since: 2.2.0
        ///
        case apiVersion = "api_version";

        ///
        /// Deployment Links Response.Coding Keys - Deployment.
        ///
        /// Reads the deployment summary from the "deployment" key of the
        /// endpoint's body.
        ///
        /// - Since: 2.2.0
        ///
        case deployment = "deployment";

        ///
        /// Deployment Links Response.Coding Keys - Links.
        ///
        /// Reads every configured link item from the "links" array of the
        /// endpoint's body.
        ///
        /// - Since: 2.2.0
        ///
        case links = "links";
    }
}

///
/// Deployment Summary.
///
/// Describes the deployment behind a links response so the app can name it
/// in titles and the account details.
///
/// - Since: 2.2.0
///
internal struct DeploymentSummary: Decodable, Hashable, Sendable {
    ///
    /// Deployment Summary - Name.
    ///
    /// Cloudflare Worker name from the deployment's settings, such as
    /// branded-short-links.
    ///
    /// - Since: 2.2.0
    ///
    internal let name: String;

    ///
    /// Deployment Summary - Base URL.
    ///
    /// HTTPS origin built from the deployment's base domain, which every
    /// branded short link starts with.
    ///
    /// - Since: 2.2.0
    ///
    internal let baseURL: String;

    ///
    /// Deployment Summary - Fallback URL.
    ///
    /// Redirect used when a request matches no shortcode, or nil when the
    /// deployment has no fallback configured.
    ///
    /// - Since: 2.2.0
    ///
    internal let fallbackURL: String?;

    ///
    /// Deployment Summary - Mode.
    ///
    /// Where the Worker keeps its links, "config" or "database", sent by
    /// Workers that answer the v2 app API. Nil for older Workers.
    ///
    /// - Since: 2.3.0
    ///
    internal var mode: String? = nil;

    ///
    /// Deployment Summary - API v2.
    ///
    /// Whether the Worker answers the v2 app API. Only then does the app ask
    /// for the session, so an older Worker never sees a v2 path.
    ///
    /// - Since: 2.3.0
    ///
    internal var apiV2: Bool? = nil;

    ///
    /// Deployment Summary.Coding Keys.
    ///
    /// Maps the summary properties to the snake case keys of the endpoint's
    /// deployment object.
    ///
    /// - Since: 2.2.0
    ///
    private enum CodingKeys: String, CodingKey {
        ///
        /// Deployment Summary.Coding Keys - Name.
        ///
        /// Reads the Cloudflare Worker name from the "name" key of the
        /// deployment object.
        ///
        /// - Since: 2.2.0
        ///
        case name = "name";

        ///
        /// Deployment Summary.Coding Keys - Base URL.
        ///
        /// Reads the deployment origin from the "base_url" key of the
        /// deployment object.
        ///
        /// - Since: 2.2.0
        ///
        case baseURL = "base_url";

        ///
        /// Deployment Summary.Coding Keys - Fallback URL.
        ///
        /// Reads the optional fallback redirect from the "fallback_url" key,
        /// which the Worker sends as null when it is unset.
        ///
        /// - Since: 2.2.0
        ///
        case fallbackURL = "fallback_url";

        ///
        /// Deployment Summary.Coding Keys - Mode.
        ///
        /// Reads where the Worker keeps its links from the "mode" key, sent
        /// only by Workers that answer the v2 app API.
        ///
        /// - Since: 2.3.0
        ///
        case mode = "mode";

        ///
        /// Deployment Summary.Coding Keys - API v2.
        ///
        /// Reads whether the Worker answers the v2 app API from the "api_v2"
        /// key of the deployment object.
        ///
        /// - Since: 2.3.0
        ///
        case apiV2 = "api_v2";
    }

    ///
    /// Deployment Summary - Display host.
    ///
    /// Host name of the base URL for titles, such as example.com, falling
    /// back to the raw base URL when it cannot be parsed.
    ///
    /// - Since: 2.2.0
    ///
    internal var displayHost: String {
        guard let baseAddress = URL(string: self.baseURL) else {
            return self.baseURL;
        }

        guard let baseHost = baseAddress.host() else {
            return self.baseURL;
        }

        return baseHost;
    }
}

///
/// Deployment Link.
///
/// One configured short link: the shortcode, the destination it redirects
/// to, the redirect status code, and the full branded URL.
///
/// - Since: 2.2.0
///
internal struct DeploymentLink: Decodable, Hashable, Identifiable, Sendable {
    ///
    /// Deployment Link - Shortcode.
    ///
    /// Path the link answers on, such as /github. Shortcodes are unique per
    /// deployment, so the shortcode also identifies the link.
    ///
    /// - Since: 2.2.0
    ///
    internal let shortcode: String;

    ///
    /// Deployment Link - HTTP response.
    ///
    /// Redirect status code the Worker answers the shortcode with, which the
    /// deployment schema limits to 301, 302, 303, 307, or 308.
    ///
    /// - Since: 2.2.0
    ///
    internal let httpResponse: Int;

    ///
    /// Deployment Link - Redirect URL.
    ///
    /// Destination the short link sends visitors to, kept exactly as written
    /// in the deployment's config.
    ///
    /// - Since: 2.2.0
    ///
    internal let redirectURL: String;

    ///
    /// Deployment Link - Branded URL.
    ///
    /// Full short link people share, made from the deployment's base URL and
    /// the shortcode, such as https://example.com/github.
    ///
    /// - Since: 2.2.0
    ///
    internal let brandedURL: String;

    ///
    /// Deployment Link - Database ID.
    ///
    /// Random ID a Database-mode Worker gives the link, which stays the same
    /// when its shortcode changes. Nil for links read from Config mode.
    ///
    /// - Since: 2.3.0
    ///
    internal var databaseID: String? = nil;

    ///
    /// Deployment Link - ETag.
    ///
    /// Version of the link the Worker last sent, returned in If-Match so a
    /// save never overwrites a change made on another device.
    ///
    /// - Since: 2.3.0
    ///
    internal var etag: String? = nil;

    ///
    /// Deployment Link - Clicks over seven days.
    ///
    /// Clicks over the last seven UTC days, sent with each link by a
    /// Database-mode Worker. Nil in Config mode.
    ///
    /// - Since: 2.3.0
    ///
    internal var clicksSevenDays: Int? = nil;

    ///
    /// Deployment Link.Coding Keys.
    ///
    /// Maps the link properties to the snake case keys of each item in the
    /// endpoint's links array.
    ///
    /// - Since: 2.2.0
    ///
    private enum CodingKeys: String, CodingKey {
        ///
        /// Deployment Link.Coding Keys - Shortcode.
        ///
        /// Reads the path the link answers on from the "shortcode" key of a
        /// link item.
        ///
        /// - Since: 2.2.0
        ///
        case shortcode = "shortcode";

        ///
        /// Deployment Link.Coding Keys - HTTP response.
        ///
        /// Reads the redirect status code from the "http_response" key of a
        /// link item.
        ///
        /// - Since: 2.2.0
        ///
        case httpResponse = "http_response";

        ///
        /// Deployment Link.Coding Keys - Redirect URL.
        ///
        /// Reads the configured destination from the "redirect_url" key of a
        /// link item.
        ///
        /// - Since: 2.2.0
        ///
        case redirectURL = "redirect_url";

        ///
        /// Deployment Link.Coding Keys - Branded URL.
        ///
        /// Reads the full short link from the "branded_url" key the Worker
        /// adds to each link item.
        ///
        /// - Since: 2.2.0
        ///
        case brandedURL = "branded_url";

        ///
        /// Deployment Link.Coding Keys - Database ID.
        ///
        /// Reads the link's random ID from the "id" key, sent only by the v2
        /// app API.
        ///
        /// - Since: 2.3.0
        ///
        case databaseID = "id";

        ///
        /// Deployment Link.Coding Keys - ETag.
        ///
        /// Reads the link's version from the "etag" key, sent only by the v2
        /// app API.
        ///
        /// - Since: 2.3.0
        ///
        case etag = "etag";

        ///
        /// Deployment Link.Coding Keys - Clicks over seven days.
        ///
        /// Reads the seven-day click count from the "clicks_7d" key of a v2
        /// link list.
        ///
        /// - Since: 2.3.0
        ///
        case clicksSevenDays = "clicks_7d";
    }

    ///
    /// Deployment Link - ID.
    ///
    /// Uses the database ID when the Worker sent one, so the selection
    /// follows a link whose shortcode was edited, and the shortcode
    /// otherwise, which keeps list selection stable across refreshes.
    ///
    /// - Since: 2.2.0
    ///
    internal var id: String {
        return self.databaseID ?? self.shortcode;
    }

    ///
    /// Deployment Link - Is editable.
    ///
    /// Whether the link came from a Database-mode list with its ID and ETag,
    /// which every change and delete needs.
    ///
    /// - Since: 2.3.0
    ///
    internal var isEditable: Bool {
        return self.databaseID != nil && self.etag != nil;
    }

    ///
    /// Deployment Link - Openable branded URL.
    ///
    /// Branded URL parsed for opening and sharing, or nil in the unlikely case
    /// the string is not a valid URL.
    ///
    /// - Since: 2.2.0
    ///
    internal var openableBrandedURL: URL? {
        return URL(string: self.brandedURL);
    }

    ///
    /// Deployment Link - Openable redirect URL.
    ///
    /// Destination parsed for opening, or nil when the configured string is
    /// not a URL Foundation can open.
    ///
    /// - Since: 2.2.0
    ///
    internal var openableRedirectURL: URL? {
        return URL(string: self.redirectURL);
    }

    ///
    /// Deployment Link - Display redirect URL.
    ///
    /// Destination shortened for list rows by dropping the scheme and a
    /// trailing slash, such as github.com/cbnventures.
    ///
    /// - Since: 2.2.0
    ///
    internal var displayRedirectURL: String {
        return DeploymentLink.withoutScheme(self.redirectURL);
    }

    ///
    /// Deployment Link - Display branded URL.
    ///
    /// Short link shortened for list rows and toasts by dropping the scheme
    /// and a trailing slash, such as example.com/github.
    ///
    /// - Since: 2.2.0
    ///
    internal var displayBrandedURL: String {
        return DeploymentLink.withoutScheme(self.brandedURL);
    }

    ///
    /// Deployment Link - Display title.
    ///
    /// Shortcode alone, such as /github, for list rows and the welcome
    /// screen's sample rows, because the screen already names the host. The
    /// short link without its scheme is the fallback when a link has no
    /// shortcode.
    ///
    /// - Since: 2.2.0
    ///
    internal var displayTitle: String {
        guard !self.shortcode.isEmpty else {
            return self.displayBrandedURL;
        }

        return self.shortcode;
    }

    ///
    /// Deployment Link - Is permanent redirect.
    ///
    /// Whether the status code tells browsers and search engines the move is
    /// permanent (301 or 308). Every other code is treated as temporary.
    ///
    /// - Since: 2.2.0
    ///
    internal var isPermanentRedirect: Bool {
        return DeploymentLink.isPermanentRedirect(httpResponse: self.httpResponse);
    }

    ///
    /// Deployment Link - Redirect permanence title.
    ///
    /// "Permanent" or "Temporary", shown beside the status name on the
    /// detail screen.
    ///
    /// - Since: 2.2.0
    ///
    internal var redirectPermanenceTitle: String {
        return DeploymentLink.redirectPermanenceTitle(httpResponse: self.httpResponse);
    }

    ///
    /// Deployment Link - Redirect status line.
    ///
    /// Code, standard name, and permanence on one line, such as
    /// "301 Moved Permanently · Permanent".
    ///
    /// - Since: 2.2.0
    ///
    internal var redirectStatusLine: String {
        let statusCode = String(self.httpResponse);
        let statusTitle = self.redirectStatusTitle;
        let permanenceTitle = self.redirectPermanenceTitle;

        return "\(statusCode) \(statusTitle) · \(permanenceTitle)";
    }

    ///
    /// Deployment Link - Redirect status title.
    ///
    /// Standard name of the redirect status code, as listed in the
    /// configuration docs' redirect status table.
    ///
    /// - Since: 2.2.0
    ///
    internal var redirectStatusTitle: String {
        return DeploymentLink.redirectStatusTitle(httpResponse: self.httpResponse);
    }

    ///
    /// Deployment Link - Redirect status title for a code.
    ///
    /// Standard name of a redirect status code, shared by the detail screen
    /// and the link editor's code picker.
    ///
    /// - Parameter httpResponse: HTTP response.
    ///
    /// - Returns: The status name.
    ///
    /// - Since: 2.3.0
    ///
    internal static func redirectStatusTitle(httpResponse: Int) -> String {
        switch httpResponse {
            case 301:
                return "Moved Permanently";
            case 302:
                return "Found";
            case 303:
                return "See Other";
            case 307:
                return "Temporary Redirect";
            case 308:
                return "Permanent Redirect";
            default:
                return "Redirect";
        }
    }

    ///
    /// Deployment Link - Redirect status summary.
    ///
    /// One-sentence use case for the redirect status code, adapted from the
    /// configuration docs' redirect status table.
    ///
    /// - Since: 2.2.0
    ///
    internal var redirectStatusSummary: String {
        return DeploymentLink.redirectStatusSummary(httpResponse: self.httpResponse);
    }

    ///
    /// Deployment Link - Redirect status summary for a code.
    ///
    /// One-sentence use case for a redirect status code, shared by the detail
    /// screen and the link editor's code picker.
    ///
    /// - Parameter httpResponse: HTTP response.
    ///
    /// - Returns: The summary sentence.
    ///
    /// - Since: 2.3.0
    ///
    internal static func redirectStatusSummary(httpResponse: Int) -> String {
        switch httpResponse {
            case 301:
                return "Permanent redirect. Search engines transfer link equity to the destination.";
            case 302:
                return "Temporary redirect. The short link keeps its SEO value.";
            case 303:
                return "Redirect after a form post. Visitors reach the destination with a GET request.";
            case 307:
                return "Temporary redirect that keeps the original HTTP method.";
            case 308:
                return "Permanent redirect that keeps the original HTTP method.";
            default:
                return "Sends visitors to the destination.";
        }
    }

    ///
    /// Deployment Link - Matches.
    ///
    /// Checks a search query against the shortcode, the full short link, and
    /// the destination, ignoring case. An empty query matches every link.
    ///
    /// - Parameter searchQuery: Search query.
    ///
    /// - Returns: Whether the link belongs in the search results.
    ///
    /// - Since: 2.2.0
    ///
    internal func matches(searchQuery: String) -> Bool {
        let trimmedSearchQuery = searchQuery.trimmingCharacters(in: .whitespacesAndNewlines);

        guard !trimmedSearchQuery.isEmpty else {
            return true;
        }

        if self.shortcode.localizedCaseInsensitiveContains(trimmedSearchQuery) {
            return true;
        }

        if self.brandedURL.localizedCaseInsensitiveContains(trimmedSearchQuery) {
            return true;
        }

        return self.redirectURL.localizedCaseInsensitiveContains(trimmedSearchQuery);
    }

    ///
    /// Deployment Link - Filtered.
    ///
    /// Narrows a list of links to the ones matching a search query, keeping
    /// their existing order.
    ///
    /// - Parameter links: Links.
    /// - Parameter searchQuery: Search query.
    ///
    /// - Returns: The links that match the query.
    ///
    /// - Since: 2.2.0
    ///
    internal static func filtered(_ links: [DeploymentLink], matching searchQuery: String) -> [DeploymentLink] {
        return links.filter { link in link.matches(searchQuery: searchQuery) };
    }

    ///
    /// Deployment Link - Sorted by shortcode.
    ///
    /// Orders links by shortcode the way Finder orders names, so /docs2 sorts
    /// before /docs10.
    ///
    /// - Parameter links: Links.
    ///
    /// - Returns: The links in shortcode order.
    ///
    /// - Since: 2.2.0
    ///
    internal static func sortedByShortcode(_ links: [DeploymentLink]) -> [DeploymentLink] {
        return links.sorted { firstLink, secondLink in
            return firstLink.shortcode.localizedStandardCompare(secondLink.shortcode) == .orderedAscending;
        };
    }

    ///
    /// Deployment Link - Is permanent redirect.
    ///
    /// Classifies a redirect status code: 301 and 308 are permanent, and
    /// 302, 303, 307, or anything unexpected is temporary.
    ///
    /// - Parameter httpResponse: HTTP response.
    ///
    /// - Returns: Whether the redirect is permanent.
    ///
    /// - Since: 2.2.0
    ///
    internal static func isPermanentRedirect(httpResponse: Int) -> Bool {
        switch httpResponse {
            case 301, 308: do {
                return true;
            }

            default: do {
                return false;
            }
        }
    }

    ///
    /// Deployment Link - Redirect permanence title.
    ///
    /// Names a redirect status code's permanence for labels.
    ///
    /// - Parameter httpResponse: HTTP response.
    ///
    /// - Returns: "Permanent" or "Temporary".
    ///
    /// - Since: 2.2.0
    ///
    internal static func redirectPermanenceTitle(httpResponse: Int) -> String {
        if DeploymentLink.isPermanentRedirect(httpResponse: httpResponse) {
            return "Permanent";
        }

        return "Temporary";
    }

    ///
    /// Deployment Link - Without scheme.
    ///
    /// Drops a leading http:// or https:// (in any case) and one trailing
    /// slash, so an address reads like a short link.
    ///
    /// - Parameter address: Address.
    ///
    /// - Returns: The address without its scheme.
    ///
    /// - Since: 2.2.0
    ///
    internal static func withoutScheme(_ address: String) -> String {
        let lowercasedAddress = address.lowercased();
        let schemePrefixes = [
            "https://",
            "http://",
        ];
        let matchedSchemePrefix = schemePrefixes.first { schemePrefix in lowercasedAddress.hasPrefix(schemePrefix) };
        var displayValue = address;

        if let matchedSchemePrefix {
            displayValue = String(displayValue.dropFirst(matchedSchemePrefix.count));
        }

        if displayValue.hasSuffix("/") {
            displayValue = String(displayValue.dropLast());
        }

        return displayValue;
    }
}
