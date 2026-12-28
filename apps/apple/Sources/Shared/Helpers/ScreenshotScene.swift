#if DEBUG
import Foundation;

///
/// Screenshot Scene.
///
/// Debug-only App Store screenshot scenes. Launching the app with
/// "-ScreenshotScene <name>" seeds three fake Workers and the demo sample
/// links in memory, then opens the scene's screen. The main Worker acts as a
/// Database-mode Worker signed in as an Admin with Full App Access, so no
/// demo banner or demo label shows. Nothing is sent over the network, read
/// from or written to the Keychain, or saved to preferences.
///
/// - Since: 2.2.0
///
internal enum ScreenshotScene: String, CaseIterable {
    ///
    /// Screenshot Scene - Links.
    ///
    /// Main Worker's links list, loaded and updated just now.
    ///
    /// - Since: 2.2.0
    ///
    case links;

    ///
    /// Screenshot Scene - Link detail.
    ///
    /// Detail of the permanent (301) sample link.
    ///
    /// - Since: 2.2.0
    ///
    case linkDetail;

    ///
    /// Screenshot Scene - Search.
    ///
    /// Links list filtered by a typed search, with the keyboard hidden.
    ///
    /// - Since: 2.2.0
    ///
    case search;

    ///
    /// Screenshot Scene - Workers.
    ///
    /// Workers switcher open over the links list, with the main Worker checked.
    /// On iPad it opens as a popover on the Worker identity button.
    ///
    /// - Since: 2.2.0
    ///
    case workers;

    ///
    /// Screenshot Scene - Welcome.
    ///
    /// First-run welcome screen with no Workers added.
    ///
    /// - Since: 2.2.0
    ///
    case welcome;

    ///
    /// Screenshot Scene - Settings.
    ///
    /// Settings with the fake Workers listed.
    ///
    /// - Since: 2.2.0
    ///
    case settings;

    ///
    /// Screenshot Scene - Link clicks.
    ///
    /// Detail of the permanent (301) sample link with its Clicks card on the
    /// last 30 days and the busiest day picked.
    ///
    /// - Since: 2.3.0
    ///
    case linkClicks;

    ///
    /// Screenshot Scene - Edit link.
    ///
    /// Edit Link form open on the permanent (301) sample link.
    ///
    /// - Since: 2.3.0
    ///
    case editLink;

    ///
    /// Screenshot Scene - Trackers.
    ///
    /// Trackers screen with a GA4, PostHog, Meta, and ntfy tracker.
    ///
    /// - Since: 2.3.0
    ///
    case trackers;

    ///
    /// Screenshot Scene - Access tokens.
    ///
    /// Access Tokens screen with an Admin, an Editor, and a Viewer token.
    ///
    /// - Since: 2.3.0
    ///
    case accessTokens;

    ///
    /// Screenshot Scene - Launch argument.
    ///
    /// Launch argument whose next value names the scene.
    ///
    /// - Since: 2.2.0
    ///
    internal static let launchArgument: String = "-ScreenshotScene";

    ///
    /// Screenshot Scene - Detail shortcode.
    ///
    /// Permanent (301) sample link the detail, clicks, and edit link scenes
    /// show.
    ///
    /// - Since: 2.2.0
    ///
    private static let detailShortcode: String = "/github";

    ///
    /// Screenshot Scene - Search text.
    ///
    /// Query the search scene puts in the search field.
    ///
    /// - Since: 2.2.0
    ///
    private static let searchText: String = "git";

    ///
    /// Screenshot Scene - Fake worker entries.
    ///
    /// Fictional Workers on reserved example domains, the main one first.
    ///
    /// - Since: 2.2.0
    ///
    private static let fakeWorkerEntries: [(address: String, username: String)] = [
        (address: "https://go.example.com", username: "jane"),
        (address: "https://links.example.org", username: "jane"),
        (address: "https://share.example.net", username: "alex"),
    ];

    ///
    /// Screenshot Scene - Access token name.
    ///
    /// Name of the fake access token the app signs in with, marked
    /// "This device" on the Access Tokens screen.
    ///
    /// - Since: 2.3.0
    ///
    internal static let accessTokenName: String = "jane-admin";

    ///
    /// Screenshot Scene - Access.
    ///
    /// The main Worker acts as a Database-mode Worker signed in as an Admin,
    /// so the Clicks card and every editing screen show.
    ///
    /// - Since: 2.3.0
    ///
    internal static let access: DeploymentAccess = DeploymentAccess(
        mode: .database,
        role: .admin,
        tokenName: ScreenshotScene.accessTokenName
    );

    ///
    /// Screenshot Scene - Fake trackers.
    ///
    /// GA4, PostHog, Meta, and ntfy trackers with made-up values, fuller than
    /// the demo's two, so the Trackers screen shows the common services.
    ///
    /// - Since: 2.3.0
    ///
    internal static var fakeTrackers: [DeploymentTracker] {
        return [
            DeploymentTracker(
                id: "screenshot-tracker-1",
                etag: "screenshot-etag-tracker-1",
                name: "website-analytics",
                rawType: TrackerType.ga4.rawValue,
                plainValues: ["measurement_id": "G-EXAMPLE123"],
                storedValues: ["api_secret": TrackerStoredValue(isSet: true, hint: "…4d7e")]
            ),
            DeploymentTracker(
                id: "screenshot-tracker-2",
                etag: "screenshot-etag-tracker-2",
                name: "product-analytics",
                rawType: TrackerType.posthog.rawValue,
                plainValues: [:],
                storedValues: [
                    "host": TrackerStoredValue(isSet: true),
                    "api_key": TrackerStoredValue(isSet: true, hint: "…82c1"),
                ]
            ),
            DeploymentTracker(
                id: "screenshot-tracker-3",
                etag: "screenshot-etag-tracker-3",
                name: "ad-conversions",
                rawType: TrackerType.facebook.rawValue,
                plainValues: ["pixel_id": "100000000000000"],
                storedValues: [:]
            ),
            DeploymentTracker(
                id: "screenshot-tracker-4",
                etag: "screenshot-etag-tracker-4",
                name: "phone-alerts",
                rawType: TrackerType.ntfy.rawValue,
                plainValues: ["topic": "link-clicks"],
                storedValues: [
                    "server": TrackerStoredValue(isSet: true),
                    "token": TrackerStoredValue(isSet: true, hint: "…5b0a"),
                ]
            ),
        ];
    }

    ///
    /// Screenshot Scene - Fake access tokens.
    ///
    /// The app's own Admin token and two made-up teammates, an Editor and a
    /// Viewer.
    ///
    /// - Since: 2.3.0
    ///
    internal static var fakeAccessTokens: [DeploymentAccessToken] {
        return [
            DeploymentAccessToken(id: "screenshot-token-1", name: ScreenshotScene.accessTokenName, role: .admin, lastUsedOn: ScreenshotScene.utcDay(daysAgo: 0)),
            DeploymentAccessToken(id: "screenshot-token-2", name: "alex-editor", role: .editor, lastUsedOn: ScreenshotScene.utcDay(daysAgo: 2)),
            DeploymentAccessToken(id: "screenshot-token-3", name: "sam-viewer", role: .viewer, lastUsedOn: ScreenshotScene.utcDay(daysAgo: 9)),
        ];
    }

    ///
    /// Screenshot Scene - Active.
    ///
    /// Scene named in this launch's arguments, or nil for a normal launch.
    ///
    /// - Since: 2.2.0
    ///
    internal static var active: ScreenshotScene? {
        return ScreenshotScene.scene(arguments: ProcessInfo.processInfo.arguments);
    }

    ///
    /// Screenshot Scene - Fake workers.
    ///
    /// The three fictional Workers with a placeholder access key.
    ///
    /// - Since: 2.2.0
    ///
    internal static var fakeWorkers: [DeploymentCredentials] {
        return ScreenshotScene.fakeWorkerEntries.compactMap { fakeWorkerEntry in
            guard let deploymentURL = URL(string: fakeWorkerEntry.address) else {
                return nil;
            }

            return DeploymentCredentials(
                deploymentURL: deploymentURL,
                username: fakeWorkerEntry.username,
                accessKey: "screenshot-placeholder-key"
            );
        };
    }

    ///
    /// Screenshot Scene - Has workers.
    ///
    /// Whether the scene seeds the fake Workers. Only the welcome scene
    /// starts with none.
    ///
    /// - Since: 2.2.0
    ///
    internal var hasWorkers: Bool {
        return self != .welcome;
    }

    ///
    /// Screenshot Scene - Initial search text.
    ///
    /// Text the links list starts filtered by.
    ///
    /// - Since: 2.2.0
    ///
    internal var initialSearchText: String {
        switch self {
            case .search: do {
                return ScreenshotScene.searchText;
            }

            case .links, .linkDetail, .workers, .welcome, .settings, .linkClicks, .editLink, .trackers, .accessTokens: do {
                return "";
            }
        }
    }

    ///
    /// Screenshot Scene - Initial worker screen.
    ///
    /// Worker management screen the scene opens: Trackers or Access
    /// Tokens, pushed from Settings on iPhone and iPad and from Worker Settings on
    /// the Mac. Nil for every other scene.
    ///
    /// - Since: 2.3.0
    ///
    internal var initialWorkerScreen: ScreenshotWorkerScreen? {
        switch self {
            case .trackers: do {
                return .trackers;
            }

            case .accessTokens: do {
                return .accessTokens;
            }

            case .links, .linkDetail, .search, .workers, .welcome, .settings, .linkClicks, .editLink: do {
                return nil;
            }
        }
    }

    ///
    /// Screenshot Scene - Is showing link editor.
    ///
    /// Whether the Edit Link form starts open on the detail link.
    ///
    /// - Since: 2.3.0
    ///
    internal var isShowingLinkEditor: Bool {
        return self == .editLink;
    }

    ///
    /// Screenshot Scene - Initial click range.
    ///
    /// Range the Clicks card starts on, or nil for the card's default.
    ///
    /// - Since: 2.3.0
    ///
    internal var initialClickRange: ClickRange? {
        guard self == .linkClicks else {
            return nil;
        }

        return .thirtyDays;
    }

    ///
    /// Screenshot Scene - Initial click day.
    ///
    /// Day the Clicks card starts with picked: the busiest day before today,
    /// so the header shows a day and its clicks. Nil for every other scene.
    ///
    /// - Parameter clicks: Clicks.
    ///
    /// - Returns: The bucket index to pick, or nil.
    ///
    /// - Since: 2.3.0
    ///
    internal func initialClickDay(in clicks: LinkClicks) -> Int? {
        guard self == .linkClicks, clicks.buckets.count > 1 else {
            return nil;
        }

        let earlierBuckets = clicks.buckets.indices.dropLast();

        return earlierBuckets.max { leftIndex, rightIndex in
            clicks.buckets[leftIndex].clicks < clicks.buckets[rightIndex].clicks
        };
    }

    ///
    /// Screenshot Scene - Initial detail link.
    ///
    /// Link the scene opens the detail of, or nil to stay on the list.
    ///
    /// - Since: 2.2.0
    ///
    internal var initialDetailLink: DeploymentLink? {
        guard [ScreenshotScene.linkDetail, ScreenshotScene.linkClicks, ScreenshotScene.editLink].contains(self) else {
            return nil;
        }

        guard let mainWorker = ScreenshotScene.fakeWorkers.first else {
            return nil;
        }

        let mainWorkerResponse = ScreenshotScene.response(for: mainWorker);

        return mainWorkerResponse.links.first { link in link.shortcode == ScreenshotScene.detailShortcode };
    }

    ///
    /// Screenshot Scene - Is showing worker switcher.
    ///
    /// Whether the Workers switcher starts open.
    ///
    /// - Since: 2.2.0
    ///
    internal var isShowingWorkerSwitcher: Bool {
        return self == .workers;
    }

    ///
    /// Screenshot Scene - Is showing settings.
    ///
    /// Whether Settings starts open. On iPhone and iPad the Trackers and
    /// Access Tokens scenes push their screen inside it.
    ///
    /// - Since: 2.2.0
    ///
    internal var isShowingSettings: Bool {
        return self == .settings || self.initialWorkerScreen != nil;
    }

    ///
    /// Screenshot Scene - Scene.
    ///
    /// Reads the scene from launch arguments: the value right after
    /// "-ScreenshotScene", when it names a known scene.
    ///
    /// - Parameter arguments: Arguments.
    ///
    /// - Returns: The named scene, or nil.
    ///
    /// - Since: 2.2.0
    ///
    internal static func scene(arguments: [String]) -> ScreenshotScene? {
        guard let argumentIndex = arguments.firstIndex(of: ScreenshotScene.launchArgument) else {
            return nil;
        }

        let valueIndex = argumentIndex + 1;

        guard arguments.indices.contains(valueIndex) else {
            return nil;
        }

        return ScreenshotScene(rawValue: arguments[valueIndex]);
    }

    ///
    /// Screenshot Scene - Response.
    ///
    /// Demo sample response moved onto the given Worker's address, the same
    /// shape a Database-mode Worker sends: each link keeps its ID, version,
    /// and 7-day clicks.
    ///
    /// - Parameter worker: Worker.
    ///
    /// - Returns: The Worker's sample links response.
    ///
    /// - Since: 2.2.0
    ///
    internal static func response(for worker: DeploymentCredentials) -> DeploymentLinksResponse {
        let demoResponse = DemoDeploymentService.response;
        let demoDeployment = demoResponse.deployment;
        let workerURL = "https://\(worker.deploymentHost)";
        let deployment = DeploymentSummary(
            name: demoDeployment.name,
            baseURL: workerURL,
            fallbackURL: workerURL
        );
        let links = demoResponse.links.map { link in
            let linkShortcode = link.shortcode;

            return DeploymentLink(
                shortcode: linkShortcode,
                httpResponse: link.httpResponse,
                redirectURL: link.redirectURL,
                brandedURL: "\(workerURL)\(linkShortcode)",
                databaseID: link.databaseID,
                etag: link.etag,
                clicksSevenDays: link.clicksSevenDays
            );
        };

        return DeploymentLinksResponse(
            apiVersion: demoResponse.apiVersion,
            deployment: deployment,
            links: links
        );
    }

    ///
    /// Screenshot Scene - Seed.
    ///
    /// Loads the fake Workers and the main Worker's links into the store
    /// before the first frame, so no spinner shows. The main Worker acts as
    /// a Database-mode Worker signed in as an Admin, backed by an in-memory
    /// editor with the fake trackers and access tokens. The welcome scene
    /// leaves the store with no Worker.
    ///
    /// - Parameter deploymentStore: Deployment store.
    ///
    /// - Since: 2.2.0
    ///
    @MainActor
    internal func seed(_ deploymentStore: DeploymentStore) {
        guard self.hasWorkers else {
            return;
        }

        let fakeWorkers = ScreenshotScene.fakeWorkers;

        guard let mainWorker = fakeWorkers.first else {
            return;
        }

        let mainWorkerResponse = ScreenshotScene.response(for: mainWorker);
        let editor = DemoEditingService(trackers: ScreenshotScene.fakeTrackers, accessTokens: ScreenshotScene.fakeAccessTokens);

        deploymentStore.loadScreenshotScene(
            workers: fakeWorkers,
            selectedWorker: mainWorker,
            response: mainWorkerResponse,
            access: ScreenshotScene.access,
            editor: editor
        );
    }

    ///
    /// Screenshot Scene - UTC day.
    ///
    /// The day the given number of days back from today (0 is today) as a
    /// YYYY-MM-DD UTC day, for the fake tokens' last-used dates.
    ///
    /// - Parameter daysAgo: Days ago.
    ///
    /// - Returns: The day.
    ///
    /// - Since: 2.3.0
    ///
    private static func utcDay(daysAgo: Int) -> String {
        let day = Date().addingTimeInterval(-Double(daysAgo) * 86_400);

        return day.formatted(Date.ISO8601FormatStyle(timeZone: TimeZone(identifier: "UTC") ?? TimeZone.current).year().month().day());
    }
}

///
/// Screenshot Worker Screen.
///
/// Debug-only. Worker management screen a screenshot scene opens.
///
/// - Since: 2.3.0
///
internal enum ScreenshotWorkerScreen: Hashable {
    ///
    /// Screenshot Worker Screen - Trackers.
    ///
    /// The Trackers screen.
    ///
    /// - Since: 2.3.0
    ///
    case trackers;

    ///
    /// Screenshot Worker Screen - Access tokens.
    ///
    /// The Access Tokens screen.
    ///
    /// - Since: 2.3.0
    ///
    case accessTokens;
}
#endif
