import SwiftUI;

///
/// macOS Settings Pane.
///
/// Panes the Settings window's sidebar lists. Kept as an enum so the sidebar,
/// the window title, and the restored selection can never drift apart.
///
/// - Since: 2.2.0
///
internal enum MacOS_SettingsPane: String, CaseIterable, Identifiable {
    ///
    /// macOS Settings Pane - Workers.
    ///
    /// The Worker showing in the main window, every added Worker with Remove,
    /// and Add Worker, or Exit Demo while the demo is showing.
    ///
    /// - Since: 2.2.0
    ///
    case workers;

    ///
    /// macOS Settings Pane - Appearance.
    ///
    /// System, Light, or Dark for this app.
    ///
    /// - Since: 2.2.0
    ///
    case appearance;

    ///
    /// macOS Settings Pane - About.
    ///
    /// App icon, name, credit, version, and channel, plus links to the
    /// documentation site and the legal pages.
    ///
    /// - Since: 2.2.0
    ///
    case about;

    ///
    /// macOS Settings Pane - ID.
    ///
    /// Identifies each pane by its raw value, which is also the value saved
    /// to restore the last pane.
    ///
    /// - Since: 2.2.0
    ///
    internal var id: String {
        return self.rawValue;
    }

    ///
    /// macOS Settings Pane - Title.
    ///
    /// Sidebar row title. The window title uses the same words through
    /// the controller's own lookup.
    ///
    /// - Since: 2.2.0
    ///
    internal var title: LocalizedStringKey {
        switch self {
            case .workers:
                return "Workers";
            case .appearance:
                return "Appearance";
            case .about:
                return "About";
        }
    }

    ///
    /// macOS Settings Pane - System image.
    ///
    /// SF Symbol drawn beside the title in the sidebar, the same symbol the
    /// iOS Settings row and the other CBN Ventures apps use for that pane.
    ///
    /// - Since: 2.2.0
    ///
    internal var systemImage: String {
        switch self {
            case .workers:
                return "server.rack";
            case .appearance:
                return "paintbrush";
            case .about:
                return "info.circle";
        }
    }
}
