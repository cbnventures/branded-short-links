import Testing

@testable import BSL

///
/// Apple Tests.
///
/// - Since: 2.2.0
///
internal struct AppleTests {
    ///
    /// Apple Tests - Application Loads.
    ///
    /// Confirms the test target can load the application module.
    ///
    /// - Since: 2.2.0
    ///
    @Test
    internal func applicationLoads() {
        #expect(true)
    }
}
