import Testing

@testable import BSL

///
/// Apple Tests.
///
/// - Since: 2.1.2
///
internal struct AppleTests {
    ///
    /// Apple Tests - Application Loads.
    ///
    /// Confirms the test target can load the application module.
    ///
    /// - Since: 2.1.2
    ///
    @Test
    internal func applicationLoads() {
        #expect(true)
    }
}
