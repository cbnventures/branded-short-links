#if os(macOS)
import Testing;

@testable import BSL;

///
/// macOS Access Tokens View Tests.
///
/// Checks the line under each token's name: its role, then when it was last
/// used, as on Android. "This device" is a separate tag, not part of it.
///
/// - Since: 2.3.0
///
@MainActor
internal struct MacOS_AccessTokensViewTests {
    ///
    /// macOS Access Tokens View Tests - Puts the role before the last use.
    ///
    /// A used token reads "Editor · Last used Dec 22".
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func putsRoleBeforeLastUse() {
        let token = DeploymentAccessToken(id: "tok_1", name: "alex-editor", role: .editor, lastUsedOn: "2026-12-22");

        #expect(token.lastUsedLabel.hasPrefix("Last used "));
        #expect(MacOS_AccessTokensView.subtitle(for: token) == "Editor · \(token.lastUsedLabel)");
    }

    ///
    /// macOS Access Tokens View Tests - Says never used.
    ///
    /// A token that was never used reads "Viewer · Never used".
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func saysNeverUsed() {
        let token = DeploymentAccessToken(id: "tok_2", name: "sam-viewer", role: .viewer, lastUsedOn: nil);

        #expect(MacOS_AccessTokensView.subtitle(for: token) == "Viewer · Never used");
    }
}
#endif
