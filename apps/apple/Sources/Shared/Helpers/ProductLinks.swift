import Foundation;

///
/// Product Links.
///
/// Documentation pages the app points to from Add Worker and the About
/// screens, kept in one place so every surface links to the same page.
///
/// - Since: 2.2.0
///
internal enum ProductLinks {
    ///
    /// Product Links - Documentation URL.
    ///
    /// Home page of the Branded Short Links documentation site, linked from
    /// the About screens.
    ///
    /// - Since: 2.2.0
    ///
    internal static let documentationURL: URL? = URL(string: "https://bsl.cbnventures.io/");

    ///
    /// Product Links - App access guide URL.
    ///
    /// Configuration docs section that explains app access users and access
    /// keys, linked from the Add Worker screens.
    ///
    /// - Since: 2.2.0
    ///
    internal static let appAccessGuideURL: URL? = URL(string: "https://bsl.cbnventures.io/docs/configuration/settings#app-access");

    ///
    /// Product Links - Database mode guide URL.
    ///
    /// Deployment docs page that explains how to turn on Database mode,
    /// linked from the "Editing Needs Database Mode" note.
    ///
    /// - Since: UNRELEASED
    ///
    internal static let databaseModeGuideURL: URL? = URL(string: "https://bsl.cbnventures.io/docs/deployment/database-mode/");

    ///
    /// Product Links - Terms of use URL.
    ///
    /// Terms of Use page on the documentation site, linked from the Legal
    /// section of Settings.
    ///
    /// - Since: 2.2.0
    ///
    internal static let termsOfUseURL: URL? = URL(string: "https://bsl.cbnventures.io/terms-of-use/");

    ///
    /// Product Links - Privacy policy URL.
    ///
    /// Privacy Policy page on the documentation site, linked from the Legal
    /// section of Settings.
    ///
    /// - Since: 2.2.0
    ///
    internal static let privacyPolicyURL: URL? = URL(string: "https://bsl.cbnventures.io/privacy-policy/");
}
