import Foundation;

///
/// Deployment Session.
///
/// Tracks whether the app has no Worker to show, is showing the built-in
/// demo, or is showing one of the added Workers, which decides between the
/// Add Worker and links screens.
///
/// - Since: 2.2.0
///
internal enum DeploymentSession: Equatable, Sendable {
    ///
    /// Deployment Session - No worker.
    ///
    /// No Worker is added and no demo is running, so each platform shows its
    /// Add Worker screen.
    ///
    /// - Since: 2.2.0
    ///
    case noWorker;

    ///
    /// Deployment Session - Demo.
    ///
    /// Built-in sample deployment loaded on the device with no network access
    /// and nothing written to the Keychain.
    ///
    /// - Since: 2.2.0
    ///
    case demo;

    ///
    /// Deployment Session - Worker.
    ///
    /// Added Worker whose links are showing, reached with the attached
    /// credentials, which the Keychain keeps with the other Workers.
    ///
    /// - Since: 2.2.0
    ///
    case worker(DeploymentCredentials);
}
