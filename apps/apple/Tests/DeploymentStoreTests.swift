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
/// - Since: 2.2.0
///
@MainActor
internal struct DeploymentStoreTests {
    ///
    /// Deployment Store Tests - Starts the demo offline.
    ///
    /// Starting the demo must load the sample deployment at once, sorted and
    /// labeled, with no request in flight.
    ///
    /// - Since: 2.2.0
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
    /// - Since: 2.2.0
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
    /// - Since: 2.2.0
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
    /// - Since: 2.2.0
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
    /// Deployment Store Tests - Titles the worker.
    ///
    /// The links header must read "Offline Demo" during the demo and fall
    /// back to "Links" with nothing showing.
    ///
    /// - Since: 2.2.0
    ///
    @Test
    internal func titlesWorker() {
        let deploymentStore = DeploymentStore();

        #expect(deploymentStore.workerTitle == "Links");

        deploymentStore.startDemo();

        #expect(deploymentStore.workerTitle == "Offline Demo");
        #expect(deploymentStore.navigationTitle == "example.com");
    }

    ///
    /// Deployment Store Tests - Labels the link summary.
    ///
    /// The stats line must count links in lowercase and say whether they are
    /// loading, updating, sample data, just loaded, or loaded at a time.
    ///
    /// - Since: 2.2.0
    ///
    @Test
    internal func labelsLinkSummary() {
        let now = Date(timeIntervalSince1970: 1_800_000_000);
        let recentDate = now.addingTimeInterval(-20);
        let olderDate = now.addingTimeInterval(-600);
        let olderTime = olderDate.formatted(date: .omitted, time: .shortened);

        #expect(DeploymentStore.linkSummaryLabel(linkCount: 0, hasLoadedLinks: false, isRefreshing: true, isDemo: false, lastRefreshDate: nil, now: now) == "Loading links…");
        #expect(DeploymentStore.linkSummaryLabel(linkCount: 9, hasLoadedLinks: true, isRefreshing: true, isDemo: false, lastRefreshDate: olderDate, now: now) == "9 links · Updating…");
        #expect(DeploymentStore.linkSummaryLabel(linkCount: 11, hasLoadedLinks: true, isRefreshing: false, isDemo: true, lastRefreshDate: recentDate, now: now) == "11 links · Sample data");
        #expect(DeploymentStore.linkSummaryLabel(linkCount: 9, hasLoadedLinks: true, isRefreshing: false, isDemo: false, lastRefreshDate: recentDate, now: now) == "9 links · Updated just now");
        #expect(DeploymentStore.linkSummaryLabel(linkCount: 1, hasLoadedLinks: true, isRefreshing: false, isDemo: false, lastRefreshDate: olderDate, now: now) == "1 link · Updated \(olderTime)");
        #expect(DeploymentStore.linkSummaryLabel(linkCount: 0, hasLoadedLinks: true, isRefreshing: false, isDemo: false, lastRefreshDate: nil, now: now) == "0 links");
    }

    ///
    /// Deployment Store Tests - Adds workers in order.
    ///
    /// A new Worker URL must go at the end of the list, and adding a URL that
    /// is already there must update that Worker in place.
    ///
    /// - Since: 2.2.0
    ///
    @Test
    internal func addsWorkersInOrder() throws {
        let firstWorker = try DeploymentCredentials(deploymentAddress: "example.com", username: "jane", accessKey: "first-key");
        let secondWorker = try DeploymentCredentials(deploymentAddress: "links.example.org", username: "jane", accessKey: "second-key");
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
    /// - Since: 2.2.0
    ///
    @Test
    internal func removesWorker() throws {
        let firstWorker = try DeploymentCredentials(deploymentAddress: "example.com", username: "jane", accessKey: "first-key");
        let secondWorker = try DeploymentCredentials(deploymentAddress: "links.example.org", username: "jane", accessKey: "second-key");
        let thirdWorker = try DeploymentCredentials(deploymentAddress: "go.example.net", username: "jane", accessKey: "third-key");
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
    /// - Since: 2.2.0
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
