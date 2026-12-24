#if os(macOS)
import Testing;

@testable import BSL;

///
/// macOS Home View Tests.
///
/// Checks when the main window's toolbar shows New Link: beside the links,
/// but not while Worker Settings or a screen pushed from it is open, so Add
/// Tracker and New Token never sit next to a second plus button.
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
    /// New Link, so the toolbar never shows two plus buttons.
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
}
#endif
