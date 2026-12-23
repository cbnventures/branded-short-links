import Foundation;
import Testing;

@testable import BSL;

///
/// Worker Details Tests.
///
/// Covers what the Mac's Worker details sheet lists: every Worker shows its
/// address and username, and only the Worker open in the main window adds
/// its name, link count, and last update.
///
/// - Since: UNRELEASED
///
@MainActor
internal struct WorkerDetailsTests {
    ///
    /// Worker Details Tests - Other Worker.
    ///
    /// A Worker that isn't open shows only what is saved for it, even when
    /// the open Worker's details are known.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func otherWorkerShowsSavedDetailsOnly() throws {
        let worker = try DeploymentCredentials(deploymentAddress: "links.example.com", username: "jane", accessKey: "artist-cactus-forest-magnet-river");
        let details = WorkerDetails(worker: worker, isOpen: false, displayHost: "go.example.org", deploymentName: "Jane's Links", linkCountLabel: "3 Links", lastUpdatedLabel: "Updated 3:41 PM");

        #expect(details.address == "links.example.com");
        #expect(details.username == "jane");
        #expect(details.name == nil);
        #expect(details.linkCountLabel == nil);
        #expect(details.lastUpdatedLabel == nil);
    }

    ///
    /// Worker Details Tests - Open Worker.
    ///
    /// The Worker open in the main window adds its reported address, name,
    /// link count, and last update.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func openWorkerAddsLoadedDetails() throws {
        let worker = try DeploymentCredentials(deploymentAddress: "links.example.com", username: "jane", accessKey: "artist-cactus-forest-magnet-river");
        let details = WorkerDetails(worker: worker, isOpen: true, displayHost: "go.example.org", deploymentName: " Jane's Links ", linkCountLabel: "3 Links", lastUpdatedLabel: "Updated 3:41 PM");

        #expect(details.address == "go.example.org");
        #expect(details.username == "jane");
        #expect(details.name == "Jane's Links");
        #expect(details.linkCountLabel == "3 Links");
        #expect(details.lastUpdatedLabel == "Updated 3:41 PM");
    }

    ///
    /// Worker Details Tests - Open Worker before loading.
    ///
    /// Before the open Worker answers, the sheet falls back to the saved
    /// address and skips what isn't known, including a blank name.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func openWorkerSkipsUnknownDetails() throws {
        let worker = try DeploymentCredentials(deploymentAddress: "links.example.com", username: "jane", accessKey: "artist-cactus-forest-magnet-river");
        let details = WorkerDetails(worker: worker, isOpen: true, displayHost: nil, deploymentName: "  ", linkCountLabel: nil, lastUpdatedLabel: nil);

        #expect(details.address == "links.example.com");
        #expect(details.name == nil);
        #expect(details.linkCountLabel == nil);
        #expect(details.lastUpdatedLabel == nil);
    }

    ///
    /// Worker Details Tests - Store details.
    ///
    /// The store fills in the loaded name and link count only for the Worker
    /// open on screen, and leaves another added Worker with its saved
    /// details.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func storeFillsInOnlyTheOpenWorker() throws {
        let deploymentStore = DeploymentStore();
        let openWorker = FakeWorkerTransport.credentials;
        let otherWorker = try DeploymentCredentials(deploymentAddress: "other.example.com", username: "sam", accessKey: "artist-cactus-forest-magnet-river");

        deploymentStore.loadScreenshotScene(workers: [openWorker, otherWorker], selectedWorker: openWorker, response: DemoDeploymentService.response(links: []));

        let openDetails = deploymentStore.workerDetails(for: openWorker);
        let otherDetails = deploymentStore.workerDetails(for: otherWorker);

        #expect(openDetails.name == DemoDeploymentService.workerName);
        #expect(openDetails.linkCountLabel == "0 Links");
        #expect(otherDetails.address == "other.example.com");
        #expect(otherDetails.username == "sam");
        #expect(otherDetails.name == nil);
        #expect(otherDetails.linkCountLabel == nil);
    }
}
