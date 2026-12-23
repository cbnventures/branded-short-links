import SwiftUI;

///
/// iOS Trackers View.
///
/// An Admin's list of the Worker's trackers on iPhone and iPad, with Add
/// Tracker and an editor for each. Trackers fire on every short link.
///
/// - Since: UNRELEASED
///
internal struct iOS_TrackersView: View {
    ///
    /// iOS Trackers View - Deployment store.
    ///
    /// Shared store whose editor reads and changes trackers.
    ///
    /// - Since: UNRELEASED
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// iOS Trackers View - Purchase store.
    ///
    /// Shared store passed into the editor sheet.
    ///
    /// - Since: UNRELEASED
    ///
    @EnvironmentObject private var purchaseStore: PurchaseStore;

    ///
    /// iOS Trackers View - Trackers.
    ///
    /// Loaded trackers, or nil before the first load.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var trackers: [DeploymentTracker]? = nil;

    ///
    /// iOS Trackers View - Issue.
    ///
    /// Why the trackers couldn't load.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var issue: String? = nil;

    ///
    /// iOS Trackers View - Editor target.
    ///
    /// The tracker sheet's target, or nil when it is closed.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var editorTarget: TrackerEditorTarget? = nil;

    ///
    /// iOS Trackers View - Tracker pending deletion.
    ///
    /// Tracker a row's Delete swipe asks about. Nothing is deleted until the
    /// person confirms.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var trackerPendingDeletion: DeploymentTracker? = nil;

    ///
    /// iOS Trackers View - Deletion session ID.
    ///
    /// Session the pending deletion was asked in, so a Worker switch while
    /// the confirmation is open never deletes on the new Worker.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var deletionSessionID: DeploymentSessionID? = nil;

    ///
    /// iOS Trackers View - Is deletion allowed.
    ///
    /// Whether the pending deletion's session still allows managing the
    /// Worker.
    ///
    /// - Since: UNRELEASED
    ///
    private var isDeletionAllowed: Bool {
        guard let deletionSessionID = self.deletionSessionID else {
            return true;
        }

        return self.deploymentStore.allowsEditing(for: deletionSessionID, isPurchased: self.purchaseStore.isUnlocked, permission: .manageWorker);
    }

    ///
    /// iOS Trackers View - Deletion binding.
    ///
    /// Presents the delete confirmation while a tracker is pending and
    /// clears it when the confirmation closes.
    ///
    /// - Since: UNRELEASED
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
    /// iOS Trackers View - Deletion title.
    ///
    /// "Delete Site analytics?"
    ///
    /// - Since: UNRELEASED
    ///
    private var deletionTitle: String {
        guard let trackerPendingDeletion = self.trackerPendingDeletion else {
            return "Delete Tracker";
        }

        return "Delete \(trackerPendingDeletion.name)?";
    }

    ///
    /// iOS Trackers View - Can delete.
    ///
    /// Whether a row offers the Delete swipe: Admins on a Worker the app can
    /// reach, like the editor's Delete Tracker. The list only shows once
    /// editing is unlocked.
    ///
    /// - Since: UNRELEASED
    ///
    private var canDelete: Bool {
        return self.deploymentStore.canManageWorker && self.deploymentStore.editingUnreachableReason == nil;
    }

    ///
    /// iOS Trackers View - Is unlocked.
    ///
    /// Whether editing is unlocked, or the demo is open. Checked while
    /// drawing, so a refund locks the screen at once.
    ///
    /// - Since: UNRELEASED
    ///
    private var isUnlocked: Bool {
        return EditingGate.isUnlocked(isPurchased: self.purchaseStore.isUnlocked, isDemo: self.deploymentStore.isDemo);
    }

    ///
    /// iOS Trackers View - Body.
    ///
    /// The list, or the locked state while editing isn't unlocked.
    ///
    /// - Since: UNRELEASED
    ///
    internal var body: some View {
        if self.isUnlocked {
            self.list;
        } else {
            iOS_LockedEditingView(title: "Trackers");
        }
    }

    ///
    /// iOS Trackers View - List.
    ///
    /// The list, its footer, and Add Tracker in the toolbar.
    ///
    /// - Since: UNRELEASED
    ///
    private var list: some View {
        List {
            if let issue = self.issue {
                Section {
                    FormIssueLabel(message: issue);
                };
            }

            Section {
                if let trackers = self.trackers {
                    ForEach(trackers) { tracker in
                        Button {
                            self.editorTarget = .edit(tracker, self.deploymentStore.sessionID);
                        } label: {
                            iOS_TrackerRow(tracker: tracker);
                        }
                        .buttonStyle(.plain)
                        .disabled(!self.deploymentStore.canManageWorker)
                        .swipeActions(edge: .trailing, allowsFullSwipe: false) {
                            if self.canDelete {
                                Button("Delete") {
                                    self.askToDelete(tracker);
                                }
                                .tint(.red);
                            }
                        }
                        .contextMenu {
                            if self.canDelete {
                                Button(role: .destructive) {
                                    self.askToDelete(tracker);
                                } label: {
                                    Label("Delete Tracker", systemImage: "trash");
                                };
                            }
                        };
                    };
                } else if self.issue == nil {
                    ProgressView()
                        .frame(maxWidth: .infinity);
                }
            } footer: {
                Text("Trackers fire on every short link.");
            };
        }
        .navigationTitle("Trackers")
        .toolbar {
            ToolbarItem(placement: .primaryAction) {
                Button {
                    self.editorTarget = .newTracker(self.deploymentStore.sessionID);
                } label: {
                    Label("Add Tracker", systemImage: "plus");
                }
                .disabled(!self.deploymentStore.canManageWorker);
            }
        }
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
        .onChange(of: self.isDeletionAllowed) { _, isDeletionAllowed in
            if !isDeletionAllowed {
                self.trackerPendingDeletion = nil;
                self.deletionSessionID = nil;
            }
        }
        .sheet(item: self.$editorTarget) { editorTarget in
            iOS_TrackerEditorView(target: editorTarget) {
                Task {
                    await self.load();
                };
            }
            .environmentObject(self.deploymentStore)
            .environmentObject(self.purchaseStore);
        };
    }

    ///
    /// iOS Trackers View - Load.
    ///
    /// Reads the trackers.
    ///
    /// - Since: UNRELEASED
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
    /// iOS Trackers View - Ask to delete.
    ///
    /// Opens the delete confirmation for a tracker, tied to the session it
    /// was shown in.
    ///
    /// - Parameter tracker: Tracker.
    ///
    /// - Since: UNRELEASED
    ///
    private func askToDelete(_ tracker: DeploymentTracker) {
        self.deletionSessionID = self.deploymentStore.sessionID;
        self.trackerPendingDeletion = tracker;
    }

    ///
    /// iOS Trackers View - Delete.
    ///
    /// Deletes the confirmed tracker at the version listed, then reloads the
    /// list. A tracker that changed shows why, and the reload shows its
    /// latest state.
    ///
    /// - Parameter tracker: Tracker.
    ///
    /// - Since: UNRELEASED
    ///
    private func delete(_ tracker: DeploymentTracker) {
        guard let sessionID = self.deletionSessionID else {
            return;
        }

        let isPurchased = self.purchaseStore.isUnlocked;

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

            await self.load();

            if let deletionIssue {
                self.issue = deletionIssue;
            }
        };
    }
}

///
/// iOS Tracker Row.
///
/// A tracker's name over its type name.
///
/// - Since: UNRELEASED
///
private struct iOS_TrackerRow: View {
    ///
    /// iOS Tracker Row - Tracker.
    ///
    /// Tracker shown.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate let tracker: DeploymentTracker;

    ///
    /// iOS Tracker Row - Body.
    ///
    /// Name, type, and a chevron.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate var body: some View {
        HStack(spacing: 12) {
            Image(systemName: "antenna.radiowaves.left.and.right")
                .foregroundStyle(BrandPalette.accent)
                .frame(width: 24)
                .accessibilityHidden(true);

            VStack(alignment: .leading, spacing: 2) {
                Text(verbatim: self.tracker.name)
                    .foregroundStyle(.primary);

                Text(verbatim: self.tracker.typeTitle)
                    .font(.footnote)
                    .foregroundStyle(.secondary);
            }
            .frame(maxWidth: .infinity, alignment: .leading);

            Image(systemName: "chevron.right")
                .font(.footnote.weight(.semibold))
                .foregroundStyle(.tertiary)
                .accessibilityHidden(true);
        }
        .padding(.vertical, 4)
        .contentShape(Rectangle());
    }
}

///
/// iOS Tracker Editor View.
///
/// Add Tracker and Edit Tracker form on iPhone and iPad: type, name, and
/// the type's fields. A stored URL or secret shows "Saved" with Replace, so
/// it is never sent back to the app.
///
/// - Since: UNRELEASED
///
internal struct iOS_TrackerEditorView: View {
    ///
    /// iOS Tracker Editor View - Target.
    ///
    /// New tracker, or the tracker being edited.
    ///
    /// - Since: UNRELEASED
    ///
    internal let target: TrackerEditorTarget;

    ///
    /// iOS Tracker Editor View - On change.
    ///
    /// Runs after a save or delete, so the list reloads.
    ///
    /// - Since: UNRELEASED
    ///
    internal let onChange: () -> Void;

    ///
    /// iOS Tracker Editor View - Deployment store.
    ///
    /// Shared store that saves the tracker.
    ///
    /// - Since: UNRELEASED
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// iOS Tracker Editor View - Purchase store.
    ///
    /// Shared store checked again when Save or Delete is pressed.
    ///
    /// - Since: UNRELEASED
    ///
    @EnvironmentObject private var purchaseStore: PurchaseStore;

    ///
    /// iOS Tracker Editor View - Dismiss.
    ///
    /// Closes the sheet.
    ///
    /// - Since: UNRELEASED
    ///
    @Environment(\.dismiss) private var dismiss;

    ///
    /// iOS Tracker Editor View - Draft.
    ///
    /// Fields as typed.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var draft: TrackerDraft = TrackerDraft();

    ///
    /// iOS Tracker Editor View - Starting draft.
    ///
    /// Fields when the form opened.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var startingDraft: TrackerDraft = TrackerDraft();

    ///
    /// iOS Tracker Editor View - Has loaded.
    ///
    /// Whether the draft was filled from the target.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var hasLoaded: Bool = false;

    ///
    /// iOS Tracker Editor View - Is saving.
    ///
    /// Whether Save or Delete is in progress.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var isSaving: Bool = false;

    ///
    /// iOS Tracker Editor View - Form issue.
    ///
    /// A field problem or the Worker's answer.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var formIssue: String? = nil;

    ///
    /// iOS Tracker Editor View - Is confirming delete.
    ///
    /// Whether the delete confirmation shows.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var isConfirmingDelete: Bool = false;

    ///
    /// iOS Tracker Editor View - Title.
    ///
    /// "Add Tracker" or "Edit Tracker".
    ///
    /// - Since: UNRELEASED
    ///
    private var title: LocalizedStringKey {
        if self.draft.original == nil {
            return "Add Tracker";
        }

        return "Edit Tracker";
    }

    ///
    /// iOS Tracker Editor View - Has changes.
    ///
    /// Whether anything changed since the form opened.
    ///
    /// - Since: UNRELEASED
    ///
    private var hasChanges: Bool {
        return self.draft != self.startingDraft;
    }

    ///
    /// iOS Tracker Editor View - Body.
    ///
    /// The form with Cancel and Save, and Delete Tracker for an existing
    /// tracker.
    ///
    /// - Since: UNRELEASED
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
            .navigationBarTitleDisplayMode(.inline)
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
        .interactiveDismissDisabled(self.hasChanges || self.isSaving)
        .onAppear {
            self.load();
        }
        .editingSessionGuard(self.target.sessionID, permission: .manageWorker) {
            self.dismiss();
        };
    }

    ///
    /// iOS Tracker Editor View - Delete title.
    ///
    /// "Delete Site analytics?"
    ///
    /// - Since: UNRELEASED
    ///
    private var deleteTitle: String {
        guard let original = self.draft.original else {
            return "Delete Tracker";
        }

        return "Delete \(original.name)?";
    }

    ///
    /// iOS Tracker Editor View - Field row.
    ///
    /// A kept URL or secret as "Saved" with Replace; otherwise a text field,
    /// secure for secrets.
    ///
    /// - Parameter trackerField: Tracker field.
    ///
    /// - Returns: The row.
    ///
    /// - Since: UNRELEASED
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
    /// iOS Tracker Editor View - Prompt.
    ///
    /// Placeholder for a field: its required prefix, https:// for URLs, or
    /// its label.
    ///
    /// - Parameter trackerField: Tracker field.
    ///
    /// - Returns: The prompt.
    ///
    /// - Since: UNRELEASED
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
    /// iOS Tracker Editor View - Value binding.
    ///
    /// Binds a field's typed value.
    ///
    /// - Parameter trackerField: Tracker field.
    ///
    /// - Returns: The binding.
    ///
    /// - Since: UNRELEASED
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
    /// iOS Tracker Editor View - Load.
    ///
    /// Fills the form from the target once.
    ///
    /// - Since: UNRELEASED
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
    /// iOS Tracker Editor View - Save.
    ///
    /// Checks the fields, then sends the change. A conflict loads the
    /// latest version into the form; a tracker deleted elsewhere closes it.
    ///
    /// - Since: UNRELEASED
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
    /// iOS Tracker Editor View - Reload latest.
    ///
    /// After a conflict, loads the tracker's latest version, so the next
    /// Save or Delete sends its new version. Closes the form when the
    /// tracker is gone.
    ///
    /// - Parameter trackerID: Tracker ID.
    /// - Parameter keepsChangesVisible: Whether Save stays on for review,
    ///   after a Save. After a Delete the form just shows the latest version.
    ///
    /// - Since: UNRELEASED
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
    /// iOS Tracker Editor View - Delete.
    ///
    /// Deletes the tracker at the version shown. A conflict loads the
    /// latest version so Delete can be tried again; a tracker already gone
    /// counts as deleted.
    ///
    /// - Since: UNRELEASED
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
