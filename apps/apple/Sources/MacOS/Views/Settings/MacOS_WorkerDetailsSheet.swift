import SwiftUI;

///
/// macOS Worker Details Sheet.
///
/// Sheet opened from Details… on a Worker row in Settings: the Worker's
/// address and username, plus its name, link count, and last update when it
/// is the one open in the main window. Switching Workers stays in the main
/// window.
///
/// - Since: 2.3.0
///
internal struct MacOS_WorkerDetailsSheet: View {
    ///
    /// macOS Worker Details Sheet - Deployment store.
    ///
    /// Shared store that says which Worker is open and what it has loaded.
    ///
    /// - Since: 2.3.0
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// macOS Worker Details Sheet - Dismiss.
    ///
    /// Closes the sheet from Done, which Escape also presses.
    ///
    /// - Since: 2.3.0
    ///
    @Environment(\.dismiss) private var dismiss;

    ///
    /// macOS Worker Details Sheet - Worker.
    ///
    /// Added Worker the sheet describes.
    ///
    /// - Since: 2.3.0
    ///
    internal let worker: DeploymentCredentials;

    ///
    /// macOS Worker Details Sheet - Details.
    ///
    /// What the sheet lists for this Worker.
    ///
    /// - Since: 2.3.0
    ///
    private var details: WorkerDetails {
        return self.deploymentStore.workerDetails(for: self.worker);
    }

    ///
    /// macOS Worker Details Sheet - Body.
    ///
    /// The details in a grouped form, titled with the Worker's address, with
    /// Done.
    ///
    /// - Since: 2.3.0
    ///
    internal var body: some View {
        let details = self.details;

        NavigationStack {
            Form {
                Section {
                    LabeledContent("Address", value: details.address);

                    if let name = details.name {
                        LabeledContent("Name", value: name);
                    }

                    LabeledContent("Username", value: details.username);

                    if let linkCountLabel = details.linkCountLabel {
                        LabeledContent("Links", value: linkCountLabel);
                    }
                } footer: {
                    if let lastUpdatedLabel = details.lastUpdatedLabel {
                        Text(verbatim: lastUpdatedLabel);
                    }
                };
            }
            .formStyle(.grouped)
            .navigationTitle(Text(verbatim: self.worker.deploymentHost))
            .toolbar {
                ToolbarItem(placement: .confirmationAction) {
                    Button("Done") {
                        self.dismiss();
                    }
                    .keyboardShortcut(.cancelAction);
                }
            };
        }
        .frame(width: 420)
        .frame(minHeight: 300);
    }
}
