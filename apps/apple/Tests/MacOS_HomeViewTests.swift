#if os(macOS)
import Testing;

@testable import BSL;

///
/// macOS Home View Tests.
///
/// Checks when the toolbar shows New Link, Refresh, and Settings, which
/// belong to the links and step aside in Worker Settings, and that the View
/// menu's Worker Settings item works only in Database mode, like the pinned
/// button.
///
/// - Since: 2.3.0
///
@MainActor
internal struct MacOS_HomeViewTests {
    ///
    /// macOS Home View Tests - Shows New Link beside the links.
    ///
    /// With a link or nothing selected, New Link shows when the token can
    /// edit links.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func showsNewLinkBesideLinks() {
        var navigation = MacOS_HomeNavigation();

        #expect(MacOS_HomeView.showsNewLink(canEditLinks: true, navigation: navigation));

        navigation.select("/github");

        #expect(MacOS_HomeView.showsNewLink(canEditLinks: true, navigation: navigation));
    }

    ///
    /// macOS Home View Tests - Hides New Link in Worker Settings.
    ///
    /// Worker Settings, and Trackers or Access Tokens pushed from it, hide
    /// New Link, since they show only Back and the title.
    ///
    /// - Parameter workerScreens: Worker screens.
    ///
    /// - Since: 2.3.0
    ///
    @Test(arguments: [[], [.trackers], [.accessTokens]] as [[MacOS_WorkerScreen]])
    internal func hidesNewLinkInWorkerSettings(workerScreens: [MacOS_WorkerScreen]) {
        var navigation = MacOS_HomeNavigation();

        navigation.showWorkerSettings();
        navigation.workerScreens = workerScreens;

        #expect(!MacOS_HomeView.showsNewLink(canEditLinks: true, navigation: navigation));
    }

    ///
    /// macOS Home View Tests - Hides New Link without link editing.
    ///
    /// A token that can't edit links never shows New Link, even with a link
    /// or nothing selected.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func hidesNewLinkWithoutLinkEditing() {
        var navigation = MacOS_HomeNavigation();

        #expect(!MacOS_HomeView.showsNewLink(canEditLinks: false, navigation: navigation));

        navigation.select("/github");

        #expect(!MacOS_HomeView.showsNewLink(canEditLinks: false, navigation: navigation));
    }

    ///
    /// macOS Home View Tests - Shows Refresh and Settings beside the links.
    ///
    /// With a link or nothing selected, the toolbar shows Refresh and
    /// Settings.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func showsRefreshAndSettingsBesideLinks() {
        var navigation = MacOS_HomeNavigation();

        #expect(MacOS_HomeView.showsRefreshAndSettings(navigation: navigation));

        navigation.select("/github");

        #expect(MacOS_HomeView.showsRefreshAndSettings(navigation: navigation));
    }

    ///
    /// macOS Home View Tests - Hides Refresh and Settings in Worker Settings.
    ///
    /// Worker Settings, and Trackers or Access Tokens pushed from it, show
    /// only Back and the title. Refresh reloads only the links, and Settings
    /// stays in the app menu with ⌘,.
    ///
    /// - Parameter workerScreens: Worker screens.
    ///
    /// - Since: 2.3.0
    ///
    @Test(arguments: [[], [.trackers], [.accessTokens]] as [[MacOS_WorkerScreen]])
    internal func hidesRefreshAndSettingsInWorkerSettings(workerScreens: [MacOS_WorkerScreen]) {
        var navigation = MacOS_HomeNavigation();

        navigation.showWorkerSettings();
        navigation.workerScreens = workerScreens;

        #expect(!MacOS_HomeView.showsRefreshAndSettings(navigation: navigation));
    }

    ///
    /// macOS Home View Tests - Opens Worker Settings from the View menu.
    ///
    /// In Database mode the View menu's Worker Settings item runs the same open action
    /// as the pinned button, for every role.
    ///
    /// - Parameter hasAdminRole: Has admin role.
    ///
    /// - Since: 2.3.0
    ///
    @Test(arguments: [false, true])
    internal func opensWorkerSettingsFromViewMenu(hasAdminRole: Bool) throws {
        let access = MacOS_WorkerSettingsAccess(isDatabaseMode: true, hasAdminRole: hasAdminRole);
        var openCount = 0;
        let command = MacOS_HomeView.workerSettingsCommand(
            access: {
                return access;
            },
            open: {
                openCount += 1;
            }
        );
        let openCommand = try #require(command);

        openCommand();

        #expect(openCount == 1);
    }

    ///
    /// macOS Home View Tests - Greys out Worker Settings outside Database mode.
    ///
    /// Outside Database mode the View menu's Worker Settings item gets no action, so it
    /// is greyed out, whatever the role.
    ///
    /// - Parameter hasAdminRole: Has admin role.
    ///
    /// - Since: 2.3.0
    ///
    @Test(arguments: [false, true])
    internal func greysOutWorkerSettingsOutsideDatabaseMode(hasAdminRole: Bool) {
        let access = MacOS_WorkerSettingsAccess(isDatabaseMode: false, hasAdminRole: hasAdminRole);
        let command = MacOS_HomeView.workerSettingsCommand(
            access: {
                return access;
            },
            open: {
            }
        );

        #expect(command == nil);
    }

    ///
    /// macOS Home View Tests - Checks the mode again when Worker Settings is chosen.
    ///
    /// If the Worker leaves Database mode while the View menu is open, choosing Worker
    /// Settings does nothing.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func checksModeAgainWhenWorkerSettingsIsChosen() throws {
        var access = MacOS_WorkerSettingsAccess(isDatabaseMode: true, hasAdminRole: true);
        var openCount = 0;
        let command = MacOS_HomeView.workerSettingsCommand(
            access: {
                return access;
            },
            open: {
                openCount += 1;
            }
        );
        let openCommand = try #require(command);

        access = MacOS_WorkerSettingsAccess(isDatabaseMode: false, hasAdminRole: false);

        openCommand();

        #expect(openCount == 0);
    }
}
#endif
