import SwiftUI;

///
/// macOS Trackers View.
///
/// An Admin's list of the Worker's trackers on macOS, in a box like System
/// Settings: each row shows its type's symbol, an info button opens the
/// editor, right-click offers Edit and Delete, and Add Tracker sits under
/// the list. Trackers fire on every short link.
///
/// - Since: 2.3.0
///
internal struct MacOS_TrackersView: View {
    ///
    /// macOS Trackers View - Deployment store.
    ///
    /// Shared store whose editor reads and changes trackers.
    ///
    /// - Since: 2.3.0
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// macOS Trackers View - Purchase store.
    ///
    /// Shared store passed into the editor sheet.
    ///
    /// - Since: 2.3.0
    ///
    @EnvironmentObject private var purchaseStore: PurchaseStore;

    ///
    /// macOS Trackers View - Trackers.
    ///
    /// Loaded trackers, or nil before the first load.
    ///
    /// - Since: 2.3.0
    ///
    @State private var trackers: [DeploymentTracker]? = nil;

    ///
    /// macOS Trackers View - Issue.
    ///
    /// Why the trackers couldn't load or the last delete failed.
    ///
    /// - Since: 2.3.0
    ///
    @State private var issue: String? = nil;

    ///
    /// macOS Trackers View - Editor target.
    ///
    /// The tracker sheet's target, or nil when it is closed.
    ///
    /// - Since: 2.3.0
    ///
    @State private var editorTarget: TrackerEditorTarget? = nil;

    ///
    /// macOS Trackers View - Tracker pending deletion.
    ///
    /// Tracker a row's Delete Tracker menu item asks about. Nothing is
    /// deleted until the person confirms.
    ///
    /// - Since: 2.3.0
    ///
    @State private var trackerPendingDeletion: DeploymentTracker? = nil;

    ///
    /// macOS Trackers View - Deletion session ID.
    ///
    /// Session the pending deletion was asked in, so a Worker switch while
    /// the confirmation is open never deletes on the new Worker.
    ///
    /// - Since: 2.3.0
    ///
    @State private var deletionSessionID: DeploymentSessionID? = nil;

    ///
    /// macOS Trackers View - Is deletion allowed.
    ///
    /// Whether the pending deletion's session still allows managing the
    /// Worker.
    ///
    /// - Since: 2.3.0
    ///
    private var isDeletionAllowed: Bool {
        guard let deletionSessionID = self.deletionSessionID else {
            return true;
        }

        return self.deploymentStore.allowsEditing(for: deletionSessionID, isPurchased: self.purchaseStore.isUnlocked, permission: .manageWorker);
    }

    ///
    /// macOS Trackers View - Deletion binding.
    ///
    /// Presents the delete confirmation while a tracker is pending and
    /// clears it when the confirmation closes.
    ///
    /// - Since: 2.3.0
    ///
    private var deletionBinding: Binding<Bool> {
        return Binding(
            get: {
                return self.trackerPendingDeletion != nil;
            },
            set: { isPresented in
                if !isPresented {
                    self.trackerPendingDeletion = nil;
                }
            }
        );
    }

    ///
    /// macOS Trackers View - Deletion title.
    ///
    /// "Delete Site analytics?"
    ///
    /// - Since: 2.3.0
    ///
    private var deletionTitle: String {
        guard let trackerPendingDeletion = self.trackerPendingDeletion else {
            return "Delete Tracker";
        }

        return "Delete \(trackerPendingDeletion.name)?";
    }

    ///
    /// macOS Trackers View - Can delete.
    ///
    /// Whether a row offers Delete Tracker: Admins on a Worker the app can
    /// reach, like the editor's Delete Tracker. The list only shows once
    /// editing is unlocked.
    ///
    /// - Since: 2.3.0
    ///
    private var canDelete: Bool {
        return self.deploymentStore.canManageWorker && self.deploymentStore.editingUnreachableReason == nil;
    }

    ///
    /// macOS Trackers View - Is unlocked.
    ///
    /// Whether editing is unlocked, or the demo is open. Checked while
    /// drawing, so a refund locks the screen at once.
    ///
    /// - Since: 2.3.0
    ///
    private var isUnlocked: Bool {
        return EditingGate.isUnlocked(isPurchased: self.purchaseStore.isUnlocked, isDemo: self.deploymentStore.isDemo);
    }

    ///
    /// macOS Trackers View - System image.
    ///
    /// SF Symbol for a tracker's row, one per type, so the rows tell the
    /// services apart. A type this build doesn't know gets the general
    /// tracker symbol that Worker Settings uses.
    ///
    /// - Parameter rawType: Raw type.
    ///
    /// - Returns: The symbol name.
    ///
    /// - Since: 2.3.0
    ///
    internal static func systemImage(forRawType rawType: String) -> String {
        guard let trackerType = TrackerType(rawValue: rawType) else {
            return MacOS_WorkerScreen.trackers.systemImage;
        }

        switch trackerType {
            case .ga4: do {
                return "chart.bar.xaxis";
            }

            case .facebook: do {
                return "megaphone";
            }

            case .ntfy: do {
                return "bell.badge";
            }

            case .ntfyReverseProxy: do {
                return "arrow.triangle.branch";
            }

            case .plainText: do {
                return "doc.plaintext";
            }

            case .posthog: do {
                return "chart.line.uptrend.xyaxis";
            }
        }
    }

    ///
    /// macOS Trackers View - Body.
    ///
    /// The list, or the locked state while editing isn't unlocked. A pending
    /// delete is dropped once it could no longer be sent, even while the
    /// locked state shows, so it never comes back after unlocking.
    ///
    /// - Since: 2.3.0
    ///
    internal var body: some View {
        Group {
            if self.isUnlocked {
                self.list;
            } else {
                MacOS_LockedEditingView(title: "Trackers");
            }
        }
        .onChange(of: self.isDeletionAllowed) { _, isDeletionAllowed in
            if !isDeletionAllowed {
                self.trackerPendingDeletion = nil;
                self.deletionSessionID = nil;
            }
        };
    }

    ///
    /// macOS Trackers View - List.
    ///
    /// The trackers in a grouped box, the footer, and Add Tracker under the
    /// list. The toolbar keeps only Back and the title.
    ///
    /// - Since: 2.3.0
    ///
    private var list: some View {
        Form {
            if let issue = self.issue {
                Section {
                    FormIssueLabel(message: issue);
                };
            }

            Section {
                if let trackers = self.trackers {
                    ForEach(trackers) { tracker in
                        MacOS_TrackerRow(tracker: tracker, canEdit: self.deploymentStore.canManageWorker) {
                            self.edit(tracker);
                        }
                        .contextMenu {
                            if self.deploymentStore.canManageWorker {
                                Button {
                                    self.edit(tracker);
                                } label: {
                                    Label("Edit Tracker…", systemImage: "pencil");
                                };

                                Button(role: .destructive) {
                                    self.askToDelete(tracker);
                                } label: {
                                    Label("Delete Tracker…", systemImage: "trash");
                                }
                                .disabled(!self.canDelete);
                            }
                        };
                    };
                } else if self.issue == nil {
                    ProgressView()
                        .frame(maxWidth: .infinity);
                }
            } footer: {
                VStack(alignment: .leading, spacing: 16) {
                    Text("Trackers fire on every short link.");

                    HStack {
                        Spacer();

                        Button("Add Tracker…") {
                            self.editorTarget = .newTracker(self.deploymentStore.sessionID);
                        }
                        .disabled(!self.deploymentStore.canManageWorker);
                    };
                };
            };
        }
        .formStyle(.grouped)
        .macOS_settingsPageWidth()
        .navigationTitle("Trackers")
        .refreshable {
            await self.load();
        }
        .task(id: self.deploymentStore.sessionID) {
            self.trackers = nil;

            await self.load();
        }
        .confirmationDialog(self.deletionTitle, isPresented: self.deletionBinding, titleVisibility: .visible, presenting: self.trackerPendingDeletion) { tracker in
            Button("Delete Tracker", role: .destructive) {
                self.delete(tracker);
            };

            Button("Cancel", role: .cancel) {};
        } message: { _ in
            Text("This tracker stops firing right away.");
        }
        .sheet(item: self.$editorTarget) { editorTarget in
            MacOS_TrackerEditorView(target: editorTarget) {
                Task {
                    await self.load();
                };
            }
            .environmentObject(self.deploymentStore)
            .environmentObject(self.purchaseStore);
        };
    }

    ///
    /// macOS Trackers View - Load.
    ///
    /// Reads the trackers.
    ///
    /// - Since: 2.3.0
    ///
    private func load() async {
        guard let editor = self.deploymentStore.editor else {
            self.issue = DeploymentEditingError.configMode.errorDescription;

            return;
        }

        do {
            self.trackers = try await editor.trackers();
            self.issue = nil;
        } catch {
            self.issue = await self.deploymentStore.handleEditingError(error).errorDescription;
        }
    }

    ///
    /// macOS Trackers View - Edit.
    ///
    /// Opens a tracker's editor, from its info button or Edit Tracker.
    ///
    /// - Parameter tracker: Tracker.
    ///
    /// - Since: 2.3.0
    ///
    private func edit(_ tracker: DeploymentTracker) {
        self.editorTarget = .edit(tracker, self.deploymentStore.sessionID);
    }

    ///
    /// macOS Trackers View - Ask to delete.
    ///
    /// Opens the delete confirmation for a tracker, tied to the session it
    /// was shown in.
    ///
    /// - Parameter tracker: Tracker.
    ///
    /// - Since: 2.3.0
    ///
    private func askToDelete(_ tracker: DeploymentTracker) {
        self.deletionSessionID = self.deploymentStore.sessionID;
        self.trackerPendingDeletion = tracker;
    }

    ///
    /// macOS Trackers View - Delete.
    ///
    /// Deletes the confirmed tracker at the version listed, then reloads the
    /// list. A tracker that changed shows why, and the reload shows its
    /// latest state. If another Worker opened meanwhile, its list is left
    /// alone.
    ///
    /// - Parameter tracker: Tracker.
    ///
    /// - Since: 2.3.0
    ///
    private func delete(_ tracker: DeploymentTracker) {
        guard let sessionID = self.deletionSessionID else {
            return;
        }

        let isPurchased = self.purchaseStore.isUnlocked;

        self.deletionSessionID = nil;

        Task {
            var deletionIssue: String? = nil;

            do {
                try await self.deploymentStore.deleteTracker(tracker, sessionID: sessionID, isPurchased: isPurchased);
            } catch DeploymentEditingError.sessionChanged {
                return;
            } catch {
                let editingError = DeploymentEditingError.from(error);

                if case .conflict = editingError {
                    deletionIssue = "This tracker changed since you opened it. Review the latest version, then delete it again.";
                } else {
                    deletionIssue = editingError.errorDescription;
                }
            }

            guard sessionID == self.deploymentStore.sessionID else {
                return;
            }

            await self.load();

            if let deletionIssue, sessionID == self.deploymentStore.sessionID {
                self.issue = deletionIssue;
            }
        };
    }
}

///
/// macOS Tracker Row.
///
/// A tracker's type symbol on a tile, its name over its type name, and an
/// info button that opens its editor, like the info buttons in System
/// Settings.
///
/// - Since: 2.3.0
///
private struct MacOS_TrackerRow: View {
    ///
    /// macOS Tracker Row - Tracker.
    ///
    /// Tracker shown.
    ///
    /// - Since: 2.3.0
    ///
    fileprivate let tracker: DeploymentTracker;

    ///
    /// macOS Tracker Row - Can edit.
    ///
    /// Whether the info button is on.
    ///
    /// - Since: 2.3.0
    ///
    fileprivate let canEdit: Bool;

    ///
    /// macOS Tracker Row - On edit.
    ///
    /// Opens the tracker's editor.
    ///
    /// - Since: 2.3.0
    ///
    fileprivate let onEdit: () -> Void;

    ///
    /// macOS Tracker Row - Body.
    ///
    /// Tile, name, type, and the info button, which VoiceOver reads with the
    /// tracker's name. The whole row takes a right-click, not only its text.
    ///
    /// - Since: 2.3.0
    ///
    fileprivate var body: some View {
        HStack(spacing: 10) {
            MacOS_SettingsIconTile(systemImage: MacOS_TrackersView.systemImage(forRawType: self.tracker.rawType));

            VStack(alignment: .leading, spacing: 2) {
                Text(verbatim: self.tracker.name);

                Text(verbatim: self.tracker.typeTitle)
                    .font(.subheadline)
                    .foregroundStyle(.secondary);
            }
            .frame(maxWidth: .infinity, alignment: .leading);

            Button {
                self.onEdit();
            } label: {
                Image(systemName: "info.circle");
            }
            .buttonStyle(.borderless)
            .help("Edit Tracker")
            .accessibilityLabel(Text("Edit Tracker"))
            .accessibilityValue(Text(verbatim: self.tracker.name))
            .disabled(!self.canEdit);
        }
        .padding(.vertical, 2)
        .contentShape(Rectangle());
    }
}

///
/// macOS Tracker Editor View.
///
/// Add Tracker and Edit Tracker form on macOS: type, name, and the type's
/// fields. A stored URL or secret shows "Saved" with Replace, so it is
/// never sent back to the app.
///
/// - Since: 2.3.0
///
internal struct MacOS_TrackerEditorView: View {
    ///
    /// macOS Tracker Editor View - Target.
    ///
    /// New tracker, or the tracker being edited.
    ///
    /// - Since: 2.3.0
    ///
    internal let target: TrackerEditorTarget;

    ///
    /// macOS Tracker Editor View - On change.
    ///
    /// Runs after a save or delete, so the list reloads.
    ///
    /// - Since: 2.3.0
    ///
    internal let onChange: () -> Void;

    ///
    /// macOS Tracker Editor View - Deployment store.
    ///
    /// Shared store that saves the tracker.
    ///
    /// - Since: 2.3.0
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// macOS Tracker Editor View - Purchase store.
    ///
    /// Shared store checked again when Save or Delete is pressed.
    ///
    /// - Since: 2.3.0
    ///
    @EnvironmentObject private var purchaseStore: PurchaseStore;

    ///
    /// macOS Tracker Editor View - Dismiss.
    ///
    /// Closes the sheet.
    ///
    /// - Since: 2.3.0
    ///
    @Environment(\.dismiss) private var dismiss;

    ///
    /// macOS Tracker Editor View - Draft.
    ///
    /// Fields as typed.
    ///
    /// - Since: 2.3.0
    ///
    @State private var draft: TrackerDraft = TrackerDraft();

    ///
    /// macOS Tracker Editor View - Starting draft.
    ///
    /// Fields when the form opened.
    ///
    /// - Since: 2.3.0
    ///
    @State private var startingDraft: TrackerDraft = TrackerDraft();

    ///
    /// macOS Tracker Editor View - Has loaded.
    ///
    /// Whether the draft was filled from the target.
    ///
    /// - Since: 2.3.0
    ///
    @State private var hasLoaded: Bool = false;

    ///
    /// macOS Tracker Editor View - Is saving.
    ///
    /// Whether Save or Delete is in progress.
    ///
    /// - Since: 2.3.0
    ///
    @State private var isSaving: Bool = false;

    ///
    /// macOS Tracker Editor View - Form issue.
    ///
    /// A field problem or the Worker's answer.
    ///
    /// - Since: 2.3.0
    ///
    @State private var formIssue: String? = nil;

    ///
    /// macOS Tracker Editor View - Is confirming delete.
    ///
    /// Whether the delete confirmation shows.
    ///
    /// - Since: 2.3.0
    ///
    @State private var isConfirmingDelete: Bool = false;

    ///
    /// macOS Tracker Editor View - Title.
    ///
    /// "Add Tracker" or "Edit Tracker".
    ///
    /// - Since: 2.3.0
    ///
    private var title: LocalizedStringKey {
        if self.draft.original == nil {
            return "Add Tracker";
        }

        return "Edit Tracker";
    }

    ///
    /// macOS Tracker Editor View - Has changes.
    ///
    /// Whether anything changed since the form opened.
    ///
    /// - Since: 2.3.0
    ///
    private var hasChanges: Bool {
        return self.draft != self.startingDraft;
    }

    ///
    /// macOS Tracker Editor View - Body.
    ///
    /// The form with Cancel and Save, and Delete Tracker for an existing
    /// tracker.
    ///
    /// - Since: 2.3.0
    ///
    internal var body: some View {
        NavigationStack {
            Form {
                EditingUnreachableSection();

                if let formIssue = self.formIssue {
                    Section {
                        FormIssueLabel(message: formIssue);
                    };
                }

                Section {
                    Picker("Tracker type", selection: self.$draft.type) {
                        ForEach(TrackerType.allCases) { trackerType in
                            Text(verbatim: trackerType.title)
                                .tag(trackerType);
                        };
                    };

                    TextField("Tracker name", text: self.$draft.name);
                };

                Section {
                    ForEach(self.draft.type.fields) { trackerField in
                        self.fieldRow(trackerField);
                    };
                } footer: {
                    Text("Trackers fire on every short link.");
                };

                if self.draft.original != nil {
                    Section {
                        Button(role: .destructive) {
                            self.isConfirmingDelete = true;
                        } label: {
                            Text("Delete Tracker")
                                .frame(maxWidth: .infinity);
                        }
                        .disabled(self.deploymentStore.editingUnreachableReason != nil);
                    };
                }
            }
            .formStyle(.grouped)
            .disabled(self.isSaving)
            .navigationTitle(self.title)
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
            }
            .confirmationDialog(self.deleteTitle, isPresented: self.$isConfirmingDelete, titleVisibility: .visible) {
                Button("Delete Tracker", role: .destructive) {
                    self.delete();
                };

                Button("Cancel", role: .cancel) {};
            } message: {
                Text("This tracker stops firing right away.");
            };
        }
        .frame(minWidth: 480, minHeight: 460)
        .interactiveDismissDisabled(self.hasChanges || self.isSaving)
        .onAppear {
            self.load();
        }
        .editingSessionGuard(self.target.sessionID, permission: .manageWorker) {
            self.dismiss();
        };
    }

    ///
    /// macOS Tracker Editor View - Delete title.
    ///
    /// "Delete Site analytics?"
    ///
    /// - Since: 2.3.0
    ///
    private var deleteTitle: String {
        guard let original = self.draft.original else {
            return "Delete Tracker";
        }

        return "Delete \(original.name)?";
    }

    ///
    /// macOS Tracker Editor View - Field row.
    ///
    /// A kept URL or secret as "Saved" with Replace; otherwise a text field,
    /// secure for secrets.
    ///
    /// - Parameter trackerField: Tracker field.
    ///
    /// - Returns: The row.
    ///
    /// - Since: 2.3.0
    ///
    @ViewBuilder
    private func fieldRow(_ trackerField: TrackerField) -> some View {
        if let storedValue = self.draft.storedValue(trackerField) {
            LabeledContent {
                HStack(spacing: 12) {
                    Text(verbatim: storedValue.savedLabel)
                        .foregroundStyle(.secondary);

                    Button("Replace") {
                        self.draft.replacing.insert(trackerField.key);
                    }
                    .buttonStyle(.borderless);
                };
            } label: {
                Text(verbatim: trackerField.label);
            };
        } else if trackerField.kind == .secret {
            SecureField(text: self.valueBinding(trackerField), prompt: self.prompt(trackerField)) {
                Text(verbatim: trackerField.label);
            }
            .linkFieldTraits();
        } else {
            TextField(text: self.valueBinding(trackerField), prompt: self.prompt(trackerField)) {
                Text(verbatim: trackerField.label);
            }
            .linkFieldTraits();
        }
    }

    ///
    /// macOS Tracker Editor View - Prompt.
    ///
    /// Placeholder for a field: its required prefix, https:// for URLs, or
    /// its label.
    ///
    /// - Parameter trackerField: Tracker field.
    ///
    /// - Returns: The prompt.
    ///
    /// - Since: 2.3.0
    ///
    private func prompt(_ trackerField: TrackerField) -> Text {
        if let requiredPrefix = trackerField.requiredPrefix {
            return Text(verbatim: requiredPrefix);
        }

        if trackerField.kind == .url {
            return Text(verbatim: "https://");
        }

        return Text(verbatim: trackerField.label);
    }

    ///
    /// macOS Tracker Editor View - Value binding.
    ///
    /// Binds a field's typed value.
    ///
    /// - Parameter trackerField: Tracker field.
    ///
    /// - Returns: The binding.
    ///
    /// - Since: 2.3.0
    ///
    private func valueBinding(_ trackerField: TrackerField) -> Binding<String> {
        return Binding(
            get: {
                return self.draft.values[trackerField.key] ?? "";
            },
            set: { newValue in
                self.draft.values[trackerField.key] = newValue;
            }
        );
    }

    ///
    /// macOS Tracker Editor View - Load.
    ///
    /// Fills the form from the target once.
    ///
    /// - Since: 2.3.0
    ///
    private func load() {
        guard !self.hasLoaded else {
            return;
        }

        self.hasLoaded = true;

        if case .edit(let tracker, _) = self.target {
            self.draft = TrackerDraft(tracker: tracker);
        }

        self.startingDraft = self.draft;
    }

    ///
    /// macOS Tracker Editor View - Save.
    ///
    /// Checks the fields, then sends the change. A conflict loads the
    /// latest version into the form; a tracker deleted elsewhere closes it.
    ///
    /// - Since: 2.3.0
    ///
    private func save() {
        if let draftIssue = self.draft.issue {
            self.formIssue = draftIssue;

            return;
        }

        let draft = self.draft;
        let sessionID = self.target.sessionID;
        let isPurchased = self.purchaseStore.isUnlocked;

        self.isSaving = true;
        self.formIssue = nil;

        Task {
            do {
                try await self.deploymentStore.saveTracker(draft, sessionID: sessionID, isPurchased: isPurchased);

                self.isSaving = false;
                self.onChange();
                self.dismiss();
            } catch {
                let editingError = DeploymentEditingError.from(error);

                self.isSaving = false;
                self.formIssue = editingError.errorDescription;

                if case .conflict = editingError, let original = draft.original {
                    await self.reloadLatest(trackerID: original.id, keepsChangesVisible: true);
                }

                self.onChange();
            }
        };
    }

    ///
    /// macOS Tracker Editor View - Reload latest.
    ///
    /// After a conflict, loads the tracker's latest version, so the next
    /// Save or Delete sends its new version. Closes the form when the
    /// tracker is gone.
    ///
    /// - Parameter trackerID: Tracker ID.
    /// - Parameter keepsChangesVisible: Whether Save stays on for review,
    ///   after a Save. After a Delete the form just shows the latest version.
    ///
    /// - Since: 2.3.0
    ///
    private func reloadLatest(trackerID: String, keepsChangesVisible: Bool) async {
        switch await self.deploymentStore.reloadTracker(id: trackerID, sessionID: self.target.sessionID) {
            case .latest(let latestTracker): do {
                self.draft = TrackerDraft(tracker: latestTracker);
                self.startingDraft = (keepsChangesVisible) ? TrackerDraft() : self.draft;
            }

            case .gone: do {
                self.onChange();
                self.dismiss();
            }

            case .unavailable: do {
                return;
            }
        }
    }

    ///
    /// macOS Tracker Editor View - Delete.
    ///
    /// Deletes the tracker at the version shown. A conflict loads the
    /// latest version so Delete can be tried again; a tracker already gone
    /// counts as deleted.
    ///
    /// - Since: 2.3.0
    ///
    private func delete() {
        guard let original = self.draft.original else {
            return;
        }

        let sessionID = self.target.sessionID;
        let isPurchased = self.purchaseStore.isUnlocked;

        self.isSaving = true;
        self.formIssue = nil;

        Task {
            do {
                try await self.deploymentStore.deleteTracker(original, sessionID: sessionID, isPurchased: isPurchased);

                self.isSaving = false;
                self.onChange();
                self.dismiss();
            } catch {
                let editingError = DeploymentEditingError.from(error);

                self.isSaving = false;

                if case .conflict = editingError {
                    self.formIssue = "This tracker changed since you opened it. Review the latest version, then delete it again.";

                    await self.reloadLatest(trackerID: original.id, keepsChangesVisible: false);
                } else {
                    self.formIssue = editingError.errorDescription;
                }

                self.onChange();
            }
        };
    }
}
