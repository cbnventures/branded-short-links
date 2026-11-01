import SwiftUI;

///
/// Root View.
///
/// Shows the Add Worker screen while no Worker is added and the links screen
/// for the demo or an added Worker, swapping as the session changes.
///
/// - Since: 2.1.2
///
internal struct iOS_RootView: View {
    ///
    /// Root View - Deployment store.
    ///
    /// Shared store whose session decides which screen is shown and whose
    /// Keychain warning drives the alert.
    ///
    /// - Since: 2.1.2
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// Root View - Credential storage alert binding.
    ///
    /// Presents the Keychain warning while one is pending and clears it when
    /// the alert is dismissed.
    ///
    /// - Since: 2.1.2
    ///
    private var credentialStorageAlertBinding: Binding<Bool> {
        return Binding(
            get: {
                return self.deploymentStore.credentialStorageIssue != nil;
            },
            set: { isPresented in
                if !isPresented {
                    self.deploymentStore.dismissCredentialStorageIssue();
                }
            }
        );
    }

    ///
    /// Root View - Body.
    ///
    /// Switches between Add Worker and the links screen, with the Keychain
    /// warning attached above both so it survives the switch.
    ///
    /// - Since: 2.1.2
    ///
    internal var body: some View {
        Group {
            if self.deploymentStore.hasNoWorker {
                iOS_AddWorkerView(isFirstWorker: true);
            } else {
                iOS_HomeView();
            }
        }
        .alert("Workers Not Saved", isPresented: self.credentialStorageAlertBinding) {
            Button("OK", role: .cancel) {
                self.deploymentStore.dismissCredentialStorageIssue();
            };
        } message: {
            Text(verbatim: self.deploymentStore.credentialStorageIssue ?? "");
        };
    }
}
