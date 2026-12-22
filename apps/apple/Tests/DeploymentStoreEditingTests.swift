import Foundation;
import Testing;

@testable import BSL;

///
/// Deployment Store Editing Tests.
///
/// Covers editing through the store: demo edits, what each role may do,
/// and how refreshes report Database mode, a changed key, and being
/// offline. A fake transport stands in for the Worker.
///
/// - Since: UNRELEASED
///
@MainActor
internal struct DeploymentStoreEditingTests {
    ///
    /// Deployment Store Editing Tests - Demo edits stay in the demo.
    ///
    /// The demo starts as an Admin in Database mode, saved and deleted
    /// links update the list, and leaving the demo throws the edits away.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func demoEditsStayInDemo() async throws {
        let deploymentStore = DeploymentStore();

        deploymentStore.startDemo();

        let startCount = deploymentStore.links.count;

        #expect(deploymentStore.isDatabaseMode);
        #expect(deploymentStore.role == .admin);
        #expect(deploymentStore.canEditLinks);
        #expect(deploymentStore.canManageWorker);
        #expect(deploymentStore.emptyLinksMessage == "Add your first short link.");

        var draft = LinkDraft();

        draft.shortcode = "sample-store";
        draft.redirectURL = "https://example.org/store";

        let sessionID = deploymentStore.sessionID;
        let savedLink = try await deploymentStore.saveLink(draft, editing: nil, sessionID: sessionID, isPurchased: false);

        #expect(deploymentStore.links.count == startCount + 1);
        #expect(deploymentStore.link(withID: savedLink.id) != nil);

        try await deploymentStore.deleteLink(savedLink, sessionID: sessionID, isPurchased: false);

        #expect(deploymentStore.links.count == startCount);

        _ = try await deploymentStore.saveLink(draft, editing: nil, sessionID: sessionID, isPurchased: false);

        deploymentStore.exitDemo();
        deploymentStore.startDemo();

        #expect(deploymentStore.links.count == startCount);
    }

    ///
    /// Deployment Store Editing Tests - Config mode stays read-only.
    ///
    /// A Config-mode Worker has no editor, and the empty list points to
    /// the CLI.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func configModeIsReadOnly() async {
        let deploymentStore = DeploymentStore();
        let fakeWorker = FakeWorkerTransport(answers: [
            "GET /__bsl/links": FakeWorkerAnswer(statusCode: 200, body: FakeWorkerTransport.v1Body(mode: nil, apiV2: nil)),
        ]);

        deploymentStore.transport = fakeWorker.transport;
        deploymentStore.loadScreenshotScene(workers: [FakeWorkerTransport.credentials], selectedWorker: FakeWorkerTransport.credentials, response: DemoDeploymentService.response(links: []));

        await deploymentStore.refresh();

        #expect(deploymentStore.refreshIssue == nil);
        #expect(!deploymentStore.isDatabaseMode);
        #expect(!deploymentStore.canEditLinks);
        #expect(deploymentStore.editor == nil);
        #expect(deploymentStore.emptyLinksMessage == "Add one with the CLI, then redeploy.");
    }

    ///
    /// Deployment Store Editing Tests - Roles from the session.
    ///
    /// A Viewer can't edit, an Editor can edit links but not manage the
    /// Worker.
    ///
    /// - Since: UNRELEASED
    ///
    @Test(arguments: [
        ("viewer", false, false),
        ("editor", true, false),
        ("admin", true, true),
    ])
    internal func rolesFromSession(role: String, canEditLinks: Bool, canManageWorker: Bool) async {
        let deploymentStore = DeploymentStore();
        let fakeWorker = FakeWorkerTransport(answers: [
            "GET /__bsl/links": FakeWorkerAnswer(statusCode: 200, body: FakeWorkerTransport.v1Body(mode: "database", apiV2: true)),
            "GET /__bsl/v2/session": FakeWorkerAnswer(statusCode: 200, body: FakeWorkerTransport.sessionBody(mode: "database", role: role)),
            "GET /__bsl/v2/links": FakeWorkerAnswer(statusCode: 200, body: FakeWorkerTransport.v2LinksBody),
        ]);

        deploymentStore.transport = fakeWorker.transport;
        deploymentStore.loadScreenshotScene(workers: [FakeWorkerTransport.credentials], selectedWorker: FakeWorkerTransport.credentials, response: DemoDeploymentService.response(links: []));

        await deploymentStore.refresh();

        #expect(deploymentStore.isDatabaseMode);
        #expect(deploymentStore.links.count == 2);
        #expect(deploymentStore.canEditLinks == canEditLinks);
        #expect(deploymentStore.canManageWorker == canManageWorker);
    }

    ///
    /// Deployment Store Editing Tests - Key changed and offline.
    ///
    /// A changed key and a lost connection each turn editing off and are
    /// cleared by the next good refresh.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func keyChangedAndOffline() async {
        let deploymentStore = DeploymentStore();
        let keyChangedWorker = FakeWorkerTransport(answers: [
            "GET /__bsl/links": FakeWorkerAnswer(statusCode: 401, body: "{\"error\":\"unauthorized\",\"reason\":\"key_changed\"}"),
        ]);
        let healthyWorker = FakeWorkerTransport(answers: [
            "GET /__bsl/links": FakeWorkerAnswer(statusCode: 200, body: FakeWorkerTransport.v1Body(mode: "database", apiV2: true)),
            "GET /__bsl/v2/session": FakeWorkerAnswer(statusCode: 200, body: FakeWorkerTransport.sessionBody(mode: "database", role: "admin")),
            "GET /__bsl/v2/links": FakeWorkerAnswer(statusCode: 200, body: FakeWorkerTransport.v2LinksBody),
        ]);

        deploymentStore.loadScreenshotScene(workers: [FakeWorkerTransport.credentials], selectedWorker: FakeWorkerTransport.credentials, response: DemoDeploymentService.response(links: []));
        deploymentStore.transport = keyChangedWorker.transport;

        await deploymentStore.refresh();

        #expect(deploymentStore.isKeyChanged);
        #expect(!deploymentStore.canEditLinks);

        deploymentStore.transport = FakeWorkerTransport.offlineTransport;

        await deploymentStore.refresh();

        #expect(deploymentStore.isOffline);
        #expect(!deploymentStore.isKeyChanged);

        deploymentStore.transport = healthyWorker.transport;

        await deploymentStore.refresh();

        #expect(!deploymentStore.isOffline);
        #expect(!deploymentStore.isKeyChanged);
        #expect(deploymentStore.canManageWorker);
    }

    ///
    /// Deployment Store Editing Tests - Same Worker check.
    ///
    /// A rescanned QR code only replaces the key when it points at the
    /// same Worker address.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func sameWorkerCheck() {
        let sameWorker = AddWorkerLink(deploymentAddress: "example.com", username: "jane-phone", accessKey: "bsl_Sample0nlyNotARealKey_new");
        let otherWorker = AddWorkerLink(deploymentAddress: "links.example.org", username: "jane-phone", accessKey: "bsl_Sample0nlyNotARealKey_new");

        #expect(DeploymentStore.isSameWorker(sameWorker, as: FakeWorkerTransport.credentials));
        #expect(!DeploymentStore.isSameWorker(otherWorker, as: FakeWorkerTransport.credentials));
    }
}
