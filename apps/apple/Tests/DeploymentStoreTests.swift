import Foundation;
import Testing;

@testable import BSL;

///
/// Deployment Store Tests.
///
/// Covers the demo session end to end without a network or the Keychain:
/// starting it, refreshing it, and leaving it, plus how the Workers list
/// changes when Workers are added and removed.
///
/// - Since: 2.1.2
///
@MainActor
internal struct DeploymentStoreTests {
    ///
    /// Deployment Store Tests - Starts the demo offline.
    ///
    /// Starting the demo must load the sample deployment at once, sorted and
    /// labeled, with no request in flight.
    ///
    /// - Since: 2.1.2
    ///
    @Test
    internal func startsDemoOffline() {
        let deploymentStore = DeploymentStore();
        let demoLinks = DemoDeploymentService.response.links;
        let sortedDemoLinks = DeploymentLink.sortedByShortcode(demoLinks);

        deploymentStore.startDemo();

        #expect(deploymentStore.session == .demo);
        #expect(deploymentStore.isDemo);
        #expect(!deploymentStore.isRefreshing);
        #expect(deploymentStore.hasLoadedLinks);
        #expect(deploymentStore.links == sortedDemoLinks);
        #expect(deploymentStore.navigationTitle == "example.com");
        #expect(deploymentStore.selectedWorkerUsername == nil);
        #expect(deploymentStore.refreshIssue == nil);
    }

    ///
    /// Deployment Store Tests - Refreshes the demo offline.
    ///
    /// Pull-to-refresh during the demo must reload the sample data without
    /// reporting a problem.
    ///
    /// - Since: 2.1.2
    ///
    @Test
    internal func refreshesDemoOffline() async {
        let deploymentStore = DeploymentStore();

        deploymentStore.startDemo();

        await deploymentStore.refresh();

        #expect(deploymentStore.isDemo);
        #expect(deploymentStore.hasLoadedLinks);
        #expect(!deploymentStore.links.isEmpty);
        #expect(deploymentStore.refreshIssue == nil);
    }

    ///
    /// Deployment Store Tests - Exits the demo.
    ///
    /// Leaving the demo must clear every loaded value so the Add Worker
    /// screen starts fresh.
    ///
    /// - Since: 2.1.2
    ///
    @Test
    internal func exitsDemo() {
        let deploymentStore = DeploymentStore();

        deploymentStore.startDemo();
        deploymentStore.exitDemo();

        #expect(deploymentStore.session == .noWorker);
        #expect(deploymentStore.hasNoWorker);
        #expect(deploymentStore.deployment == nil);
        #expect(deploymentStore.links.isEmpty);
        #expect(!deploymentStore.hasLoadedLinks);
        #expect(deploymentStore.lastRefreshDate == nil);
        #expect(deploymentStore.navigationTitle == "Links");
    }

    ///
    /// Deployment Store Tests - Labels the link count.
    ///
    /// Section headers must count the loaded links, reading "0 Links" before
    /// anything loads and the full count once the demo starts.
    ///
    /// - Since: 2.1.2
    ///
    @Test
    internal func labelsLinkCount() {
        let deploymentStore = DeploymentStore();
        let demoLinkCount = DemoDeploymentService.response.links.count;

        #expect(deploymentStore.linkCountLabel == "0 Links");

        deploymentStore.startDemo();

        #expect(deploymentStore.linkCountLabel == "\(demoLinkCount) Links");
    }

    ///
    /// Deployment Store Tests - Adds workers in order.
    ///
    /// A new Worker URL must go at the end of the list, and adding a URL that
    /// is already there must update that Worker in place.
    ///
    /// - Since: 2.1.2
    ///
    @Test
    internal func addsWorkersInOrder() throws {
        let firstWorker = try DeploymentCredentials(deploymentAddress: "example.com", username: "jacky", accessKey: "first-key");
        let secondWorker = try DeploymentCredentials(deploymentAddress: "links.example.org", username: "jacky", accessKey: "second-key");
        let updatedFirstWorker = try DeploymentCredentials(deploymentAddress: "https://Example.com/path", username: "admin", accessKey: "new-key");

        var workers = DeploymentStore.workers([], adding: firstWorker);

        workers = DeploymentStore.workers(workers, adding: secondWorker);

        #expect(workers == [firstWorker, secondWorker]);

        workers = DeploymentStore.workers(workers, adding: updatedFirstWorker);

        #expect(workers == [updatedFirstWorker, secondWorker]);
        #expect(workers[0].username == "admin");
        #expect(workers[0].accessKey == "new-key");
    }

    ///
    /// Deployment Store Tests - Removes a worker.
    ///
    /// Removing a Worker must drop only that Worker and keep the others in
    /// their order.
    ///
    /// - Since: 2.1.2
    ///
    @Test
    internal func removesWorker() throws {
        let firstWorker = try DeploymentCredentials(deploymentAddress: "example.com", username: "jacky", accessKey: "first-key");
        let secondWorker = try DeploymentCredentials(deploymentAddress: "links.example.org", username: "jacky", accessKey: "second-key");
        let thirdWorker = try DeploymentCredentials(deploymentAddress: "go.example.net", username: "jacky", accessKey: "third-key");
        let workers = [firstWorker, secondWorker, thirdWorker];

        #expect(DeploymentStore.workers(workers, removing: secondWorker.id) == [firstWorker, thirdWorker]);
        #expect(DeploymentStore.workers(workers, removing: "https://missing.example.com") == workers);
    }

    ///
    /// Deployment Store Tests - Starts with no worker.
    ///
    /// A new store must show the Add Worker screen with an empty list, and
    /// picking an unknown Worker must change nothing.
    ///
    /// - Since: 2.1.2
    ///
    @Test
    internal func startsWithNoWorker() {
        let deploymentStore = DeploymentStore();

        deploymentStore.selectWorker("https://example.com");

        #expect(deploymentStore.session == .noWorker);
        #expect(deploymentStore.hasNoWorker);
        #expect(deploymentStore.workers.isEmpty);
        #expect(deploymentStore.selectedWorkerID == nil);
    }
}
