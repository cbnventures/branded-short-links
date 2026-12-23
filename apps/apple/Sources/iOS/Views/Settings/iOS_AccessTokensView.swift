import SwiftUI;

///
/// iOS Access Tokens View.
///
/// An Admin's list of the Worker's access tokens on iPhone and iPad: name,
/// role, and the last day each was used, with New Token and Revoke. The
/// token in use is marked "This device".
///
/// - Since: UNRELEASED
///
internal struct iOS_AccessTokensView: View {
    ///
    /// iOS Access Tokens View - Deployment store.
    ///
    /// Shared store whose editor reads and changes tokens.
    ///
    /// - Since: UNRELEASED
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// iOS Access Tokens View - Purchase store.
    ///
    /// Shared store passed into the New Token sheet.
    ///
    /// - Since: UNRELEASED
    ///
    @EnvironmentObject private var purchaseStore: PurchaseStore;

    ///
    /// iOS Access Tokens View - Tokens.
    ///
    /// Loaded tokens, or nil before the first load.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var tokens: [DeploymentAccessToken]? = nil;

    ///
    /// iOS Access Tokens View - Issue.
    ///
    /// Why the tokens couldn't load or the last revoke failed.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var issue: String? = nil;

    ///
    /// iOS Access Tokens View - New token session ID.
    ///
    /// Session the New Token sheet was opened for, or nil while it is
    /// closed.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var newTokenSessionID: DeploymentSessionID? = nil;

    ///
    /// iOS Access Tokens View - Token pending revoke.
    ///
    /// The token the revoke confirmation asks about.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var tokenPendingRevoke: DeploymentAccessToken? = nil;

    ///
    /// iOS Access Tokens View - Revoke session ID.
    ///
    /// Session the pending token was shown in. Revoke sends nothing to any
    /// other.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var revokeSessionID: DeploymentSessionID? = nil;

    ///
    /// iOS Access Tokens View - Is unlocked.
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
    /// iOS Access Tokens View - Is revoke allowed.
    ///
    /// Whether the pending revoke could still be sent. It turns false when
    /// another Worker opens, the demo ends, editing locks, or the role
    /// changes, which closes the confirmation.
    ///
    /// - Since: UNRELEASED
    ///
    private var isRevokeAllowed: Bool {
        guard let revokeSessionID = self.revokeSessionID else {
            return true;
        }

        return self.deploymentStore.allowsEditing(for: revokeSessionID, isPurchased: self.purchaseStore.isUnlocked, permission: .manageWorker);
    }

    ///
    /// iOS Access Tokens View - Revoke message.
    ///
    /// What revoking does. Revoking this device's own token warns that it
    /// signs this device out.
    ///
    /// - Since: UNRELEASED
    ///
    private var revokeMessage: String {
        if let tokenPendingRevoke = self.tokenPendingRevoke, self.deploymentStore.isThisDevice(tokenPendingRevoke) {
            return "This device uses this token, so it will be signed out of this Worker right away.";
        }

        return "Apps using this token lose access right away.";
    }

    ///
    /// iOS Access Tokens View - Revoke binding.
    ///
    /// Presents the confirmation while a token is pending.
    ///
    /// - Since: UNRELEASED
    ///
    private var revokeBinding: Binding<Bool> {
        return Binding(
            get: {
                return self.tokenPendingRevoke != nil;
            },
            set: { isPresented in
                if !isPresented {
                    self.tokenPendingRevoke = nil;
                    self.revokeSessionID = nil;
                }
            }
        );
    }

    ///
    /// iOS Access Tokens View - Revoke title.
    ///
    /// "Revoke team-laptop?"
    ///
    /// - Since: UNRELEASED
    ///
    private var revokeTitle: String {
        guard let tokenPendingRevoke = self.tokenPendingRevoke else {
            return "Revoke";
        }

        return "Revoke \(tokenPendingRevoke.name)?";
    }

    ///
    /// iOS Access Tokens View - Body.
    ///
    /// The list, or the locked state while editing isn't unlocked.
    ///
    /// - Since: UNRELEASED
    ///
    internal var body: some View {
        if self.isUnlocked {
            self.list;
        } else {
            iOS_LockedEditingView(title: "Access Tokens");
        }
    }

    ///
    /// iOS Access Tokens View - List.
    ///
    /// The list with New Token in the toolbar. Revoke is a swipe action and
    /// a context menu item; it asks first with a confirmation dialog.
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
                if let tokens = self.tokens {
                    ForEach(tokens) { token in
                        iOS_AccessTokenRow(token: token, isThisDevice: self.deploymentStore.isThisDevice(token))
                            .swipeActions(edge: .trailing) {
                                if self.deploymentStore.canManageWorker {
                                    Button("Revoke", role: .destructive) {
                                        self.askToRevoke(token);
                                    };
                                }
                            }
                            .contextMenu {
                                if self.deploymentStore.canManageWorker {
                                    Button(role: .destructive) {
                                        self.askToRevoke(token);
                                    } label: {
                                        Label("Revoke", systemImage: "trash");
                                    };
                                }
                            };
                    };
                } else if self.issue == nil {
                    ProgressView()
                        .frame(maxWidth: .infinity);
                }
            };
        }
        .navigationTitle("Access Tokens")
        .toolbar {
            ToolbarItem(placement: .primaryAction) {
                Button {
                    self.newTokenSessionID = self.deploymentStore.sessionID;
                } label: {
                    Label("New Token", systemImage: "plus");
                }
                .disabled(!self.deploymentStore.canManageWorker);
            }
        }
        .refreshable {
            await self.load();
        }
        .task(id: self.deploymentStore.sessionID) {
            self.tokens = nil;

            await self.load();
        }
        .sheet(item: self.$newTokenSessionID) { newTokenSessionID in
            iOS_NewAccessTokenView(sessionID: newTokenSessionID) {
                Task {
                    await self.load();
                };
            }
            .environmentObject(self.deploymentStore)
            .environmentObject(self.purchaseStore);
        }
        .confirmationDialog(self.revokeTitle, isPresented: self.revokeBinding, titleVisibility: .visible, presenting: self.tokenPendingRevoke) { presentedToken in
            Button("Revoke", role: .destructive) {
                self.revoke(presentedToken);
            };

            Button("Cancel", role: .cancel) {};
        } message: { _ in
            Text(verbatim: self.revokeMessage);
        }
        .onChange(of: self.isRevokeAllowed) { _, isRevokeAllowed in
            if !isRevokeAllowed {
                self.tokenPendingRevoke = nil;
                self.revokeSessionID = nil;
            }
        };
    }

    ///
    /// iOS Access Tokens View - Ask to revoke.
    ///
    /// Opens the revoke confirmation for a token, tied to the session it
    /// was shown in.
    ///
    /// - Parameter token: Token.
    ///
    /// - Since: UNRELEASED
    ///
    private func askToRevoke(_ token: DeploymentAccessToken) {
        self.revokeSessionID = self.deploymentStore.sessionID;
        self.tokenPendingRevoke = token;
    }

    ///
    /// iOS Access Tokens View - Load.
    ///
    /// Reads the tokens.
    ///
    /// - Since: UNRELEASED
    ///
    private func load() async {
        guard let editor = self.deploymentStore.editor else {
            self.issue = DeploymentEditingError.configMode.errorDescription;

            return;
        }

        do {
            self.tokens = try await editor.accessTokens();
            self.issue = nil;
        } catch {
            self.issue = await self.deploymentStore.handleEditingError(error).errorDescription;
        }
    }

    ///
    /// iOS Access Tokens View - Revoke.
    ///
    /// Revokes a token and reloads the list. Revoking this device's own
    /// token signs this device out of the Worker, which closes this screen.
    ///
    /// - Parameter token: Token.
    ///
    /// - Since: UNRELEASED
    ///
    private func revoke(_ token: DeploymentAccessToken) {
        guard let revokeSessionID = self.revokeSessionID else {
            return;
        }

        let isPurchased = self.purchaseStore.isUnlocked;

        Task {
            do {
                let didSignOut = try await self.deploymentStore.revokeAccessToken(token, sessionID: revokeSessionID, isPurchased: isPurchased);

                if !didSignOut {
                    await self.load();
                }
            } catch DeploymentEditingError.sessionChanged {
                return;
            } catch {
                self.issue = DeploymentEditingError.from(error).errorDescription;
            }
        };
    }
}

///
/// iOS Access Token Row.
///
/// Name, "This device" when it is the token in use, the last-used day, and
/// a role badge.
///
/// - Since: UNRELEASED
///
private struct iOS_AccessTokenRow: View {
    ///
    /// iOS Access Token Row - Token.
    ///
    /// Token shown.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate let token: DeploymentAccessToken;

    ///
    /// iOS Access Token Row - Is this device.
    ///
    /// Whether to mark the token "This device".
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate let isThisDevice: Bool;

    ///
    /// iOS Access Token Row - Body.
    ///
    /// The texts on the leading side and the role badge on the trailing side.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate var body: some View {
        HStack(spacing: 12) {
            VStack(alignment: .leading, spacing: 2) {
                if self.isThisDevice {
                    Text(verbatim: "\(self.token.name) · ") + Text("This device");
                } else {
                    Text(verbatim: self.token.name);
                }

                Text(verbatim: self.token.lastUsedLabel)
                    .font(.footnote)
                    .foregroundStyle(.secondary);
            }
            .frame(maxWidth: .infinity, alignment: .leading);

            iOS_RoleBadge(role: self.token.role);
        }
        .padding(.vertical, 4)
        .accessibilityElement(children: .combine);
    }
}

///
/// iOS Role Badge.
///
/// A token's role in a small capsule.
///
/// - Since: UNRELEASED
///
private struct iOS_RoleBadge: View {
    ///
    /// iOS Role Badge - Role.
    ///
    /// Role shown.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate let role: DeploymentRole;

    ///
    /// iOS Role Badge - Body.
    ///
    /// The role's name on a tonal capsule.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate var body: some View {
        Text(verbatim: self.role.title)
            .font(.caption.weight(.semibold))
            .foregroundStyle(BrandPalette.accent)
            .padding(.horizontal, 10)
            .padding(.vertical, 4)
            .background(Capsule().fill(BrandPalette.tonalFill));
    }
}

///
/// iOS New Access Token View.
///
/// The New Token form (Name and Role), then, in the same swipe-to-dismiss
/// sheet, the new key shown once with Copy, Share, and a QR code that adds
/// the Worker on another device.
///
/// - Since: UNRELEASED
///
internal struct iOS_NewAccessTokenView: View {
    ///
    /// iOS New Access Token View - Session ID.
    ///
    /// Session the form was opened for. Create sends nothing to any other.
    ///
    /// - Since: UNRELEASED
    ///
    internal let sessionID: DeploymentSessionID;

    ///
    /// iOS New Access Token View - On create.
    ///
    /// Runs after the token is created, so the list reloads.
    ///
    /// - Since: UNRELEASED
    ///
    internal let onCreate: () -> Void;

    ///
    /// iOS New Access Token View - Deployment store.
    ///
    /// Shared store that creates the token.
    ///
    /// - Since: UNRELEASED
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// iOS New Access Token View - Purchase store.
    ///
    /// Shared store checked again when Create is pressed.
    ///
    /// - Since: UNRELEASED
    ///
    @EnvironmentObject private var purchaseStore: PurchaseStore;

    ///
    /// iOS New Access Token View - Created host.
    ///
    /// Host of the Worker the token was created on, kept so the setup link
    /// and QR code point at it even if another Worker opens meanwhile.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var createdHost: String = "";

    ///
    /// iOS New Access Token View - Dismiss.
    ///
    /// Closes the sheet.
    ///
    /// - Since: UNRELEASED
    ///
    @Environment(\.dismiss) private var dismiss;

    ///
    /// iOS New Access Token View - Draft.
    ///
    /// Name and role as chosen.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var draft: AccessTokenDraft = AccessTokenDraft();

    ///
    /// iOS New Access Token View - Is creating.
    ///
    /// Whether Create is in progress.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var isCreating: Bool = false;

    ///
    /// iOS New Access Token View - Form issue.
    ///
    /// A name problem or the Worker's answer.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var formIssue: String? = nil;

    ///
    /// iOS New Access Token View - Created token.
    ///
    /// The new token and its key, shown once.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var createdToken: CreatedAccessToken? = nil;

    ///
    /// iOS New Access Token View - Body.
    ///
    /// The form, or the created state.
    ///
    /// - Since: UNRELEASED
    ///
    internal var body: some View {
        NavigationStack {
            Group {
                if let createdToken = self.createdToken {
                    iOS_CreatedAccessTokenView(createdToken: createdToken, deploymentHost: self.createdHost);
                } else {
                    self.form;
                }
            }
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                if self.createdToken == nil {
                    ToolbarItem(placement: .cancellationAction) {
                        Button("Cancel") {
                            self.dismiss();
                        };
                    }

                    ToolbarItem(placement: .confirmationAction) {
                        if self.isCreating {
                            ProgressView();
                        } else {
                            Button("Create") {
                                self.create();
                            }
                            .disabled(self.draft.normalizedName.isEmpty || self.deploymentStore.editingUnreachableReason != nil);
                        }
                    }
                }
            };
        }
        .interactiveDismissDisabled(self.createdToken == nil && (!self.draft.name.isEmpty || self.isCreating))
        .editingSessionGuard(self.sessionID, permission: .manageWorker, isActive: self.createdToken == nil) {
            self.dismiss();
        };
    }

    ///
    /// iOS New Access Token View - Deployment host.
    ///
    /// Host of the open Worker, kept when the token is created.
    ///
    /// - Since: UNRELEASED
    ///
    private var deploymentHost: String {
        if let selectedWorker = self.deploymentStore.selectedWorker {
            return selectedWorker.deploymentHost;
        }

        return self.deploymentStore.deploymentDisplayHost ?? "";
    }

    ///
    /// iOS New Access Token View - Form.
    ///
    /// Name, then the three roles, each with one line of description.
    ///
    /// - Since: UNRELEASED
    ///
    private var form: some View {
        Form {
            EditingUnreachableSection();

            if let formIssue = self.formIssue {
                Section {
                    FormIssueLabel(message: formIssue);
                };
            }

            Section {
                TextField("Name", text: self.$draft.name, prompt: Text(verbatim: "jane-tablet"))
                    .linkFieldTraits();
            } header: {
                Text("Name");
            };

            Section {
                Picker("Role", selection: self.$draft.role) {
                    ForEach(DeploymentRole.allCases) { role in
                        VStack(alignment: .leading, spacing: 2) {
                            Text(verbatim: role.title);

                            Text(verbatim: role.roleDescription)
                                .font(.caption)
                                .foregroundStyle(.secondary);
                        }
                        .tag(role);
                    };
                }
                .pickerStyle(.inline)
                .labelsHidden();
            } header: {
                Text("Role");
            };
        }
        .formStyle(.grouped)
        .disabled(self.isCreating)
        .navigationTitle("New Token");
    }

    ///
    /// iOS New Access Token View - Create.
    ///
    /// Checks the name, then creates the token and shows its key.
    ///
    /// - Since: UNRELEASED
    ///
    private func create() {
        if let nameIssue = self.draft.nameIssue {
            self.formIssue = nameIssue;

            return;
        }

        let draft = self.draft;
        let isPurchased = self.purchaseStore.isUnlocked;
        let deploymentHost = self.deploymentHost;

        self.isCreating = true;
        self.formIssue = nil;

        Task {
            do {
                let createdToken = try await self.deploymentStore.createAccessToken(draft, sessionID: self.sessionID, isPurchased: isPurchased);

                self.isCreating = false;
                self.createdHost = deploymentHost;
                self.createdToken = createdToken;
                self.onCreate();
            } catch {
                self.isCreating = false;
                self.formIssue = DeploymentEditingError.from(error).errorDescription;
            }
        };
    }
}

///
/// iOS Created Access Token View.
///
/// The new key, shown once, in the long bsl_ format wrapped to fit, with
/// Copy, Share, and a QR code for adding the Worker on another device.
///
/// - Since: UNRELEASED
///
private struct iOS_CreatedAccessTokenView: View {
    ///
    /// iOS Created Access Token View - Created token.
    ///
    /// The token and its key.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate let createdToken: CreatedAccessToken;

    ///
    /// iOS Created Access Token View - Deployment host.
    ///
    /// Host for the add-worker link.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate let deploymentHost: String;

    ///
    /// iOS Created Access Token View - Is copied.
    ///
    /// Whether Copy was just used.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var isCopied: Bool = false;

    ///
    /// iOS Created Access Token View - Copy count.
    ///
    /// Counts copies, so each one plays the haptic and only the latest one
    /// resets Copied.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var copyCount: Int = 0;

    ///
    /// iOS Created Access Token View - Horizontal size class.
    ///
    /// Stacks the action buttons vertically on compact widths so neither
    /// capsule crowds or wraps on iPhone.
    ///
    /// - Since: UNRELEASED
    ///
    @Environment(\.horizontalSizeClass) private var horizontalSizeClass;

    ///
    /// iOS Created Access Token View - Body.
    ///
    /// The warning line, the key, the buttons, and the QR code.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate var body: some View {
        let addWorkerURL = self.createdToken.addWorkerURL(deploymentHost: self.deploymentHost);

        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                Label("Copy this access key now. It won't be shown again.", systemImage: "exclamationmark.triangle.fill")
                    .font(.subheadline.weight(.medium))
                    .foregroundStyle(BrandPalette.amber);

                Text(verbatim: self.createdToken.key)
                    .font(.body.monospaced())
                    .textSelection(.enabled)
                    .fixedSize(horizontal: false, vertical: true)
                    .padding(14)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(
                        RoundedRectangle(cornerRadius: 14, style: .continuous)
                            .fill(BrandSurfaces.cardBackground)
                    );

                self.actionButtons(addWorkerURL: addWorkerURL)
                    .padding(.vertical, 4);

                if addWorkerURL != nil {
                    Text("The setup link includes this access key. Share it only with people who should have this role.")
                        .font(.footnote)
                        .foregroundStyle(.secondary)
                        .fixedSize(horizontal: false, vertical: true);
                }

                if let addWorkerURL {
                    VStack(spacing: 12) {
                        QRCodeView(text: addWorkerURL.absoluteString)
                            .frame(width: 200, height: 200)
                            .accessibilityLabel(Text("QR code"));

                        Text("Scan to add this Worker on another device.")
                            .font(.footnote)
                            .foregroundStyle(.secondary)
                            .multilineTextAlignment(.center);
                    }
                    .frame(maxWidth: .infinity)
                    .padding(.top, 8);
                }
            }
            .padding(24);
        }
        .background(BrandSurfaces.pageBackground.ignoresSafeArea())
        .navigationTitle(Text(verbatim: self.createdToken.token.name))
        .sensoryFeedback(.success, trigger: self.copyCount);
    }

    ///
    /// iOS Created Access Token View - Action buttons.
    ///
    /// Stacks Copy and Share Setup Link vertically on compact widths, or
    /// lets ViewThatFits fall back to a vertical stack when larger Dynamic
    /// Type would crowd the horizontal layout.
    ///
    /// - Parameter addWorkerURL: Add worker URL.
    ///
    /// - Returns: The laid-out action buttons.
    ///
    /// - Since: UNRELEASED
    ///
    @ViewBuilder
    private func actionButtons(addWorkerURL: URL?) -> some View {
        if self.horizontalSizeClass == .compact {
            VStack(spacing: 12) {
                self.copyButton(singleLine: false);

                if let addWorkerURL {
                    self.shareButton(url: addWorkerURL, singleLine: false);
                }
            };
        } else {
            ViewThatFits(in: .horizontal) {
                HStack(spacing: 12) {
                    self.copyButton(singleLine: true);

                    if let addWorkerURL {
                        self.shareButton(url: addWorkerURL, singleLine: true);
                    }
                };

                VStack(spacing: 12) {
                    self.copyButton(singleLine: false);

                    if let addWorkerURL {
                        self.shareButton(url: addWorkerURL, singleLine: false);
                    }
                };
            };
        }
    }

    ///
    /// iOS Created Access Token View - Copy button.
    ///
    /// Copies the one-time access key to the pasteboard.
    ///
    /// - Parameter singleLine: Single line.
    ///
    /// - Returns: The Copy button.
    ///
    /// - Since: UNRELEASED
    ///
    private func copyButton(singleLine: Bool) -> some View {
        return Button {
            self.copyKey();
        } label: {
            CopyButtonLabel(isCopied: self.isCopied)
                .padding(.horizontal, 16)
                .fixedSize(horizontal: singleLine, vertical: false);
        }
        .buttonStyle(BrandTonalButtonStyle());
    }

    ///
    /// iOS Created Access Token View - Copy key.
    ///
    /// Puts the access key on the pasteboard, announces it, and resets Copy
    /// after a short delay.
    ///
    /// - Since: UNRELEASED
    ///
    private func copyKey() {
        PlatformClipboard.copy(self.createdToken.key);

        self.isCopied = true;
        self.copyCount += 1;

        AccessibilityNotification.Announcement(String(localized: "Copied")).post();

        let currentCopyCount = self.copyCount;

        Task {
            do {
                try await Task.sleep(for: .seconds(1.5));
            } catch {
                return;
            }

            if self.copyCount == currentCopyCount {
                self.isCopied = false;
            }
        };
    }

    ///
    /// iOS Created Access Token View - Share button.
    ///
    /// Shares the one-time setup link containing the access key.
    ///
    /// - Parameters:
    ///   - url: URL.
    ///   - singleLine: Single line.
    ///
    /// - Returns: The Share Setup Link button.
    ///
    /// - Since: UNRELEASED
    ///
    private func shareButton(url: URL, singleLine: Bool) -> some View {
        return iOS_ShareButton(url: url) {
            Label("Share Setup Link", systemImage: "square.and.arrow.up")
                .padding(.horizontal, 16)
                .fixedSize(horizontal: singleLine, vertical: false);
        }
        .buttonStyle(BrandTonalButtonStyle());
    }
}
