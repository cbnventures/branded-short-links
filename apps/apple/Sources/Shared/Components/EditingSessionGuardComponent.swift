import SwiftUI;

///
/// Editing Session Guard.
///
/// Watches what an open form was allowed to change when it opened: the
/// same Worker or demo session, Full App Access (or the demo), and the
/// token's role. When any of them is lost, such as another window switching
/// Workers or a refund, it runs its handler so the form closes before it
/// can send anything.
///
/// - Since: UNRELEASED
///
private struct EditingSessionGuard: ViewModifier {
    ///
    /// Editing Session Guard - Session ID.
    ///
    /// Session the form was opened for.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate let sessionID: DeploymentSessionID;

    ///
    /// Editing Session Guard - Permission.
    ///
    /// What the form's change needs from the role.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate let permission: EditingPermission;

    ///
    /// Editing Session Guard - Is active.
    ///
    /// Whether the guard watches. Off once nothing is left to send, such as
    /// a new token's key showing.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate let isActive: Bool;

    ///
    /// Editing Session Guard - On lost.
    ///
    /// Runs when the form can no longer send its change.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate let onLost: () -> Void;

    ///
    /// Editing Session Guard - Deployment store.
    ///
    /// Shared store that holds the open session and role.
    ///
    /// - Since: UNRELEASED
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// Editing Session Guard - Purchase store.
    ///
    /// Shared store that says whether editing is unlocked.
    ///
    /// - Since: UNRELEASED
    ///
    @EnvironmentObject private var purchaseStore: PurchaseStore;

    ///
    /// Editing Session Guard - Is allowed.
    ///
    /// Whether the form could still send its change.
    ///
    /// - Since: UNRELEASED
    ///
    private var isAllowed: Bool {
        return self.deploymentStore.allowsEditing(for: self.sessionID, isPurchased: self.purchaseStore.isUnlocked, permission: self.permission);
    }

    ///
    /// Editing Session Guard - Body.
    ///
    /// Checks when the form appears and whenever the answer changes.
    ///
    /// - Parameter content: Content.
    ///
    /// - Returns: The content, watched.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate func body(content: Content) -> some View {
        content
            .onAppear {
                if self.isActive && !self.isAllowed {
                    self.onLost();
                }
            }
            .onChange(of: self.isAllowed) { _, isAllowed in
                if self.isActive && !isAllowed {
                    self.onLost();
                }
            };
    }
}

///
/// Editing Unreachable Section.
///
/// Shown at the top of an open form while its change can't reach the
/// Worker (offline, or the access key changed). The form keeps its draft
/// and Save stays off; Try Again reloads the Worker, which turns Save back
/// on once it answers.
///
/// - Since: UNRELEASED
///
internal struct EditingUnreachableSection: View {
    ///
    /// Editing Unreachable Section - Deployment store.
    ///
    /// Shared store that says why the Worker can't be reached.
    ///
    /// - Since: UNRELEASED
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// Editing Unreachable Section - Body.
    ///
    /// The reason, and Try Again unless the key changed (which needs a new
    /// QR code instead).
    ///
    /// - Since: UNRELEASED
    ///
    internal var body: some View {
        if let message = self.deploymentStore.editingUnreachableMessage {
            Section {
                FormIssueLabel(message: message);

                if !self.deploymentStore.isKeyChanged {
                    Button("Try Again") {
                        Task {
                            await self.deploymentStore.refresh();
                        };
                    }
                    .disabled(self.deploymentStore.isRefreshing);
                }
            };
        }
    }
}

extension View {
    ///
    /// View - Editing session guard.
    ///
    /// Runs the handler as soon as a form opened for the given session can
    /// no longer send its change.
    ///
    /// - Parameter sessionID: Session the form was opened for.
    /// - Parameter permission: What the change needs.
    /// - Parameter isActive: Whether to watch.
    /// - Parameter onLost: Runs when the change can't be sent anymore.
    ///
    /// - Returns: The view, watched.
    ///
    /// - Since: UNRELEASED
    ///
    internal func editingSessionGuard(_ sessionID: DeploymentSessionID, permission: EditingPermission, isActive: Bool = true, onLost: @escaping () -> Void) -> some View {
        return self.modifier(EditingSessionGuard(sessionID: sessionID, permission: permission, isActive: isActive, onLost: onLost));
    }
}
