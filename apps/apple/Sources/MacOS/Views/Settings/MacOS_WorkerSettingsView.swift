import SwiftUI;

///
/// macOS Worker Settings View.
///
/// Mode, Role, Fallback URL, and root page for a Database-mode Worker; only
/// Admins can change them, once unlocked. Admins also get the Trackers and Access
/// Tokens rows that push their screens, like on iPhone.
///
/// - Since: 2.3.0
///
internal struct MacOS_WorkerSettingsView: View {
    ///
    /// macOS Worker Settings View - Worker screens.
    ///
    /// Rows under the settings that push their screens, or none.
    ///
    /// - Since: 2.3.0
    ///
    internal let workerScreens: [MacOS_WorkerScreen];

    ///
    /// macOS Worker Settings View - Deployment store.
    ///
    /// Shared store whose editor reads and changes the settings.
    ///
    /// - Since: 2.3.0
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// macOS Worker Settings View - Purchase store.
    ///
    /// Shared store that says whether editing is unlocked.
    ///
    /// - Since: 2.3.0
    ///
    @EnvironmentObject private var purchaseStore: PurchaseStore;

    ///
    /// macOS Worker Settings View - Settings.
    ///
    /// Loaded settings, or nil before the first load.
    ///
    /// - Since: 2.3.0
    ///
    @State private var settings: WorkerSettings? = nil;

    ///
    /// macOS Worker Settings View - Issue.
    ///
    /// Why the settings couldn't load or change.
    ///
    /// - Since: 2.3.0
    ///
    @State private var issue: String? = nil;

    ///
    /// macOS Worker Settings View - Is saving.
    ///
    /// Whether a change is in progress.
    ///
    /// - Since: 2.3.0
    ///
    @State private var isSaving: Bool = false;

    ///
    /// macOS Worker Settings View - Is showing unlock.
    ///
    /// Whether the unlock sheet shows.
    ///
    /// - Since: 2.3.0
    ///
    @State private var isShowingUnlock: Bool = false;

    ///
    /// macOS Worker Settings View - Fallback URL editor session ID.
    ///
    /// Session the Fallback URL editor was opened for, or nil while it is
    /// closed.
    ///
    /// - Since: 2.3.0
    ///
    @State private var fallbackEditorSessionID: DeploymentSessionID? = nil;

    ///
    /// macOS Worker Settings View - Loaded session ID.
    ///
    /// Session the settings on screen were loaded from. Changes go only to
    /// that session.
    ///
    /// - Since: 2.3.0
    ///
    @State private var loadedSessionID: DeploymentSessionID? = nil;

    ///
    /// macOS Worker Settings View - Is admin.
    ///
    /// Whether the token in use is an Admin's.
    ///
    /// - Since: 2.3.0
    ///
    private var isAdmin: Bool {
        return self.deploymentStore.role == .admin;
    }

    ///
    /// macOS Worker Settings View - Can change.
    ///
    /// Whether the rows are editable: an Admin on a reachable Worker.
    ///
    /// - Since: 2.3.0
    ///
    private var canChange: Bool {
        return self.deploymentStore.canManageWorker;
    }

    ///
    /// macOS Worker Settings View - Is unlocked.
    ///
    /// Whether changes open straight away, or the unlock sheet first.
    ///
    /// - Since: 2.3.0
    ///
    private var isUnlocked: Bool {
        return EditingGate.isUnlocked(isPurchased: self.purchaseStore.isUnlocked, isDemo: self.deploymentStore.isDemo);
    }

    ///
    /// macOS Worker Settings View - Body.
    ///
    /// Mode and Role, then the two settings with the footer that fits the
    /// role, then the rows that push Trackers and Access Tokens.
    ///
    /// - Since: 2.3.0
    ///
    internal var body: some View {
        Form {
            Section {
                WorkerModeRows();
            }

            Section {
                self.fallbackURLRow;
                self.rootPageRow;

                if let issue = self.issue {
                    FormIssueLabel(message: issue);
                }
            } header: {
                Text("Worker Settings");
            } footer: {
                if self.isAdmin {
                    Text("Changes can take up to a minute.");
                } else {
                    Text("Only Admins can change these.");
                }
            };

            if !self.workerScreens.isEmpty {
                Section {
                    ForEach(self.workerScreens) { workerScreen in
                        NavigationLink(value: workerScreen) {
                            Label(workerScreen.title, systemImage: workerScreen.systemImage);
                        };
                    };
                };
            }
        }
        .formStyle(.grouped)
        .navigationTitle("Worker Settings")
        .task(id: self.deploymentStore.sessionID) {
            self.settings = nil;
            self.loadedSessionID = nil;

            await self.load();
        }
        .macOS_unlockEditingSheet(isPresented: self.$isShowingUnlock)
        .sheet(item: self.$fallbackEditorSessionID) { fallbackEditorSessionID in
            MacOS_FallbackURLEditorView(sessionID: fallbackEditorSessionID, currentFallbackURL: self.settings.flatMap { settings in settings.fallbackURL }) { fallbackURL in
                return await self.apply(.fallbackURL(fallbackURL), sessionID: fallbackEditorSessionID);
            }
            .environmentObject(self.deploymentStore)
            .environmentObject(self.purchaseStore);
        };
    }

    ///
    /// macOS Worker Settings View - Fallback URL row.
    ///
    /// The value, with a chevron that opens the editor for Admins.
    ///
    /// - Since: 2.3.0
    ///
    @ViewBuilder
    private var fallbackURLRow: some View {
        let fallbackText = self.settings.flatMap { settings in settings.fallbackURL } ?? "";

        if self.canChange {
            Button {
                if self.isUnlocked {
                    self.fallbackEditorSessionID = self.loadedSessionID;
                } else {
                    self.isShowingUnlock = true;
                }
            } label: {
                HStack(spacing: 8) {
                    LabeledContent("Fallback URL") {
                        Text(verbatim: fallbackText)
                            .lineLimit(1)
                            .truncationMode(.middle);
                    };

                    Image(systemName: "chevron.right")
                        .font(.footnote.weight(.semibold))
                        .foregroundStyle(.tertiary)
                        .accessibilityHidden(true);
                }
                .contentShape(Rectangle());
            }
            .buttonStyle(.plain)
            .disabled(self.settings == nil || self.isSaving);
        } else {
            LabeledContent("Fallback URL") {
                Text(verbatim: fallbackText)
                    .lineLimit(1)
                    .truncationMode(.middle)
                    .textSelection(.enabled);
            };
        }
    }

    ///
    /// macOS Worker Settings View - Root page row.
    ///
    /// A switch for Admins; "On" or "Off" for everyone else.
    ///
    /// - Since: 2.3.0
    ///
    @ViewBuilder
    private var rootPageRow: some View {
        if self.canChange {
            Toggle("Show the service or redirect page at the root", isOn: self.rootPageBinding)
                .disabled(self.settings == nil || self.isSaving);
        } else {
            LabeledContent("Show the service or redirect page at the root") {
                if let settings = self.settings {
                    Text((settings.rootPage) ? "On" : "Off");
                }
            };
        }
    }

    ///
    /// macOS Worker Settings View - Root page binding.
    ///
    /// Sends the change, or opens the unlock sheet and leaves the switch.
    ///
    /// - Since: 2.3.0
    ///
    private var rootPageBinding: Binding<Bool> {
        return Binding(
            get: {
                return self.settings.map { settings in settings.rootPage } ?? false;
            },
            set: { newValue in
                guard self.isUnlocked else {
                    self.isShowingUnlock = true;

                    return;
                }

                guard let loadedSessionID = self.loadedSessionID else {
                    return;
                }

                Task {
                    _ = await self.apply(.rootPage(newValue), sessionID: loadedSessionID);
                };
            }
        );
    }

    ///
    /// macOS Worker Settings View - Load.
    ///
    /// Reads the settings and notes which session they came from.
    ///
    /// - Since: 2.3.0
    ///
    private func load() async {
        guard let editor = self.deploymentStore.editor else {
            return;
        }

        let sessionID = self.deploymentStore.sessionID;

        do {
            let settings = try await editor.settings();

            guard sessionID == self.deploymentStore.sessionID else {
                return;
            }

            self.settings = settings;
            self.loadedSessionID = sessionID;
            self.issue = nil;
        } catch {
            self.issue = await self.deploymentStore.handleEditingError(error, requestGeneration: sessionID.generation).errorDescription;
        }
    }

    ///
    /// macOS Worker Settings View - Apply.
    ///
    /// Sends one change to the session the settings came from and shows the
    /// Worker's answer. Purchase and role are checked again first.
    ///
    /// - Parameter change: Change.
    /// - Parameter sessionID: Session the change is for.
    ///
    /// - Returns: The problem, or nil when it was saved.
    ///
    /// - Since: 2.3.0
    ///
    private func apply(_ change: WorkerSettingsChange, sessionID: DeploymentSessionID) async -> String? {
        let isPurchased = self.purchaseStore.isUnlocked;

        self.isSaving = true;

        defer {
            self.isSaving = false;
        }

        do {
            let settings = try await self.deploymentStore.updateSettings(change, sessionID: sessionID, isPurchased: isPurchased);

            if sessionID == self.deploymentStore.sessionID {
                self.settings = settings;
                self.issue = nil;
            }

            return nil;
        } catch {
            let issue = DeploymentEditingError.from(error).errorDescription;

            if sessionID == self.deploymentStore.sessionID {
                self.issue = issue;
            }

            return issue;
        }
    }
}

///
/// macOS Fallback URL Editor View.
///
/// Edits the Worker's fallback URL on Mac. An empty field removes it.
///
/// - Since: 2.3.0
///
private struct MacOS_FallbackURLEditorView: View {
    ///
    /// macOS Fallback URL Editor View - Session ID.
    ///
    /// Session the editor was opened for. It closes when that session, the
    /// purchase, or the Admin role is gone.
    ///
    /// - Since: 2.3.0
    ///
    fileprivate let sessionID: DeploymentSessionID;

    ///
    /// macOS Fallback URL Editor View - Current fallback URL.
    ///
    /// The value when the editor opened.
    ///
    /// - Since: 2.3.0
    ///
    fileprivate let currentFallbackURL: String?;

    ///
    /// macOS Fallback URL Editor View - On save.
    ///
    /// Sends the new value and returns a problem, or nil when saved.
    ///
    /// - Since: 2.3.0
    ///
    fileprivate let onSave: (String?) async -> String?;

    ///
    /// macOS Fallback URL Editor View - Dismiss.
    ///
    /// Closes the sheet.
    ///
    /// - Since: 2.3.0
    ///
    @Environment(\.dismiss) private var dismiss;

    ///
    /// macOS Fallback URL Editor View - Deployment store.
    ///
    /// Shared store that says whether the Worker can be reached.
    ///
    /// - Since: 2.3.0
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// macOS Fallback URL Editor View - Text.
    ///
    /// The field.
    ///
    /// - Since: 2.3.0
    ///
    @State private var text: String = "";

    ///
    /// macOS Fallback URL Editor View - Has loaded.
    ///
    /// Whether the field was filled.
    ///
    /// - Since: 2.3.0
    ///
    @State private var hasLoaded: Bool = false;

    ///
    /// macOS Fallback URL Editor View - Is saving.
    ///
    /// Whether Save is in progress.
    ///
    /// - Since: 2.3.0
    ///
    @State private var isSaving: Bool = false;

    ///
    /// macOS Fallback URL Editor View - Issue.
    ///
    /// A problem with the URL or the Worker's answer.
    ///
    /// - Since: 2.3.0
    ///
    @State private var issue: String? = nil;

    ///
    /// macOS Fallback URL Editor View - Has changes.
    ///
    /// Whether the field differs from the saved value.
    ///
    /// - Since: 2.3.0
    ///
    private var hasChanges: Bool {
        return self.text.trimmingCharacters(in: .whitespacesAndNewlines) != (self.currentFallbackURL ?? "");
    }

    ///
    /// macOS Fallback URL Editor View - Body.
    ///
    /// The field in a form with Cancel and Save.
    ///
    /// - Since: 2.3.0
    ///
    fileprivate var body: some View {
        NavigationStack {
            Form {
                EditingUnreachableSection();

                Section {
                    TextField("Fallback URL", text: self.$text, prompt: Text(verbatim: "https://"))
                        .linkFieldTraits();
                } footer: {
                    if let issue = self.issue {
                        FormIssueLabel(message: issue);
                    } else {
                        Text("Changes can take up to a minute.");
                    }
                };
            }
            .formStyle(.grouped)
            .disabled(self.isSaving)
            .navigationTitle("Fallback URL")
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") {
                        self.dismiss();
                    };
                }

                ToolbarItem(placement: .confirmationAction) {
                    if self.isSaving {
                        ProgressView();
                    } else {
                        Button("Save") {
                            self.save();
                        }
                        .disabled(!self.hasChanges || self.deploymentStore.editingUnreachableReason != nil);
                    }
                }
            };
        }
        .frame(minWidth: 440, minHeight: 200)
        .interactiveDismissDisabled(self.hasChanges || self.isSaving)
        .onAppear {
            guard !self.hasLoaded else {
                return;
            }

            self.hasLoaded = true;
            self.text = self.currentFallbackURL ?? "";
        }
        .editingSessionGuard(self.sessionID, permission: .manageWorker) {
            self.dismiss();
        };
    }

    ///
    /// macOS Fallback URL Editor View - Save.
    ///
    /// Checks the URL, then sends it, or removes the fallback when empty.
    ///
    /// - Since: 2.3.0
    ///
    private func save() {
        if let fallbackURLIssue = WorkerSettingsChange.fallbackURLIssue(self.text) {
            self.issue = fallbackURLIssue;

            return;
        }

        let trimmedText = self.text.trimmingCharacters(in: .whitespacesAndNewlines);
        let fallbackURL: String? = (trimmedText.isEmpty) ? nil : trimmedText;

        self.isSaving = true;
        self.issue = nil;

        Task {
            let saveIssue = await self.onSave(fallbackURL);

            self.isSaving = false;

            if let saveIssue {
                self.issue = saveIssue;
            } else {
                self.dismiss();
            }
        };
    }
}
