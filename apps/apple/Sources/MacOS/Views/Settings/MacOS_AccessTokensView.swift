import SwiftUI;

///
/// macOS Access Tokens View.
///
/// An Admin's list of the Worker's access tokens on macOS, in a box like
/// System Settings: name, role, and the last day each was used, with Revoke…
/// in each row's more button and New Token under the list. The token in use
/// is tagged "This device".
///
/// - Since: 2.3.0
///
internal struct MacOS_AccessTokensView: View {
    ///
    /// macOS Access Tokens View - Deployment store.
    ///
    /// Shared store whose editor reads and changes tokens.
    ///
    /// - Since: 2.3.0
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// macOS Access Tokens View - Purchase store.
    ///
    /// Shared store passed into the New Token sheet.
    ///
    /// - Since: 2.3.0
    ///
    @EnvironmentObject private var purchaseStore: PurchaseStore;

    ///
    /// macOS Access Tokens View - Tokens.
    ///
    /// Loaded tokens, or nil before the first load.
    ///
    /// - Since: 2.3.0
    ///
    @State private var tokens: [DeploymentAccessToken]? = nil;

    ///
    /// macOS Access Tokens View - Issue.
    ///
    /// Why the tokens couldn't load or the last revoke failed.
    ///
    /// - Since: 2.3.0
    ///
    @State private var issue: String? = nil;

    ///
    /// macOS Access Tokens View - New token session ID.
    ///
    /// Session the New Token sheet was opened for, or nil while it is
    /// closed.
    ///
    /// - Since: 2.3.0
    ///
    @State private var newTokenSessionID: DeploymentSessionID? = nil;

    ///
    /// macOS Access Tokens View - Token pending revoke.
    ///
    /// The token the revoke confirmation asks about.
    ///
    /// - Since: 2.3.0
    ///
    @State private var tokenPendingRevoke: DeploymentAccessToken? = nil;

    ///
    /// macOS Access Tokens View - Revoke session ID.
    ///
    /// Session the pending token was shown in. Revoke sends nothing to any
    /// other.
    ///
    /// - Since: 2.3.0
    ///
    @State private var revokeSessionID: DeploymentSessionID? = nil;

    ///
    /// macOS Access Tokens View - Is unlocked.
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
    /// macOS Access Tokens View - Subtitle.
    ///
    /// The line under a token's name: "Admin · Last used Dec 24", the role
    /// then the last use, as on Android. "This device" is a tag beside the
    /// name instead.
    ///
    /// - Parameter token: Token.
    ///
    /// - Returns: The line.
    ///
    /// - Since: 2.3.0
    ///
    internal static func subtitle(for token: DeploymentAccessToken) -> String {
        return "\(token.role.title) · \(token.lastUsedLabel)";
    }

    ///
    /// macOS Access Tokens View - Can revoke.
    ///
    /// Whether a row offers Revoke…: Admins on a Worker the app can reach
    /// and that accepts changes, like Delete Tracker on Trackers. The list
    /// only shows once editing is unlocked.
    ///
    /// - Since: 2.3.0
    ///
    private var canRevoke: Bool {
        return self.deploymentStore.canManageWorker && self.deploymentStore.editingUnreachableReason == nil;
    }

    ///
    /// macOS Access Tokens View - Is revoke allowed.
    ///
    /// Whether the pending revoke could still be sent. It turns false when
    /// another Worker opens, the demo ends, editing locks, or the role
    /// changes, which closes the confirmation.
    ///
    /// - Since: 2.3.0
    ///
    private var isRevokeAllowed: Bool {
        guard let revokeSessionID = self.revokeSessionID else {
            return true;
        }

        return self.deploymentStore.allowsEditing(for: revokeSessionID, isPurchased: self.purchaseStore.isUnlocked, permission: .manageWorker);
    }

    ///
    /// macOS Access Tokens View - Revoke message.
    ///
    /// What revoking does. Revoking this device's own token warns that it
    /// signs this device out.
    ///
    /// - Since: 2.3.0
    ///
    private var revokeMessage: String {
        if let tokenPendingRevoke = self.tokenPendingRevoke, self.deploymentStore.isThisDevice(tokenPendingRevoke) {
            return "This device uses this token, so it will be signed out of this Worker right away.";
        }

        return "Apps using this token lose access right away.";
    }

    ///
    /// macOS Access Tokens View - Revoke binding.
    ///
    /// Presents the confirmation while a token is pending.
    ///
    /// - Since: 2.3.0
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
    /// macOS Access Tokens View - Revoke title.
    ///
    /// "Revoke team-laptop?"
    ///
    /// - Since: 2.3.0
    ///
    private var revokeTitle: String {
        guard let tokenPendingRevoke = self.tokenPendingRevoke else {
            return "Revoke";
        }

        return "Revoke \(tokenPendingRevoke.name)?";
    }

    ///
    /// macOS Access Tokens View - Body.
    ///
    /// The list, or the locked state while editing isn't unlocked. A pending
    /// revoke is dropped once it could no longer be sent, even while the
    /// locked state shows, so it never comes back after unlocking.
    ///
    /// - Since: 2.3.0
    ///
    internal var body: some View {
        Group {
            if self.isUnlocked {
                self.list;
            } else {
                MacOS_LockedEditingView(title: "Access Tokens");
            }
        }
        .onChange(of: self.isRevokeAllowed) { _, isRevokeAllowed in
            if !isRevokeAllowed {
                self.tokenPendingRevoke = nil;
                self.revokeSessionID = nil;
            }
        };
    }

    ///
    /// macOS Access Tokens View - List.
    ///
    /// The tokens in a grouped box with New Token under the list. Revoke…
    /// sits in each row's more button and its right-click menu, and asks
    /// first with an alert. The toolbar keeps only Back and the title.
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
                if let tokens = self.tokens {
                    ForEach(tokens) { token in
                        MacOS_AccessTokenRow(token: token, isThisDevice: self.deploymentStore.isThisDevice(token), canRevoke: self.canRevoke) {
                            self.askToRevoke(token);
                        }
                        .contextMenu {
                            if self.deploymentStore.canManageWorker {
                                Button(role: .destructive) {
                                    self.askToRevoke(token);
                                } label: {
                                    Label("Revoke…", systemImage: "trash");
                                }
                                .disabled(!self.canRevoke);
                            }
                        };
                    };
                } else if self.issue == nil {
                    ProgressView()
                        .frame(maxWidth: .infinity);
                }
            } footer: {
                HStack {
                    Spacer();

                    Button("New Token…") {
                        self.newTokenSessionID = self.deploymentStore.sessionID;
                    }
                    .disabled(!self.deploymentStore.canManageWorker);
                }
                .padding(.top, 8);
            };
        }
        .formStyle(.grouped)
        .macOS_settingsPageWidth()
        .navigationTitle("Access Tokens")
        .refreshable {
            await self.load();
        }
        .task(id: self.deploymentStore.sessionID) {
            self.tokens = nil;

            await self.load();
        }
        .sheet(item: self.$newTokenSessionID) { newTokenSessionID in
            MacOS_NewAccessTokenView(sessionID: newTokenSessionID) {
                Task {
                    await self.load();
                };
            }
            .environmentObject(self.deploymentStore)
            .environmentObject(self.purchaseStore);
        }
        .alert(self.revokeTitle, isPresented: self.revokeBinding, presenting: self.tokenPendingRevoke) { presentedToken in
            Button("Revoke", role: .destructive) {
                self.revoke(presentedToken);
            };

            Button("Cancel", role: .cancel) {};
        } message: { _ in
            Text(verbatim: self.revokeMessage);
        };
    }

    ///
    /// macOS Access Tokens View - Ask to revoke.
    ///
    /// Opens the revoke confirmation for a token, tied to the session it
    /// was shown in.
    ///
    /// - Parameter token: Token.
    ///
    /// - Since: 2.3.0
    ///
    private func askToRevoke(_ token: DeploymentAccessToken) {
        self.revokeSessionID = self.deploymentStore.sessionID;
        self.tokenPendingRevoke = token;
    }

    ///
    /// macOS Access Tokens View - Load.
    ///
    /// Reads the tokens.
    ///
    /// - Since: 2.3.0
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
    /// macOS Access Tokens View - Revoke.
    ///
    /// Revokes a token and reloads the list. Revoking this device's own
    /// token signs this device out of the Worker, which closes this screen.
    /// If another Worker opened meanwhile, its list is left alone.
    ///
    /// - Parameter token: Token.
    ///
    /// - Since: 2.3.0
    ///
    private func revoke(_ token: DeploymentAccessToken) {
        guard let revokeSessionID = self.revokeSessionID else {
            return;
        }

        let isPurchased = self.purchaseStore.isUnlocked;

        Task {
            do {
                let didSignOut = try await self.deploymentStore.revokeAccessToken(token, sessionID: revokeSessionID, isPurchased: isPurchased);

                guard !didSignOut, revokeSessionID == self.deploymentStore.sessionID else {
                    return;
                }

                await self.load();
            } catch DeploymentEditingError.sessionChanged {
                return;
            } catch {
                guard revokeSessionID == self.deploymentStore.sessionID else {
                    return;
                }

                self.issue = DeploymentEditingError.from(error).errorDescription;
            }
        };
    }
}

///
/// macOS Access Token Row.
///
/// A key on a tile, the name with a "This device" tag when it is the token
/// in use, the role and last use under it, and a more button with Revoke….
///
/// - Since: 2.3.0
///
private struct MacOS_AccessTokenRow: View {
    ///
    /// macOS Access Token Row - Token.
    ///
    /// Token shown.
    ///
    /// - Since: 2.3.0
    ///
    fileprivate let token: DeploymentAccessToken;

    ///
    /// macOS Access Token Row - Is this device.
    ///
    /// Whether to tag the token "This device".
    ///
    /// - Since: 2.3.0
    ///
    fileprivate let isThisDevice: Bool;

    ///
    /// macOS Access Token Row - Can revoke.
    ///
    /// Whether the more button is on.
    ///
    /// - Since: 2.3.0
    ///
    fileprivate let canRevoke: Bool;

    ///
    /// macOS Access Token Row - On revoke.
    ///
    /// Opens the revoke confirmation.
    ///
    /// - Since: 2.3.0
    ///
    fileprivate let onRevoke: () -> Void;

    ///
    /// macOS Access Token Row - Body.
    ///
    /// Tile, name and tag, role and last use, and the more button. Like the
    /// trackers' info button, it is a borderless control, so keyboard
    /// navigation reaches it, and the secondary tint draws it grey. VoiceOver
    /// reads it with the token's name. The whole row takes a right-click, not
    /// only its text.
    ///
    /// - Since: 2.3.0
    ///
    fileprivate var body: some View {
        HStack(spacing: 10) {
            MacOS_SettingsIconTile(systemImage: "key.fill");

            VStack(alignment: .leading, spacing: 2) {
                HStack(spacing: 8) {
                    Text(verbatim: self.token.name);

                    if self.isThisDevice {
                        MacOS_ThisDeviceTag();
                    }
                };

                Text(verbatim: MacOS_AccessTokensView.subtitle(for: self.token))
                    .font(.subheadline)
                    .foregroundStyle(.secondary);
            }
            .frame(maxWidth: .infinity, alignment: .leading);

            Menu {
                Button(role: .destructive) {
                    self.onRevoke();
                } label: {
                    Label("Revoke…", systemImage: "trash");
                };
            } label: {
                Image(systemName: "ellipsis.circle");
            }
            .menuStyle(.button)
            .buttonStyle(.borderless)
            .menuIndicator(.hidden)
            .fixedSize()
            .tint(.secondary)
            .help("Revoke")
            .accessibilityValue(Text(verbatim: self.token.name))
            .disabled(!self.canRevoke);
        }
        .padding(.vertical, 2)
        .contentShape(Rectangle());
    }
}

///
/// macOS This Device Tag.
///
/// "This device" in a small lime capsule beside the token in use, the only
/// tag on the list.
///
/// - Since: 2.3.0
///
private struct MacOS_ThisDeviceTag: View {
    ///
    /// macOS This Device Tag - Body.
    ///
    /// The label on a tonal capsule.
    ///
    /// - Since: 2.3.0
    ///
    fileprivate var body: some View {
        Text("This device")
            .font(.caption.weight(.semibold))
            .foregroundStyle(BrandPalette.accent)
            .padding(.horizontal, 8)
            .padding(.vertical, 2)
            .background(Capsule().fill(BrandPalette.tonalFill));
    }
}

///
/// macOS New Access Token View.
///
/// The New Token form (Name and Role), then, in the same sheet, the new key
/// shown once with Copy, Share, and a QR code that adds the Worker on
/// another device.
///
/// - Since: 2.3.0
///
internal struct MacOS_NewAccessTokenView: View {
    ///
    /// macOS New Access Token View - Session ID.
    ///
    /// Session the form was opened for. Create sends nothing to any other.
    ///
    /// - Since: 2.3.0
    ///
    internal let sessionID: DeploymentSessionID;

    ///
    /// macOS New Access Token View - On create.
    ///
    /// Runs after the token is created, so the list reloads.
    ///
    /// - Since: 2.3.0
    ///
    internal let onCreate: () -> Void;

    ///
    /// macOS New Access Token View - Deployment store.
    ///
    /// Shared store that creates the token.
    ///
    /// - Since: 2.3.0
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// macOS New Access Token View - Purchase store.
    ///
    /// Shared store checked again when Create is pressed.
    ///
    /// - Since: 2.3.0
    ///
    @EnvironmentObject private var purchaseStore: PurchaseStore;

    ///
    /// macOS New Access Token View - Created host.
    ///
    /// Host of the Worker the token was created on, kept so the setup link
    /// and QR code point at it even if another Worker opens meanwhile.
    ///
    /// - Since: 2.3.0
    ///
    @State private var createdHost: String = "";

    ///
    /// macOS New Access Token View - Dismiss.
    ///
    /// Closes the sheet.
    ///
    /// - Since: 2.3.0
    ///
    @Environment(\.dismiss) private var dismiss;

    ///
    /// macOS New Access Token View - Draft.
    ///
    /// Name and role as chosen.
    ///
    /// - Since: 2.3.0
    ///
    @State private var draft: AccessTokenDraft = AccessTokenDraft();

    ///
    /// macOS New Access Token View - Is creating.
    ///
    /// Whether Create is in progress.
    ///
    /// - Since: 2.3.0
    ///
    @State private var isCreating: Bool = false;

    ///
    /// macOS New Access Token View - Form issue.
    ///
    /// A name problem or the Worker's answer.
    ///
    /// - Since: 2.3.0
    ///
    @State private var formIssue: String? = nil;

    ///
    /// macOS New Access Token View - Created token.
    ///
    /// The new token and its key, shown once.
    ///
    /// - Since: 2.3.0
    ///
    @State private var createdToken: CreatedAccessToken? = nil;

    ///
    /// macOS New Access Token View - Body.
    ///
    /// The form, or the created state.
    ///
    /// - Since: 2.3.0
    ///
    internal var body: some View {
        NavigationStack {
            Group {
                if let createdToken = self.createdToken {
                    MacOS_CreatedAccessTokenView(createdToken: createdToken, deploymentHost: self.createdHost);
                } else {
                    self.form;
                }
            }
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

                if self.createdToken != nil {
                    ToolbarItem(placement: .confirmationAction) {
                        Button("OK") {
                            self.dismiss();
                        };
                    }
                }
            };
        }
        .frame(minWidth: 460, minHeight: 440)
        .interactiveDismissDisabled(self.createdToken == nil && (!self.draft.name.isEmpty || self.isCreating))
        .editingSessionGuard(self.sessionID, permission: .manageWorker, isActive: self.createdToken == nil) {
            self.dismiss();
        };
    }

    ///
    /// macOS New Access Token View - Deployment host.
    ///
    /// Host of the open Worker, kept when the token is created.
    ///
    /// - Since: 2.3.0
    ///
    private var deploymentHost: String {
        if let selectedWorker = self.deploymentStore.selectedWorker {
            return selectedWorker.deploymentHost;
        }

        return self.deploymentStore.deploymentDisplayHost ?? "";
    }

    ///
    /// macOS New Access Token View - Form.
    ///
    /// Name, then the three roles, each with one line of description.
    ///
    /// - Since: 2.3.0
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
                .pickerStyle(.radioGroup)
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
    /// macOS New Access Token View - Create.
    ///
    /// Checks the name, then creates the token and shows its key.
    ///
    /// - Since: 2.3.0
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
/// macOS Created Access Token View.
///
/// The new key, shown once, in the long bsl_ format wrapped to fit, with
/// Copy, Share, and a QR code for adding the Worker on another device.
///
/// - Since: 2.3.0
///
private struct MacOS_CreatedAccessTokenView: View {
    ///
    /// macOS Created Access Token View - Created token.
    ///
    /// The token and its key.
    ///
    /// - Since: 2.3.0
    ///
    fileprivate let createdToken: CreatedAccessToken;

    ///
    /// macOS Created Access Token View - Deployment host.
    ///
    /// Host for the add-worker link.
    ///
    /// - Since: 2.3.0
    ///
    fileprivate let deploymentHost: String;

    ///
    /// macOS Created Access Token View - Is copied.
    ///
    /// Whether Copy was just used.
    ///
    /// - Since: 2.3.0
    ///
    @State private var isCopied: Bool = false;

    ///
    /// macOS Created Access Token View - Copy count.
    ///
    /// Counts copies, so each one plays the haptic and only the latest one
    /// resets Copied.
    ///
    /// - Since: 2.3.0
    ///
    @State private var copyCount: Int = 0;

    ///
    /// macOS Created Access Token View - Body.
    ///
    /// The warning line, the key, the buttons, and the QR code.
    ///
    /// - Since: 2.3.0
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

                self.adaptiveActionButtons(addWorkerURL: addWorkerURL)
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
    /// macOS Created Access Token View - Adaptive action buttons.
    ///
    /// Places Copy and Share Setup Link side by side when both fit on one
    /// line, falling back to a vertical stack when width is tight.
    ///
    /// - Parameter addWorkerURL: Add worker URL.
    ///
    /// - Returns: The adaptive action buttons.
    ///
    /// - Since: 2.3.0
    ///
    private func adaptiveActionButtons(addWorkerURL: URL?) -> some View {
        return ViewThatFits(in: .horizontal) {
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

    ///
    /// macOS Created Access Token View - Copy button.
    ///
    /// Copies the one-time access key to the pasteboard.
    ///
    /// - Parameter singleLine: Single line.
    ///
    /// - Returns: The Copy button.
    ///
    /// - Since: 2.3.0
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
    /// macOS Created Access Token View - Copy key.
    ///
    /// Puts the access key on the pasteboard, announces it, and resets Copy
    /// after a short delay.
    ///
    /// - Since: 2.3.0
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
    /// macOS Created Access Token View - Share button.
    ///
    /// Shares the one-time setup link containing the access key.
    ///
    /// - Parameters:
    ///   - url: URL.
    ///   - singleLine: Single line.
    ///
    /// - Returns: The Share Setup Link button.
    ///
    /// - Since: 2.3.0
    ///
    private func shareButton(url: URL, singleLine: Bool) -> some View {
        return MacOS_ShareButton(url: url) {
            Label("Share Setup Link", systemImage: "square.and.arrow.up")
                .padding(.horizontal, 16)
                .fixedSize(horizontal: singleLine, vertical: false);
        }
        .buttonStyle(BrandTonalButtonStyle());
    }
}
