import Foundation;

///
/// Unit Test Runtime.
///
/// Detects when the app is only hosting the unit tests, so launch work that
/// reads the Keychain or calls a deployment is skipped during test runs.
///
/// - Since: 2.2.0
///
internal enum UnitTestRuntime {
    ///
    /// Unit Test Runtime - Is active.
    ///
    /// Checks for the environment variables XCTest sets in the host app,
    /// which Swift Testing runs also carry.
    ///
    /// - Parameter environment: Environment.
    ///
    /// - Returns: Whether the process is hosting a test run.
    ///
    /// - Since: 2.2.0
    ///
    internal static func isActive(environment: [String: String] = ProcessInfo.processInfo.environment) -> Bool {
        return environment["XCTestConfigurationFilePath"] != nil
            || environment["XCTestBundlePath"] != nil
            || environment["XCTestSessionIdentifier"] != nil;
    }
}
