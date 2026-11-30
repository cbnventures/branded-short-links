import SwiftUI;

///
/// Root View.
///
/// Shows the Add Worker screen while no Worker is added and the links screen
/// for the demo or an added Worker, swapping as the session changes.
///
/// - Since: 2.2.0
///
internal struct iOS_RootView: View {
    ///
    /// Root View - Deployment store.
    ///
    /// Shared store whose session decides which screen is shown and whose
    /// Keychain warning drives the alert.
    ///
    /// - Since: 2.2.0
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// Root View - Horizontal size class.
    ///
    /// Regular on a full-screen iPad or a wide iPad window, which turns on
    /// the split view; compact keeps the iPhone layout.
    ///
    /// - Since: 2.2.0
    ///
    @Environment(\.horizontalSizeClass) private var horizontalSizeClass;

    ///
    /// Root View - Is showing linked add worker.
    ///
    /// Whether the Add Worker sheet opened by a bsl://add-worker link is up,
    /// used while a Worker is already added and no Add Worker screen is open.
    ///
    /// - Since: 2.2.0
    ///
    @State private var isShowingLinkedAddWorker: Bool = false;

    ///
    /// Root View - Uses regular layout.
    ///
    /// Whether the window is wide enough for the iPad layout, decided by the
    /// size class alone and never by orientation or screen size.
    ///
    /// - Since: 2.2.0
    ///
    private var usesRegularLayout: Bool {
        return self.horizontalSizeClass == .regular;
    }

    ///
    /// Root View - Credential storage alert binding.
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
    /// Root View - Body.
    ///
    /// Switches between Add Worker and the links screen, the split view in
    /// the iPad layout, with the Keychain warning attached above both so it
    /// survives the switch.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        Group {
            if self.deploymentStore.hasNoWorker {
                iOS_AddWorkerView(isFirstWorker: true);
            } else if self.usesRegularLayout {
                iOS_SplitHomeView();
            } else {
                iOS_HomeView();
            }
        }
        .environment(\.usesRegularLayout, self.usesRegularLayout)
        .sheet(isPresented: self.$isShowingLinkedAddWorker) {
            iOS_AddWorkerView(isFirstWorker: false)
                .environmentObject(self.deploymentStore)
                .environment(\.usesRegularLayout, self.usesRegularLayout);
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
    /// Root View - Show pending add worker link.
    ///
    /// Opens Add Worker as a sheet for an opened bsl://add-worker link when
    /// the links screen is showing and no Add Worker screen is open to take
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
