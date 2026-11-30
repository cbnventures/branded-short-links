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
}
#endif
