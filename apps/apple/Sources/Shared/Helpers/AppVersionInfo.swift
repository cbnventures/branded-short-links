import Foundation;

///
/// App Version Info.
///
/// Reads the marketing version and build number from the bundle, so the
/// settings screens can show which release is running.
///
/// - Since: 2.1.2
///
internal enum AppVersionInfo {
    ///
    /// App Version Info - Label.
    ///
    /// Version and build joined the way the settings rows show them, such as
    /// "2.1.2 (1)".
    ///
    /// - Since: 2.1.2
    ///
    internal static var label: String {
        let marketingVersion = Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? "0.0.0";
        let buildNumber = Bundle.main.object(forInfoDictionaryKey: "CFBundleVersion") as? String ?? "0";

        return "\(marketingVersion) (\(buildNumber))";
    }
}
