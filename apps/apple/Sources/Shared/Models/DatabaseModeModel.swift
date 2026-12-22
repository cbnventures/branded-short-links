import Foundation;

///
/// Deployment Mode.
///
/// Where a Worker keeps its links: in config.json (Config mode, read-only in
/// the app) or in its D1 databases (Database mode, editable in the app).
///
/// - Since: UNRELEASED
///
internal enum DeploymentMode: String, Decodable, Equatable, Sendable {
    ///
    /// Deployment Mode - Config.
    ///
    /// Links live in config.json and change only through the CLI.
    ///
    /// - Since: UNRELEASED
    ///
    case config = "config";

    ///
    /// Deployment Mode - Database.
    ///
    /// Links live in the Worker's databases and can change from the app.
    ///
    /// - Since: UNRELEASED
    ///
    case database = "database";

    ///
    /// Deployment Mode - Title.
    ///
    /// Value of the "Mode" row in Worker details.
    ///
    /// - Since: UNRELEASED
    ///
    internal var title: String {
        switch self {
            case .config: do {
                return "Config";
            }

            case .database: do {
                return "Database";
            }
        }
    }
}

///
/// Deployment Role.
///
/// What an access token may do on a Database-mode Worker. Each role can do
/// everything the one before it can.
///
/// - Since: UNRELEASED
///
internal enum DeploymentRole: String, Codable, CaseIterable, Identifiable, Equatable, Sendable {
    ///
    /// Deployment Role - Viewer.
    ///
    /// Sees links and clicks.
    ///
    /// - Since: UNRELEASED
    ///
    case viewer = "viewer";

    ///
    /// Deployment Role - Editor.
    ///
    /// Also adds, edits, and deletes links.
    ///
    /// - Since: UNRELEASED
    ///
    case editor = "editor";

    ///
    /// Deployment Role - Admin.
    ///
    /// Also manages trackers, access tokens, and the Worker settings.
    ///
    /// - Since: UNRELEASED
    ///
    case admin = "admin";

    ///
    /// Deployment Role - ID.
    ///
    /// The raw value, so the role can drive a picker.
    ///
    /// - Since: UNRELEASED
    ///
    internal var id: String {
        return self.rawValue;
    }

    ///
    /// Deployment Role - Title.
    ///
    /// Role name for rows, badges, and the role picker.
    ///
    /// - Since: UNRELEASED
    ///
    internal var title: String {
        switch self {
            case .viewer: do {
                return "Viewer";
            }

            case .editor: do {
                return "Editor";
            }

            case .admin: do {
                return "Admin";
            }
        }
    }

    ///
    /// Deployment Role - Role description.
    ///
    /// One line under the role in the New Token form.
    ///
    /// - Since: UNRELEASED
    ///
    internal var roleDescription: String {
        switch self {
            case .viewer: do {
                return "Can see links and clicks.";
            }

            case .editor: do {
                return "Can also add, edit and delete links.";
            }

            case .admin: do {
                return "Can also manage trackers, access tokens, the fallback URL and the root page.";
            }
        }
    }

    ///
    /// Deployment Role - Can edit links.
    ///
    /// Whether the role may add, edit, and delete links.
    ///
    /// - Since: UNRELEASED
    ///
    internal var canEditLinks: Bool {
        switch self {
            case .viewer: do {
                return false;
            }

            case .editor, .admin: do {
                return true;
            }
        }
    }

    ///
    /// Deployment Role - Can manage worker.
    ///
    /// Whether the role may manage trackers, access tokens, and the Worker
    /// settings. Only Admins can.
    ///
    /// - Since: UNRELEASED
    ///
    internal var canManageWorker: Bool {
        return self == .admin;
    }
}

///
/// Deployment Access.
///
/// What the app learned about the Worker on screen: its mode, the role of
/// the access token in use, and that token's name.
///
/// - Since: UNRELEASED
///
internal struct DeploymentAccess: Equatable, Sendable {
    ///
    /// Deployment Access - Mode.
    ///
    /// Where the Worker keeps its links.
    ///
    /// - Since: UNRELEASED
    ///
    internal let mode: DeploymentMode;

    ///
    /// Deployment Access - Role.
    ///
    /// Role of the access token in use. Always Viewer in Config mode.
    ///
    /// - Since: UNRELEASED
    ///
    internal let role: DeploymentRole;

    ///
    /// Deployment Access - Token name.
    ///
    /// Name of the access token in use, which marks it "This device" in
    /// the Access Tokens list.
    ///
    /// - Since: UNRELEASED
    ///
    internal let tokenName: String;
}

///
/// Deployment Session Response.
///
/// Body of GET /__bsl/v2/session: who is signed in, with which role, on a
/// Worker in which mode.
///
/// - Since: UNRELEASED
///
internal struct DeploymentSessionResponse: Decodable, Sendable {
    ///
    /// Deployment Session Response - API version.
    ///
    /// Version of the app API that shaped the body.
    ///
    /// - Since: UNRELEASED
    ///
    internal let apiVersion: Int;

    ///
    /// Deployment Session Response - Mode.
    ///
    /// Where the Worker keeps its links.
    ///
    /// - Since: UNRELEASED
    ///
    internal let mode: DeploymentMode;

    ///
    /// Deployment Session Response - Role.
    ///
    /// Role of the access token that signed in.
    ///
    /// - Since: UNRELEASED
    ///
    internal let role: DeploymentRole;

    ///
    /// Deployment Session Response - Token name.
    ///
    /// Name of the access token that signed in.
    ///
    /// - Since: UNRELEASED
    ///
    internal let tokenName: String;

    ///
    /// Deployment Session Response.Coding Keys.
    ///
    /// Maps the properties to the session body's snake case keys.
    ///
    /// - Since: UNRELEASED
    ///
    private enum CodingKeys: String, CodingKey {
        ///
        /// Deployment Session Response.Coding Keys - API version.
        ///
        /// Reads the "api_version" key.
        ///
        /// - Since: UNRELEASED
        ///
        case apiVersion = "api_version";

        ///
        /// Deployment Session Response.Coding Keys - Mode.
        ///
        /// Reads the "mode" key.
        ///
        /// - Since: UNRELEASED
        ///
        case mode = "mode";

        ///
        /// Deployment Session Response.Coding Keys - Role.
        ///
        /// Reads the "role" key.
        ///
        /// - Since: UNRELEASED
        ///
        case role = "role";

        ///
        /// Deployment Session Response.Coding Keys - Token name.
        ///
        /// Reads the "token_name" key.
        ///
        /// - Since: UNRELEASED
        ///
        case tokenName = "token_name";
    }

    ///
    /// Deployment Session Response - Access.
    ///
    /// The mode, role, and token name the app keeps for the Worker.
    ///
    /// - Since: UNRELEASED
    ///
    internal var access: DeploymentAccess {
        return DeploymentAccess(mode: self.mode, role: self.role, tokenName: self.tokenName);
    }
}

///
/// Link Draft.
///
/// Fields of the link editor, checked before anything is sent with the same
/// rules the CLI and the Worker use.
///
/// - Since: UNRELEASED
///
internal struct LinkDraft: Equatable, Sendable {
    ///
    /// Link Draft - Shortcode pattern.
    ///
    /// Same pattern as the CLI's shortcode check: a path of letters, digits,
    /// and ._~- separated by single slashes, without "." or ".." segments.
    ///
    /// - Since: UNRELEASED
    ///
    internal static let shortcodePattern: String = "^(?!.*/\\.{1,2}(?:/|$))/[A-Za-z0-9._~-]+(?:/[A-Za-z0-9._~-]+)*$";

    ///
    /// Link Draft - Redirect codes.
    ///
    /// Redirect status codes a link can answer with, in picker order.
    ///
    /// - Since: UNRELEASED
    ///
    internal static let redirectCodes: [Int] = [
        301,
        302,
        303,
        307,
        308,
    ];

    ///
    /// Link Draft - Shortcode.
    ///
    /// Path as typed, such as /podcast.
    ///
    /// - Since: UNRELEASED
    ///
    internal var shortcode: String = "";

    ///
    /// Link Draft - Redirect URL.
    ///
    /// Destination as typed.
    ///
    /// - Since: UNRELEASED
    ///
    internal var redirectURL: String = "";

    ///
    /// Link Draft - HTTP response.
    ///
    /// Redirect status code. New links start on 302, as the approved New
    /// Link mockup shows.
    ///
    /// - Since: UNRELEASED
    ///
    internal var httpResponse: Int = 302;

    ///
    /// Link Draft - Constructor.
    ///
    /// Starts an empty draft for a new link.
    ///
    /// - Since: UNRELEASED
    ///
    internal init() {}

    ///
    /// Link Draft - Constructor from a link.
    ///
    /// Starts a draft holding an existing link's fields.
    ///
    /// - Parameter link: Link.
    ///
    /// - Since: UNRELEASED
    ///
    internal init(link: DeploymentLink) {
        self.shortcode = link.shortcode;
        self.redirectURL = link.redirectURL;
        self.httpResponse = link.httpResponse;
    }

    ///
    /// Link Draft - Normalized shortcode.
    ///
    /// Trimmed shortcode with a leading slash added when it was left out.
    ///
    /// - Since: UNRELEASED
    ///
    internal var normalizedShortcode: String {
        let trimmedShortcode = self.shortcode.trimmingCharacters(in: .whitespacesAndNewlines);

        guard !trimmedShortcode.isEmpty, !trimmedShortcode.hasPrefix("/") else {
            return trimmedShortcode;
        }

        return "/\(trimmedShortcode)";
    }

    ///
    /// Link Draft - Normalized redirect URL.
    ///
    /// Trimmed destination.
    ///
    /// - Since: UNRELEASED
    ///
    internal var normalizedRedirectURL: String {
        return self.redirectURL.trimmingCharacters(in: .whitespacesAndNewlines);
    }

    ///
    /// Link Draft - Shortcode issue.
    ///
    /// Problem with the shortcode, worded like the CLI's prompt checks, or
    /// nil when it can be sent.
    ///
    /// - Since: UNRELEASED
    ///
    internal var shortcodeIssue: String? {
        let normalizedShortcode = self.normalizedShortcode;

        guard !normalizedShortcode.isEmpty else {
            return "Shortcode is required.";
        }

        if LinkDraft.isReserved(normalizedShortcode) {
            return "Shortcodes can't start with /__bsl/. That path is reserved for the app.";
        }

        guard normalizedShortcode.range(of: LinkDraft.shortcodePattern, options: .regularExpression) != nil else {
            return "Use a URL path with letters, numbers, hyphens, underscores, periods, tildes, and single slash separators.";
        }

        return nil;
    }

    ///
    /// Link Draft - Redirect URL issue.
    ///
    /// Problem with the destination, worded like the CLI's prompt checks, or
    /// nil when it can be sent.
    ///
    /// - Since: UNRELEASED
    ///
    internal var redirectURLIssue: String? {
        let normalizedRedirectURL = self.normalizedRedirectURL;

        guard !normalizedRedirectURL.isEmpty else {
            return "Redirect URL is required.";
        }

        guard let redirectAddress = URL(string: normalizedRedirectURL), redirectAddress.scheme != nil else {
            return "Invalid URL.";
        }

        return nil;
    }

    ///
    /// Link Draft - Is valid.
    ///
    /// Whether every field can be sent.
    ///
    /// - Since: UNRELEASED
    ///
    internal var isValid: Bool {
        return self.shortcodeIssue == nil && self.redirectURLIssue == nil && LinkDraft.redirectCodes.contains(self.httpResponse);
    }

    ///
    /// Link Draft - Request body.
    ///
    /// JSON fields a create or change sends.
    ///
    /// - Since: UNRELEASED
    ///
    internal var requestBody: [String: Any] {
        return [
            "shortcode": self.normalizedShortcode,
            "redirect_url": self.normalizedRedirectURL,
            "http_response": self.httpResponse,
        ];
    }

    ///
    /// Link Draft - Is reserved.
    ///
    /// Whether a shortcode falls under the app API's /__bsl prefix, ignoring
    /// case, as the Worker does.
    ///
    /// - Parameter shortcode: Shortcode.
    ///
    /// - Returns: Whether the shortcode is reserved.
    ///
    /// - Since: UNRELEASED
    ///
    internal static func isReserved(_ shortcode: String) -> Bool {
        let lowercasedShortcode = shortcode.lowercased();

        return lowercasedShortcode == "/__bsl" || lowercasedShortcode.hasPrefix("/__bsl/");
    }

    ///
    /// Link Draft - Redirect code title.
    ///
    /// Picker label for a redirect code, from the CLI's choices, such as
    /// "301 (Permanent)".
    ///
    /// - Parameter httpResponse: HTTP response.
    ///
    /// - Returns: The picker label.
    ///
    /// - Since: UNRELEASED
    ///
    internal static func redirectCodeTitle(_ httpResponse: Int) -> String {
        switch httpResponse {
            case 301: do {
                return "301 (Permanent)";
            }

            case 302: do {
                return "302 (Found)";
            }

            case 303: do {
                return "303 (See Other)";
            }

            case 307: do {
                return "307 (Temporary)";
            }

            case 308: do {
                return "308 (Permanent)";
            }

            default: do {
                return String(httpResponse);
            }
        }
    }
}

///
/// Click Range.
///
/// Day ranges the Clicks card can show.
///
/// - Since: UNRELEASED
///
internal enum ClickRange: Int, CaseIterable, Identifiable, Sendable {
    ///
    /// Click Range - Seven days.
    ///
    /// The last 7 UTC days, today included.
    ///
    /// - Since: UNRELEASED
    ///
    case sevenDays = 7;

    ///
    /// Click Range - Thirty days.
    ///
    /// The last 30 UTC days, today included.
    ///
    /// - Since: UNRELEASED
    ///
    case thirtyDays = 30;

    ///
    /// Click Range - Ninety days.
    ///
    /// The last 90 UTC days, today included.
    ///
    /// - Since: UNRELEASED
    ///
    case ninetyDays = 90;

    ///
    /// Click Range - ID.
    ///
    /// Number of days, so the range can drive a picker.
    ///
    /// - Since: UNRELEASED
    ///
    internal var id: Int {
        return self.rawValue;
    }

    ///
    /// Click Range - Title.
    ///
    /// Segment label, such as "7 Days".
    ///
    /// - Since: UNRELEASED
    ///
    internal var title: String {
        return "\(self.rawValue) Days";
    }
}

///
/// Click Bucket.
///
/// Clicks on one UTC day.
///
/// - Since: UNRELEASED
///
internal struct ClickBucket: Decodable, Hashable, Identifiable, Sendable {
    ///
    /// Click Bucket - Day.
    ///
    /// UTC day as YYYY-MM-DD.
    ///
    /// - Since: UNRELEASED
    ///
    internal let day: String;

    ///
    /// Click Bucket - Clicks.
    ///
    /// Clicks counted that day.
    ///
    /// - Since: UNRELEASED
    ///
    internal let clicks: Int;

    ///
    /// Click Bucket - ID.
    ///
    /// The day, which is unique within a range.
    ///
    /// - Since: UNRELEASED
    ///
    internal var id: String {
        return self.day;
    }

    ///
    /// Click Bucket - Date.
    ///
    /// Start of the UTC day, or nil when the day can't be read.
    ///
    /// - Since: UNRELEASED
    ///
    internal var date: Date? {
        return DatabaseModeFormat.utcDay(self.day);
    }
}

///
/// Link Clicks.
///
/// Body of GET /__bsl/v2/links/{id}/clicks: one bucket per UTC day, oldest
/// first, ending today.
///
/// - Since: UNRELEASED
///
internal struct LinkClicks: Decodable, Equatable, Sendable {
    ///
    /// Link Clicks - Days.
    ///
    /// Number of days covered.
    ///
    /// - Since: UNRELEASED
    ///
    internal let days: Int;

    ///
    /// Link Clicks - Total.
    ///
    /// Clicks across the whole range.
    ///
    /// - Since: UNRELEASED
    ///
    internal let total: Int;

    ///
    /// Link Clicks - Buckets.
    ///
    /// One bucket per day, oldest first.
    ///
    /// - Since: UNRELEASED
    ///
    internal let buckets: [ClickBucket];

    ///
    /// Link Clicks - Total label.
    ///
    /// The total for the card, such as "252 clicks" or "1 click".
    ///
    /// - Since: UNRELEASED
    ///
    internal var totalLabel: String {
        if self.total == 1 {
            return "1 click";
        }

        return "\(self.total) clicks";
    }
}

///
/// Deployment Access Token.
///
/// One active access token from GET /__bsl/v2/tokens. Keys and their hashes
/// are never sent.
///
/// - Since: UNRELEASED
///
internal struct DeploymentAccessToken: Decodable, Hashable, Identifiable, Sendable {
    ///
    /// Deployment Access Token - ID.
    ///
    /// Random ID used to revoke the token.
    ///
    /// - Since: UNRELEASED
    ///
    internal let id: String;

    ///
    /// Deployment Access Token - Name.
    ///
    /// Name the token signs in with, such as jane-phone.
    ///
    /// - Since: UNRELEASED
    ///
    internal let name: String;

    ///
    /// Deployment Access Token - Role.
    ///
    /// What the token may do.
    ///
    /// - Since: UNRELEASED
    ///
    internal let role: DeploymentRole;

    ///
    /// Deployment Access Token - Last used on.
    ///
    /// UTC day of the token's latest sign-in as YYYY-MM-DD, or nil when it
    /// was never used.
    ///
    /// - Since: UNRELEASED
    ///
    internal let lastUsedOn: String?;

    ///
    /// Deployment Access Token.Coding Keys.
    ///
    /// Maps the properties to the token's snake case keys and skips the
    /// creation time, which the app doesn't show.
    ///
    /// - Since: UNRELEASED
    ///
    private enum CodingKeys: String, CodingKey {
        ///
        /// Deployment Access Token.Coding Keys - ID.
        ///
        /// Reads the "id" key.
        ///
        /// - Since: UNRELEASED
        ///
        case id = "id";

        ///
        /// Deployment Access Token.Coding Keys - Name.
        ///
        /// Reads the "name" key.
        ///
        /// - Since: UNRELEASED
        ///
        case name = "name";

        ///
        /// Deployment Access Token.Coding Keys - Role.
        ///
        /// Reads the "role" key.
        ///
        /// - Since: UNRELEASED
        ///
        case role = "role";

        ///
        /// Deployment Access Token.Coding Keys - Last used on.
        ///
        /// Reads the "last_used_on" key, null when never used.
        ///
        /// - Since: UNRELEASED
        ///
        case lastUsedOn = "last_used_on";
    }

    ///
    /// Deployment Access Token - Last used label.
    ///
    /// "Last used Dec 7" or "Never used", for the token's row.
    ///
    /// - Since: UNRELEASED
    ///
    internal var lastUsedLabel: String {
        guard let lastUsedOn = self.lastUsedOn, let lastUsedDate = DatabaseModeFormat.utcDay(lastUsedOn) else {
            return "Never used";
        }

        let formattedDay = DatabaseModeFormat.shortDay(lastUsedDate);

        return "Last used \(formattedDay)";
    }
}

///
/// Created Access Token.
///
/// Body of POST /__bsl/v2/tokens: the new token and its key, which is never
/// sent again.
///
/// - Since: UNRELEASED
///
internal struct CreatedAccessToken: Decodable, Equatable, Sendable {
    ///
    /// Created Access Token - Token.
    ///
    /// The token as it appears in the list.
    ///
    /// - Since: UNRELEASED
    ///
    internal let token: DeploymentAccessToken;

    ///
    /// Created Access Token - Key.
    ///
    /// The new access key, in the long bsl_ format.
    ///
    /// - Since: UNRELEASED
    ///
    internal let key: String;

    ///
    /// Created Access Token - Add worker URL.
    ///
    /// The bsl://add-worker link the QR code holds, the same link the CLI's
    /// access qr command prints.
    ///
    /// - Parameter deploymentHost: Deployment host.
    ///
    /// - Returns: The link, or nil when it can't be built.
    ///
    /// - Since: UNRELEASED
    ///
    internal func addWorkerURL(deploymentHost: String) -> URL? {
        return AppLink.addWorkerURL(deploymentAddress: deploymentHost, username: self.token.name, accessKey: self.key);
    }
}

///
/// Access Token Draft.
///
/// Fields of the New Token form.
///
/// - Since: UNRELEASED
///
internal struct AccessTokenDraft: Equatable, Sendable {
    ///
    /// Access Token Draft - Name pattern.
    ///
    /// The username rule app access has always used: lowercase letters,
    /// digits, periods, underscores, and hyphens, up to 64 characters.
    ///
    /// - Since: UNRELEASED
    ///
    internal static let namePattern: String = "^[a-z0-9][a-z0-9._-]{0,63}$";

    ///
    /// Access Token Draft - Name.
    ///
    /// Name as typed.
    ///
    /// - Since: UNRELEASED
    ///
    internal var name: String = "";

    ///
    /// Access Token Draft - Role.
    ///
    /// Role picked. New tokens start as Viewers, the least access.
    ///
    /// - Since: UNRELEASED
    ///
    internal var role: DeploymentRole = .viewer;

    ///
    /// Access Token Draft - Normalized name.
    ///
    /// Trimmed, lowercase name, as the Worker compares it.
    ///
    /// - Since: UNRELEASED
    ///
    internal var normalizedName: String {
        return self.name.trimmingCharacters(in: .whitespacesAndNewlines).lowercased();
    }

    ///
    /// Access Token Draft - Name issue.
    ///
    /// Problem with the name, or nil when it can be sent.
    ///
    /// - Since: UNRELEASED
    ///
    internal var nameIssue: String? {
        guard self.normalizedName.range(of: AccessTokenDraft.namePattern, options: .regularExpression) != nil else {
            return "Names use lowercase letters, digits, periods, underscores, and hyphens, up to 64 characters.";
        }

        return nil;
    }
}

///
/// Worker Settings.
///
/// The two Worker settings the app can show and Admins can change.
///
/// - Since: UNRELEASED
///
internal struct WorkerSettings: Decodable, Equatable, Sendable {
    ///
    /// Worker Settings - Fallback URL.
    ///
    /// Where a short link that matches nothing redirects, or nil for the
    /// not-found page.
    ///
    /// - Since: UNRELEASED
    ///
    internal var fallbackURL: String?;

    ///
    /// Worker Settings - Root page.
    ///
    /// Whether the root path shows the service or redirect page.
    ///
    /// - Since: UNRELEASED
    ///
    internal var rootPage: Bool;

    ///
    /// Worker Settings.Coding Keys.
    ///
    /// Maps the properties to the settings body's snake case keys.
    ///
    /// - Since: UNRELEASED
    ///
    private enum CodingKeys: String, CodingKey {
        ///
        /// Worker Settings.Coding Keys - Fallback URL.
        ///
        /// Reads the "fallback_url" key, null when unset.
        ///
        /// - Since: UNRELEASED
        ///
        case fallbackURL = "fallback_url";

        ///
        /// Worker Settings.Coding Keys - Root page.
        ///
        /// Reads the "root_page" key.
        ///
        /// - Since: UNRELEASED
        ///
        case rootPage = "root_page";
    }

    ///
    /// Worker Settings - Constructor.
    ///
    /// Wraps known values, such as the demo's.
    ///
    /// - Parameter fallbackURL: Fallback URL.
    /// - Parameter rootPage: Root page.
    ///
    /// - Since: UNRELEASED
    ///
    internal init(fallbackURL: String?, rootPage: Bool) {
        self.fallbackURL = fallbackURL;
        self.rootPage = rootPage;
    }
}

///
/// Worker Settings Change.
///
/// One change to the Worker settings. Only the fields set are sent.
///
/// - Since: UNRELEASED
///
internal enum WorkerSettingsChange: Equatable, Sendable {
    ///
    /// Worker Settings Change - Fallback URL.
    ///
    /// A new fallback URL, or nil to remove it.
    ///
    /// - Since: UNRELEASED
    ///
    case fallbackURL(String?);

    ///
    /// Worker Settings Change - Root page.
    ///
    /// Shows or hides the root page.
    ///
    /// - Since: UNRELEASED
    ///
    case rootPage(Bool);

    ///
    /// Worker Settings Change - Request body.
    ///
    /// JSON fields the change sends. A removed fallback URL is sent as null.
    ///
    /// - Since: UNRELEASED
    ///
    internal var requestBody: [String: Any] {
        switch self {
            case .fallbackURL(let fallbackURL): do {
                guard let fallbackURL else {
                    return [
                        "fallback_url": NSNull(),
                    ];
                }

                return [
                    "fallback_url": fallbackURL,
                ];
            }

            case .rootPage(let rootPage): do {
                return [
                    "root_page": rootPage,
                ];
            }
        }
    }

    ///
    /// Worker Settings Change - Applied.
    ///
    /// Settings after the change, used where the Worker isn't asked again.
    ///
    /// - Parameter settings: Settings.
    ///
    /// - Returns: The changed settings.
    ///
    /// - Since: UNRELEASED
    ///
    internal func applied(to settings: WorkerSettings) -> WorkerSettings {
        var changedSettings = settings;

        switch self {
            case .fallbackURL(let fallbackURL): do {
                changedSettings.fallbackURL = fallbackURL;
            }

            case .rootPage(let rootPage): do {
                changedSettings.rootPage = rootPage;
            }
        }

        return changedSettings;
    }

    ///
    /// Worker Settings Change - Fallback URL issue.
    ///
    /// Problem with a typed fallback URL, or nil when it can be sent. An
    /// empty field removes the fallback.
    ///
    /// - Parameter text: Text.
    ///
    /// - Returns: The problem, or nil.
    ///
    /// - Since: UNRELEASED
    ///
    internal static func fallbackURLIssue(_ text: String) -> String? {
        let trimmedText = text.trimmingCharacters(in: .whitespacesAndNewlines);

        guard !trimmedText.isEmpty else {
            return nil;
        }

        guard let fallbackAddress = URL(string: trimmedText), fallbackAddress.scheme != nil else {
            return "Invalid URL.";
        }

        return nil;
    }
}

///
/// Database Mode Format.
///
/// Date helpers for the UTC days the Worker sends.
///
/// - Since: UNRELEASED
///
internal enum DatabaseModeFormat {
    ///
    /// Database Mode Format - UTC day.
    ///
    /// Reads a YYYY-MM-DD day as the start of that day in UTC.
    ///
    /// - Parameter day: Day.
    ///
    /// - Returns: The date, or nil when the day can't be read.
    ///
    /// - Since: UNRELEASED
    ///
    internal static func utcDay(_ day: String) -> Date? {
        let dayParts = day.split(separator: "-").compactMap { dayPart in Int(dayPart) };

        guard dayParts.count == 3 else {
            return nil;
        }

        var components = DateComponents();

        components.year = dayParts[0];
        components.month = dayParts[1];
        components.day = dayParts[2];

        return DatabaseModeFormat.utcCalendar.date(from: components);
    }

    ///
    /// Database Mode Format - Short day.
    ///
    /// Formats a UTC day for labels, such as "Dec 7", without moving it to
    /// the device's time zone, so the label matches the Worker's day.
    ///
    /// - Parameter date: Date.
    ///
    /// - Returns: The label.
    ///
    /// - Since: UNRELEASED
    ///
    internal static func shortDay(_ date: Date) -> String {
        var formatStyle = Date.FormatStyle(date: .omitted, time: .omitted)
            .month(.abbreviated)
            .day();

        formatStyle.timeZone = DatabaseModeFormat.utcTimeZone;

        return date.formatted(formatStyle);
    }

    ///
    /// Database Mode Format - ISO date.
    ///
    /// Reads an ISO 8601 time with or without fractional seconds, such as
    /// the daily limit's resets_at.
    ///
    /// - Parameter text: Text.
    ///
    /// - Returns: The date, or nil when it can't be read.
    ///
    /// - Since: UNRELEASED
    ///
    internal static func isoDate(_ text: String) -> Date? {
        let fractionalStyle = Date.ISO8601FormatStyle(includingFractionalSeconds: true);

        if let fractionalDate = try? fractionalStyle.parse(text) {
            return fractionalDate;
        }

        return try? Date.ISO8601FormatStyle().parse(text);
    }

    ///
    /// Database Mode Format - UTC time zone.
    ///
    /// The time zone the Worker counts days in.
    ///
    /// - Since: UNRELEASED
    ///
    private static var utcTimeZone: TimeZone {
        return TimeZone(identifier: "UTC") ?? TimeZone.current;
    }

    ///
    /// Database Mode Format - UTC calendar.
    ///
    /// Gregorian calendar in UTC, for reading the Worker's days.
    ///
    /// - Since: UNRELEASED
    ///
    private static var utcCalendar: Calendar {
        var calendar = Calendar(identifier: .gregorian);

        calendar.timeZone = DatabaseModeFormat.utcTimeZone;

        return calendar;
    }
}
