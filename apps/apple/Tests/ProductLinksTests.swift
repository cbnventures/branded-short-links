import Testing;

@testable import BSL;

///
/// Product Links Tests.
///
/// Checks the legal page addresses opened from Settings.
///
/// - Since: 2.3.1
///
internal struct ProductLinksTests {
    ///
    /// Product Links Tests - Legal URLs.
    ///
    /// Confirms Terms of Use and Privacy Policy point to the canonical
    /// documentation site paths.
    ///
    /// - Since: 2.3.1
    ///
    @Test
    internal func legalURLs() {
        #expect(ProductLinks.termsOfUseURL?.absoluteString == "https://bsl.cbnventures.io/terms/");
        #expect(ProductLinks.privacyPolicyURL?.absoluteString == "https://bsl.cbnventures.io/privacy/");
    }
}
