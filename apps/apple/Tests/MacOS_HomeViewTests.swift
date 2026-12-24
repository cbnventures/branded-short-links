#if os(macOS)
import Testing;

@testable import BSL;

///
/// macOS Home View Tests.
///
/// Checks when the main window's toolbar shows New Link: beside the links,
/// but not while a Worker section is open, so Add Tracker and New Token never
/// sit next to a second plus button.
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
        #expect(MacOS_HomeView.showsNewLink(canEditLinks: true, selectedSidebarItem: nil));
    }

    ///
    /// macOS Home View Tests - Hides New Link in Worker sections.
    ///
    /// Trackers, Worker Settings, and Access Tokens hide New Link, so the
    /// toolbar never shows two plus buttons.
    ///
    /// - Parameter sidebarItem: Sidebar item.
    ///
    /// - Since: 2.3.0
    ///
    @Test(arguments: MacOS_SidebarItem.allCases)
    internal func hidesNewLinkInWorkerSections(sidebarItem: MacOS_SidebarItem) {
        #expect(!MacOS_HomeView.showsNewLink(canEditLinks: true, selectedSidebarItem: sidebarItem));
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
        #expect(!MacOS_HomeView.showsNewLink(canEditLinks: false, selectedSidebarItem: nil));
    }
}
#endif
