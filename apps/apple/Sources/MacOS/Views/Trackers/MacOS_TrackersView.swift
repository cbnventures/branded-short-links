import SwiftUI;

///
/// macOS Trackers View.
///
/// An Admin's list of the Worker's trackers on macOS, with Add Tracker and
/// an editor for each. Trackers fire on every short link.
///
/// - Since: UNRELEASED
///
internal struct MacOS_TrackersView: View {
    ///
    /// macOS Trackers View - Deployment store.
    ///
    /// Shared store whose editor reads and changes trackers.
    ///
    /// - Since: UNRELEASED
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// macOS Trackers View - Purchase store.
    ///
    /// Shared store passed into the editor sheet.
    ///
    /// - Since: UNRELEASED
    ///
    @EnvironmentObject private var purchaseStore: PurchaseStore;

    ///
    /// macOS Trackers View - Trackers.
    ///
    /// Loaded trackers, or nil before the first load.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var trackers: [DeploymentTracker]? = nil;

    ///
    /// macOS Trackers View - Issue.
    ///
    /// Why the trackers couldn't load.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var issue: String? = nil;

    ///
    /// macOS Trackers View - Editor target.
    ///
    /// The tracker sheet's target, or nil when it is closed.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var editorTarget: TrackerEditorTarget? = nil;

    ///
    /// macOS Trackers View - Is unlocked.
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
    /// macOS Trackers View - Body.
    ///
    /// The list, or the locked state while editing isn't unlocked.
    ///
    /// - Since: UNRELEASED
    ///
    internal var body: some View {
        if self.isUnlocked {
            self.list;
        } else {
            MacOS_LockedEditingView(title: "Trackers");
        }
    }

    ///
    /// macOS Trackers View - List.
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
                            MacOS_TrackerRow(tracker: tracker);
                        }
                        .buttonStyle(.plain)
                        .disabled(!self.deploymentStore.canManageWorker);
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
}

///
/// macOS Tracker Row.
///
/// A tracker's name over its type name.
///
/// - Since: UNRELEASED
///
private struct MacOS_TrackerRow: View {
    ///
    /// macOS Tracker Row - Tracker.
    ///
    /// Tracker shown.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate let tracker: DeploymentTracker;

    ///
    /// macOS Tracker Row - Body.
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
/// macOS Tracker Editor View.
///
/// Add Tracker and Edit Tracker form on macOS: type, name, and the type's
/// fields. A stored URL or secret shows "Saved" with Replace, so it is
/// never sent back to the app.
///
/// - Since: UNRELEASED
///
internal struct MacOS_TrackerEditorView: View {
    ///
    /// macOS Tracker Editor View - Target.
    ///
    /// New tracker, or the tracker being edited.
    ///
    /// - Since: UNRELEASED
    ///
    internal let target: TrackerEditorTarget;

    ///
    /// macOS Tracker Editor View - On change.
    ///
    /// Runs after a save or delete, so the list reloads.
    ///
    /// - Since: UNRELEASED
    ///
    internal let onChange: () -> Void;

    ///
    /// macOS Tracker Editor View - Deployment store.
    ///
    /// Shared store that saves the tracker.
    ///
    /// - Since: UNRELEASED
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// macOS Tracker Editor View - Purchase store.
    ///
    /// Shared store checked again when Save or Delete is pressed.
    ///
    /// - Since: UNRELEASED
    ///
    @EnvironmentObject private var purchaseStore: PurchaseStore;

    ///
    /// macOS Tracker Editor View - Dismiss.
    ///
    /// Closes the sheet.
    ///
    /// - Since: UNRELEASED
    ///
    @Environment(\.dismiss) private var dismiss;

    ///
    /// macOS Tracker Editor View - Draft.
    ///
    /// Fields as typed.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var draft: TrackerDraft = TrackerDraft();

    ///
    /// macOS Tracker Editor View - Starting draft.
    ///
    /// Fields when the form opened.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var startingDraft: TrackerDraft = TrackerDraft();

    ///
    /// macOS Tracker Editor View - Has loaded.
    ///
    /// Whether the draft was filled from the target.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var hasLoaded: Bool = false;

    ///
    /// macOS Tracker Editor View - Is saving.
    ///
    /// Whether Save or Delete is in progress.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var isSaving: Bool = false;

    ///
    /// macOS Tracker Editor View - Form issue.
    ///
    /// A field problem or the Worker's answer.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var formIssue: String? = nil;

    ///
    /// macOS Tracker Editor View - Is confirming delete.
    ///
    /// Whether the delete confirmation shows.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var isConfirmingDelete: Bool = false;

    ///
    /// macOS Tracker Editor View - Title.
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
    /// macOS Tracker Editor View - Has changes.
    ///
    /// Whether anything changed since the form opened.
    ///
    /// - Since: UNRELEASED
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
    /// - Since: UNRELEASED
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
    /// macOS Tracker Editor View - Prompt.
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
    /// macOS Tracker Editor View - Value binding.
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
    /// macOS Tracker Editor View - Load.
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
    /// macOS Tracker Editor View - Save.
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
    /// macOS Tracker Editor View - Delete.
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
