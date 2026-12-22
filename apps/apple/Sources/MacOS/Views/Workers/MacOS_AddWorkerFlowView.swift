import SwiftUI;

///
/// macOS Add Worker Flow View.
///
/// The whole Add Worker experience on the Mac. As the first screen it opens
/// on the welcome screen; as a sheet it opens on Step 1 with a Cancel button.
///
/// - Since: 2.2.0
///
internal struct MacOS_AddWorkerFlowView: View {
    ///
    /// macOS Add Worker Flow View - Is first worker.
    ///
    /// Whether this is the screen shown while no Worker is added.
    ///
    /// - Since: 2.2.0
    ///
    internal let isFirstWorker: Bool;

    ///
    /// macOS Add Worker Flow View - On finish.
    ///
    /// Runs after a Worker is added or Cancel is chosen, so a sheet can
    /// close.
    ///
    /// - Since: 2.2.0
    ///
    internal let onFinish: () -> Void;

    ///
    /// macOS Add Worker Flow View - Model.
    ///
    /// Fields and navigation shared by every screen in the flow.
    ///
    /// - Since: 2.2.0
    ///
    @StateObject private var model: AddWorkerFlowModel = AddWorkerFlowModel();

    ///
    /// macOS Add Worker Flow View - Deployment store.
    ///
    /// Shared store that adds the Worker and reads pending deep links.
    ///
    /// - Since: 2.2.0
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// macOS Add Worker Flow View - Body.
    ///
    /// Hosts the root screen in a navigation stack that pushes the steps,
    /// tinted with the brand accent.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        NavigationStack(path: self.$model.path) {
            Group {
                if self.isFirstWorker {
                    MacOS_AddWorkerWelcomeScreen(model: self.model);
                } else {
                    MacOS_AddWorkerAddressScreen(model: self.model, onCancel: self.onFinish, onAppLink: self.open);
                }
            }
            .navigationDestination(for: AddWorkerStep.self) { step in
                switch step {
                    case .address:
                        MacOS_AddWorkerAddressScreen(model: self.model, onCancel: nil, onAppLink: self.open);
                    case .access:
                        MacOS_AddWorkerAccessScreen(model: self.model, onFinish: self.onFinish);
                }
            };
        }
        .onAppear {
            self.deploymentStore.openAddWorkerFlowCount += 1;

            self.takePendingLink();
        }
        .onDisappear {
            self.deploymentStore.openAddWorkerFlowCount = max(0, self.deploymentStore.openAddWorkerFlowCount - 1);
        }
        .onChange(of: self.deploymentStore.pendingAddWorkerLink) {
            self.takePendingLink();
        }
        .tint(BrandPalette.accent)
        .sensoryFeedback(.success, trigger: self.model.successCount);
    }

    ///
    /// macOS Add Worker Flow View - Take pending link.
    ///
    /// Fills the fields from a bsl://add-worker link opened while this flow
    /// is on screen.
    ///
    /// - Since: 2.2.0
    ///
    private func takePendingLink() {
        guard let pendingAddWorkerLink = self.deploymentStore.pendingAddWorkerLink else {
            return;
        }

        self.deploymentStore.pendingAddWorkerLink = nil;

        self.model.apply(pendingAddWorkerLink, opensAddressFirst: self.isFirstWorker);
    }

    ///
    /// macOS Add Worker Flow View - Open.
    ///
    /// Handles a link pasted on Step 1: an Add Worker link fills Step 2, and
    /// the demo link starts the demo and closes the sheet.
    ///
    /// - Parameter appLink: App link.
    ///
    /// - Since: 2.2.0
    ///
    private func open(_ appLink: AppLink) {
        switch appLink {
            case .addWorker(let addWorkerLink): do {
                self.model.apply(addWorkerLink, opensAddressFirst: false);
            }

            case .demo: do {
                self.deploymentStore.showDemo();

                if !self.isFirstWorker {
                    self.onFinish();
                }
            }
        }
    }
}

///
/// macOS Add Worker Welcome Screen.
///
/// First screen with no Worker added: the mark, a headline, a preview of
/// sample links, and Connect a Worker, Try the Demo, and app access help.
///
/// - Since: 2.2.0
///
private struct MacOS_AddWorkerWelcomeScreen: View {
    ///
    /// macOS Add Worker Welcome Screen - Model.
    ///
    /// Flow model whose path Connect a Worker pushes Step 1 onto.
    ///
    /// - Since: 2.2.0
    ///
    @ObservedObject fileprivate var model: AddWorkerFlowModel;

    ///
    /// macOS Add Worker Welcome Screen - Deployment store.
    ///
    /// Shared store that starts the demo.
    ///
    /// - Since: 2.2.0
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// macOS Add Worker Welcome Screen - Preview links.
    ///
    /// First three sample links from the demo, shown as a picture of what
    /// the app lists.
    ///
    /// - Since: 2.2.0
    ///
    private var previewLinks: [DeploymentLink] {
        return Array(DemoDeploymentService.response.links.prefix(3));
    }

    ///
    /// macOS Add Worker Welcome Screen - Body.
    ///
    /// Scrolls the mark, headline, and preview, with the actions pinned to
    /// the bottom.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate var body: some View {
        ScrollView {
            self.introduction
                .padding(.horizontal, 24)
                .frame(maxWidth: 520)
                .frame(maxWidth: .infinity);
        }
        .scrollBounceBehavior(.basedOnSize)
        .safeAreaInset(edge: .bottom) {
            self.actions
                .padding(.horizontal, 24)
                .padding(.bottom, 12)
                .frame(maxWidth: 520)
                .frame(maxWidth: .infinity)
                .background(BrandBottomBarBackground());
        }
        .background {
            BrandGlowBackground();
        };
    }

    ///
    /// macOS Add Worker Welcome Screen - Introduction.
    ///
    /// The mark, headline, lead, and the three sample link rows, the last one
    /// faded.
    ///
    /// - Since: 2.2.0
    ///
    private var introduction: some View {
        return VStack(spacing: 18) {
            BrandMarkView(size: 76)
                .padding(.top, 32);

            Text("Your short links,\none tap away.")
                .font(.largeTitle.bold())
                .multilineTextAlignment(.center);

            Text("A companion for the Branded Short Links Workers you run on Cloudflare.")
                .font(.body)
                .foregroundStyle(.secondary)
                .multilineTextAlignment(.center);

            VStack(spacing: 10) {
                ForEach(Array(self.previewLinks.enumerated()), id: \.element.id) { index, link in
                    MacOS_AddWorkerPreviewRow(link: link)
                        .opacity(index == 2 ? 0.5 : 1);
                }
            }
            .padding(.top, 8)
            .accessibilityHidden(true);
        };
    }

    ///
    /// macOS Add Worker Welcome Screen - Actions.
    ///
    /// Connect a Worker, Try the Demo, and the app access help link, pinned
    /// to the bottom.
    ///
    /// - Since: 2.2.0
    ///
    private var actions: some View {
        return VStack(spacing: 12) {
            Button("Connect a Worker") {
                self.model.path.append(.address);
            }
            .buttonStyle(BrandPrimaryButtonStyle());

            Button {
                self.deploymentStore.startDemo();
            } label: {
                Label("Try the Demo", systemImage: "play.fill");
            }
            .buttonStyle(BrandTonalButtonStyle());

            if let appAccessGuideURL = ProductLinks.appAccessGuideURL {
                Link(destination: appAccessGuideURL) {
                    Text("Need credentials? Set Up App Access")
                        .font(.subheadline.weight(.medium))
                        .foregroundStyle(BrandPalette.accent);
                }
                .padding(.top, 2);
            }
        };
    }
}

///
/// macOS Add Worker Address Screen.
///
/// Step 1 of 2 on the Mac: asks for the domain the short links use and checks
/// it before moving on.
///
/// - Since: 2.2.0
///
private struct MacOS_AddWorkerAddressScreen: View {
    ///
    /// macOS Add Worker Address Screen - Model.
    ///
    /// Flow model holding the Worker URL.
    ///
    /// - Since: 2.2.0
    ///
    @ObservedObject fileprivate var model: AddWorkerFlowModel;

    ///
    /// macOS Add Worker Address Screen - On cancel.
    ///
    /// Closes the sheet when this step is the first screen of a sheet, or
    /// nil when it was pushed from the welcome screen.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let onCancel: (() -> Void)?;

    ///
    /// macOS Add Worker Address Screen - On app link.
    ///
    /// Runs with the bsl link from Paste Link on the Mac.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let onAppLink: (AppLink) -> Void;

    ///
    /// macOS Add Worker Address Screen - Is focused.
    ///
    /// Whether the URL field holds the keyboard, set when the step appears.
    ///
    /// - Since: 2.2.0
    ///
    @FocusState private var isFocused: Bool;

    ///
    /// macOS Add Worker Address Screen - Body.
    ///
    /// The step badge, question, and one large URL field with an HTTPS
    /// prefix, with Continue, Paste Link, and app access help pinned to the
    /// bottom.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                BrandPillView(text: "Step 1 of 2");

                Text("Where is your Worker?")
                    .font(.largeTitle.bold());

                Text("Enter the domain your short links use.")
                    .font(.body)
                    .foregroundStyle(.secondary);

                HStack(spacing: 10) {
                    BrandPillView(text: "https://");

                    TextField("example.com", text: self.$model.deploymentAddress)
                        .textFieldStyle(.plain)
                        .font(.title2)
                        .focused(self.$isFocused)
                        .autocorrectionDisabled()
                        .onSubmit {
                            self.model.continueToAccess();
                        }
                        .accessibilityLabel("Worker URL");
                }
                .padding(.horizontal, 16)
                .padding(.vertical, 16)
                .background(
                    RoundedRectangle(cornerRadius: 20, style: .continuous)
                        .fill(BrandSurfaces.cardBackground)
                )
                .overlay(
                    RoundedRectangle(cornerRadius: 20, style: .continuous)
                        .strokeBorder(self.model.addressIssue == nil ? Color.clear : Color.red, lineWidth: 1.5)
                )
                .padding(.top, 12);

                if let addressIssue = self.model.addressIssue {
                    MacOS_AddWorkerIssueLabel(message: addressIssue);
                }
            }
            .padding(.horizontal, 24)
            .padding(.top, 8)
            .frame(maxWidth: 520, alignment: .leading)
            .frame(maxWidth: .infinity);
        }
        .scrollBounceBehavior(.basedOnSize)
        .safeAreaInset(edge: .bottom) {
            VStack(spacing: 14) {
                Button("Continue") {
                    self.model.continueToAccess();
                }
                .buttonStyle(BrandPrimaryButtonStyle())
                .disabled(!self.model.canContinue)
                .keyboardShortcut(.defaultAction);

                Button {
                    self.pasteLink();
                } label: {
                    Label("Paste Link", systemImage: "doc.on.clipboard");
                }
                .buttonStyle(BrandTonalButtonStyle())
                .help("Paste the bsl:// link from your Worker's app access setup");

                if let appAccessGuideURL = ProductLinks.appAccessGuideURL {
                    Link(destination: appAccessGuideURL) {
                        Label("Set Up App Access", systemImage: "book")
                            .font(.subheadline.weight(.medium))
                            .foregroundStyle(BrandPalette.accent);
                    };
                }
            }
            .padding(.horizontal, 24)
            .padding(.bottom, 12)
            .frame(maxWidth: 520)
            .frame(maxWidth: .infinity)
            .background(BrandBottomBarBackground());
        }
        .background(BrandSurfaces.pageBackground)
        .navigationTitle("")
        .toolbar {
            if let onCancel = self.onCancel {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") {
                        onCancel();
                    };
                }
            }
        }
        .onChange(of: self.model.deploymentAddress) {
            self.model.addressIssue = nil;
        }
        .onAppear {
            self.isFocused = true;
        };
    }

    ///
    /// macOS Add Worker Address Screen - Paste link.
    ///
    /// Reads a bsl link from the clipboard, or explains under the field that
    /// the clipboard doesn't hold one.
    ///
    /// - Since: 2.2.0
    ///
    private func pasteLink() {
        guard let clipboardText = PlatformClipboard.string(), let appLink = AppLink.parse(text: clipboardText) else {
            self.model.addressIssue = "The clipboard doesn't hold a Branded Short Links setup link.";

            return;
        }

        self.onAppLink(appLink);
    }
}

///
/// macOS Add Worker Access Screen.
///
/// Step 2 of 2 on the Mac: shows the Worker URL with a Change link and asks
/// for the username and access key, then adds the Worker.
///
/// - Since: 2.2.0
///
private struct MacOS_AddWorkerAccessScreen: View {
    ///
    /// macOS Add Worker Access Screen - Model.
    ///
    /// Flow model holding the credentials and the request state.
    ///
    /// - Since: 2.2.0
    ///
    @ObservedObject fileprivate var model: AddWorkerFlowModel;

    ///
    /// macOS Add Worker Access Screen - On finish.
    ///
    /// Runs once the Worker is added, so a sheet can close.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let onFinish: () -> Void;

    ///
    /// macOS Add Worker Access Screen - Deployment store.
    ///
    /// Shared store that checks the credentials and adds the Worker.
    ///
    /// - Since: 2.2.0
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// macOS Add Worker Access Screen - Is showing access key.
    ///
    /// Whether the access key is shown as plain text instead of dots.
    ///
    /// - Since: 2.2.0
    ///
    @State private var isShowingAccessKey: Bool = false;

    ///
    /// macOS Add Worker Access Screen - Focused field.
    ///
    /// Field holding the keyboard, moved from the username to the key by
    /// Return.
    ///
    /// - Since: 2.2.0
    ///
    @FocusState private var focusedField: MacOS_AddWorkerAccessField?;

    ///
    /// macOS Add Worker Access Screen - Body.
    ///
    /// The step badge, heading, URL summary, and credential card, with Add
    /// Worker pinned to the bottom.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                BrandPillView(text: "Step 2 of 2");

                Text("Enter app access")
                    .font(.largeTitle.bold());

                HStack(spacing: 10) {
                    Image(systemName: "globe")
                        .foregroundStyle(BrandPalette.accent);

                    Text(verbatim: self.model.addressHost)
                        .font(.body.weight(.medium))
                        .lineLimit(1)
                        .truncationMode(.middle);

                    Spacer(minLength: 8);

                    Button("Change") {
                        self.model.changeAddress();
                    }
                    .buttonStyle(.borderless)
                    .font(.subheadline.weight(.medium))
                    .disabled(self.model.isAddingWorker);
                }
                .padding(.horizontal, 14)
                .padding(.vertical, 12)
                .background(
                    RoundedRectangle(cornerRadius: 16, style: .continuous)
                        .fill(BrandSurfaces.cardBackground)
                );

                BrandCard {
                    BrandFieldRow(title: "Username", systemImage: "person") {
                        TextField("your-username", text: self.$model.username)
                            .focused(self.$focusedField, equals: .username)
                            .textContentType(.username)
                            .autocorrectionDisabled()
                            .onSubmit {
                                self.focusedField = .accessKey;
                            };
                    };

                    Divider();

                    BrandFieldRow(title: "Access Key", systemImage: "key") {
                        Group {
                            if self.isShowingAccessKey {
                                TextField("Paste access key", text: self.$model.accessKey)
                                    .autocorrectionDisabled();
                            } else {
                                SecureField("Paste access key", text: self.$model.accessKey);
                            }
                        }
                        .focused(self.$focusedField, equals: .accessKey)
                        .textContentType(.password)
                        .onSubmit {
                            self.submit();
                        };
                    } accessory: {
                        Button {
                            self.isShowingAccessKey.toggle();
                        } label: {
                            Image(systemName: self.isShowingAccessKey ? "eye.slash" : "eye")
                                .foregroundStyle(.secondary)
                                .frame(width: 32, height: 32);
                        }
                        .buttonStyle(.borderless)
                        .accessibilityLabel(self.isShowingAccessKey ? "Hide Access Key" : "Show Access Key");
                    };
                }
                .padding(.top, 4);

                Text("From your Worker's app access settings.")
                    .font(.footnote)
                    .foregroundStyle(.secondary);

                if let accessIssue = self.model.accessIssue {
                    VStack(alignment: .leading, spacing: 8) {
                        MacOS_AddWorkerIssueLabel(message: accessIssue);

                        if self.model.isAddressRelatedIssue {
                            Button("Change Worker URL") {
                                self.model.changeAddress();
                            }
                            .buttonStyle(.borderless)
                            .font(.subheadline.weight(.semibold));
                        }
                    }
                }
            }
            .padding(.horizontal, 24)
            .padding(.top, 8)
            .frame(maxWidth: 520, alignment: .leading)
            .frame(maxWidth: .infinity);
        }
        .scrollBounceBehavior(.basedOnSize)
        .safeAreaInset(edge: .bottom) {
            VStack(spacing: 14) {
                Button {
                    self.submit();
                } label: {
                    if self.model.isAddingWorker {
                        ProgressView()
                            .tint(BrandPalette.ink);
                    } else {
                        Text("Add Worker");
                    }
                }
                .buttonStyle(BrandPrimaryButtonStyle())
                .disabled(!self.model.canSubmit)
                .keyboardShortcut(.defaultAction);

                if let appAccessGuideURL = ProductLinks.appAccessGuideURL {
                    Link(destination: appAccessGuideURL) {
                        Label("Set Up App Access", systemImage: "book")
                            .font(.subheadline.weight(.medium))
                            .foregroundStyle(BrandPalette.accent);
                    };
                }
            }
            .padding(.horizontal, 24)
            .padding(.bottom, 12)
            .frame(maxWidth: 520)
            .frame(maxWidth: .infinity)
            .background(BrandBottomBarBackground());
        }
        .background(BrandSurfaces.pageBackground)
        .navigationTitle("")
        .onAppear {
            if self.model.canSubmit {
                return;
            }

            self.focusedField = .username;
        };
    }

    ///
    /// macOS Add Worker Access Screen - Submit.
    ///
    /// Adds the Worker and finishes the flow when it succeeds.
    ///
    /// - Since: 2.2.0
    ///
    private func submit() {
        guard self.model.canSubmit else {
            return;
        }

        self.focusedField = nil;

        Task {
            let isAdded = await self.model.submit(to: self.deploymentStore);

            if isAdded {
                self.onFinish();
            }
        };
    }
}

///
/// macOS Add Worker Access Field.
///
/// Fields on Step 2, used to move keyboard focus from the username to the
/// access key.
///
/// - Since: 2.2.0
///
private enum MacOS_AddWorkerAccessField: Hashable {
    ///
    /// macOS Add Worker Access Field - Username.
    ///
    /// Username field, whose Return key moves on to the key.
    ///
    /// - Since: 2.2.0
    ///
    case username;

    ///
    /// macOS Add Worker Access Field - Access key.
    ///
    /// Access key field, whose Return key adds the Worker.
    ///
    /// - Since: 2.2.0
    ///
    case accessKey;
}

///
/// macOS Add Worker Preview Row.
///
/// One sample link on the welcome screen: the path over its destination,
/// shortened the same way as the link rows, with the status code and a
/// copy symbol.
///
/// - Since: 2.2.0
///
private struct MacOS_AddWorkerPreviewRow: View {
    ///
    /// macOS Add Worker Preview Row - Link.
    ///
    /// Sample link the row shows.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let link: DeploymentLink;

    ///
    /// macOS Add Worker Preview Row - Body.
    ///
    /// Lays the texts, badge, and symbol out on a card.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate var body: some View {
        HStack(spacing: 12) {
            VStack(alignment: .leading, spacing: 2) {
                Text(verbatim: self.link.displayTitle)
                    .font(.subheadline.weight(.semibold))
                    .lineLimit(1);

                Text(verbatim: self.link.displayRedirectURL)
                    .font(.footnote)
                    .foregroundStyle(.secondary)
                    .lineLimit(1);
            }

            Spacer(minLength: 8);

            RedirectStatusBadge(httpResponse: self.link.httpResponse)
                .fixedSize();

            Image(systemName: "doc.on.doc")
                .foregroundStyle(BrandPalette.accent);
        }
        .padding(.horizontal, 14)
        .padding(.vertical, 12)
        .background(
            RoundedRectangle(cornerRadius: 16, style: .continuous)
                .fill(BrandSurfaces.cardBackground)
        );
    }
}

///
/// macOS Add Worker Issue Label.
///
/// Red warning symbol and message, so the problem is never shown by color
/// alone.
///
/// - Since: 2.2.0
///
private struct MacOS_AddWorkerIssueLabel: View {
    ///
    /// macOS Add Worker Issue Label - Message.
    ///
    /// Problem to show.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let message: String;

    ///
    /// macOS Add Worker Issue Label - Body.
    ///
    /// Places the symbol beside the message in red.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate var body: some View {
        Label {
            Text(verbatim: self.message);
        } icon: {
            Image(systemName: "exclamationmark.triangle.fill");
        }
        .font(.subheadline)
        .foregroundStyle(.red);
    }
}
