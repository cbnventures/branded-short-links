import SwiftUI;

///
/// macOS Settings Icon Tile.
///
/// An SF Symbol on a small soft-lime tile at the start of a Worker Settings,
/// Trackers, or Access Tokens row, like the icons in System Settings.
///
/// - Since: 2.3.0
///
internal struct MacOS_SettingsIconTile: View {
    ///
    /// macOS Settings Icon Tile - System image.
    ///
    /// SF Symbol drawn on the tile.
    ///
    /// - Since: 2.3.0
    ///
    internal let systemImage: String;

    ///
    /// macOS Settings Icon Tile - Body.
    ///
    /// The symbol in the brand accent on a rounded tonal square. Decorative,
    /// so VoiceOver skips it and reads the row's text.
    ///
    /// - Since: 2.3.0
    ///
    internal var body: some View {
        Image(systemName: self.systemImage)
            .font(.system(size: 13, weight: .medium))
            .foregroundStyle(BrandPalette.accent)
            .frame(width: 26, height: 26)
            .background(
                RoundedRectangle(cornerRadius: 7, style: .continuous)
                    .fill(BrandPalette.tonalFill)
            )
            .accessibilityHidden(true);
    }
}

///
/// macOS Settings Page Width.
///
/// Keeps a Worker Settings, Trackers, or Access Tokens page's boxes at about
/// the width of a System Settings page in very wide windows, lined up under
/// the title, so a row's name and its buttons stay close together. The form
/// still fills the column, so its scrolling and the toolbar's edge stay
/// whole; only the content gets a wider trailing margin.
///
/// - Since: 2.3.0
///
private struct MacOS_SettingsPageWidth: ViewModifier {
    ///
    /// macOS Settings Page Width - Max width.
    ///
    /// Widest the page lays out before the trailing margin grows, which
    /// keeps the boxes about 680 points wide.
    ///
    /// - Since: 2.3.0
    ///
    private static let maxWidth: CGFloat = 720;

    ///
    /// macOS Settings Page Width - Body.
    ///
    /// The page with the system margins up to the max width. Beyond it, the
    /// extra width goes into the trailing margin, on top of the form's own
    /// inset, so the boxes keep their width without a jump.
    ///
    /// - Parameter content: Content.
    ///
    /// - Returns: The page.
    ///
    /// - Since: 2.3.0
    ///
    fileprivate func body(content: Content) -> some View {
        GeometryReader { proxy in
            let extraWidth = proxy.size.width - MacOS_SettingsPageWidth.maxWidth;

            content
                .contentMargins(.trailing, (extraWidth > 0) ? extraWidth : nil, for: .scrollContent);
        };
    }
}

extension View {
    ///
    /// View - macOS settings page width.
    ///
    /// Keeps a Worker Settings, Trackers, or Access Tokens page's boxes at
    /// about the width of a System Settings page in very wide windows.
    ///
    /// - Returns: The page with its width kept.
    ///
    /// - Since: 2.3.0
    ///
    internal func macOS_settingsPageWidth() -> some View {
        return self.modifier(MacOS_SettingsPageWidth());
    }
}
