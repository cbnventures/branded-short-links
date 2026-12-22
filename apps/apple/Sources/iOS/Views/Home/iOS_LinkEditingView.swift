import SwiftUI;

///
/// iOS Link Editing Menu Items.
///
/// Edit Link and Delete Link for a row's context menu on iPhone and iPad,
/// shown only to Editors and Admins on a reachable Database-mode Worker.
///
/// - Since: UNRELEASED
///
internal struct iOS_LinkEditingMenuItems: View {
    ///
    /// iOS Link Editing Menu Items - Link.
    ///
    /// Link the items act on.
    ///
    /// - Since: UNRELEASED
    ///
    internal let link: DeploymentLink;

    ///
    /// iOS Link Editing Menu Items - Deployment store.
    ///
    /// Shared store that says whether links can be edited.
    ///
    /// - Since: UNRELEASED
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// iOS Link Editing Menu Items - Purchase store.
    ///
    /// Shared store that says whether editing is unlocked.
    ///
    /// - Since: UNRELEASED
    ///
    @EnvironmentObject private var purchaseStore: PurchaseStore;

    ///
    /// iOS Link Editing Menu Items - Router.
    ///
    /// The window's router.
    ///
    /// - Since: UNRELEASED
    ///
    @Environment(\.linkEditingRouter) private var router;

    ///
    /// iOS Link Editing Menu Items - Body.
    ///
    /// A divider, then Edit Link and Delete Link.
    ///
    /// - Since: UNRELEASED
    ///
    internal var body: some View {
        if let router = self.router, self.deploymentStore.canEditLinks, self.link.isEditable {
            let isUnlocked = EditingGate.isUnlocked(isPurchased: self.purchaseStore.isUnlocked, isDemo: self.deploymentStore.isDemo);

            Divider();

            Button {
                router.edit(self.link, isUnlocked: isUnlocked, sessionID: self.deploymentStore.sessionID);
            } label: {
                Label("Edit Link", systemImage: "pencil");
            };

            Button(role: .destructive) {
                router.delete(self.link, isUnlocked: isUnlocked, sessionID: self.deploymentStore.sessionID);
            } label: {
                Label("Delete Link", systemImage: "trash");
            };
        }
    }
}

///
/// iOS Link Editing Presentations.
///
/// Attaches everything the router can show on iPhone and iPad: the unlock
/// sheet, the link editor, the delete confirmation, the re-scan flow, and
/// alerts for list actions that failed.
///
/// - Since: UNRELEASED
///
private struct iOS_LinkEditingPresentations: ViewModifier {
    ///
    /// iOS Link Editing Presentations - Router.
    ///
    /// The window's router.
    ///
    /// - Since: UNRELEASED
    ///
    @ObservedObject fileprivate var router: LinkEditingRouter;

    ///
    /// iOS Link Editing Presentations - Deployment store.
    ///
    /// Shared store that deletes links and holds list action issues.
    ///
    /// - Since: UNRELEASED
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// iOS Link Editing Presentations - Purchase store.
    ///
    /// Shared store passed into the sheets.
    ///
    /// - Since: UNRELEASED
    ///
    @EnvironmentObject private var purchaseStore: PurchaseStore;

    ///
    /// iOS Link Editing Presentations - Deletion binding.
    ///
    /// Presents the delete confirmation while a link is pending.
    ///
    /// - Since: UNRELEASED
    ///
    private var deletionBinding: Binding<Bool> {
        return Binding(
            get: {
                return self.router.linkPendingDeletion != nil;
            },
            set: { isPresented in
                if !isPresented {
                    self.router.linkPendingDeletion = nil;
                }
            }
        );
    }

    ///
    /// iOS Link Editing Presentations - Editing issue binding.
    ///
    /// Presents the alert while a list action issue is waiting.
    ///
    /// - Since: UNRELEASED
    ///
    private var editingIssueBinding: Binding<Bool> {
        return Binding(
            get: {
                return self.deploymentStore.editingIssue != nil;
            },
            set: { isPresented in
                if !isPresented {
                    self.deploymentStore.editingIssue = nil;
                }
            }
        );
    }

    ///
    /// iOS Link Editing Presentations - Deletion title.
    ///
    /// "Delete /github?"
    ///
    /// - Since: UNRELEASED
    ///
    private var deletionTitle: String {
        guard let linkPendingDeletion = self.router.linkPendingDeletion else {
            return "Delete Link";
        }

        return "Delete \(linkPendingDeletion.link.shortcode)?";
    }

    ///
    /// iOS Link Editing Presentations - Is deletion allowed.
    ///
    /// Whether the pending deletion could still be sent. It turns false when
    /// another Worker opens, the demo ends, editing locks, or the role
    /// changes, which closes the confirmation.
    ///
    /// - Since: UNRELEASED
    ///
    private var isDeletionAllowed: Bool {
        guard let linkPendingDeletion = self.router.linkPendingDeletion else {
            return true;
        }

        return self.deploymentStore.allowsEditing(for: linkPendingDeletion.sessionID, isPurchased: self.purchaseStore.isUnlocked, permission: .editLinks);
    }

    ///
    /// iOS Link Editing Presentations - Body.
    ///
    /// The sheets, confirmation, and alert.
    ///
    /// - Parameter content: Content.
    ///
    /// - Returns: The content with the presentations attached.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate func body(content: Content) -> some View {
        content
            .environment(\.linkEditingRouter, self.router)
            .iOS_unlockEditingSheet(isPresented: self.$router.isShowingUnlock)
            .sheet(item: self.$router.editorRequest) { editorRequest in
                iOS_LinkEditorView(target: editorRequest.target, sessionID: editorRequest.sessionID)
                    .environmentObject(self.deploymentStore)
                    .environmentObject(self.purchaseStore);
            }
            .confirmationDialog(self.deletionTitle, isPresented: self.deletionBinding, titleVisibility: .visible, presenting: self.router.linkPendingDeletion) { linkPendingDeletion in
                Button("Delete Link", role: .destructive) {
                    let isPurchased = self.purchaseStore.isUnlocked;

                    Task {
                        await self.deploymentStore.deleteLinkShowingIssues(linkPendingDeletion.link, sessionID: linkPendingDeletion.sessionID, isPurchased: isPurchased);
                    };
                };

                Button("Cancel", role: .cancel) {};
            } message: { _ in
                Text("People who open this short link will see the fallback URL or a not-found page instead.");
            }
            .alert("Couldn't Save Changes", isPresented: self.editingIssueBinding) {
                Button("OK", role: .cancel) {};
            } message: {
                Text(verbatim: self.deploymentStore.editingIssue ?? "");
            }
            .onChange(of: self.isDeletionAllowed) { _, isDeletionAllowed in
                if !isDeletionAllowed {
                    self.router.linkPendingDeletion = nil;
                }
            }
            .accessKeyRescan(isRequested: self.$router.isRescanRequested)
            .editingUnlockedToast();
    }
}

extension View {
    ///
    /// View - iOS link editing presentations.
    ///
    /// Attaches the router's iOS sheets and confirmations, and puts the
    /// router in the environment for rows and menus.
    ///
    /// - Parameter router: Router.
    ///
    /// - Returns: The view with the presentations attached.
    ///
    /// - Since: UNRELEASED
    ///
    internal func iOS_linkEditingPresentations(router: LinkEditingRouter) -> some View {
        return self.modifier(iOS_LinkEditingPresentations(router: router));
    }
}

///
/// iOS Link Editor View.
///
/// The New Link and Edit Link form on iPhone and iPad: Shortcode, Redirect
/// URL, and HTTP response code, with Cancel and Save. Swipe-to-dismiss is
/// off while it holds changes.
///
/// - Since: UNRELEASED
///
internal struct iOS_LinkEditorView: View {
    ///
    /// iOS Link Editor View - Target.
    ///
    /// New link, or the link being edited.
    ///
    /// - Since: UNRELEASED
    ///
    internal let target: LinkEditorTarget;

    ///
    /// iOS Link Editor View - Session ID.
    ///
    /// Session the editor was opened for. Save sends nothing to any other.
    ///
    /// - Since: UNRELEASED
    ///
    internal let sessionID: DeploymentSessionID;

    ///
    /// iOS Link Editor View - Deployment store.
    ///
    /// Shared store that saves the link.
    ///
    /// - Since: UNRELEASED
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// iOS Link Editor View - Purchase store.
    ///
    /// Shared store checked again when Save is pressed.
    ///
    /// - Since: UNRELEASED
    ///
    @EnvironmentObject private var purchaseStore: PurchaseStore;

    ///
    /// iOS Link Editor View - Dismiss.
    ///
    /// Closes the sheet after Save or Cancel.
    ///
    /// - Since: UNRELEASED
    ///
    @Environment(\.dismiss) private var dismiss;

    ///
    /// iOS Link Editor View - Original.
    ///
    /// The link as last loaded, replaced by the latest version after a
    /// conflict.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var original: DeploymentLink? = nil;

    ///
    /// iOS Link Editor View - Draft.
    ///
    /// Fields as typed.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var draft: LinkDraft = LinkDraft();

    ///
    /// iOS Link Editor View - Starting draft.
    ///
    /// Fields when the form opened, to tell whether anything changed.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var startingDraft: LinkDraft = LinkDraft();

    ///
    /// iOS Link Editor View - Has loaded.
    ///
    /// Whether the draft was filled from the target.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var hasLoaded: Bool = false;

    ///
    /// iOS Link Editor View - Is saving.
    ///
    /// Whether Save is in progress.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var isSaving: Bool = false;

    ///
    /// iOS Link Editor View - Shows field issues.
    ///
    /// Whether field problems show, after the first Save.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var showsFieldIssues: Bool = false;

    ///
    /// iOS Link Editor View - Form issue.
    ///
    /// The Worker's answer to the last Save, such as a conflict.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var formIssue: String? = nil;

    ///
    /// iOS Link Editor View - Is removed.
    ///
    /// Whether the link was deleted elsewhere, which stops Save.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var isRemoved: Bool = false;

    ///
    /// iOS Link Editor View - Title.
    ///
    /// "New Link" or "Edit Link".
    ///
    /// - Since: UNRELEASED
    ///
    private var title: LocalizedStringKey {
        switch self.target {
            case .newLink: do {
                return "New Link";
            }

            case .edit: do {
                return "Edit Link";
            }
        }
    }

    ///
    /// iOS Link Editor View - Has changes.
    ///
    /// Whether the fields differ from when the form opened.
    ///
    /// - Since: UNRELEASED
    ///
    private var hasChanges: Bool {
        return self.draft != self.startingDraft;
    }

    ///
    /// iOS Link Editor View - Host.
    ///
    /// Worker host shown before the shortcode field.
    ///
    /// - Since: UNRELEASED
    ///
    private var host: String {
        return self.deploymentStore.deploymentDisplayHost ?? "";
    }

    ///
    /// iOS Link Editor View - Body.
    ///
    /// The form in a navigation stack with Cancel and Save.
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
                    HStack(spacing: 2) {
                        Text(verbatim: self.host)
                            .foregroundStyle(.secondary)
                            .lineLimit(1)
                            .layoutPriority(-1);

                        TextField("Shortcode", text: self.$draft.shortcode, prompt: Text(verbatim: "/"))
                            .linkFieldTraits()
                            .accessibilityLabel(Text("Shortcode"));
                    }
                } header: {
                    Text("Shortcode");
                } footer: {
                    if self.showsFieldIssues, let shortcodeIssue = self.draft.shortcodeIssue {
                        FormIssueLabel(message: shortcodeIssue);
                    }
                };

                Section {
                    TextField("Redirect URL", text: self.$draft.redirectURL, prompt: Text(verbatim: "https://"))
                        .linkFieldTraits()
                        .accessibilityLabel(Text("Redirect URL"));
                } header: {
                    Text("Redirect URL");
                } footer: {
                    if self.showsFieldIssues, let redirectURLIssue = self.draft.redirectURLIssue {
                        FormIssueLabel(message: redirectURLIssue);
                    }
                };

                Section {
                    Picker("HTTP response code", selection: self.$draft.httpResponse) {
                        ForEach(LinkDraft.redirectCodes, id: \.self) { redirectCode in
                            VStack(alignment: .leading, spacing: 2) {
                                Text(verbatim: LinkDraft.redirectCodeTitle(redirectCode));

                                Text(verbatim: DeploymentLink.redirectStatusSummary(httpResponse: redirectCode))
                                    .font(.caption)
                                    .foregroundStyle(.secondary);
                            }
                            .tag(redirectCode);
                        };
                    }
                    .pickerStyle(.inline)
                    .labelsHidden();
                } header: {
                    Text("HTTP response code");
                };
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
                        .disabled(!self.hasChanges || self.isRemoved || self.deploymentStore.editingUnreachableReason != nil);
                    }
                }
            };
        }
        .interactiveDismissDisabled(self.hasChanges || self.isSaving)
        .onAppear {
            self.load();
        }
        .editingSessionGuard(self.sessionID, permission: .editLinks) {
            self.dismiss();
        };
    }

    ///
    /// iOS Link Editor View - Load.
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

        if case .edit(let link) = self.target {
            self.original = link;
            self.draft = LinkDraft(link: link);
        }

        self.startingDraft = self.draft;
    }

    ///
    /// iOS Link Editor View - Save.
    ///
    /// Checks the fields, then sends them. A conflict loads the latest
    /// version into the form, with the message on top.
    ///
    /// - Since: UNRELEASED
    ///
    private func save() {
        self.showsFieldIssues = true;

        guard self.draft.isValid else {
            return;
        }

        self.isSaving = true;
        self.formIssue = nil;

        let isPurchased = self.purchaseStore.isUnlocked;

        Task {
            do {
                try await self.deploymentStore.saveLink(self.draft, editing: self.original, sessionID: self.sessionID, isPurchased: isPurchased);

                self.isSaving = false;
                self.dismiss();
            } catch {
                let editingError = DeploymentEditingError.from(error);

                self.isSaving = false;
                self.formIssue = editingError.errorDescription;

                self.reloadAfter(editingError);
            }
        };
    }

    ///
    /// iOS Link Editor View - Reload after.
    ///
    /// After a conflict, shows the latest version so the person can review
    /// it. After a removal, stops Save.
    ///
    /// - Parameter editingError: Editing error.
    ///
    /// - Since: UNRELEASED
    ///
    private func reloadAfter(_ editingError: DeploymentEditingError) {
        guard let original = self.original else {
            return;
        }

        switch editingError {
            case .conflict: do {
                guard let latestLink = self.deploymentStore.link(withID: original.id) else {
                    self.isRemoved = true;
                    self.formIssue = DeploymentEditingError.removed(.link).errorDescription;

                    return;
                }

                self.original = latestLink;
                self.draft = LinkDraft(link: latestLink);
                self.startingDraft = LinkDraft();
            }

            case .removed: do {
                self.isRemoved = true;
            }

            default: do {
                return;
            }
        }
    }
}
