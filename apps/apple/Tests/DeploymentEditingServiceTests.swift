import Foundation;
import Testing;

@testable import BSL;

///
/// Deployment Editing Service Tests.
///
/// Covers mode detection, the v2 request shapes, and how every Worker answer
/// is turned into the message the app shows. A fake transport stands in for
/// the Worker; nothing touches the network.
///
/// - Since: UNRELEASED
///
internal struct DeploymentEditingServiceTests {
    ///
    /// Deployment Editing Service Tests - Config mode never calls v2.
    ///
    /// A Worker without api_v2 gets only the v1 request, and editing stays
    /// off without a notice.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func configModeNeverCallsV2() async throws {
        let fakeWorker = FakeWorkerTransport(answers: [
            "GET /__bsl/links": FakeWorkerAnswer(statusCode: 200, body: FakeWorkerTransport.v1Body(mode: nil, apiV2: nil)),
        ]);
        let client = DeploymentAPIClient(credentials: FakeWorkerTransport.credentials, transport: fakeWorker.transport);
        let load = try await client.loadWorker();
        let requests = await fakeWorker.requests;

        #expect(load.access == nil);
        #expect(load.editingNotice == nil);
        #expect(load.response.links.count == 1);
        #expect(requests.count == 1);
        #expect(requests.allSatisfy { request in !(request.url.map { url in url.path() } ?? "").contains("/v2/") });
    }

    ///
    /// Deployment Editing Service Tests - Database mode loads v2 links.
    ///
    /// With api_v2, the session and v2 links follow, and the links carry
    /// IDs, ETags, and seven-day clicks.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func databaseModeLoadsV2Links() async throws {
        let fakeWorker = FakeWorkerTransport(answers: [
            "GET /__bsl/links": FakeWorkerAnswer(statusCode: 200, body: FakeWorkerTransport.v1Body(mode: "database", apiV2: true)),
            "GET /__bsl/v2/session": FakeWorkerAnswer(statusCode: 200, body: FakeWorkerTransport.sessionBody(mode: "database", role: "editor")),
            "GET /__bsl/v2/links": FakeWorkerAnswer(statusCode: 200, body: FakeWorkerTransport.v2LinksBody),
        ]);
        let client = DeploymentAPIClient(credentials: FakeWorkerTransport.credentials, transport: fakeWorker.transport);
        let load = try await client.loadWorker();
        let access = try #require(load.access);
        let firstLink = try #require(load.response.links.first);

        #expect(access.mode == .database);
        #expect(access.role == .editor);
        #expect(access.tokenName == "jane-phone");
        #expect(load.response.links.count == 2);
        #expect(firstLink.id == "lnk_1");
        #expect(firstLink.etag == "e1");
        #expect(firstLink.clicksSevenDays == 12);
        #expect(firstLink.isEditable);
    }

    ///
    /// Deployment Editing Service Tests - Older database worker.
    ///
    /// A Database-mode Worker that doesn't answer v2 keeps its links and
    /// says to update the Worker.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func olderDatabaseWorkerAsksForUpdate() async throws {
        let fakeWorker = FakeWorkerTransport(answers: [
            "GET /__bsl/links": FakeWorkerAnswer(statusCode: 200, body: FakeWorkerTransport.v1Body(mode: "database", apiV2: nil)),
        ]);
        let client = DeploymentAPIClient(credentials: FakeWorkerTransport.credentials, transport: fakeWorker.transport);
        let load = try await client.loadWorker();

        #expect(load.access == nil);
        #expect(load.editingNotice == "Update this Worker to manage it from the app.");
        #expect(load.response.links.count == 1);
    }

    ///
    /// Deployment Editing Service Tests - Key changed on v1.
    ///
    /// A 401 with reason key_changed is reported as a changed key, and any
    /// other 401 keeps the existing message.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func keyChangedIsReported() async throws {
        let keyChangedWorker = FakeWorkerTransport(answers: [
            "GET /__bsl/links": FakeWorkerAnswer(statusCode: 401, body: "{\"error\":\"unauthorized\",\"reason\":\"key_changed\"}"),
        ]);
        let wrongKeyWorker = FakeWorkerTransport(answers: [
            "GET /__bsl/links": FakeWorkerAnswer(statusCode: 401, body: "{\"error\":\"unauthorized\",\"reason\":\"invalid_credentials\"}"),
        ]);

        await #expect(throws: DeploymentLinksServiceError.keyChanged) {
            _ = try await DeploymentAPIClient(credentials: FakeWorkerTransport.credentials, transport: keyChangedWorker.transport).loadWorker();
        };

        await #expect(throws: DeploymentLinksServiceError.invalidCredentials) {
            _ = try await DeploymentAPIClient(credentials: FakeWorkerTransport.credentials, transport: wrongKeyWorker.transport).loadWorker();
        };
    }

    ///
    /// Deployment Editing Service Tests - Update sends If-Match.
    ///
    /// A link change is a PATCH with a quoted strong ETag and a JSON body
    /// holding the normalized fields.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func updateSendsIfMatchAndBody() async throws {
        let linkBody = "{\"link\": { \"id\": \"lnk_1\", \"shortcode\": \"/docs\", \"http_response\": 301, \"redirect_url\": \"https://docs.example.org/new\", \"branded_url\": \"https://example.com/docs\", \"etag\": \"e9\" }}";
        let fakeWorker = FakeWorkerTransport(answers: [
            "PATCH /__bsl/v2/links/lnk_1": FakeWorkerAnswer(statusCode: 200, body: linkBody),
        ]);
        let client = DeploymentAPIClient(credentials: FakeWorkerTransport.credentials, transport: fakeWorker.transport);
        var draft = LinkDraft();

        draft.shortcode = "docs";
        draft.redirectURL = " https://docs.example.org/new ";
        draft.httpResponse = 301;

        let savedLink = try await client.updateLink(id: "lnk_1", etag: "e1", draft: draft);
        let request = try #require(await fakeWorker.requests.first);
        let bodyData = try #require(request.httpBody);
        let body = try #require(try JSONSerialization.jsonObject(with: bodyData) as? [String: Any]);

        #expect(savedLink.etag == "e9");
        #expect(request.httpMethod == "PATCH");
        #expect(request.value(forHTTPHeaderField: "If-Match") == "\"e1\"");
        #expect(request.value(forHTTPHeaderField: "Content-Type") == "application/json");
        #expect(request.value(forHTTPHeaderField: "Authorization") == FakeWorkerTransport.credentials.authorizationHeaderValue);
        #expect(body["shortcode"] as? String == "/docs");
        #expect(body["redirect_url"] as? String == "https://docs.example.org/new");
        #expect(body["http_response"] as? Int == 301);
    }

    ///
    /// Deployment Editing Service Tests - Revoke sends no If-Match.
    ///
    /// Revoking an access token is a DELETE without If-Match, and a token
    /// that is already gone counts as revoked.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func revokeSendsNoIfMatch() async throws {
        let fakeWorker = FakeWorkerTransport(answers: [
            "DELETE /__bsl/v2/tokens/tok_1": FakeWorkerAnswer(statusCode: 204, body: ""),
            "DELETE /__bsl/v2/tokens/tok_gone": FakeWorkerAnswer(statusCode: 404, body: "{\"error\":\"not_found\"}"),
        ]);
        let client = DeploymentAPIClient(credentials: FakeWorkerTransport.credentials, transport: fakeWorker.transport);

        try await client.revokeAccessToken(id: "tok_1");
        try await client.revokeAccessToken(id: "tok_gone");

        let request = try #require(await fakeWorker.requests.first);

        #expect(request.httpMethod == "DELETE");
        #expect(request.value(forHTTPHeaderField: "If-Match") == nil);
    }

    ///
    /// Deployment Editing Service Tests - Clicks request.
    ///
    /// Clicks are read with the range as days, and decode into buckets.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func clicksRequestUsesDays() async throws {
        let clicksBody = "{\"link_id\": \"lnk_1\", \"days\": 7, \"total\": 5, \"buckets\": [{\"day\": \"2026-12-06\", \"clicks\": 2}, {\"day\": \"2026-12-07\", \"clicks\": 3}]}";
        let fakeWorker = FakeWorkerTransport(answers: [
            "GET /__bsl/v2/links/lnk_1/clicks": FakeWorkerAnswer(statusCode: 200, body: clicksBody),
        ]);
        let client = DeploymentAPIClient(credentials: FakeWorkerTransport.credentials, transport: fakeWorker.transport);
        let clicks = try await client.clicks(linkID: "lnk_1", range: .sevenDays);
        let request = try #require(await fakeWorker.requests.first);
        let query = try #require(request.url.flatMap { url in url.query() });

        #expect(query == "days=7");
        #expect(clicks.total == 5);
        #expect(clicks.totalLabel == "5 clicks");
        #expect(clicks.buckets.map { bucket in bucket.clicks } == [2, 3]);
    }

    ///
    /// Deployment Editing Service Tests - Maps status codes.
    ///
    /// Each Worker answer maps to the error the app shows.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func mapsStatusCodes() {
        let json = "application/json";

        #expect(DeploymentAPIClient.error(statusCode: 412, data: Data(), contentType: json, isMitigated: false, item: .link) == .conflict(.link));
        #expect(DeploymentAPIClient.error(statusCode: 404, data: Data("{\"error\":\"not_found\"}".utf8), contentType: json, isMitigated: false, item: .tracker) == .removed(.tracker));
        #expect(DeploymentAPIClient.error(statusCode: 404, data: Data("{\"error\":\"route_not_found\"}".utf8), contentType: json, isMitigated: false, item: .link) == .outdatedWorker);
        #expect(DeploymentAPIClient.error(statusCode: 409, data: Data("{\"error\":\"content_writes_paused\",\"reason\":\"disable\"}".utf8), contentType: json, isMitigated: false, item: .link) == .writesPaused("disable"));
        #expect(DeploymentAPIClient.error(statusCode: 409, data: Data("{\"error\":\"content_writes_paused\"}".utf8), contentType: json, isMitigated: false, item: .link) == .writesPaused("restore"));
        #expect(DeploymentAPIClient.error(statusCode: 409, data: Data("{\"error\":\"locked\"}".utf8), contentType: json, isMitigated: false, item: .accessToken) == .locked);
        #expect(DeploymentAPIClient.error(statusCode: 409, data: Data("{\"error\":\"last_admin\"}".utf8), contentType: json, isMitigated: false, item: .accessToken) == .lastAdmin);
        #expect(DeploymentAPIClient.error(statusCode: 409, data: Data("{\"error\":\"shortcode_taken\"}".utf8), contentType: json, isMitigated: false, item: .link) == .shortcodeTaken);
        #expect(DeploymentAPIClient.error(statusCode: 409, data: Data("{\"error\":\"name_taken\"}".utf8), contentType: json, isMitigated: false, item: .accessToken, takenName: "jane") == .nameTaken(.accessToken, "jane"));
        #expect(DeploymentAPIClient.error(statusCode: 409, data: Data("{\"error\":\"config_mode\"}".utf8), contentType: json, isMitigated: false, item: .link) == .configMode);
        #expect(DeploymentAPIClient.error(statusCode: 403, data: Data("{\"error\":\"forbidden_role\"}".utf8), contentType: json, isMitigated: false, item: .link) == .forbiddenRole);
        #expect(DeploymentAPIClient.error(statusCode: 403, data: Data("<html></html>".utf8), contentType: "text/html; charset=UTF-8", isMitigated: false, item: .link) == .blockedBySecurityRules);
        #expect(DeploymentAPIClient.error(statusCode: 403, data: Data(), contentType: json, isMitigated: true, item: .link) == .blockedBySecurityRules);
        #expect(DeploymentAPIClient.error(statusCode: 503, data: Data("{\"error\":\"schema_outdated\"}".utf8), contentType: json, isMitigated: false, item: .link) == .outdatedWorker);
        #expect(DeploymentAPIClient.error(statusCode: 401, data: Data("{\"reason\":\"key_changed\"}".utf8), contentType: json, isMitigated: false, item: .link) == .keyChanged);
        #expect(DeploymentAPIClient.error(statusCode: 401, data: Data(), contentType: json, isMitigated: false, item: .link) == .invalidCredentials);
        #expect(DeploymentAPIClient.error(statusCode: 400, data: Data("{\"error\":\"reserved_shortcode\"}".utf8), contentType: json, isMitigated: false, item: .link) == .reservedShortcode);
        #expect(DeploymentAPIClient.error(statusCode: 500, data: Data(), contentType: json, isMitigated: false, item: .link) == .unexpectedStatus(500));
    }

    ///
    /// Deployment Editing Service Tests - Daily limit reset time.
    ///
    /// The daily limit carries the reset time from resets_at, shown in the
    /// device's own clock, never as UTC.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func dailyLimitCarriesResetTime() throws {
        let body = Data("{\"error\":\"daily_limit\",\"resets_at\":\"2026-12-08T00:00:00.000Z\"}".utf8);
        let editingError = DeploymentAPIClient.error(statusCode: 503, data: body, contentType: "application/json", isMitigated: false, item: .link);
        let expectedDate = try #require(DatabaseModeFormat.isoDate("2026-12-08T00:00:00Z"));
        let expectedTime = expectedDate.formatted(date: .omitted, time: .shortened);

        #expect(editingError == .dailyLimit(expectedDate));
        #expect(editingError.errorDescription == "Cloudflare's daily database limit was reached. Changes can be saved again after \(expectedTime). Short links keep working.");
    }

    ///
    /// Deployment Editing Service Tests - Messages.
    ///
    /// The approved sentences for conflicts, roles, and paused writes.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func usesApprovedMessages() {
        #expect(DeploymentEditingError.conflict(.link).errorDescription == "This link changed since you opened it. Review the latest version, then save again.");
        #expect(DeploymentEditingError.forbiddenRole.errorDescription == "Your access token can view this Worker but not change it.");
        #expect(DeploymentEditingError.writesPaused("restore").errorDescription == "This Worker is being restored. Try again in a minute.");
        #expect(DeploymentEditingError.writesPaused("disable").errorDescription == "This Worker is switching to Config mode, so changes can't be saved in the app.");
        #expect(DeploymentEditingError.locked.errorDescription == "This Worker is being changed from the terminal. Try again in a minute.");
        #expect(DeploymentEditingError.outdatedWorker.errorDescription == "Update this Worker to manage it from the app.");
        #expect(DeploymentEditingError.keyChanged.errorDescription == "This Worker's access key changed. Scan the new QR code from your terminal.");
        #expect(DeploymentEditingError.connectionFailed(.notConnectedToInternet).isOffline);
    }
}
