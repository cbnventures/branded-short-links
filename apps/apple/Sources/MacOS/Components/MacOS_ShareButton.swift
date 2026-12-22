import SwiftUI;

///
/// macOS Share Button.
///
/// Share control for a short link on macOS using the standard share menu.
///
/// - Since: 2.2.0
///
internal struct MacOS_ShareButton<ShareLabel: View>: View {
    ///
    /// macOS Share Button - URL.
    ///
    /// Short link to share.
    ///
    /// - Since: 2.2.0
    ///
    internal let url: URL;

    ///
    /// macOS Share Button - Presentation delay.
    ///
    /// Unused on macOS; kept for shared-caller compatibility during the
    /// per-platform split.
    ///
    /// - Since: 2.2.0
    ///
    internal var presentationDelay: Duration = .zero;

    ///
    /// macOS Share Button - Label.
    ///
    /// Content shown on the control.
    ///
    /// - Since: 2.2.0
    ///
    @ViewBuilder internal let label: () -> ShareLabel;

    ///
    /// macOS Share Button - Body.
    ///
    /// A standard macOS share link for the URL.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        ShareLink(item: self.url) {
            self.label();
        }
    }
}
