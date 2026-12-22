import Foundation;
import Testing;

@testable import BSL;

///
/// Demo Editing Service Tests.
///
/// Covers editing in the demo: it must behave like a Database-mode Worker,
/// including conflicts and taken names, while staying on the device.
///
/// - Since: UNRELEASED
///
internal struct DemoEditingServiceTests {
    ///
    /// Demo Editing Service Tests - Link round trip.
    ///
    /// Adding, editing, and deleting a link changes only the demo copy, and
    /// each edit gets a new ETag.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func linkRoundTrip() async throws {
        let demoEditor = DemoEditingService();
        let startCount = try await demoEditor.links().count;
        var draft = LinkDraft();

        draft.shortcode = "sample-new";
        draft.redirectURL = "https://example.org/new";

        let createdLink = try await demoEditor.createLink(draft);
        let createdEtag = try #require(createdLink.etag);

        #expect(createdLink.shortcode == "/sample-new");
        #expect(createdLink.isEditable);
        #expect(try await demoEditor.links().count == startCount + 1);

        draft.httpResponse = 301;

        let updatedLink = try await demoEditor.updateLink(id: createdLink.id, etag: createdEtag, draft: draft);
        let updatedEtag = try #require(updatedLink.etag);

        #expect(updatedLink.httpResponse == 301);
        #expect(updatedEtag != createdEtag);

        await #expect(throws: DeploymentEditingError.conflict(.link)) {
            _ = try await demoEditor.updateLink(id: createdLink.id, etag: createdEtag, draft: draft);
        };

        try await demoEditor.deleteLink(id: createdLink.id, etag: updatedEtag);

        await #expect(throws: DeploymentEditingError.removed(.link)) {
            try await demoEditor.deleteLink(id: createdLink.id, etag: updatedEtag);
        };

        #expect(try await demoEditor.links().count == startCount);
    }

    ///
    /// Demo Editing Service Tests - Rejects taken and reserved shortcodes.
    ///
    /// Shortcodes compare without case, and /__bsl/ is never accepted.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func rejectsTakenShortcodes() async throws {
        let demoEditor = DemoEditingService();
        let existingLink = try #require(try await demoEditor.links().first);
        var draft = LinkDraft();

        draft.shortcode = existingLink.shortcode.uppercased();
        draft.redirectURL = "https://example.org/";

        await #expect(throws: DeploymentEditingError.shortcodeTaken) {
            _ = try await demoEditor.createLink(draft);
        };

        draft.shortcode = "/__bsl/links";

        await #expect(throws: DeploymentEditingError.reservedShortcode) {
            _ = try await demoEditor.createLink(draft);
        };
    }

    ///
    /// Demo Editing Service Tests - Tracker keeps its secret.
    ///
    /// Renaming a tracker keeps the saved secret, and another tracker can't
    /// take the same name.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func trackerKeepsSecret() async throws {
        let demoEditor = DemoEditingService();
        let trackers = try await demoEditor.trackers();
        let firstTracker = try #require(trackers.first);
        let secondTracker = try #require(trackers.last);
        var draft = TrackerDraft(tracker: firstTracker);

        draft.name = "renamed-tracker";

        let updatedTracker = try await demoEditor.updateTracker(id: firstTracker.id, etag: firstTracker.etag, draft: draft);

        #expect(updatedTracker.name == "renamed-tracker");
        #expect(updatedTracker.storedValues == firstTracker.storedValues);

        var takenDraft = TrackerDraft(tracker: secondTracker);

        takenDraft.name = "renamed-tracker";

        await #expect(throws: DeploymentEditingError.nameTaken(.tracker, "renamed-tracker")) {
            _ = try await demoEditor.updateTracker(id: secondTracker.id, etag: secondTracker.etag, draft: takenDraft);
        };
    }

    ///
    /// Demo Editing Service Tests - Access tokens.
    ///
    /// A new token shows its key once, names can't repeat, and the last
    /// Admin token can't be revoked.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func accessTokens() async throws {
        let demoEditor = DemoEditingService();
        var draft = AccessTokenDraft();

        draft.name = "Sample-Laptop";
        draft.role = .editor;

        let createdToken = try await demoEditor.createAccessToken(draft);

        #expect(createdToken.token.name == "sample-laptop");
        #expect(createdToken.key.hasPrefix("bsl_"));

        await #expect(throws: DeploymentEditingError.nameTaken(.accessToken, "sample-laptop")) {
            _ = try await demoEditor.createAccessToken(draft);
        };

        let adminToken = try #require(try await demoEditor.accessTokens().first { token in token.role == .admin });

        await #expect(throws: DeploymentEditingError.lastAdmin) {
            try await demoEditor.revokeAccessToken(id: adminToken.id);
        };

        try await demoEditor.revokeAccessToken(id: createdToken.token.id);

        #expect(try await demoEditor.accessTokens().contains { token in token.id == createdToken.token.id } == false);
    }

    ///
    /// Demo Editing Service Tests - Settings.
    ///
    /// Settings changes stick for the demo session.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func settingsChange() async throws {
        let demoEditor = DemoEditingService();
        let changedSettings = try await demoEditor.updateSettings(.rootPage(false));

        #expect(!changedSettings.rootPage);
        #expect(try await demoEditor.settings() == changedSettings);
    }

    ///
    /// Demo Editing Service Tests - Sample clicks are stable.
    ///
    /// The same link and day always give the same chart, with one bucket
    /// per day, and a link without clicks stays at zero.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func sampleClicksAreStable() throws {
        let today = try #require(DatabaseModeFormat.isoDate("2026-12-07T12:00:00Z"));
        let firstRun = DemoEditingService.sampleClicks(linkID: "/docs", days: 30, hasClicks: true, today: today);
        let secondRun = DemoEditingService.sampleClicks(linkID: "/docs", days: 30, hasClicks: true, today: today);
        let quietRun = DemoEditingService.sampleClicks(linkID: "/docs", days: 7, hasClicks: false, today: today);

        #expect(firstRun == secondRun);
        #expect(firstRun.buckets.count == 30);
        #expect(firstRun.buckets.last?.day == "2026-12-07");
        #expect(firstRun.total == firstRun.buckets.reduce(0) { partialSum, bucket in partialSum + bucket.clicks });
        #expect(quietRun.total == 0);
    }
}
