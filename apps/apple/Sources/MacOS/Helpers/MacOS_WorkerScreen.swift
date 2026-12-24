import SwiftUI;

///
/// macOS Worker Screen.
///
/// Screens that Worker Settings pushes in the main window's detail column,
/// for Admins. The same Trackers and Access Tokens rows as on iPhone.
///
/// - Since: 2.3.0
///
internal enum MacOS_WorkerScreen: String, CaseIterable, Identifiable {
    ///
    /// macOS Worker Screen - Trackers.
    ///
    /// The Worker's trackers.
    ///
    /// - Since: 2.3.0
    ///
    case trackers;

    ///
    /// macOS Worker Screen - Access tokens.
    ///
    /// The Worker's access tokens.
    ///
    /// - Since: 2.3.0
    ///
    case accessTokens;

    ///
    /// macOS Worker Screen - ID.
    ///
    /// The raw value.
    ///
    /// - Since: 2.3.0
    ///
    internal var id: String {
        return self.rawValue;
    }

    ///
    /// macOS Worker Screen - Title.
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

            case .accessTokens: do {
                return "Access Tokens";
            }
        }
    }

    ///
    /// macOS Worker Screen - System image.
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

            case .accessTokens: do {
                return "lock.shield";
            }
        }
    }
}
