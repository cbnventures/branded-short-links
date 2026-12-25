import Foundation;
import Testing;

@testable import BSL;

///
/// Database Mode Model Tests.
///
/// Covers decoding the v2 answers, the link, tracker, and access token
/// drafts, roles, and the settings bodies sent to the Worker.
///
/// - Since: 2.3.0
///
internal struct DatabaseModeModelTests {
    ///
    /// Database Mode Model Tests - Link draft normalizes.
    ///
    /// The shortcode gains its leading slash and the redirect URL is
    /// trimmed before it is sent.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func linkDraftNormalizes() {
        var draft = LinkDraft();

        draft.shortcode = " docs ";
        draft.redirectURL = " https://docs.example.org/ ";

        #expect(draft.normalizedShortcode == "/docs");
        #expect(draft.normalizedRedirectURL == "https://docs.example.org/");
        #expect(draft.isValid);
        #expect(draft.requestBody["shortcode"] as? String == "/docs");
        #expect(draft.requestBody["http_response"] as? Int == 302);
    }

    ///
    /// Database Mode Model Tests - Link draft issues.
    ///
    /// Empty, reserved, and malformed fields each report their message.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func linkDraftIssues() {
        var draft = LinkDraft();

        #expect(draft.shortcodeIssue == "Shortcode is required.");
        #expect(draft.redirectURLIssue == "Redirect URL is required.");

        draft.shortcode = "/__bsl/links";
        draft.redirectURL = "not a url";

        #expect(draft.shortcodeIssue == "Shortcodes can't start with /__bsl/. That path is reserved for the app.");
        #expect(draft.redirectURLIssue == "Invalid URL.");
        #expect(LinkDraft.isReserved("/__BSL"));

        draft.shortcode = "/a//b";
        draft.redirectURL = "https://example.org/";

        #expect(draft.shortcodeIssue != nil);
        #expect(!draft.isValid);

        draft.shortcode = "/a/b";
        draft.httpResponse = 404;

        #expect(draft.shortcodeIssue == nil);
        #expect(!draft.isValid);
    }

    ///
    /// Database Mode Model Tests - Roles.
    ///
    /// Viewers can only look, Editors change links, Admins manage the
    /// Worker too.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func rolesGateActions() {
        #expect(!DeploymentRole.viewer.canEditLinks);
        #expect(DeploymentRole.editor.canEditLinks);
        #expect(DeploymentRole.admin.canEditLinks);
        #expect(!DeploymentRole.editor.canManageWorker);
        #expect(DeploymentRole.admin.canManageWorker);
        #expect(DeploymentRole.admin.title == "Admin");
    }

    ///
    /// Database Mode Model Tests - Decodes clicks.
    ///
    /// The clicks answer decodes into its buckets and total.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func decodesClicks() throws {
        let body = Data("{\"link_id\": \"lnk_1\", \"days\": 30, \"total\": 1, \"buckets\": [{\"day\": \"2026-12-07\", \"clicks\": 1}]}".utf8);
        let clicks = try JSONDecoder().decode(LinkClicks.self, from: body);

        #expect(clicks.days == 30);
        #expect(clicks.totalLabel == "1 click");
        #expect(clicks.buckets.first?.date == DatabaseModeFormat.utcDay("2026-12-07"));
        #expect(ClickRange.allCases.map { range in range.title } == ["7 Days", "30 Days", "90 Days"]);
    }

    ///
    /// Database Mode Model Tests - Decodes trackers.
    ///
    /// Plain values stay readable, and masked values only carry whether
    /// they are set and their hint.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func decodesTrackers() throws {
        let body = Data("{\"id\": \"trk_1\", \"etag\": \"t1\", \"name\": \"site\", \"type\": \"ga4\", \"measurement_id\": \"G-SAMPLE\", \"api_secret\": {\"set\": true, \"hint\": \"…abcd\"}}".utf8);
        let tracker = try JSONDecoder().decode(DeploymentTracker.self, from: body);
        let secret = try #require(tracker.storedValues["api_secret"]);

        #expect(tracker.type == .ga4);
        #expect(tracker.plainValues["measurement_id"] == "G-SAMPLE");
        #expect(tracker.plainValues["api_secret"] == nil);
        #expect(secret.savedLabel == "Saved · …abcd");
    }

    ///
    /// Database Mode Model Tests - Tracker draft keeps secrets.
    ///
    /// Editing a tracker leaves saved secrets out of the body until the
    /// person chooses Replace, or picks another type.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func trackerDraftKeepsSecrets() throws {
        let tracker = DeploymentTracker(
            id: "trk_1",
            etag: "t1",
            name: "site",
            rawType: TrackerType.ga4.rawValue,
            plainValues: ["measurement_id": "G-SAMPLE"],
            storedValues: ["api_secret": TrackerStoredValue(isSet: true, hint: "…abcd")]
        );
        let secretField = try #require(TrackerType.ga4.fields.first { field in field.key == "api_secret" });
        var draft = TrackerDraft(tracker: tracker);

        #expect(draft.issue == nil);
        #expect(draft.keepsStoredValue(secretField));
        #expect(draft.requestBody["api_secret"] == nil);
        #expect(draft.requestBody["measurement_id"] as? String == "G-SAMPLE");

        draft.replacing.insert("api_secret");

        #expect(!draft.keepsStoredValue(secretField));
        #expect(draft.issue != nil);

        draft.values["api_secret"] = "new-secret-value";

        #expect(draft.requestBody["api_secret"] as? String == "new-secret-value");

        draft.name = " ";

        #expect(draft.issue == "Tracker name is required.");
    }

    ///
    /// Database Mode Model Tests - Tracker type titles.
    ///
    /// Type names read like the services' own names, without the CLI's type
    /// code in brackets. A type this build doesn't know shows its code.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func trackerTypeTitles() {
        #expect(TrackerType.allCases.map { trackerType in trackerType.title } == [
            "Google Analytics 4",
            "Facebook Pixel",
            "ntfy",
            "Reverse Proxy for ntfy",
            "Plain Text",
            "PostHog",
        ]);
        #expect(TrackerType.title(forRawType: "ga4") == "Google Analytics 4");
        #expect(TrackerType.title(forRawType: "matomo") == "matomo");
    }

    ///
    /// Database Mode Model Tests - Access token names.
    ///
    /// Names are lowercased and trimmed, and must match the Worker's rule.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func accessTokenNames() throws {
        var draft = AccessTokenDraft();

        draft.name = " Jane-Phone ";

        #expect(draft.normalizedName == "jane-phone");
        #expect(draft.nameIssue == nil);

        draft.name = "jane phone";

        #expect(draft.nameIssue != nil);

        let body = Data("{\"token\": {\"id\": \"tok_1\", \"name\": \"jane-phone\", \"role\": \"editor\", \"last_used_on\": null}, \"key\": \"bsl_Sample0nlyNotARealKey\"}".utf8);
        let createdToken = try JSONDecoder().decode(CreatedAccessToken.self, from: body);

        #expect(createdToken.token.role == .editor);
        #expect(createdToken.token.lastUsedLabel == "Never used");
        #expect(createdToken.addWorkerURL(deploymentHost: "example.com") != nil);
    }

    ///
    /// Database Mode Model Tests - Settings bodies.
    ///
    /// Clearing the fallback URL sends null, and each change only touches
    /// its own field.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func settingsBodies() throws {
        let settings = WorkerSettings(fallbackURL: "https://example.org", rootPage: true);
        let clearBody = WorkerSettingsChange.fallbackURL(nil).requestBody;
        let clearData = try JSONSerialization.data(withJSONObject: clearBody);

        #expect(String(decoding: clearData, as: UTF8.self) == "{\"fallback_url\":null}");
        #expect(WorkerSettingsChange.rootPage(false).requestBody["root_page"] as? Bool == false);
        #expect(WorkerSettingsChange.rootPage(false).applied(to: settings) == WorkerSettings(fallbackURL: "https://example.org", rootPage: false));
        #expect(WorkerSettingsChange.fallbackURL(nil).applied(to: settings).fallbackURL == nil);
        #expect(WorkerSettingsChange.fallbackURLIssue("") == nil);
        #expect(WorkerSettingsChange.fallbackURLIssue("nope") == "Invalid URL.");
    }
}
