import SwiftUI;

///
/// macOS Root View.
///
/// Main window content: the Add Worker screen while no Worker is added, or
/// the links split view for the demo or an added Worker.
///
/// - Since: 2.2.0
///
internal struct MacOS_RootView: View {
    ///
    /// macOS Root View - Deployment store.
    ///
    /// Shared store whose session decides which screen is shown and whose
    /// Keychain warning drives the alert.
    ///
    /// - Since: 2.2.0
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// macOS Root View - Is showing linked add worker.
    ///
    /// Whether the Add Worker sheet opened by a bsl://add-worker link is up,
    /// used while a Worker is already added and no Add Worker screen is open.
    ///
    /// - Since: 2.2.0
    ///
    @State private var isShowingLinkedAddWorker: Bool = false;

    ///
    /// macOS Root View - Credential storage alert binding.
    ///
    /// Presents the Keychain warning while one is pending and clears it when
    /// the alert is dismissed.
    ///
    /// - Since: 2.2.0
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
    /// macOS Root View - Body.
    ///
    /// Switches between Add Worker and the links split view, with the
    /// Keychain warning attached above both so it survives the switch.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        Group {
            if self.deploymentStore.hasNoWorker {
                MacOS_AddWorkerView(isFirstWorker: true);
            } else {
                MacOS_HomeView();
            }
        }
        .sheet(isPresented: self.$isShowingLinkedAddWorker) {
            MacOS_AddWorkerView(isFirstWorker: false)
                .environmentObject(self.deploymentStore);
        }
        .onAppear {
            self.showPendingAddWorkerLink();
        }
        .onChange(of: self.deploymentStore.pendingAddWorkerLink) {
            self.showPendingAddWorkerLink();
        }
        .alert("Workers Not Saved", isPresented: self.credentialStorageAlertBinding) {
            Button("OK", role: .cancel) {
                self.deploymentStore.dismissCredentialStorageIssue();
            };
        } message: {
            Text(verbatim: self.deploymentStore.credentialStorageIssue ?? "");
        };
    }

    ///
    /// macOS Root View - Show pending add worker link.
    ///
    /// Opens Add Worker as a sheet for an opened bsl://add-worker link when
    /// the links window is showing and no Add Worker screen is open to take
    /// it. The sheet fills the details in at Step 2.
    ///
    /// - Since: 2.2.0
    ///
    private func showPendingAddWorkerLink() {
        guard
            self.deploymentStore.pendingAddWorkerLink != nil,
            !self.deploymentStore.hasNoWorker,
            self.deploymentStore.openAddWorkerFlowCount == 0,
            !self.isShowingLinkedAddWorker
        else {
            return;
        }

        self.isShowingLinkedAddWorker = true;
    }
}
