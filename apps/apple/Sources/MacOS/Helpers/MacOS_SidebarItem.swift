import SwiftUI;

///
/// macOS Sidebar Item.
///
/// Worker sections in the main window's sidebar, next to the links. Their
/// raw values share the sidebar's selection with link IDs, so they use a
/// prefix no link ID has.
///
/// - Since: UNRELEASED
///
internal enum MacOS_SidebarItem: String, CaseIterable, Identifiable {
    ///
    /// macOS Sidebar Item - Trackers.
    ///
    /// The Worker's trackers, for Admins.
    ///
    /// - Since: UNRELEASED
    ///
    case trackers = "bsl-sidebar:trackers";

    ///
    /// macOS Sidebar Item - Worker settings.
    ///
    /// Fallback URL and root page, for everyone in Database mode.
    ///
    /// - Since: UNRELEASED
    ///
    case workerSettings = "bsl-sidebar:worker-settings";

    ///
    /// macOS Sidebar Item - Access tokens.
    ///
    /// The Worker's access tokens, for Admins.
    ///
    /// - Since: UNRELEASED
    ///
    case accessTokens = "bsl-sidebar:access-tokens";

    ///
    /// macOS Sidebar Item - ID.
    ///
    /// The raw value.
    ///
    /// - Since: UNRELEASED
    ///
    internal var id: String {
        return self.rawValue;
    }

    ///
    /// macOS Sidebar Item - Title.
    ///
    /// Row title.
    ///
    /// - Since: UNRELEASED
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
    /// - Since: UNRELEASED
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
    /// - Since: UNRELEASED
    ///
    internal var needsUnlock: Bool {
        return self != .workerSettings;
    }
}
