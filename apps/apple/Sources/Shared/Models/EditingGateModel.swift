import Foundation;

///
/// Editing Gate.
///
/// Whether the editing screens open or show the unlock sheet first. The demo
/// is always unlocked.
///
/// - Since: UNRELEASED
///
internal enum EditingGate {
    ///
    /// Editing Gate - Is unlocked.
    ///
    /// Whether editing is unlocked for the Worker on screen.
    ///
    /// - Parameter isPurchased: Is purchased.
    /// - Parameter isDemo: Is demo.
    ///
    /// - Returns: Whether editing opens straight away.
    ///
    /// - Since: UNRELEASED
    ///
    internal static func isUnlocked(isPurchased: Bool, isDemo: Bool) -> Bool {
        return isPurchased || isDemo;
    }
}
