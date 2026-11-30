import SwiftUI;
#if canImport(UIKit)
import UIKit;
#endif
#if canImport(AppKit)
import AppKit;
#endif

///
/// App Appearance.
///
/// Light or dark choice from Settings. System follows the device, while Light
/// and Dark override it for this app only.
///
/// - Since: 2.2.0
///
internal enum AppAppearance: String, CaseIterable, Identifiable {
    ///
    /// App Appearance - System.
    ///
    /// Follows the device's own light or dark setting.
    ///
    /// - Since: 2.2.0
    ///
    case system = "System";

    ///
    /// App Appearance - Light.
    ///
    /// Always light, whatever the device uses.
    ///
    /// - Since: 2.2.0
    ///
    case light = "Light";

    ///
    /// App Appearance - Dark.
    ///
    /// Always dark, whatever the device uses.
    ///
    /// - Since: 2.2.0
    ///
    case dark = "Dark";

    ///
    /// App Appearance - ID.
    ///
    /// Identifies each choice by its raw value, which is also the saved value.
    ///
    /// - Since: 2.2.0
    ///
    internal var id: String {
        return self.rawValue;
    }

    ///
    /// App Appearance - Symbol name.
    ///
    /// SF Symbol drawn beside each choice in the Appearance list.
    ///
    /// - Since: 2.2.0
    ///
    internal var symbolName: String {
        switch self {
            case .system:
                return "circle.lefthalf.filled";
            case .light:
                return "sun.max.fill";
            case .dark:
                return "moon.fill";
        }
    }

    ///
    /// App Appearance - Icon tint.
    ///
    /// Color of each choice's symbol in the Appearance list.
    ///
    /// - Since: 2.2.0
    ///
    internal var iconTint: Color {
        switch self {
            case .system:
                return .purple;
            case .light:
                return .orange;
            case .dark:
                return .indigo;
        }
    }

    ///
    /// App Appearance - Storage key.
    ///
    /// User defaults key holding the saved choice.
    ///
    /// - Since: 2.2.0
    ///
    private static let storageKey: String = "app_appearance.preferred_scheme";

    ///
    /// App Appearance - Current.
    ///
    /// Saved choice, or System when nothing has been saved yet.
    ///
    /// - Since: 2.2.0
    ///
    internal static var current: AppAppearance {
        guard let storedValue = UserDefaults.standard.string(forKey: AppAppearance.storageKey) else {
            return .system;
        }

        return AppAppearance(rawValue: storedValue) ?? .system;
    }

    ///
    /// App Appearance - Apply.
    ///
    /// Saves the choice, unless restoring it at launch, and applies it to
    /// every open window.
    ///
    /// - Parameter shouldSave: Should save.
    ///
    /// - Since: 2.2.0
    ///
    @MainActor
    internal func apply(shouldSave: Bool = true) {
        if shouldSave {
            UserDefaults.standard.set(self.rawValue, forKey: AppAppearance.storageKey);
        }

        #if os(iOS)
        let interfaceStyle: UIUserInterfaceStyle;

        switch self {
            case .system:
                interfaceStyle = .unspecified;
            case .light:
                interfaceStyle = .light;
            case .dark:
                interfaceStyle = .dark;
        }

        for scene in UIApplication.shared.connectedScenes {
            guard let windowScene = scene as? UIWindowScene else {
                continue;
            }

            for window in windowScene.windows {
                window.overrideUserInterfaceStyle = interfaceStyle;
            }
        }
        #elseif os(macOS)
        switch self {
            case .system:
                NSApplication.shared.appearance = nil;
            case .light:
                NSApplication.shared.appearance = NSAppearance(named: .aqua);
            case .dark:
                NSApplication.shared.appearance = NSAppearance(named: .darkAqua);
        }
        #endif
    }
}
