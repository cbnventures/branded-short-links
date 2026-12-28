#if DEBUG
import Foundation;
import Testing;

@testable import BSL;

///
/// Screenshot Scene Tests.
///
/// Checks that the Debug screenshot scenes read their launch argument, use
/// only fake Workers on reserved example domains, and seed the store in
/// memory with the main Worker's links.
///
/// - Since: 2.2.0
///
@MainActor
internal struct ScreenshotSceneTests {
    ///
    /// Screenshot Scene Tests - Reads the scene argument.
    ///
    /// The value after "-ScreenshotScene" picks the scene; a missing value,
    /// an unknown name, or no argument at all is a normal launch.
    ///
    /// - Since: 2.2.0
    ///
    @Test
    internal func readsSceneArgument() {
        #expect(ScreenshotScene.scene(arguments: ["app", "-ScreenshotScene", "linkDetail"]) == .linkDetail);
        #expect(ScreenshotScene.scene(arguments: ["app", "-ScreenshotScene", "unknown"]) == nil);
        #expect(ScreenshotScene.scene(arguments: ["app", "-ScreenshotScene"]) == nil);
        #expect(ScreenshotScene.scene(arguments: ["app"]) == nil);
    }

    ///
    /// Screenshot Scene Tests - Uses fake workers.
    ///
    /// The three Workers are fictional, on reserved example domains, with
    /// the main one first.
    ///
    /// - Since: 2.2.0
    ///
    @Test
    internal func usesFakeWorkers() {
        let fakeWorkerHosts = ScreenshotScene.fakeWorkers.map { fakeWorker in fakeWorker.deploymentHost };
        let fakeWorkerUsernames = ScreenshotScene.fakeWorkers.map { fakeWorker in fakeWorker.username };
        let expectedHosts = [
            "go.example.com",
            "links.example.org",
            "share.example.net",
        ];
        let expectedUsernames = [
            "jane",
            "jane",
            "alex",
        ];

        #expect(fakeWorkerHosts == expectedHosts);
        #expect(fakeWorkerUsernames == expectedUsernames);
    }

    ///
    /// Screenshot Scene Tests - Moves demo links onto the worker.
    ///
    /// Each Worker's response is the demo sample links with every branded
    /// URL on that Worker's host.
    ///
    /// - Since: 2.2.0
    ///
    @Test
    internal func movesDemoLinksOntoWorker() throws {
        let mainWorker = try #require(ScreenshotScene.fakeWorkers.first);
        let response = ScreenshotScene.response(for: mainWorker);
        let demoResponse = DemoDeploymentService.response;

        #expect(response.deployment.baseURL == "https://go.example.com");
        #expect(response.links.count == demoResponse.links.count);

        for link in response.links {
            #expect(link.brandedURL == "https://go.example.com\(link.shortcode)");
        }
    }

    ///
    /// Screenshot Scene Tests - Seeds the store.
    ///
    /// A scene with Workers shows the main Worker's loaded links; the
    /// welcome scene leaves the store with no Worker.
    ///
    /// - Since: 2.2.0
    ///
    @Test
    internal func seedsStore() throws {
        let mainWorker = try #require(ScreenshotScene.fakeWorkers.first);
        let linksStore = DeploymentStore();
        let welcomeStore = DeploymentStore();

        ScreenshotScene.links.seed(linksStore);

        ScreenshotScene.welcome.seed(welcomeStore);

        #expect(linksStore.workers.count == 3);
        #expect(linksStore.selectedWorkerID == mainWorker.id);
        #expect(linksStore.hasLoadedLinks);
        #expect(welcomeStore.hasNoWorker);
    }

    ///
    /// Screenshot Scene Tests - Opens the permanent link detail.
    ///
    /// The detail scene opens the 301 "/github" link; other scenes stay on
    /// the list.
    ///
    /// - Since: 2.2.0
    ///
    @Test
    internal func opensPermanentLinkDetail() throws {
        let detailLink = try #require(ScreenshotScene.linkDetail.initialDetailLink);

        #expect(detailLink.shortcode == "/github");
        #expect(detailLink.httpResponse == 301);
        #expect(ScreenshotScene.links.initialDetailLink == nil);
        #expect(ScreenshotScene.search.initialSearchText == "git");
    }

    ///
    /// Screenshot Scene Tests - Reads the Database-mode scene arguments.
    ///
    /// The Clicks, Edit Link, Trackers, and Access Tokens scenes are picked
    /// by name like the others.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func readsDatabaseModeSceneArguments() {
        #expect(ScreenshotScene.scene(arguments: ["app", "-ScreenshotScene", "linkClicks"]) == .linkClicks);
        #expect(ScreenshotScene.scene(arguments: ["app", "-ScreenshotScene", "editLink"]) == .editLink);
        #expect(ScreenshotScene.scene(arguments: ["app", "-ScreenshotScene", "trackers"]) == .trackers);
        #expect(ScreenshotScene.scene(arguments: ["app", "-ScreenshotScene", "accessTokens"]) == .accessTokens);
    }

    ///
    /// Screenshot Scene Tests - Seeds a Database-mode Admin worker.
    ///
    /// The main Worker acts as a verified Database-mode Worker signed in as
    /// an Admin, not the demo, so editing screens show without the demo
    /// banner, and its links keep their IDs for the Clicks card.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func seedsDatabaseModeAdminWorker() throws {
        let deploymentStore = DeploymentStore();

        ScreenshotScene.trackers.seed(deploymentStore);

        #expect(!deploymentStore.isDemo);
        #expect(deploymentStore.isDatabaseMode);
        #expect(deploymentStore.role == .admin);
        #expect(deploymentStore.canEditLinks);
        #expect(deploymentStore.canManageWorker);
        #expect(deploymentStore.editingUnreachableReason == nil);
        #expect(deploymentStore.access?.tokenName == ScreenshotScene.accessTokenName);
        #expect(deploymentStore.links.allSatisfy { link in link.databaseID != nil && link.etag != nil });
        #expect(deploymentStore.allowsEditing(for: deploymentStore.sessionID, isPurchased: true, permission: .manageWorker));
        #expect(!deploymentStore.allowsEditing(for: deploymentStore.sessionID, isPurchased: false, permission: .editLinks));
    }

    ///
    /// Screenshot Scene Tests - Fills trackers and tokens.
    ///
    /// The scene's editor lists GA4, PostHog, Meta, and ntfy trackers and an
    /// Admin, Editor, and Viewer token, none named after the demo, while the
    /// demo itself keeps its two sample trackers.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func fillsTrackersAndAccessTokens() async throws {
        let deploymentStore = DeploymentStore();

        ScreenshotScene.accessTokens.seed(deploymentStore);

        let editor = try #require(deploymentStore.editor);
        let trackers = try await editor.trackers();
        let accessTokens = try await editor.accessTokens();
        let demoTrackers = try await DemoEditingService().trackers();

        #expect(trackers.map { tracker in tracker.type } == [.ga4, .posthog, .facebook, .ntfy]);
        #expect(accessTokens.map { accessToken in accessToken.role } == [.admin, .editor, .viewer]);
        #expect(accessTokens.first?.name == ScreenshotScene.accessTokenName);
        #expect(accessTokens.allSatisfy { accessToken in !accessToken.name.contains("demo") && !accessToken.name.contains("sample") });
        #expect(demoTrackers.count == 2);
    }

    ///
    /// Screenshot Scene Tests - Picks the busiest earlier click day.
    ///
    /// The Clicks scene starts on 30 days with the busiest day before today
    /// picked; every other scene keeps the card's defaults.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func picksBusiestEarlierClickDay() {
        let clicks = LinkClicks(days: 4, total: 24, buckets: [
            ClickBucket(day: "2026-12-21", clicks: 5),
            ClickBucket(day: "2026-12-22", clicks: 9),
            ClickBucket(day: "2026-12-23", clicks: 2),
            ClickBucket(day: "2026-12-24", clicks: 8),
        ]);

        #expect(ScreenshotScene.linkClicks.initialClickRange == .thirtyDays);
        #expect(ScreenshotScene.linkClicks.initialClickDay(in: clicks) == 1);
        #expect(ScreenshotScene.linkDetail.initialClickRange == nil);
        #expect(ScreenshotScene.linkDetail.initialClickDay(in: clicks) == nil);
    }

    ///
    /// Screenshot Scene Tests - Opens each scene's screen.
    ///
    /// Clicks and Edit Link open on "/github", Edit Link with its form, and
    /// Trackers and Access Tokens on their screens, from Settings on iPhone and iPad
    /// and from Worker Settings on the Mac.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func opensDatabaseModeScreens() {
        #expect(ScreenshotScene.linkClicks.initialDetailLink?.shortcode == "/github");
        #expect(ScreenshotScene.editLink.initialDetailLink?.shortcode == "/github");
        #expect(ScreenshotScene.editLink.isShowingLinkEditor);
        #expect(!ScreenshotScene.linkClicks.isShowingLinkEditor);
        #expect(ScreenshotScene.trackers.initialWorkerScreen == .trackers);
        #expect(ScreenshotScene.accessTokens.initialWorkerScreen == .accessTokens);
        #expect(ScreenshotScene.links.initialWorkerScreen == nil);
        #expect(ScreenshotScene.trackers.isShowingSettings);
        #expect(ScreenshotScene.accessTokens.isShowingSettings);
        #expect(!ScreenshotScene.links.isShowingSettings);
    }
}
#endif
