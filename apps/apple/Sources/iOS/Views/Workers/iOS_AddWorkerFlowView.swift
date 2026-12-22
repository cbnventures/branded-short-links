import SwiftUI;

///
/// iOS Add Worker Flow View.
///
/// The whole Add Worker experience on iPhone and iPad. As the first screen it
/// opens on the welcome screen; as a sheet it opens on Step 1 with a Cancel
/// button.
///
/// - Since: 2.2.0
///
internal struct iOS_AddWorkerFlowView: View {
    ///
    /// iOS Add Worker Flow View - Is first worker.
    ///
    /// Whether this is the screen shown while no Worker is added.
    ///
    /// - Since: 2.2.0
    ///
    internal let isFirstWorker: Bool;

    ///
    /// iOS Add Worker Flow View - On finish.
    ///
    /// Runs after a Worker is added or Cancel is chosen, so a sheet can
    /// close.
    ///
    /// - Since: 2.2.0
    ///
    internal let onFinish: () -> Void;

    ///
    /// iOS Add Worker Flow View - Is regular width.
    ///
    /// Whether the flow uses the iPad layout: a centered welcome column whose
    /// Connect a Worker opens the steps in a form sheet that holds its input.
    ///
    /// - Since: 2.2.0
    ///
    internal var isRegularWidth: Bool = false;

    ///
    /// iOS Add Worker Flow View - Model.
    ///
    /// Fields and navigation shared by every screen in the flow.
    ///
    /// - Since: 2.2.0
    ///
    @StateObject private var model: AddWorkerFlowModel = AddWorkerFlowModel();

    ///
    /// iOS Add Worker Flow View - Deployment store.
    ///
    /// Shared store handed on to the iPad steps sheet, which adds the Worker
    /// through it.
    ///
    /// - Since: 2.2.0
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// iOS Add Worker Flow View - Is showing steps sheet.
    ///
    /// Whether the iPad welcome screen has the two steps open in a form
    /// sheet, after Connect a Worker.
    ///
    /// - Since: 2.2.0
    ///
    @State private var isShowingStepsSheet: Bool = false;

    ///
    /// iOS Add Worker Flow View - Body.
    ///
    /// Hosts the root screen in a navigation stack that pushes the steps,
    /// tinted with the brand accent. In the iPad layout the welcome screen
    /// opens the steps in a form sheet instead of pushing them.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        NavigationStack(path: self.$model.path) {
            Group {
                if self.isFirstWorker {
                    iOS_AddWorkerWelcomeScreen(model: self.model, isRegularWidth: self.isRegularWidth) {
                        self.isShowingStepsSheet = true;
                    };
                } else {
                    iOS_AddWorkerAddressScreen(model: self.model, onCancel: self.onFinish, onAppLink: self.open);
                }
            }
            .navigationDestination(for: AddWorkerStep.self) { step in
                switch step {
                    case .address:
                        iOS_AddWorkerAddressScreen(model: self.model, onCancel: nil, onAppLink: self.open);
                    case .access:
                        iOS_AddWorkerAccessScreen(model: self.model, onFinish: self.onFinish);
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
        .sensoryFeedback(.success, trigger: self.model.successCount)
        .interactiveDismissDisabled(self.isRegularWidth && self.model.hasInput)
        .sheet(isPresented: self.$isShowingStepsSheet) {
            iOS_AddWorkerFlowView(isFirstWorker: false, onFinish: {
                self.isShowingStepsSheet = false;
            }, isRegularWidth: true)
            .environmentObject(self.deploymentStore)
            .formSheetSizing(isEnabled: true);
        };
    }

    ///
    /// iOS Add Worker Flow View - Take pending link.
    ///
    /// Fills the fields from a bsl://add-worker link opened while this flow
    /// is on screen. The iPad welcome opens its steps sheet instead, and the
    /// flow in that sheet takes the link.
    ///
    /// - Since: 2.2.0
    ///
    private func takePendingLink() {
        guard let pendingAddWorkerLink = self.deploymentStore.pendingAddWorkerLink else {
            return;
        }

        if self.isFirstWorker, self.isRegularWidth {
            self.isShowingStepsSheet = true;

            return;
        }

        self.deploymentStore.pendingAddWorkerLink = nil;

        self.model.apply(pendingAddWorkerLink, opensAddressFirst: self.isFirstWorker);
    }

    ///
    /// iOS Add Worker Flow View - Open.
    ///
    /// Handles a link scanned on Step 1: an Add Worker link fills Step 2, and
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
/// iOS Add Worker Welcome Screen.
///
/// First screen with no Worker added: the mark, a headline, a preview of
/// sample links, and Connect a Worker, Try the Demo, and app access help.
///
/// - Since: 2.2.0
///
private struct iOS_AddWorkerWelcomeScreen: View {
    ///
    /// iOS Add Worker Welcome Screen - Model.
    ///
    /// Flow model whose path Connect a Worker pushes Step 1 onto.
    ///
    /// - Since: 2.2.0
    ///
    @ObservedObject fileprivate var model: AddWorkerFlowModel;

    ///
    /// iOS Add Worker Welcome Screen - Is regular width.
    ///
    /// Whether to draw the iPad stage: one centered column holding every
    /// part of the screen, with the actions under the sample links.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let isRegularWidth: Bool;

    ///
    /// iOS Add Worker Welcome Screen - On connect in sheet.
    ///
    /// Opens the two steps in a form sheet when Connect a Worker is chosen
    /// on the iPad stage. The iPhone layout pushes Step 1 instead.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let onConnectInSheet: () -> Void;

    ///
    /// iOS Add Worker Welcome Screen - Deployment store.
    ///
    /// Shared store that starts the demo.
    ///
    /// - Since: 2.2.0
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// iOS Add Worker Welcome Screen - Column width.
    ///
    /// Widest the iPad stage's centered column grows, so the headline and
    /// sample links keep a phone-like measure on a large screen.
    ///
    /// - Since: 2.2.0
    ///
    private static let columnWidth: CGFloat = 480;

    ///
    /// iOS Add Worker Welcome Screen - Action width.
    ///
    /// Widest the iPad stage's Connect a Worker and Try the Demo buttons
    /// grow, narrower than the column so they read as buttons.
    ///
    /// - Since: 2.2.0
    ///
    private static let actionWidth: CGFloat = 360;

    ///
    /// iOS Add Worker Welcome Screen - Preview links.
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
    /// iOS Add Worker Welcome Screen - Body.
    ///
    /// Scrolls the mark, headline, and preview, with the actions pinned to
    /// the bottom. The iPad stage centers all of it in one column instead.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate var body: some View {
        Group {
            if self.isRegularWidth {
                self.stage;
            } else {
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
                };
            }
        }
        .background {
            BrandGlowBackground();
        }
        .toolbar(.hidden, for: .navigationBar);
    }

    ///
    /// iOS Add Worker Welcome Screen - Stage.
    ///
    /// The iPad layout: the introduction and the actions in one column,
    /// centered on the screen and scrolling only when it doesn't fit.
    ///
    /// - Since: 2.2.0
    ///
    private var stage: some View {
        GeometryReader { geometryProxy in
            ScrollView {
                VStack(spacing: 28) {
                    self.introduction;

                    self.actions
                        .frame(maxWidth: iOS_AddWorkerWelcomeScreen.actionWidth);
                }
                .padding(.horizontal, 24)
                .padding(.vertical, 32)
                .frame(maxWidth: iOS_AddWorkerWelcomeScreen.columnWidth)
                .frame(maxWidth: .infinity, minHeight: geometryProxy.size.height);
            }
            .scrollBounceBehavior(.basedOnSize);
        };
    }

    ///
    /// iOS Add Worker Welcome Screen - Introduction.
    ///
    /// The mark, headline, lead, and the three sample link rows, the last one
    /// faded.
    ///
    /// - Since: 2.2.0
    ///
    private var introduction: some View {
        let markTopPadding: CGFloat = (self.isRegularWidth) ? 0 : 32;

        return VStack(spacing: 18) {
            BrandMarkView(size: 76)
                .padding(.top, markTopPadding);

            Text("Your short links,\none tap away.")
                .font(.largeTitle.bold())
                .multilineTextAlignment(.center);

            Text("A companion for the Branded Short Links Workers you run on Cloudflare.")
                .font(.body)
                .foregroundStyle(.secondary)
                .multilineTextAlignment(.center);

            VStack(spacing: 10) {
                ForEach(Array(self.previewLinks.enumerated()), id: \.element.id) { index, link in
                    iOS_AddWorkerPreviewRow(link: link)
                        .opacity(index == 2 ? 0.5 : 1);
                }
            }
            .padding(.top, 8)
            .accessibilityHidden(true);
        };
    }

    ///
    /// iOS Add Worker Welcome Screen - Actions.
    ///
    /// Connect a Worker, Try the Demo, and the app access help link, pinned
    /// to the bottom on iPhone and under the sample links on iPad.
    ///
    /// - Since: 2.2.0
    ///
    private var actions: some View {
        return VStack(spacing: 12) {
            Button("Connect a Worker") {
                self.connect();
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

    ///
    /// iOS Add Worker Welcome Screen - Connect.
    ///
    /// Opens the steps in a form sheet on the iPad stage, or pushes Step 1
    /// onto the navigation stack on iPhone.
    ///
    /// - Since: 2.2.0
    ///
    private func connect() {
        if self.isRegularWidth {
            self.onConnectInSheet();

            return;
        }

        self.model.path.append(.address);
    }
}

///
/// iOS Add Worker Address Screen.
///
/// Step 1 of 2 on iPhone and iPad: asks for the domain the short links use
/// and checks it before moving on.
///
/// - Since: 2.2.0
///
private struct iOS_AddWorkerAddressScreen: View {
    ///
    /// iOS Add Worker Address Screen - Model.
    ///
    /// Flow model holding the Worker URL.
    ///
    /// - Since: 2.2.0
    ///
    @ObservedObject fileprivate var model: AddWorkerFlowModel;

    ///
    /// iOS Add Worker Address Screen - On cancel.
    ///
    /// Closes the sheet when this step is the first screen of a sheet, or
    /// nil when it was pushed from the welcome screen.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let onCancel: (() -> Void)?;

    ///
    /// iOS Add Worker Address Screen - On app link.
    ///
    /// Runs with the bsl link from Scan QR Code on iPhone and iPad.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let onAppLink: (AppLink) -> Void;

    ///
    /// iOS Add Worker Address Screen - Is showing scanner.
    ///
    /// Whether the QR code scanner sheet is open.
    ///
    /// - Since: 2.2.0
    ///
    @State private var isShowingScanner: Bool = false;

    ///
    /// iOS Add Worker Address Screen - Is focused.
    ///
    /// Whether the URL field holds the keyboard, set when the step appears.
    ///
    /// - Since: 2.2.0
    ///
    @FocusState private var isFocused: Bool;

    ///
    /// iOS Add Worker Address Screen - Body.
    ///
    /// The step badge, question, and one large URL field with an HTTPS
    /// prefix, with Continue and app access help pinned to the bottom.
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
                        .keyboardType(.URL)
                        .textContentType(.URL)
                        .textInputAutocapitalization(.never)
                        .autocorrectionDisabled()
                        .submitLabel(.continue)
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
                    iOS_AddWorkerIssueLabel(message: addressIssue);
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

                if iOS_QRCodeScannerView.canScan {
                    Button {
                        self.isFocused = false;
                        self.isShowingScanner = true;
                    } label: {
                        Label("Scan QR Code", systemImage: "qrcode.viewfinder");
                    }
                    .buttonStyle(BrandTonalButtonStyle());
                }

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
        }
        .sheet(isPresented: self.$isShowingScanner) {
            iOS_QRCodeScannerView { appLink in
                self.isShowingScanner = false;

                self.onAppLink(appLink);
            };
        };
    }
}

///
/// iOS Add Worker Access Screen.
///
/// Step 2 of 2 on iPhone and iPad: shows the Worker URL with a Change link
/// and asks for the username and access key, then adds the Worker.
///
/// - Since: 2.2.0
///
private struct iOS_AddWorkerAccessScreen: View {
    ///
    /// iOS Add Worker Access Screen - Model.
    ///
    /// Flow model holding the credentials and the request state.
    ///
    /// - Since: 2.2.0
    ///
    @ObservedObject fileprivate var model: AddWorkerFlowModel;

    ///
    /// iOS Add Worker Access Screen - On finish.
    ///
    /// Runs once the Worker is added, so a sheet can close.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let onFinish: () -> Void;

    ///
    /// iOS Add Worker Access Screen - Deployment store.
    ///
    /// Shared store that checks the credentials and adds the Worker.
    ///
    /// - Since: 2.2.0
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// iOS Add Worker Access Screen - Is showing access key.
    ///
    /// Whether the access key is shown as plain text instead of dots.
    ///
    /// - Since: 2.2.0
    ///
    @State private var isShowingAccessKey: Bool = false;

    ///
    /// iOS Add Worker Access Screen - Focused field.
    ///
    /// Field holding the keyboard, moved from the username to the key by the
    /// Next key.
    ///
    /// - Since: 2.2.0
    ///
    @FocusState private var focusedField: iOS_AddWorkerAccessField?;

    ///
    /// iOS Add Worker Access Screen - Body.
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
                            .textInputAutocapitalization(.never)
                            .autocorrectionDisabled()
                            .submitLabel(.next)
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
                        .textInputAutocapitalization(.never)
                        .submitLabel(.go)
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
                        iOS_AddWorkerIssueLabel(message: accessIssue);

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
    /// iOS Add Worker Access Screen - Submit.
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
/// iOS Add Worker Access Field.
///
/// Fields on Step 2, used to move keyboard focus from the username to the
/// access key.
///
/// - Since: 2.2.0
///
private enum iOS_AddWorkerAccessField: Hashable {
    ///
    /// iOS Add Worker Access Field - Username.
    ///
    /// Username field, whose Next key moves on to the key.
    ///
    /// - Since: 2.2.0
    ///
    case username;

    ///
    /// iOS Add Worker Access Field - Access key.
    ///
    /// Access key field, whose Go key adds the Worker.
    ///
    /// - Since: 2.2.0
    ///
    case accessKey;
}

///
/// iOS Add Worker Preview Row.
///
/// One sample link on the welcome screen: the path over its destination,
/// shortened the same way as the link rows, with the status code and a
/// copy symbol.
///
/// - Since: 2.2.0
///
private struct iOS_AddWorkerPreviewRow: View {
    ///
    /// iOS Add Worker Preview Row - Link.
    ///
    /// Sample link the row shows.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let link: DeploymentLink;

    ///
    /// iOS Add Worker Preview Row - Body.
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
/// iOS Add Worker Issue Label.
///
/// Red warning symbol and message, so the problem is never shown by color
/// alone.
///
/// - Since: 2.2.0
///
private struct iOS_AddWorkerIssueLabel: View {
    ///
    /// iOS Add Worker Issue Label - Message.
    ///
    /// Problem to show.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let message: String;

    ///
    /// iOS Add Worker Issue Label - Body.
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
