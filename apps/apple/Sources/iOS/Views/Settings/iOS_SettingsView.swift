import SwiftUI;

///
/// Settings View.
///
/// Settings sheet opened from the gear button: the Workers list with Add
/// Worker and Remove Worker, the app icon picker, the app version, and the
/// branding mark.
///
/// - Since: 2.1.2
///
internal struct iOS_SettingsView: View {
    ///
    /// Settings View - Deployment store.
    ///
    /// Shared store that supplies the Workers and switches, removes, or ends
    /// the demo.
    ///
    /// - Since: 2.1.2
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// Settings View - Dismiss.
    ///
    /// Closes the sheet from the Done button, after picking a Worker, or
    /// before the last Worker goes so the Add Worker screen appears without
    /// the sheet on top.
    ///
    /// - Since: 2.1.2
    ///
    @Environment(\.dismiss) private var dismiss;

    ///
    /// Settings View - Worker pending removal.
    ///
    /// Worker the removal confirmation asks about. Removing a Worker deletes
    /// its saved access key, so it is confirmed first.
    ///
    /// - Since: 2.1.2
    ///
    @State private var workerPendingRemoval: DeploymentCredentials? = nil;

    ///
    /// Settings View - Is showing add worker.
    ///
    /// Whether the Add Worker sheet is open, toggled by the Add Worker row.
    ///
    /// - Since: 2.1.2
    ///
    @State private var isShowingAddWorker: Bool = false;

    ///
    /// Settings View - Has alternate icons.
    ///
    /// Whether the build declares at least one alternate icon, which decides
    /// if the App Icon row is shown at all.
    ///
    /// - Since: 2.1.2
    ///
    private var hasAlternateIcons: Bool {
        return AppIconTheme.allCases.contains(where: { theme in theme.isAvailable && theme != .default });
    }

    ///
    /// Settings View - Removal confirmation binding.
    ///
    /// Presents the removal confirmation while a Worker is pending and clears
    /// it when the confirmation closes.
    ///
    /// - Since: 2.1.2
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
    /// Settings View - Removal confirmation title.
    ///
    /// Question the confirmation asks, naming the Worker the person is about
    /// to remove.
    ///
    /// - Since: 2.1.2
    ///
    private var removalConfirmationTitle: String {
        guard let workerPendingRemoval = self.workerPendingRemoval else {
            return "Remove Worker?";
        }

        return "Remove \(workerPendingRemoval.deploymentHost)?";
    }

    ///
    /// Settings View - Body.
    ///
    /// Lists the Workers, customization, version, and branding sections,
    /// closed with a Done button in the navigation bar.
    ///
    /// - Since: 2.1.2
    ///
    internal var body: some View {
        List {
            self.workersSection;

            if self.hasAlternateIcons {
                Section("App Customization") {
                    NavigationLink {
                        iOS_AppIconView();
                    } label: {
                        Label("App Icon", systemImage: "app.dashed");
                    }
                }
            }

            if let documentationURL = ProductLinks.documentationURL {
                Section("Help") {
                    Link(destination: documentationURL) {
                        Label("Documentation", systemImage: "book");
                    };
                }
            }

            Section("Versions") {
                LabeledContent("App Version") {
                    Text(verbatim: AppVersionInfo.label)
                        .font(.system(.footnote, design: .monospaced));
                }
            }

            Section {
                AboutBrandingView();
            }
        }
        .listStyle(.insetGrouped)
        .navigationTitle("Settings")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .confirmationAction) {
                Button("Done") {
                    self.dismiss();
                };
            }
        }
        .confirmationDialog(self.removalConfirmationTitle, isPresented: self.removalConfirmationBinding, titleVisibility: .visible, presenting: self.workerPendingRemoval) { worker in
            Button("Remove Worker", role: .destructive) {
                self.removeWorker(worker);
            };

            Button("Cancel", role: .cancel) {};
        } message: { _ in
            Text("The access key saved on this device is removed. You'll need it to add this Worker again.");
        }
        .sheet(isPresented: self.$isShowingAddWorker) {
            iOS_AddWorkerView(isFirstWorker: false)
                .environmentObject(self.deploymentStore);
        };
    }

    ///
    /// Settings View - Workers section.
    ///
    /// Each added Worker, checked on the one showing and removed with a
    /// swipe, followed by Add Worker, or the demo followed by Exit Demo.
    ///
    /// - Since: 2.1.2
    ///
    @ViewBuilder
    private var workersSection: some View {
        if self.deploymentStore.isDemo {
            Section {
                LabeledContent("Mode", value: "Demo");

                if self.deploymentStore.hasLoadedLinks {
                    LabeledContent("Links", value: self.deploymentStore.linkCountLabel);
                }

                Button("Exit Demo", role: .destructive) {
                    self.exitDemo();
                };
            } header: {
                Text("Workers");
            } footer: {
                Text("The demo uses sample links on this device and never connects to a Worker.");
            }
        } else {
            Section {
                ForEach(self.deploymentStore.workers) { worker in
                    Button {
                        self.showWorker(worker);
                    } label: {
                        WorkerRowView(worker: worker, isShowing: worker.id == self.deploymentStore.selectedWorkerID);
                    }
                    .swipeActions(edge: .trailing) {
                        Button("Remove", role: .destructive) {
                            self.workerPendingRemoval = worker;
                        };
                    };
                }

                Button {
                    self.isShowingAddWorker = true;
                } label: {
                    Label("Add Worker", systemImage: "plus");
                };
            } header: {
                Text("Workers");
            } footer: {
                Text("Swipe a Worker to remove it. Removing a Worker deletes its access key from this device.");
            }
        }
    }

    ///
    /// Settings View - Show worker.
    ///
    /// Switches the links screen to the picked Worker and closes the sheet so
    /// its links are in view.
    ///
    /// - Parameter worker: Worker.
    ///
    /// - Since: 2.1.2
    ///
    private func showWorker(_ worker: DeploymentCredentials) {
        self.deploymentStore.selectWorker(worker.id);

        self.dismiss();
    }

    ///
    /// Settings View - Remove worker.
    ///
    /// Removes the confirmed Worker, closing the sheet first when it is the
    /// last one so the Add Worker screen appears without the sheet on top.
    ///
    /// - Parameter worker: Worker.
    ///
    /// - Since: 2.1.2
    ///
    private func removeWorker(_ worker: DeploymentCredentials) {
        if self.deploymentStore.workers.count == 1 {
            self.dismiss();
        }

        self.deploymentStore.removeWorker(worker.id);
    }

    ///
    /// Settings View - Exit demo.
    ///
    /// Closes the sheet, then ends the demo, which returns the app to the Add
    /// Worker screen.
    ///
    /// - Since: 2.1.2
    ///
    private func exitDemo() {
        self.dismiss();

        self.deploymentStore.exitDemo();
    }
}

///
/// Worker Row View.
///
/// One row of the Workers list: the Worker's host over its username, with a
/// checkmark on the Worker showing.
///
/// - Since: 2.1.2
///
private struct WorkerRowView: View {
    ///
    /// Worker Row View - Worker.
    ///
    /// Added Worker the row names.
    ///
    /// - Since: 2.1.2
    ///
    fileprivate let worker: DeploymentCredentials;

    ///
    /// Worker Row View - Is showing.
    ///
    /// Whether the links screen is showing this Worker, which adds the
    /// checkmark.
    ///
    /// - Since: 2.1.2
    ///
    fileprivate let isShowing: Bool;

    ///
    /// Worker Row View - Body.
    ///
    /// Stacks the host over the username on the leading side, with the
    /// checkmark on the trailing side.
    ///
    /// - Since: 2.1.2
    ///
    fileprivate var body: some View {
        HStack(spacing: 12) {
            VStack(alignment: .leading, spacing: 2) {
                Text(verbatim: self.worker.deploymentHost)
                    .foregroundStyle(.primary);

                Text(verbatim: self.worker.username)
                    .font(.caption)
                    .foregroundStyle(.secondary);
            }

            Spacer(minLength: 8);

            if self.isShowing {
                Image(systemName: "checkmark")
                    .foregroundStyle(.tint)
                    .accessibilityLabel("Showing");
            }
        }
        .contentShape(Rectangle());
    }
}

///
/// About Branding View.
///
/// Closing section of the settings list: the app's circle mark above its
/// name and the CBN Ventures credit.
///
/// - Since: 2.1.2
///
private struct AboutBrandingView: View {
    ///
    /// About Branding View - Body.
    ///
    /// Centers the 72-point mark over the name and credit on a clear row
    /// without a separator.
    ///
    /// - Since: 2.1.2
    ///
    fileprivate var body: some View {
        VStack(spacing: 14) {
            Image("BrandedShortLinksIcon")
                .resizable()
                .scaledToFit()
                .frame(width: 72, height: 72)
                .accessibilityHidden(true)
                .padding(.top, 16);

            Text("Branded Short Links")
                .font(.headline);

            Text("A CBN Ventures Creation")
                .font(.footnote)
                .foregroundStyle(.secondary);
        }
        .frame(maxWidth: .infinity)
        .multilineTextAlignment(.center)
        .listRowInsets(EdgeInsets(top: 23, leading: 0, bottom: 12, trailing: 0))
        .listRowBackground(Color.clear)
        .listRowSeparator(.hidden)
        .accessibilityElement(children: .combine);
    }
}
