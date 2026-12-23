import Foundation;
import Testing;

@testable import BSL;

///
/// Database Mode Hint Tests.
///
/// Covers when the "Editing Needs Database Mode" note shows: only for the
/// open Worker when it's known to be in Config mode, never in the demo or
/// before the mode is known, and with the right message before and after
/// the purchase. Also covers the links list card that follows it.
///
/// - Since: UNRELEASED
///
@MainActor
internal struct DatabaseModeHintTests {
    ///
    /// Database Mode Hint Tests - Verified config mode.
    ///
    /// A v2 session that says Config mode counts as Config mode.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func verifiedConfigMode() {
        #expect(WorkerModeDetection.isConfigMode(accessMode: .config, reportedMode: "config", reportsV2: true, hasLoadedDeployment: true, isDemo: false));
    }

    ///
    /// Database Mode Hint Tests - Verified database mode.
    ///
    /// A v2 session in Database mode never shows the note.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func verifiedDatabaseMode() {
        #expect(!WorkerModeDetection.isConfigMode(accessMode: .database, reportedMode: "database", reportsV2: true, hasLoadedDeployment: true, isDemo: false));
    }

    ///
    /// Database Mode Hint Tests - Older config worker.
    ///
    /// A Worker without the v2 session reports Config mode, or no mode at
    /// all when it's older than Database mode; both count as Config mode.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func olderConfigWorker() {
        #expect(WorkerModeDetection.isConfigMode(accessMode: nil, reportedMode: "config", reportsV2: true, hasLoadedDeployment: true, isDemo: false));
        #expect(WorkerModeDetection.isConfigMode(accessMode: nil, reportedMode: nil, reportsV2: false, hasLoadedDeployment: true, isDemo: false));
    }

    ///
    /// Database Mode Hint Tests - Missing mode on a v2 Worker.
    ///
    /// A Worker that answers v2 always reports its mode, so a missing one
    /// means the mode is unknown, not Config mode.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func missingModeOnV2Worker() {
        #expect(!WorkerModeDetection.isConfigMode(accessMode: nil, reportedMode: nil, reportsV2: true, hasLoadedDeployment: true, isDemo: false));
    }

    ///
    /// Database Mode Hint Tests - Outdated database worker.
    ///
    /// A Worker that reports Database mode without the v2 session is in
    /// Database mode already; its own "update this Worker" notice applies.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func outdatedDatabaseWorker() {
        #expect(!WorkerModeDetection.isConfigMode(accessMode: nil, reportedMode: "database", reportsV2: true, hasLoadedDeployment: true, isDemo: false));
    }

    ///
    /// Database Mode Hint Tests - Unknown mode.
    ///
    /// Before the Worker answers, the mode is unknown, so nothing shows.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func unknownMode() {
        #expect(!WorkerModeDetection.isConfigMode(accessMode: nil, reportedMode: nil, reportsV2: false, hasLoadedDeployment: false, isDemo: false));
    }

    ///
    /// Database Mode Hint Tests - Demo.
    ///
    /// The demo never shows the note.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func demo() {
        #expect(!WorkerModeDetection.isConfigMode(accessMode: .config, reportedMode: "config", reportsV2: true, hasLoadedDeployment: true, isDemo: true));
    }

    ///
    /// Database Mode Hint Tests - Hint before and after purchase.
    ///
    /// A Config-mode Worker gets the before-purchase message until editing
    /// is unlocked, then the after-purchase one. Database mode gets none.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func hintBeforeAndAfterPurchase() {
        #expect(DatabaseModeHint.current(isConfigMode: true, isUnlocked: false) == .beforePurchase);
        #expect(DatabaseModeHint.current(isConfigMode: true, isUnlocked: true) == .afterPurchase);
        #expect(DatabaseModeHint.current(isConfigMode: false, isUnlocked: false) == nil);
        #expect(DatabaseModeHint.current(isConfigMode: false, isUnlocked: true) == nil);
    }

    ///
    /// Database Mode Hint Tests - Approved copy.
    ///
    /// The note uses the approved wording and the real CLI command.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func approvedCopy() {
        #expect(DatabaseModeHintCopy.title == "Editing Needs Database Mode");
        #expect(DatabaseModeHintCopy.purchaseReminder == "Database Mode Required, Redeploy before Purchase");
        #expect(DatabaseModeHint.beforePurchase.message == "This Worker uses Config mode, so it can't be edited in the app. Turn on Database mode from your terminal:");
        #expect(DatabaseModeHint.afterPurchase.message == "Editing is unlocked, but this Worker uses Config mode. Turn on Database mode from your terminal to edit it here:");
        #expect(DatabaseModeHintCopy.command == "npx branded-short-links database enable");
        #expect(DatabaseModeHintCopy.docsLink == "Learn About Database Mode");
        #expect(DatabaseModeHintCopy.copyCommandLabel == "Copy Command");
        #expect(ProductLinks.databaseModeGuideURL?.absoluteString == "https://bsl.cbnventures.io/docs/deployment/database-mode/");
    }

    ///
    /// Database Mode Hint Tests - Links card after purchase.
    ///
    /// Once unlocked, a Config-mode Worker shows the card above its links
    /// until it's dismissed.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func linksCardAfterPurchase() {
        #expect(DatabaseModeNotice.current(isKeyChanged: false, isDatabaseMode: false, isConfigMode: true, editingNotice: nil, role: nil, isReachable: false, isUnlocked: true, isEditInAppDismissed: false, isConfigModeDismissed: false) == .configMode);
        #expect(DatabaseModeNotice.current(isKeyChanged: false, isDatabaseMode: false, isConfigMode: true, editingNotice: nil, role: nil, isReachable: false, isUnlocked: true, isEditInAppDismissed: false, isConfigModeDismissed: true) == nil);
    }

    ///
    /// Database Mode Hint Tests - No links card before purchase.
    ///
    /// Before the purchase, a Config-mode Worker shows no card above its
    /// links; the note lives on the Full App Access screen.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func noLinksCardBeforePurchase() {
        #expect(DatabaseModeNotice.current(isKeyChanged: false, isDatabaseMode: false, isConfigMode: true, editingNotice: nil, role: nil, isReachable: false, isUnlocked: false, isEditInAppDismissed: false, isConfigModeDismissed: false) == nil);
    }

    ///
    /// Database Mode Hint Tests - Key changed wins.
    ///
    /// A changed access key still shows first.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func keyChangedWins() {
        #expect(DatabaseModeNotice.current(isKeyChanged: true, isDatabaseMode: false, isConfigMode: true, editingNotice: nil, role: nil, isReachable: false, isUnlocked: true, isEditInAppDismissed: false, isConfigModeDismissed: false) == .keyChanged);
    }

    ///
    /// Database Mode Hint Tests - Editing notice wins.
    ///
    /// A reason editing is off still shows instead of the Config-mode card.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func editingNoticeWins() {
        #expect(DatabaseModeNotice.current(isKeyChanged: false, isDatabaseMode: false, isConfigMode: true, editingNotice: "Update this Worker.", role: nil, isReachable: false, isUnlocked: true, isEditInAppDismissed: false, isConfigModeDismissed: false) == .editingUnavailable("Update this Worker."));
    }

    ///
    /// Database Mode Hint Tests - Database mode cards unchanged.
    ///
    /// The existing Database-mode cards still show as before.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func databaseModeCardsUnchanged() {
        #expect(DatabaseModeNotice.current(isKeyChanged: false, isDatabaseMode: true, isConfigMode: false, editingNotice: nil, role: .editor, isReachable: true, isUnlocked: false, isEditInAppDismissed: false, isConfigModeDismissed: false) == .editInApp);
        #expect(DatabaseModeNotice.current(isKeyChanged: false, isDatabaseMode: true, isConfigMode: false, editingNotice: nil, role: .viewer, isReachable: true, isUnlocked: true, isEditInAppDismissed: false, isConfigModeDismissed: false) == .viewerRole);
        #expect(DatabaseModeNotice.current(isKeyChanged: false, isDatabaseMode: true, isConfigMode: false, editingNotice: nil, role: .admin, isReachable: true, isUnlocked: true, isEditInAppDismissed: false, isConfigModeDismissed: false) == nil);
    }
}
