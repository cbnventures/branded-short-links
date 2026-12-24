#if os(macOS)
import Testing;

@testable import BSL;

///
/// macOS Home Navigation Tests.
///
/// Checks the Worker Settings button and rows by mode and role, picking a
/// link or Worker Settings, pushing Trackers and Access Tokens, and what closes
/// when the Worker, mode, or role changes.
///
/// - Since: 2.3.0
///
@MainActor
internal struct MacOS_HomeNavigationTests {
    ///
    /// macOS Home Navigation Tests - Opens everything for Admins.
    ///
    /// An Admin in Database mode gets the Worker Settings button, with the
    /// Trackers and Access Tokens rows inside in the iPhone order.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func opensEverythingForAdmins() {
        let access = MacOS_WorkerSettingsAccess(isDatabaseMode: true, hasAdminRole: true);

        #expect(access.showsWorkerSettings);
        #expect(access.workerScreens == [.trackers, .accessTokens]);
    }

    ///
    /// macOS Home Navigation Tests - Opens only Worker Settings for others.
    ///
    /// Editors and Viewers in Database mode get the Worker Settings button
    /// without the Trackers and Access Tokens rows.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func opensOnlyWorkerSettingsForOthers() {
        let access = MacOS_WorkerSettingsAccess(isDatabaseMode: true, hasAdminRole: false);

        #expect(access.showsWorkerSettings);
        #expect(access.workerScreens.isEmpty);
    }

    ///
    /// macOS Home Navigation Tests - Opens nothing outside Database mode.
    ///
    /// Outside Database mode there is no Worker Settings button, and so no
    /// rows, whatever the role.
    ///
    /// - Parameter hasAdminRole: Has admin role.
    ///
    /// - Since: 2.3.0
    ///
    @Test(arguments: [false, true])
    internal func opensNothingOutsideDatabaseMode(hasAdminRole: Bool) {
        let access = MacOS_WorkerSettingsAccess(isDatabaseMode: false, hasAdminRole: hasAdminRole);

        #expect(!access.showsWorkerSettings);
        #expect(access.workerScreens.isEmpty);
    }

    ///
    /// macOS Home Navigation Tests - Opening Worker Settings clears the link.
    ///
    /// The Worker Settings button replaces the selected link in the detail
    /// column and starts on Worker Settings itself.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func openingWorkerSettingsClearsLink() {
        var navigation = MacOS_HomeNavigation();

        navigation.select("/github");
        navigation.showWorkerSettings();

        #expect(navigation.isShowingWorkerSettings);
        #expect(navigation.selectedLinkID == nil);
        #expect(navigation.workerScreens.isEmpty);
    }

    ///
    /// macOS Home Navigation Tests - Opening Worker Settings again goes back.
    ///
    /// Clicking the Worker Settings button on Trackers or Access Tokens goes
    /// back to Worker Settings.
    ///
    /// - Parameter workerScreen: Worker screen.
    ///
    /// - Since: 2.3.0
    ///
    @Test(arguments: MacOS_WorkerScreen.allCases)
    internal func openingWorkerSettingsAgainGoesBack(workerScreen: MacOS_WorkerScreen) {
        var navigation = MacOS_HomeNavigation();

        navigation.showWorkerSettings();
        navigation.workerScreens = [workerScreen];
        navigation.showWorkerSettings();

        #expect(navigation.isShowingWorkerSettings);
        #expect(navigation.workerScreens.isEmpty);
    }

    ///
    /// macOS Home Navigation Tests - Picking a link closes Worker Settings.
    ///
    /// A link picked in the sidebar replaces Worker Settings and any screen
    /// pushed from it.
    ///
    /// - Parameter workerScreens: Worker screens.
    ///
    /// - Since: 2.3.0
    ///
    @Test(arguments: [[], [.trackers], [.accessTokens]] as [[MacOS_WorkerScreen]])
    internal func pickingLinkClosesWorkerSettings(workerScreens: [MacOS_WorkerScreen]) {
        var navigation = MacOS_HomeNavigation();

        navigation.showWorkerSettings();
        navigation.workerScreens = workerScreens;
        navigation.select("/github");

        #expect(navigation.selectedLinkID == "/github");
        #expect(!navigation.isShowingWorkerSettings);
        #expect(navigation.workerScreens.isEmpty);
    }

    ///
    /// macOS Home Navigation Tests - Clearing the selection deselects the link.
    ///
    /// Clicking empty space in the links list leaves nothing selected.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func clearingSelectionDeselectsLink() {
        var navigation = MacOS_HomeNavigation();

        navigation.select("/github");
        navigation.select(nil);

        #expect(navigation.selectedLinkID == nil);
        #expect(!navigation.isShowingWorkerSettings);
    }

    ///
    /// macOS Home Navigation Tests - Clearing the selection keeps Worker Settings.
    ///
    /// Clicking empty space in the links list leaves Worker Settings, and
    /// the screen pushed from it, open.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func clearingSelectionKeepsWorkerSettings() {
        var navigation = MacOS_HomeNavigation();

        navigation.showWorkerSettings();
        navigation.workerScreens = [.trackers];
        navigation.select(nil);

        #expect(navigation.isShowingWorkerSettings);
        #expect(navigation.workerScreens == [.trackers]);
    }

    ///
    /// macOS Home Navigation Tests - Switching Workers starts over.
    ///
    /// Picking another Worker clears the link and closes Worker Settings
    /// with anything pushed from it.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func switchingWorkersStartsOver() {
        var navigation = MacOS_HomeNavigation();

        navigation.select("/github");
        navigation.reset();

        #expect(navigation == MacOS_HomeNavigation());

        navigation.showWorkerSettings();
        navigation.workerScreens = [.accessTokens];
        navigation.reset();

        #expect(navigation == MacOS_HomeNavigation());
    }

    ///
    /// macOS Home Navigation Tests - Losing Admin goes back to Worker Settings.
    ///
    /// When the token is no longer an Admin's, Trackers and Access Tokens
    /// close and Worker Settings stays.
    ///
    /// - Parameter workerScreen: Worker screen.
    ///
    /// - Since: 2.3.0
    ///
    @Test(arguments: MacOS_WorkerScreen.allCases)
    internal func losingAdminGoesBackToWorkerSettings(workerScreen: MacOS_WorkerScreen) {
        var navigation = MacOS_HomeNavigation();
        let access = MacOS_WorkerSettingsAccess(isDatabaseMode: true, hasAdminRole: false);

        navigation.showWorkerSettings();
        navigation.workerScreens = [workerScreen];
        navigation.limit(to: access);

        #expect(navigation.isShowingWorkerSettings);
        #expect(navigation.workerScreens.isEmpty);
    }

    ///
    /// macOS Home Navigation Tests - Leaving Database mode closes Worker Settings.
    ///
    /// Outside Database mode, Worker Settings closes with anything pushed
    /// from it.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func leavingDatabaseModeClosesWorkerSettings() {
        var navigation = MacOS_HomeNavigation();
        let access = MacOS_WorkerSettingsAccess(isDatabaseMode: false, hasAdminRole: false);

        navigation.showWorkerSettings();
        navigation.workerScreens = [.trackers];
        navigation.limit(to: access);

        #expect(!navigation.isShowingWorkerSettings);
        #expect(navigation.workerScreens.isEmpty);
    }

    ///
    /// macOS Home Navigation Tests - Keeps what the role allows.
    ///
    /// An Admin's pushed screen stays open when the mode and role still
    /// allow it, and a selected link is never touched.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func keepsWhatRoleAllows() {
        var navigation = MacOS_HomeNavigation();
        let adminAccess = MacOS_WorkerSettingsAccess(isDatabaseMode: true, hasAdminRole: true);
        let outsideDatabaseAccess = MacOS_WorkerSettingsAccess(isDatabaseMode: false, hasAdminRole: false);

        navigation.showWorkerSettings();
        navigation.workerScreens = [.accessTokens];
        navigation.limit(to: adminAccess);

        #expect(navigation.isShowingWorkerSettings);
        #expect(navigation.workerScreens == [.accessTokens]);

        navigation.select("/github");
        navigation.limit(to: outsideDatabaseAccess);

        #expect(navigation.selectedLinkID == "/github");
    }

    ///
    /// macOS Home Navigation Tests - Gaining access never opens Worker Settings.
    ///
    /// When a Worker first loads, or a token becomes an Admin's, Worker Settings
    /// stays closed until the button is clicked, and a selected link stays.
    ///
    /// - Parameter linkID: Link ID.
    ///
    /// - Since: 2.3.0
    ///
    @Test(arguments: [nil, "/github"] as [DeploymentLink.ID?])
    internal func gainingAccessNeverOpensWorkerSettings(linkID: DeploymentLink.ID?) {
        var navigation = MacOS_HomeNavigation();
        let editorAccess = MacOS_WorkerSettingsAccess(isDatabaseMode: true, hasAdminRole: false);
        let adminAccess = MacOS_WorkerSettingsAccess(isDatabaseMode: true, hasAdminRole: true);

        navigation.select(linkID);
        navigation.limit(to: editorAccess);
        navigation.limit(to: adminAccess);

        #expect(!navigation.isShowingWorkerSettings);
        #expect(navigation.selectedLinkID == linkID);
        #expect(navigation.workerScreens.isEmpty);
    }

    ///
    /// macOS Home Navigation Tests - Opening a screen while locked asks to unlock.
    ///
    /// Trackers and Access Tokens open the unlock sheet until editing is
    /// unlocked; the screen itself shows its locked state.
    ///
    /// - Parameter workerScreen: Worker screen.
    ///
    /// - Since: 2.3.0
    ///
    @Test(arguments: MacOS_WorkerScreen.allCases)
    internal func openingScreenWhileLockedAsksToUnlock(workerScreen: MacOS_WorkerScreen) {
        #expect(MacOS_HomeNavigation.opensUnlock(from: [], to: [workerScreen], isUnlocked: false));
        #expect(!MacOS_HomeNavigation.opensUnlock(from: [], to: [workerScreen], isUnlocked: true));
    }

    ///
    /// macOS Home Navigation Tests - Going back never asks to unlock.
    ///
    /// The back button, or anything else that closes a screen, never opens
    /// the unlock sheet.
    ///
    /// - Parameter workerScreen: Worker screen.
    ///
    /// - Since: 2.3.0
    ///
    @Test(arguments: MacOS_WorkerScreen.allCases)
    internal func goingBackNeverAsksToUnlock(workerScreen: MacOS_WorkerScreen) {
        #expect(!MacOS_HomeNavigation.opensUnlock(from: [workerScreen], to: [], isUnlocked: false));
    }

    ///
    /// macOS Home Navigation Tests - Swapping screens while locked asks to unlock.
    ///
    /// Showing a screen that wasn't showing, by swapping it in or pushing it on top,
    /// opens the unlock sheet while editing is locked.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func swappingScreensWhileLockedAsksToUnlock() {
        #expect(MacOS_HomeNavigation.opensUnlock(from: [.trackers], to: [.accessTokens], isUnlocked: false));
        #expect(MacOS_HomeNavigation.opensUnlock(from: [.trackers], to: [.trackers, .accessTokens], isUnlocked: false));
    }

    ///
    /// macOS Home Navigation Tests - Going back part way never asks to unlock.
    ///
    /// Popping one screen off a deeper stack leaves a screen showing but never
    /// opens the unlock sheet.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func goingBackPartWayNeverAsksToUnlock() {
        #expect(!MacOS_HomeNavigation.opensUnlock(from: [.trackers, .accessTokens], to: [.trackers], isUnlocked: false));
    }
}
#endif
