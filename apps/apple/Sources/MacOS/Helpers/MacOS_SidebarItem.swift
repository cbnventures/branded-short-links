import SwiftUI;

///
/// macOS Sidebar Item.
///
/// Worker sections in the main window's sidebar, next to the links. Their
/// raw values share the sidebar's selection with link IDs, so they use a
/// prefix no link ID has.
///
/// - Since: 2.3.0
///
internal enum MacOS_SidebarItem: String, CaseIterable, Identifiable {
    ///
    /// macOS Sidebar Item - Trackers.
    ///
    /// The Worker's trackers, for Admins.
    ///
    /// - Since: 2.3.0
    ///
    case trackers = "bsl-sidebar:trackers";

    ///
    /// macOS Sidebar Item - Worker settings.
    ///
    /// Fallback URL and root page, for everyone in Database mode.
    ///
    /// - Since: 2.3.0
    ///
    case workerSettings = "bsl-sidebar:worker-settings";

    ///
    /// macOS Sidebar Item - Access tokens.
    ///
    /// The Worker's access tokens, for Admins.
    ///
    /// - Since: 2.3.0
    ///
    case accessTokens = "bsl-sidebar:access-tokens";

    ///
    /// macOS Sidebar Item - ID.
    ///
    /// The raw value.
    ///
    /// - Since: 2.3.0
    ///
    internal var id: String {
        return self.rawValue;
    }

    ///
    /// macOS Sidebar Item - Title.
    ///
    /// Row title.
    ///
    /// - Since: 2.3.0
    ///
    internal var title: LocalizedStringKey {
        switch self {
            case .trackers: do {
                return "Trackers";
            }

            case .workerSettings: do {
                return "Worker Settings";
            }

            case .accessTokens: do {
                return "Access Tokens";
            }
        }
    }

    ///
    /// macOS Sidebar Item - System image.
    ///
    /// Row SF Symbol.
    ///
    /// - Since: 2.3.0
    ///
    internal var systemImage: String {
        switch self {
            case .trackers: do {
                return "antenna.radiowaves.left.and.right";
            }

            case .workerSettings: do {
                return "gearshape.2";
            }

            case .accessTokens: do {
                return "lock.shield";
            }
        }
    }

    ///
    /// macOS Sidebar Item - Needs unlock.
    ///
    /// Whether the item opens the unlock sheet before editing is unlocked.
    /// Worker Settings stays viewable.
    ///
    /// - Since: 2.3.0
    ///
    internal var needsUnlock: Bool {
        return self != .workerSettings;
    }
}
