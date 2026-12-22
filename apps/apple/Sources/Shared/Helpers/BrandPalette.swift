import SwiftUI;
#if canImport(UIKit)
import UIKit;
#endif
#if canImport(AppKit)
import AppKit;
#endif

///
/// Brand Palette.
///
/// Branded Short Links colors used by the welcome and Add Worker screens.
/// Lime fills carry dark ink, because white on lime is too low in contrast,
/// and text on the page uses a darker lime in light mode for the same reason.
///
/// - Since: 2.2.0
///
internal enum BrandPalette {
    ///
    /// Brand Palette - Lime.
    ///
    /// Primary brand color (#84CC16), used for the mark tile and the primary
    /// button.
    ///
    /// - Since: 2.2.0
    ///
    internal static let lime: Color = Color(red: 0x84 / 255, green: 0xCC / 255, blue: 0x16 / 255);

    ///
    /// Brand Palette - Ink.
    ///
    /// Near-black green (#0F1A04) for text and symbols on lime fills.
    ///
    /// - Since: 2.2.0
    ///
    internal static let ink: Color = Color(red: 0x0F / 255, green: 0x1A / 255, blue: 0x04 / 255);

    ///
    /// Brand Palette - Accent.
    ///
    /// Text-safe lime for links, step badges, and tonal buttons: dark lime
    /// (#4D7C0F) in light mode and light lime (#B5E86A) in dark mode.
    ///
    /// - Since: 2.2.0
    ///
    internal static let accent: Color = BrandPalette.adaptive(
        light: (red: 0x4D, green: 0x7C, blue: 0x0F),
        dark: (red: 0xB5, green: 0xE8, blue: 0x6A)
    );

    ///
    /// Brand Palette - Tonal fill.
    ///
    /// Translucent lime behind tonal buttons, badges, and the step pill.
    ///
    /// - Since: 2.2.0
    ///
    internal static let tonalFill: Color = BrandPalette.lime.opacity(0.16);

    ///
    /// Brand Palette - Amber.
    ///
    /// Text-safe amber for temporary redirect badges and refresh warnings:
    /// dark amber (#B45309) in light mode and light amber (#F5C26B) in dark
    /// mode.
    ///
    /// - Since: 2.2.0
    ///
    internal static let amber: Color = BrandPalette.adaptive(
        light: (red: 0xB4, green: 0x53, blue: 0x09),
        dark: (red: 0xF5, green: 0xC2, blue: 0x6B)
    );

    ///
    /// Brand Palette - Amber fill.
    ///
    /// Translucent amber (#F59E0B at 14%) behind temporary redirect badges.
    ///
    /// - Since: 2.2.0
    ///
    internal static let amberFill: Color = Color(red: 0xF5 / 255, green: 0x9E / 255, blue: 0x0B / 255).opacity(0.14);

    ///
    /// Brand Palette - Adaptive.
    ///
    /// Builds a color that switches between a light-mode and dark-mode value
    /// with the system appearance.
    ///
    /// - Parameter light: Light.
    /// - Parameter dark: Dark.
    ///
    /// - Returns: The adaptive color.
    ///
    /// - Since: 2.2.0
    ///
    private static func adaptive(light: (red: Int, green: Int, blue: Int), dark: (red: Int, green: Int, blue: Int)) -> Color {
        #if os(iOS)
        return Color(uiColor: UIColor { traitCollection in
            let components = (traitCollection.userInterfaceStyle == .dark) ? dark : light;

            return UIColor(red: CGFloat(components.red) / 255, green: CGFloat(components.green) / 255, blue: CGFloat(components.blue) / 255, alpha: 1);
        });
        #else
        return Color(nsColor: NSColor(name: nil) { appearance in
            let isDark = appearance.bestMatch(from: [.aqua, .darkAqua]) == .darkAqua;
            let components = isDark ? dark : light;

            return NSColor(red: CGFloat(components.red) / 255, green: CGFloat(components.green) / 255, blue: CGFloat(components.blue) / 255, alpha: 1);
        });
        #endif
    }
}

///
/// Brand Surfaces.
///
/// System surface colors for the page and the cards on it, so both follow
/// light and dark mode on each platform.
///
/// - Since: 2.2.0
///
internal enum BrandSurfaces {
    ///
    /// Brand Surfaces - Page background.
    ///
    /// Background behind the whole screen.
    ///
    /// - Since: 2.2.0
    ///
    internal static var pageBackground: Color {
        #if os(iOS)
        return Color(uiColor: .systemGroupedBackground);
        #else
        return Color(nsColor: .windowBackgroundColor);
        #endif
    }

    ///
    /// Brand Surfaces - Card background.
    ///
    /// Background of the cards that hold fields and preview rows.
    ///
    /// - Since: 2.2.0
    ///
    internal static var cardBackground: Color {
        #if os(iOS)
        return Color(uiColor: .secondarySystemGroupedBackground);
        #else
        return Color(nsColor: .controlBackgroundColor);
        #endif
    }
}
