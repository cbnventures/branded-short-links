import SwiftUI;

///
/// macOS Workers Pane.
///
/// Settings pane for the added Workers: every added Worker with Details…
/// and Remove, and Add Worker, or Exit Demo during the demo. Switching
/// Workers stays in the main window.
///
/// - Since: 2.2.0
///
internal struct MacOS_WorkersPane: View {
    ///
    /// macOS Workers Pane - Deployment store.
    ///
    /// Shared store that supplies the Workers and removes them or ends the
    /// demo.
    ///
    /// - Since: 2.2.0
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// macOS Workers Pane - Worker pending removal.
    ///
    /// Worker the removal confirmation asks about. Removing a Worker deletes
    /// its saved access key, so it is confirmed first.
    ///
    /// - Since: 2.2.0
    ///
    @State private var workerPendingRemoval: DeploymentCredentials? = nil;

    ///
    /// macOS Workers Pane - Is showing add worker.
    ///
    /// Whether the Add Worker sheet is open, toggled by Add Worker.
    ///
    /// - Since: 2.2.0
    ///
    @State private var isShowingAddWorker: Bool = false;

    ///
    /// macOS Workers Pane - Worker showing details.
    ///
    /// Worker whose details sheet is open, set by its Details… button.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var workerShowingDetails: DeploymentCredentials? = nil;

    ///
    /// macOS Workers Pane - Removal confirmation binding.
    ///
    /// Presents the removal confirmation while a Worker is pending and clears
    /// it when the confirmation closes.
    ///
    /// - Since: 2.2.0
    ///
    private var removalConfirmationBinding: Binding<Bool> {
        return Binding(
            get: {
                return self.workerPendingRemoval != nil;
            },
            set: { isPresented in
                if !isPresented {
                    self.workerPendingRemoval = nil;
                }
            }
        );
    }

    ///
    /// macOS Workers Pane - Removal confirmation title.
    ///
    /// Question the confirmation asks, naming the Worker the person is about
    /// to remove.
    ///
    /// - Since: 2.2.0
    ///
    private var removalConfirmationTitle: String {
        guard let workerPendingRemoval = self.workerPendingRemoval else {
            return "Remove Worker?";
        }

        return "Remove \(workerPendingRemoval.deploymentHost)?";
    }

    ///
    /// macOS Workers Pane - Body.
    ///
    /// Shows the demo section during the demo, or the Workers list and Add
    /// Worker, in a grouped form.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        Form {
            if self.deploymentStore.isDemo {
                self.demoSection;
            } else {
                self.workersSection;
            }
        }
        .formStyle(.grouped)
        .navigationTitle("Workers")
        .confirmationDialog(self.removalConfirmationTitle, isPresented: self.removalConfirmationBinding, titleVisibility: .visible, presenting: self.workerPendingRemoval) { worker in
            Button("Remove Worker", role: .destructive) {
                self.deploymentStore.removeWorker(worker.id);
            };

            Button("Cancel", role: .cancel) {};
        } message: { _ in
            Text("Its access key is removed from all your Apple devices through iCloud Keychain. You'll need it to add this Worker again.");
        }
        .sheet(isPresented: self.$isShowingAddWorker) {
            MacOS_AddWorkerView(isFirstWorker: false)
                .environmentObject(self.deploymentStore);
        }
        .sheet(item: self.$workerShowingDetails) { worker in
            MacOS_WorkerDetailsSheet(worker: worker)
                .environmentObject(self.deploymentStore);
        };
    }

    ///
    /// macOS Workers Pane - Workers section.
    ///
    /// Each added Worker with Details… and Remove…, followed by Add Worker and a
    /// note that removing deletes the saved access key.
    ///
    /// - Since: 2.2.0
    ///
    @ViewBuilder
    private var workersSection: some View {
        Section {
            if self.deploymentStore.workers.isEmpty {
                Text("No Workers yet. Add one to see its short links.")
                    .foregroundStyle(.secondary);
            }

            ForEach(self.deploymentStore.workers) { worker in
                HStack(spacing: 12) {
                    VStack(alignment: .leading, spacing: 2) {
                        Text(verbatim: worker.deploymentHost);

                        Text(verbatim: worker.username)
                            .font(.caption)
                            .foregroundStyle(.secondary);
                    }

                    Spacer(minLength: 8);

                    Button("Details…") {
                        self.workerShowingDetails = worker;
                    };

                    Button("Remove…", role: .destructive) {
                        self.workerPendingRemoval = worker;
                    };
                }
                .accessibilityElement(children: .contain)
                .accessibilityLabel(Text(verbatim: worker.deploymentHost));
            }

            Button("Add Worker…") {
                self.isShowingAddWorker = true;
            };
        } header: {
            Text("Workers");
        } footer: {
            Text("Removing a Worker deletes its access key from all your Apple devices through iCloud Keychain.");
        }
    }

    ///
    /// macOS Workers Pane - Demo section.
    ///
    /// The demo's mode and link count, with Exit Demo and a note that the
    /// demo never connects to a Worker.
    ///
    /// - Since: 2.2.0
    ///
    @ViewBuilder
    private var demoSection: some View {
        Section {
            LabeledContent("Mode", value: "Demo");

            if self.deploymentStore.hasLoadedLinks {
                LabeledContent("Links", value: self.deploymentStore.linkCountLabel);
            }

            Button("Exit Demo") {
                self.deploymentStore.exitDemo();
            };
        } header: {
            Text("Workers");
        } footer: {
            Text("The demo uses sample links on this Mac and never connects to a Worker.");
        }
    }
}
