import Foundation;

///
/// App Version Info.
///
/// Reads the marketing version and build number from the bundle, so the
/// settings screens can show which release is running.
///
/// - Since: 2.2.0
///
internal enum AppVersionInfo {
    ///
    /// App Version Info - Label.
    ///
    /// Version and build joined the way the settings rows show them, such as
    /// "2.1.2 (1)".
    ///
    /// - Since: 2.2.0
    ///
    internal static var label: String {
        let marketingVersion = Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? "0.0.0";
        let buildNumber = Bundle.main.object(forInfoDictionaryKey: "CFBundleVersion") as? String ?? "0";

        return "\(marketingVersion) (\(buildNumber))";
    }

    ///
    /// App Version Info - Channel label.
    ///
    /// Build configuration the settings rows show beside the version: Debug
    /// for development builds, Release for store builds. Debug screenshot
    /// scenes show Release, as the store build they picture does.
    ///
    /// - Since: 2.2.0
    ///
    internal static var channelLabel: String {
        #if DEBUG
        if ScreenshotScene.active != nil {
            return String(localized: "Release");
        }

        return String(localized: "Debug");
        #else
        return String(localized: "Release");
        #endif
    }
}
