import Foundation;
import Testing;

@testable import BSL;

///
/// Editing Session Tests.
///
/// Covers what an open form may still send: only to the session it was
/// opened for, only while editing is unlocked (or the demo), and only with
/// a role that allows it. Also covers retrying a tracker delete after a
/// conflict, re-scanning a changed key while the person switches Workers,
/// and revoking this device's own token. A fake transport stands in for
/// every Worker; nothing touches the network or the Keychain.
///
/// - Since: UNRELEASED
///
@MainActor
internal struct EditingSessionTests {
    ///
    /// Editing Session Tests - Other worker credentials.
    ///
    /// A second Worker, on another host.
    ///
    /// - Since: UNRELEASED
    ///
    private static var otherCredentials: DeploymentCredentials {
        let deploymentURL = URL(string: "https://links.example.org") ?? URL(fileURLWithPath: "/");

        return DeploymentCredentials(deploymentURL: deploymentURL, username: "jane-phone", accessKey: "bsl_Sample0nlyNotARealKey_other");
    }

    ///
    /// Editing Session Tests - Database answers.
    ///
    /// A Database-mode Worker answering as the given role, plus any extra
    /// answers.
    ///
    /// - Parameter role: Role.
    /// - Parameter extra: Extra answers.
    ///
    /// - Returns: The answers.
    ///
    /// - Since: UNRELEASED
    ///
    private static func databaseAnswers(role: String, extra: [String: FakeWorkerAnswer] = [:]) -> [String: FakeWorkerAnswer] {
        var answers: [String: FakeWorkerAnswer] = [
            "GET /__bsl/links": FakeWorkerAnswer(statusCode: 200, body: FakeWorkerTransport.v1Body(mode: "database", apiV2: true)),
            "GET /__bsl/v2/session": FakeWorkerAnswer(statusCode: 200, body: FakeWorkerTransport.sessionBody(mode: "database", role: role)),
            "GET /__bsl/v2/links": FakeWorkerAnswer(statusCode: 200, body: FakeWorkerTransport.v2LinksBody),
        ];

        for (key, answer) in extra {
            answers[key] = answer;
        }

        return answers;
    }

    ///
    /// Editing Session Tests - Open worker.
    ///
    /// Shows a Worker through the given transport and loads it, with
    /// saving to the Keychain turned off.
    ///
    /// - Parameter credentials: Worker to show.
    /// - Parameter workers: Workers in the list.
    /// - Parameter transport: Transport.
    ///
    /// - Returns: The store.
    ///
    /// - Since: UNRELEASED
    ///
    private static func openWorker(_ credentials: DeploymentCredentials, workers: [DeploymentCredentials], transport: @escaping DeploymentHTTPTransport) async -> DeploymentStore {
        let deploymentStore = DeploymentStore();

        deploymentStore.persistsWorkers = false;
        deploymentStore.transport = transport;
        deploymentStore.loadScreenshotScene(workers: workers, selectedWorker: credentials, response: DemoDeploymentService.response(links: []));

        await deploymentStore.refresh();

        return deploymentStore;
    }

    ///
    /// Editing Session Tests - Sample draft.
    ///
    /// A valid new link.
    ///
    /// - Since: UNRELEASED
    ///
    private static var sampleDraft: LinkDraft {
        var draft = LinkDraft();

        draft.shortcode = "sample-new";
        draft.redirectURL = "https://example.org/new";

        return draft;
    }

    ///
    /// Editing Session Tests - Write requests.
    ///
    /// Requests that would change something on a Worker.
    ///
    /// - Parameter fakeWorker: Fake worker.
    ///
    /// - Returns: The POST, PATCH, and DELETE requests.
    ///
    /// - Since: UNRELEASED
    ///
    private static func writeRequests(_ fakeWorker: FakeWorkerTransport) async -> [URLRequest] {
        return await fakeWorker.requests.filter { request in request.httpMethod != "GET" };
    }

    ///
    /// Editing Session Tests - Session ID changes on every switch.
    ///
    /// Leaving the demo and starting it again is a new session, even though
    /// it is the demo both times.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func sessionIDChangesOnEverySwitch() {
        let deploymentStore = DeploymentStore();

        deploymentStore.persistsWorkers = false;
        deploymentStore.startDemo();

        let firstDemoSession = deploymentStore.sessionID;

        deploymentStore.exitDemo();
        deploymentStore.startDemo();

        #expect(firstDemoSession.isDemo);
        #expect(deploymentStore.sessionID != firstDemoSession);
        #expect(!deploymentStore.allowsEditing(for: firstDemoSession, isPurchased: true, permission: .editLinks));
        #expect(deploymentStore.allowsEditing(for: deploymentStore.sessionID, isPurchased: false, permission: .editLinks));
    }

    ///
    /// Editing Session Tests - A demo form never saves to a Worker.
    ///
    /// A New Link form opened in the demo, saved after the demo ended and a
    /// Worker opened, sends nothing to the Worker.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func demoFormNeverSavesToWorker() async throws {
        let fakeWorker = FakeWorkerTransport(answers: EditingSessionTests.databaseAnswers(role: "admin"));
        let deploymentStore = DeploymentStore();

        deploymentStore.persistsWorkers = false;
        deploymentStore.transport = fakeWorker.transport;
        deploymentStore.startDemo();

        let demoSession = deploymentStore.sessionID;

        deploymentStore.loadScreenshotScene(workers: [FakeWorkerTransport.credentials], selectedWorker: FakeWorkerTransport.credentials, response: DemoDeploymentService.response(links: []));

        await deploymentStore.refresh();

        #expect(deploymentStore.canEditLinks);

        await #expect(throws: DeploymentEditingError.sessionChanged) {
            _ = try await deploymentStore.saveLink(EditingSessionTests.sampleDraft, editing: nil, sessionID: demoSession, isPurchased: true);
        };

        #expect(await EditingSessionTests.writeRequests(fakeWorker).isEmpty);
    }

    ///
    /// Editing Session Tests - A form never follows a Worker switch.
    ///
    /// Forms opened on one Worker send nothing after another Worker opens
    /// (from any window), even when the new one would accept the change.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func formNeverFollowsWorkerSwitch() async throws {
        let fakeWorker = FakeWorkerTransport(answers: EditingSessionTests.databaseAnswers(role: "admin"));
        let workers = [FakeWorkerTransport.credentials, EditingSessionTests.otherCredentials];
        let deploymentStore = await EditingSessionTests.openWorker(FakeWorkerTransport.credentials, workers: workers, transport: fakeWorker.transport);
        let firstWorkerSession = deploymentStore.sessionID;
        let tracker = DeploymentTracker(id: "trk_1", etag: "t1", name: "site", rawType: TrackerType.ga4.rawValue, plainValues: [:], storedValues: [:]);
        var tokenDraft = AccessTokenDraft();

        tokenDraft.name = "sample-laptop";

        deploymentStore.selectWorker(EditingSessionTests.otherCredentials.id);

        await deploymentStore.refresh();

        #expect(deploymentStore.selectedWorkerID == EditingSessionTests.otherCredentials.id);
        #expect(deploymentStore.canManageWorker);

        await #expect(throws: DeploymentEditingError.sessionChanged) {
            _ = try await deploymentStore.saveLink(EditingSessionTests.sampleDraft, editing: nil, sessionID: firstWorkerSession, isPurchased: true);
        };

        await #expect(throws: DeploymentEditingError.sessionChanged) {
            try await deploymentStore.deleteTracker(tracker, sessionID: firstWorkerSession, isPurchased: true);
        };

        await #expect(throws: DeploymentEditingError.sessionChanged) {
            _ = try await deploymentStore.createAccessToken(tokenDraft, sessionID: firstWorkerSession, isPurchased: true);
        };

        await #expect(throws: DeploymentEditingError.sessionChanged) {
            _ = try await deploymentStore.updateSettings(.rootPage(false), sessionID: firstWorkerSession, isPurchased: true);
        };

        #expect(await EditingSessionTests.writeRequests(fakeWorker).isEmpty);
    }

    ///
    /// Editing Session Tests - Purchase is checked at submit.
    ///
    /// After a refund, an open form's Save sends nothing; with the purchase
    /// active it goes through. The demo never needs the purchase.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func purchaseIsCheckedAtSubmit() async throws {
        let linkBody = "{\"link\": { \"id\": \"lnk_9\", \"shortcode\": \"/sample-new\", \"http_response\": 302, \"redirect_url\": \"https://example.org/new\", \"branded_url\": \"https://example.com/sample-new\", \"etag\": \"e9\" }}";
        let fakeWorker = FakeWorkerTransport(answers: EditingSessionTests.databaseAnswers(role: "editor", extra: [
            "POST /__bsl/v2/links": FakeWorkerAnswer(statusCode: 201, body: linkBody),
        ]));
        let deploymentStore = await EditingSessionTests.openWorker(FakeWorkerTransport.credentials, workers: [FakeWorkerTransport.credentials], transport: fakeWorker.transport);
        let sessionID = deploymentStore.sessionID;

        #expect(deploymentStore.allowsEditing(for: sessionID, isPurchased: true, permission: .editLinks));
        #expect(!deploymentStore.allowsEditing(for: sessionID, isPurchased: false, permission: .editLinks));

        await #expect(throws: DeploymentEditingError.editingLocked) {
            _ = try await deploymentStore.saveLink(EditingSessionTests.sampleDraft, editing: nil, sessionID: sessionID, isPurchased: false);
        };

        #expect(await EditingSessionTests.writeRequests(fakeWorker).isEmpty);

        let savedLink = try await deploymentStore.saveLink(EditingSessionTests.sampleDraft, editing: nil, sessionID: sessionID, isPurchased: true);

        #expect(savedLink.id == "lnk_9");
        #expect(await EditingSessionTests.writeRequests(fakeWorker).count == 1);

        let demoStore = DeploymentStore();

        demoStore.persistsWorkers = false;
        demoStore.startDemo();

        #expect(demoStore.allowsEditing(for: demoStore.sessionID, isPurchased: false, permission: .manageWorker));
    }

    ///
    /// Editing Session Tests - Role is checked at submit.
    ///
    /// A Viewer can't change links, and an Editor can't manage the Worker,
    /// even from a form that is already open.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func roleIsCheckedAtSubmit() async throws {
        let viewerWorker = FakeWorkerTransport(answers: EditingSessionTests.databaseAnswers(role: "viewer"));
        let viewerStore = await EditingSessionTests.openWorker(FakeWorkerTransport.credentials, workers: [FakeWorkerTransport.credentials], transport: viewerWorker.transport);
        let editorWorker = FakeWorkerTransport(answers: EditingSessionTests.databaseAnswers(role: "editor"));
        let editorStore = await EditingSessionTests.openWorker(FakeWorkerTransport.credentials, workers: [FakeWorkerTransport.credentials], transport: editorWorker.transport);

        await #expect(throws: DeploymentEditingError.forbiddenRole) {
            _ = try await viewerStore.saveLink(EditingSessionTests.sampleDraft, editing: nil, sessionID: viewerStore.sessionID, isPurchased: true);
        };

        await #expect(throws: DeploymentEditingError.forbiddenRole) {
            _ = try await editorStore.updateSettings(.rootPage(false), sessionID: editorStore.sessionID, isPurchased: true);
        };

        #expect(await EditingSessionTests.writeRequests(viewerWorker).isEmpty);
        #expect(await EditingSessionTests.writeRequests(editorWorker).isEmpty);
    }

    ///
    /// Editing Session Tests - Tracker delete reloads after a conflict.
    ///
    /// A delete sent with an old version fails with a conflict; reloading
    /// gets the new version, the retry succeeds, and a tracker that is gone
    /// reads as gone.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func trackerDeleteReloadsAfterConflict() async throws {
        let deploymentStore = DeploymentStore();

        deploymentStore.persistsWorkers = false;
        deploymentStore.startDemo();

        let sessionID = deploymentStore.sessionID;
        let editor = try #require(deploymentStore.editor);
        let staleTracker = try #require(try await editor.trackers().first);
        var draft = TrackerDraft(tracker: staleTracker);

        draft.name = "renamed-elsewhere";

        _ = try await deploymentStore.saveTracker(draft, sessionID: sessionID, isPurchased: false);

        await #expect(throws: DeploymentEditingError.conflict(.tracker)) {
            try await deploymentStore.deleteTracker(staleTracker, sessionID: sessionID, isPurchased: false);
        };

        guard case .latest(let latestTracker) = await deploymentStore.reloadTracker(id: staleTracker.id, sessionID: sessionID) else {
            Issue.record("The tracker should still be there.");

            return;
        }

        #expect(latestTracker.etag != staleTracker.etag);

        try await deploymentStore.deleteTracker(latestTracker, sessionID: sessionID, isPurchased: false);

        #expect(await deploymentStore.reloadTracker(id: staleTracker.id, sessionID: sessionID) == .gone);
    }

    ///
    /// Editing Session Tests - Tracker 412 from a Worker.
    ///
    /// A Worker's 412 on DELETE is a conflict, and the reload returns the
    /// tracker's new version for the retry.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func trackerPreconditionFailedFromWorker() async throws {
        let latestTrackers = "{\"trackers\": [{\"id\": \"trk_1\", \"etag\": \"t2\", \"name\": \"site\", \"type\": \"ga4\", \"measurement_id\": \"G-SAMPLE\", \"api_secret\": {\"set\": true}}]}";
        let fakeWorker = FakeWorkerTransport(answers: EditingSessionTests.databaseAnswers(role: "admin", extra: [
            "DELETE /__bsl/v2/trackers/trk_1": FakeWorkerAnswer(statusCode: 412, body: "{\"error\":\"precondition_failed\"}"),
            "GET /__bsl/v2/trackers": FakeWorkerAnswer(statusCode: 200, body: latestTrackers),
        ]));
        let deploymentStore = await EditingSessionTests.openWorker(FakeWorkerTransport.credentials, workers: [FakeWorkerTransport.credentials], transport: fakeWorker.transport);
        let sessionID = deploymentStore.sessionID;
        let staleTracker = DeploymentTracker(id: "trk_1", etag: "t1", name: "site", rawType: TrackerType.ga4.rawValue, plainValues: [:], storedValues: [:]);

        await #expect(throws: DeploymentEditingError.conflict(.tracker)) {
            try await deploymentStore.deleteTracker(staleTracker, sessionID: sessionID, isPurchased: true);
        };

        let deleteRequest = try #require(await EditingSessionTests.writeRequests(fakeWorker).first);

        #expect(deleteRequest.value(forHTTPHeaderField: "If-Match") == "\"t1\"");

        guard case .latest(let latestTracker) = await deploymentStore.reloadTracker(id: "trk_1", sessionID: sessionID) else {
            Issue.record("The tracker should still be there.");

            return;
        }

        #expect(latestTracker.etag == "t2");
    }

    ///
    /// Editing Session Tests - Re-scan keeps a later switch.
    ///
    /// When the person opens the demo while a re-scanned key is being
    /// checked, the key is still saved for its Worker, and the demo stays
    /// open.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func rescanKeepsLaterSwitch() async throws {
        let fakeWorker = FakeWorkerTransport(answers: EditingSessionTests.databaseAnswers(role: "admin"));
        let keyChangedWorker = FakeWorkerTransport(answers: [
            "GET /__bsl/links": FakeWorkerAnswer(statusCode: 401, body: "{\"error\":\"unauthorized\",\"reason\":\"key_changed\"}"),
        ]);
        let deploymentStore = await EditingSessionTests.openWorker(FakeWorkerTransport.credentials, workers: [FakeWorkerTransport.credentials], transport: keyChangedWorker.transport);
        let rescannedLink = AddWorkerLink(deploymentAddress: "example.com", username: "jane-laptop", accessKey: "bsl_Sample0nlyNotARealKey_new");

        #expect(deploymentStore.isKeyChanged);

        deploymentStore.transport = { request in
            await MainActor.run {
                deploymentStore.showDemo();
            };

            return await fakeWorker.handle(request);
        };

        try await deploymentStore.replaceAccessKey(with: rescannedLink);

        #expect(deploymentStore.isDemo);
        #expect(deploymentStore.workers.count == 1);
        #expect(deploymentStore.workers.first?.username == "jane-laptop");
        #expect(deploymentStore.workers.first?.accessKey == "bsl_Sample0nlyNotARealKey_new");
    }

    ///
    /// Editing Session Tests - Re-scan updates the open Worker.
    ///
    /// When the same Worker is still open, it switches to the new key and
    /// the key changed state clears.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func rescanUpdatesOpenWorker() async throws {
        let fakeWorker = FakeWorkerTransport(answers: EditingSessionTests.databaseAnswers(role: "admin"));
        let keyChangedWorker = FakeWorkerTransport(answers: [
            "GET /__bsl/links": FakeWorkerAnswer(statusCode: 401, body: "{\"error\":\"unauthorized\",\"reason\":\"key_changed\"}"),
        ]);
        let deploymentStore = await EditingSessionTests.openWorker(FakeWorkerTransport.credentials, workers: [FakeWorkerTransport.credentials], transport: keyChangedWorker.transport);
        let rescannedLink = AddWorkerLink(deploymentAddress: "example.com", username: "jane-laptop", accessKey: "bsl_Sample0nlyNotARealKey_new");

        deploymentStore.transport = fakeWorker.transport;

        try await deploymentStore.replaceAccessKey(with: rescannedLink);

        #expect(deploymentStore.selectedWorkerID == FakeWorkerTransport.credentials.id);
        #expect(deploymentStore.selectedWorkerUsername == "jane-laptop");
        #expect(!deploymentStore.isKeyChanged);
        #expect(deploymentStore.canManageWorker);
    }

    ///
    /// Editing Session Tests - Re-scan doesn't restore a removed Worker.
    ///
    /// A Worker removed while its new key was being checked stays removed.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func rescanDoesNotRestoreRemovedWorker() async throws {
        let fakeWorker = FakeWorkerTransport(answers: EditingSessionTests.databaseAnswers(role: "admin"));
        let deploymentStore = await EditingSessionTests.openWorker(FakeWorkerTransport.credentials, workers: [FakeWorkerTransport.credentials], transport: fakeWorker.transport);
        let rescannedLink = AddWorkerLink(deploymentAddress: "example.com", username: "jane-laptop", accessKey: "bsl_Sample0nlyNotARealKey_new");

        deploymentStore.transport = { request in
            await MainActor.run {
                deploymentStore.removeWorker(FakeWorkerTransport.credentials.id);
            };

            return await fakeWorker.handle(request);
        };

        try await deploymentStore.replaceAccessKey(with: rescannedLink);

        #expect(deploymentStore.workers.isEmpty);
        #expect(deploymentStore.hasNoWorker);
    }

    ///
    /// Editing Session Tests - Re-scan keeps newer credentials.
    ///
    /// When another re-scan (or removing and adding the Worker again) saves
    /// newer credentials while this key is being checked, the newer ones
    /// stay.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func rescanKeepsNewerCredentials() async throws {
        let fakeWorker = FakeWorkerTransport(answers: EditingSessionTests.databaseAnswers(role: "admin"));
        let keyChangedWorker = FakeWorkerTransport(answers: [
            "GET /__bsl/links": FakeWorkerAnswer(statusCode: 401, body: "{\"error\":\"unauthorized\",\"reason\":\"key_changed\"}"),
        ]);
        let deploymentStore = await EditingSessionTests.openWorker(FakeWorkerTransport.credentials, workers: [FakeWorkerTransport.credentials], transport: keyChangedWorker.transport);
        let rescannedLink = AddWorkerLink(deploymentAddress: "example.com", username: "jane-laptop", accessKey: "bsl_Sample0nlyNotARealKey_older");
        let newerCredentials = DeploymentCredentials(deploymentURL: FakeWorkerTransport.credentials.deploymentURL, username: "jane-desktop", accessKey: "bsl_Sample0nlyNotARealKey_newer");

        deploymentStore.transport = { request in
            await MainActor.run {
                if deploymentStore.workers.first?.username != "jane-desktop" {
                    deploymentStore.loadScreenshotScene(workers: [newerCredentials], selectedWorker: newerCredentials, response: DemoDeploymentService.response(links: []));
                }
            };

            return await fakeWorker.handle(request);
        };

        try await deploymentStore.replaceAccessKey(with: rescannedLink);

        #expect(deploymentStore.workers == [newerCredentials]);
        #expect(deploymentStore.selectedWorkerUsername == "jane-desktop");
    }

    ///
    /// Editing Session Tests - Self-revoke during a Worker switch.
    ///
    /// When another window opens a different Worker while this device's own
    /// token is being revoked, the dead entry is still removed and the
    /// other Worker stays open.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func selfRevokeDuringWorkerSwitch() async throws {
        let fakeWorker = FakeWorkerTransport(answers: EditingSessionTests.databaseAnswers(role: "admin", extra: [
            "DELETE /__bsl/v2/tokens/tok_me": FakeWorkerAnswer(statusCode: 204, body: ""),
        ]));
        let workers = [FakeWorkerTransport.credentials, EditingSessionTests.otherCredentials];
        let deploymentStore = await EditingSessionTests.openWorker(FakeWorkerTransport.credentials, workers: workers, transport: fakeWorker.transport);
        let ownToken = DeploymentAccessToken(id: "tok_me", name: "jane-phone", role: .admin, lastUsedOn: nil);
        let sessionID = deploymentStore.sessionID;

        deploymentStore.transport = { request in
            if request.httpMethod == "DELETE" {
                await MainActor.run {
                    deploymentStore.selectWorker(EditingSessionTests.otherCredentials.id);
                };
            }

            return await fakeWorker.handle(request);
        };

        let didSignOut = try await deploymentStore.revokeAccessToken(ownToken, sessionID: sessionID, isPurchased: true);

        #expect(didSignOut);
        #expect(deploymentStore.workers == [EditingSessionTests.otherCredentials]);
        #expect(deploymentStore.selectedWorkerID == EditingSessionTests.otherCredentials.id);
    }

    ///
    /// Editing Session Tests - Self-revoke keeps replaced credentials.
    ///
    /// When the Worker's saved key was replaced while the old token was
    /// being revoked, the newer entry stays.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func selfRevokeKeepsReplacedCredentials() async throws {
        let fakeWorker = FakeWorkerTransport(answers: EditingSessionTests.databaseAnswers(role: "admin", extra: [
            "DELETE /__bsl/v2/tokens/tok_me": FakeWorkerAnswer(statusCode: 204, body: ""),
        ]));
        let deploymentStore = await EditingSessionTests.openWorker(FakeWorkerTransport.credentials, workers: [FakeWorkerTransport.credentials], transport: fakeWorker.transport);
        let ownToken = DeploymentAccessToken(id: "tok_me", name: "jane-phone", role: .admin, lastUsedOn: nil);
        let newerCredentials = DeploymentCredentials(deploymentURL: FakeWorkerTransport.credentials.deploymentURL, username: "jane-desktop", accessKey: "bsl_Sample0nlyNotARealKey_newer");
        let sessionID = deploymentStore.sessionID;

        deploymentStore.transport = { request in
            if request.httpMethod == "DELETE" {
                await MainActor.run {
                    deploymentStore.loadScreenshotScene(workers: [newerCredentials], selectedWorker: newerCredentials, response: DemoDeploymentService.response(links: []));
                };
            }

            return await fakeWorker.handle(request);
        };

        let didSignOut = try await deploymentStore.revokeAccessToken(ownToken, sessionID: sessionID, isPurchased: true);

        #expect(!didSignOut);
        #expect(deploymentStore.workers == [newerCredentials]);
        #expect(deploymentStore.selectedWorkerID == newerCredentials.id);
    }

    ///
    /// Editing Session Tests - Offline and changed key block saving.
    ///
    /// While the Worker is offline or its key changed, New Link is off and
    /// Save sends nothing, but an open form stays open with a reason. A good
    /// refresh turns saving back on.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func offlineAndKeyChangedBlockSaving() async throws {
        let fakeWorker = FakeWorkerTransport(answers: EditingSessionTests.databaseAnswers(role: "editor"));
        let keyChangedWorker = FakeWorkerTransport(answers: [
            "GET /__bsl/links": FakeWorkerAnswer(statusCode: 401, body: "{\"error\":\"unauthorized\",\"reason\":\"key_changed\"}"),
        ]);
        let deploymentStore = await EditingSessionTests.openWorker(FakeWorkerTransport.credentials, workers: [FakeWorkerTransport.credentials], transport: fakeWorker.transport);
        let sessionID = deploymentStore.sessionID;

        #expect(deploymentStore.canEdit(.editLinks, isPurchased: true));
        #expect(deploymentStore.editingUnreachableMessage == nil);

        deploymentStore.transport = FakeWorkerTransport.offlineTransport;

        await deploymentStore.refresh();

        #expect(deploymentStore.isOffline);
        #expect(!deploymentStore.canEdit(.editLinks, isPurchased: true));
        #expect(deploymentStore.allowsEditing(for: sessionID, isPurchased: true, permission: .editLinks));
        #expect(deploymentStore.editingUnreachableMessage == "Changes can't be saved right now. You're offline. Check your connection and try again.");

        await #expect(throws: DeploymentEditingError.connectionFailed(.notConnectedToInternet)) {
            _ = try await deploymentStore.saveLink(EditingSessionTests.sampleDraft, editing: nil, sessionID: sessionID, isPurchased: true);
        };

        deploymentStore.transport = keyChangedWorker.transport;

        await deploymentStore.refresh();

        #expect(deploymentStore.isKeyChanged);
        #expect(!deploymentStore.canEdit(.editLinks, isPurchased: true));
        #expect(deploymentStore.allowsEditing(for: sessionID, isPurchased: true, permission: .editLinks));

        await #expect(throws: DeploymentEditingError.keyChanged) {
            _ = try await deploymentStore.saveLink(EditingSessionTests.sampleDraft, editing: nil, sessionID: sessionID, isPurchased: true);
        };

        #expect(await EditingSessionTests.writeRequests(fakeWorker).isEmpty);
        #expect(await EditingSessionTests.writeRequests(keyChangedWorker).isEmpty);

        deploymentStore.transport = fakeWorker.transport;

        await deploymentStore.refresh();

        #expect(deploymentStore.canEdit(.editLinks, isPurchased: true));
        #expect(deploymentStore.editingUnreachableMessage == nil);
    }

    ///
    /// Editing Session Tests - Unavailable Worker keeps the form.
    ///
    /// When the v1 links load but v2 answers schema_outdated, the last known
    /// mode and role stay, an open form may stay open (keeping its draft)
    /// with Save off and a reason, and nothing is sent. When the Worker
    /// answers again, saving comes back in the same session.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func unavailableWorkerKeepsForm() async throws {
        let healthyWorker = FakeWorkerTransport(answers: EditingSessionTests.databaseAnswers(role: "editor"));
        let updatingWorker = FakeWorkerTransport(answers: [
            "GET /__bsl/links": FakeWorkerAnswer(statusCode: 200, body: FakeWorkerTransport.v1Body(mode: "database", apiV2: true)),
            "GET /__bsl/v2/session": FakeWorkerAnswer(statusCode: 503, body: "{\"error\":\"schema_outdated\"}"),
        ]);
        let deploymentStore = await EditingSessionTests.openWorker(FakeWorkerTransport.credentials, workers: [FakeWorkerTransport.credentials], transport: healthyWorker.transport);
        let sessionID = deploymentStore.sessionID;

        deploymentStore.transport = updatingWorker.transport;

        await deploymentStore.refresh();

        #expect(deploymentStore.sessionID == sessionID);
        #expect(deploymentStore.workerUnavailableReason == .outdatedWorker);
        #expect(deploymentStore.role == .editor);
        #expect(deploymentStore.isDatabaseMode);
        #expect(deploymentStore.allowsEditing(for: sessionID, isPurchased: true, permission: .editLinks));
        #expect(!deploymentStore.canEdit(.editLinks, isPurchased: true));
        #expect(deploymentStore.editingUnreachableReason == .outdatedWorker);
        #expect(deploymentStore.editingUnreachableMessage == "Changes can't be saved right now. Update this Worker to manage it from the app.");

        await #expect(throws: DeploymentEditingError.outdatedWorker) {
            _ = try await deploymentStore.saveLink(EditingSessionTests.sampleDraft, editing: nil, sessionID: sessionID, isPurchased: true);
        };

        #expect(await EditingSessionTests.writeRequests(updatingWorker).isEmpty);

        deploymentStore.transport = healthyWorker.transport;

        await deploymentStore.refresh();

        #expect(deploymentStore.sessionID == sessionID);
        #expect(deploymentStore.workerUnavailableReason == nil);
        #expect(deploymentStore.editingUnreachableReason == nil);
        #expect(deploymentStore.canEdit(.editLinks, isPurchased: true));
    }

    ///
    /// Editing Session Tests - Verified changes still close forms.
    ///
    /// A successful answer that says Config mode (from v1 or from the v2
    /// session), or a lower role, still closes an open form.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func verifiedChangesStillCloseForms() async {
        let editorWorker = FakeWorkerTransport(answers: EditingSessionTests.databaseAnswers(role: "editor"));
        let v1ConfigWorker = FakeWorkerTransport(answers: [
            "GET /__bsl/links": FakeWorkerAnswer(statusCode: 200, body: FakeWorkerTransport.v1Body(mode: nil, apiV2: nil)),
        ]);
        let v2ConfigWorker = FakeWorkerTransport(answers: [
            "GET /__bsl/links": FakeWorkerAnswer(statusCode: 200, body: FakeWorkerTransport.v1Body(mode: "config", apiV2: true)),
            "GET /__bsl/v2/session": FakeWorkerAnswer(statusCode: 200, body: FakeWorkerTransport.sessionBody(mode: "config", role: "admin")),
        ]);
        let viewerWorker = FakeWorkerTransport(answers: EditingSessionTests.databaseAnswers(role: "viewer"));

        for verifiedWorker in [v1ConfigWorker, v2ConfigWorker, viewerWorker] {
            let deploymentStore = await EditingSessionTests.openWorker(FakeWorkerTransport.credentials, workers: [FakeWorkerTransport.credentials], transport: editorWorker.transport);
            let sessionID = deploymentStore.sessionID;

            #expect(deploymentStore.allowsEditing(for: sessionID, isPurchased: true, permission: .editLinks));

            deploymentStore.transport = verifiedWorker.transport;

            await deploymentStore.refresh();

            #expect(deploymentStore.workerUnavailableReason == nil);
            #expect(!deploymentStore.allowsEditing(for: sessionID, isPurchased: true, permission: .editLinks));
            #expect(!deploymentStore.canEdit(.editLinks, isPurchased: true));
        }
    }

    ///
    /// Editing Session Tests - Verified downgrade with failed links.
    ///
    /// A cached Admin session; then v1 succeeds, the v2 session says
    /// Viewer, and the v2 links read fails. The verified Viewer role
    /// applies: forms close, Admin screens go, New Link is off, and the
    /// links read is marked unavailable.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func verifiedDowngradeWithFailedLinks() async {
        let adminWorker = FakeWorkerTransport(answers: EditingSessionTests.databaseAnswers(role: "admin"));
        let downgradedWorker = FakeWorkerTransport(answers: EditingSessionTests.databaseAnswers(role: "viewer", extra: [
            "GET /__bsl/v2/links": FakeWorkerAnswer(statusCode: 503, body: "{\"error\":\"unavailable\"}"),
        ]));
        let deploymentStore = await EditingSessionTests.openWorker(FakeWorkerTransport.credentials, workers: [FakeWorkerTransport.credentials], transport: adminWorker.transport);
        let sessionID = deploymentStore.sessionID;

        #expect(deploymentStore.hasAdminRole);
        #expect(deploymentStore.allowsEditing(for: sessionID, isPurchased: true, permission: .editLinks));

        deploymentStore.transport = downgradedWorker.transport;

        await deploymentStore.refresh();

        #expect(deploymentStore.sessionID == sessionID);
        #expect(deploymentStore.role == .viewer);
        #expect(!deploymentStore.hasAdminRole);
        #expect(!deploymentStore.allowsEditing(for: sessionID, isPurchased: true, permission: .editLinks));
        #expect(!deploymentStore.allowsEditing(for: sessionID, isPurchased: true, permission: .manageWorker));
        #expect(!deploymentStore.canEdit(.editLinks, isPurchased: true));
        #expect(deploymentStore.linksUnavailableReason != nil);
        #expect(deploymentStore.workerUnavailableReason == nil);
        #expect(deploymentStore.links.count == 1);
    }

    ///
    /// Editing Session Tests - Verified upgrade with failed links.
    ///
    /// A cached Editor session; then the v2 session says Admin and the v2
    /// links read fails. The verified Admin role applies (Admin screens
    /// appear and Admin forms may stay open), but changes are blocked until
    /// the links load again.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func verifiedUpgradeWithFailedLinks() async {
        let editorWorker = FakeWorkerTransport(answers: EditingSessionTests.databaseAnswers(role: "editor"));
        let upgradedWorker = FakeWorkerTransport(answers: EditingSessionTests.databaseAnswers(role: "admin", extra: [
            "GET /__bsl/v2/links": FakeWorkerAnswer(statusCode: 503, body: "{\"error\":\"unavailable\"}"),
        ]));
        let healthyAdminWorker = FakeWorkerTransport(answers: EditingSessionTests.databaseAnswers(role: "admin"));
        let deploymentStore = await EditingSessionTests.openWorker(FakeWorkerTransport.credentials, workers: [FakeWorkerTransport.credentials], transport: editorWorker.transport);
        let sessionID = deploymentStore.sessionID;

        #expect(!deploymentStore.hasAdminRole);

        deploymentStore.transport = upgradedWorker.transport;

        await deploymentStore.refresh();

        #expect(deploymentStore.role == .admin);
        #expect(deploymentStore.hasAdminRole);
        #expect(deploymentStore.allowsEditing(for: sessionID, isPurchased: true, permission: .manageWorker));
        #expect(!deploymentStore.canEdit(.manageWorker, isPurchased: true));
        #expect(deploymentStore.linksUnavailableReason != nil);
        #expect(deploymentStore.editingUnreachableMessage != nil);

        deploymentStore.transport = healthyAdminWorker.transport;

        await deploymentStore.refresh();

        #expect(deploymentStore.linksUnavailableReason == nil);
        #expect(deploymentStore.canEdit(.manageWorker, isPurchased: true));
    }

    ///
    /// Editing Session Tests - Verified Config from v1 with failed v2.
    ///
    /// When v1 says Config mode and the v2 session then fails, the verified
    /// Config answer stands: forms close and the access is cleared.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func verifiedConfigFromV1WithFailedV2() async {
        let editorWorker = FakeWorkerTransport(answers: EditingSessionTests.databaseAnswers(role: "editor"));
        let configWorker = FakeWorkerTransport(answers: [
            "GET /__bsl/links": FakeWorkerAnswer(statusCode: 200, body: FakeWorkerTransport.v1Body(mode: "config", apiV2: true)),
            "GET /__bsl/v2/session": FakeWorkerAnswer(statusCode: 503, body: "{\"error\":\"schema_outdated\"}"),
        ]);
        let deploymentStore = await EditingSessionTests.openWorker(FakeWorkerTransport.credentials, workers: [FakeWorkerTransport.credentials], transport: editorWorker.transport);
        let sessionID = deploymentStore.sessionID;

        deploymentStore.transport = configWorker.transport;

        await deploymentStore.refresh();

        #expect(deploymentStore.access == nil);
        #expect(!deploymentStore.isDatabaseMode);
        #expect(deploymentStore.workerUnavailableReason == nil);
        #expect(!deploymentStore.allowsEditing(for: sessionID, isPurchased: true, permission: .editLinks));
        #expect(!deploymentStore.canEdit(.editLinks, isPurchased: true));
    }

    ///
    /// Editing Session Tests - New Link menu state.
    ///
    /// New Link is on for the demo (no purchase needed) and for an Editor
    /// with the purchase; off for Config mode, without the purchase, and
    /// for a Viewer. It matches what Save would allow.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func newLinkMenuState() async {
        let demoStore = DeploymentStore();

        demoStore.persistsWorkers = false;
        demoStore.startDemo();

        let configWorker = FakeWorkerTransport(answers: [
            "GET /__bsl/links": FakeWorkerAnswer(statusCode: 200, body: FakeWorkerTransport.v1Body(mode: nil, apiV2: nil)),
        ]);
        let configStore = await EditingSessionTests.openWorker(FakeWorkerTransport.credentials, workers: [FakeWorkerTransport.credentials], transport: configWorker.transport);
        let editorWorker = FakeWorkerTransport(answers: EditingSessionTests.databaseAnswers(role: "editor"));
        let editorStore = await EditingSessionTests.openWorker(FakeWorkerTransport.credentials, workers: [FakeWorkerTransport.credentials], transport: editorWorker.transport);
        let viewerWorker = FakeWorkerTransport(answers: EditingSessionTests.databaseAnswers(role: "viewer"));
        let viewerStore = await EditingSessionTests.openWorker(FakeWorkerTransport.credentials, workers: [FakeWorkerTransport.credentials], transport: viewerWorker.transport);

        #expect(demoStore.canEdit(.editLinks, isPurchased: false));
        #expect(!configStore.canEdit(.editLinks, isPurchased: true));
        #expect(!editorStore.canEdit(.editLinks, isPurchased: false));
        #expect(editorStore.canEdit(.editLinks, isPurchased: true));
        #expect(!viewerStore.canEdit(.editLinks, isPurchased: true));

        for deploymentStore in [demoStore, configStore, editorStore, viewerStore] {
            for isPurchased in [false, true] {
                let menuState = deploymentStore.canEdit(.editLinks, isPurchased: isPurchased);
                let submitState = deploymentStore.allowsEditing(for: deploymentStore.sessionID, isPurchased: isPurchased, permission: .editLinks);

                #expect(menuState == submitState);
            }
        }
    }

    ///
    /// Editing Session Tests - Revoking this device's token signs out.
    ///
    /// Revoking another token keeps the Worker; revoking the token this
    /// device uses takes the Worker off this device.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func revokingOwnTokenSignsOut() async throws {
        let fakeWorker = FakeWorkerTransport(answers: EditingSessionTests.databaseAnswers(role: "admin", extra: [
            "DELETE /__bsl/v2/tokens/tok_other": FakeWorkerAnswer(statusCode: 204, body: ""),
            "DELETE /__bsl/v2/tokens/tok_me": FakeWorkerAnswer(statusCode: 204, body: ""),
        ]));
        let deploymentStore = await EditingSessionTests.openWorker(FakeWorkerTransport.credentials, workers: [FakeWorkerTransport.credentials], transport: fakeWorker.transport);
        let otherToken = DeploymentAccessToken(id: "tok_other", name: "sample-tablet", role: .editor, lastUsedOn: nil);
        let ownToken = DeploymentAccessToken(id: "tok_me", name: "jane-phone", role: .admin, lastUsedOn: nil);

        #expect(!deploymentStore.isThisDevice(otherToken));
        #expect(deploymentStore.isThisDevice(ownToken));

        let didSignOutForOther = try await deploymentStore.revokeAccessToken(otherToken, sessionID: deploymentStore.sessionID, isPurchased: true);

        #expect(!didSignOutForOther);
        #expect(deploymentStore.selectedWorkerID == FakeWorkerTransport.credentials.id);

        let didSignOutForOwn = try await deploymentStore.revokeAccessToken(ownToken, sessionID: deploymentStore.sessionID, isPurchased: true);

        #expect(didSignOutForOwn);
        #expect(deploymentStore.workers.isEmpty);
        #expect(deploymentStore.hasNoWorker);
    }
}
