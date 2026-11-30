import Foundation;
#if canImport(UIKit)
import UIKit;
#endif

///
/// App Icon Theme.
///
/// - Since: 2.2.0
///
internal enum AppIconTheme: String, CaseIterable, Identifiable {
    ///
    /// App Icon Theme - Default.
    ///
    /// - Since: 2.2.0
    ///
    case `default` = "Default";

    ///
    /// App Icon Theme - Ultraviolet.
    ///
    /// - Since: 2.2.0
    ///
    case ultraviolet = "Ultraviolet";

    ///
    /// App Icon Theme - Infrared.
    ///
    /// - Since: 2.2.0
    ///
    case infrared = "Infrared";

    ///
    /// App Icon Theme - Plasma.
    ///
    /// - Since: 2.2.0
    ///
    case plasma = "Plasma";

    ///
    /// App Icon Theme - Neon.
    ///
    /// - Since: 2.2.0
    ///
    case neon = "Neon";

    ///
    /// App Icon Theme - Ion.
    ///
    /// - Since: 2.2.0
    ///
    case ion = "Ion";

    ///
    /// App Icon Theme - Arc.
    ///
    /// - Since: 2.2.0
    ///
    case arc = "Arc";

    ///
    /// App Icon Theme - Flare.
    ///
    /// - Since: 2.2.0
    ///
    case flare = "Flare";

    ///
    /// App Icon Theme - Beacon.
    ///
    /// - Since: 2.2.0
    ///
    case beacon = "Beacon";

    ///
    /// App Icon Theme - Static.
    ///
    /// - Since: 2.2.0
    ///
    case `static` = "Static";

    ///
    /// App Icon Theme - ID.
    ///
    /// - Since: 2.2.0
    ///
    internal var id: String { rawValue; }

    ///
    /// App Icon Theme - Alternate icon name.
    ///
    /// - Returns: Alternate icon name.
    ///
    /// - Since: 2.2.0
    ///
    internal var alternateIconName: String? {
        switch self {
        case .default:
            return nil;
        case .ultraviolet:
            return "AppIconUltraviolet";
        case .infrared:
            return "AppIconInfrared";
        case .plasma:
            return "AppIconPlasma";
        case .neon:
            return "AppIconNeon";
        case .ion:
            return "AppIconIon";
        case .arc:
            return "AppIconArc";
        case .flare:
            return "AppIconFlare";
        case .beacon:
            return "AppIconBeacon";
        case .static:
            return "AppIconStatic";
        }
    }

    ///
    /// App Icon Theme - Is available.
    ///
    /// Reads the alternate icons the asset catalog compiler listed in the
    /// app's "Info.plist".
    ///
    /// - Since: 2.2.0
    ///
    internal var isAvailable: Bool {
        #if os(iOS)
        guard let name = alternateIconName else {
            return true;
        }

        guard let icons = Bundle.main.object(forInfoDictionaryKey: "CFBundleIcons") as? [String: Any] else {
            return false;
        }

        guard let alternates = icons["CFBundleAlternateIcons"] as? [String: Any] else {
            return false;
        }

        return alternates[name] != nil;
        #else
        return self == .default;
        #endif
    }

    ///
    /// App Icon Theme - Current theme.
    ///
    /// - Returns: Current theme.
    ///
    /// - Since: 2.2.0
    ///
    @MainActor
    internal static var current: AppIconTheme {
        #if os(iOS)
        guard let name = UIApplication.shared.alternateIconName else {
            return .default;
        }

        return Self.allCases.first { theme in theme.alternateIconName == name } ?? .default;
        #else
        return .default;
        #endif
    }

    #if os(iOS)
    ///
    /// App Icon Theme - Apply.
    ///
    /// Applies this theme through iOS's alternate-icon API.
    ///
    /// - Parameter completion: Completion receiving the system icon-change error.
    ///
    /// - Since: 2.2.0
    ///
    @MainActor
    internal func apply(completion: @escaping @MainActor @Sendable (Error?) -> Void = { _ in }) {
        guard isAvailable else {
            completion(nil);

            return;
        }

        guard Self.current != self else {
            completion(nil);

            return;
        }

        let iconName = alternateIconName;

        Task {
            do {
                try await UIApplication.shared.setAlternateIconName(iconName);

                completion(nil);
            } catch {
                completion(error);
            }
        };
    }
    #endif
}
