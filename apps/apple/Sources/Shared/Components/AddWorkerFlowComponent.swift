import SwiftUI;

///
/// Add Worker Step.
///
/// Screens pushed after the welcome screen, or after Step 1 when adding
/// another Worker.
///
/// - Since: 2.2.0
///
internal enum AddWorkerStep: Hashable {
    ///
    /// Add Worker Step - Address.
    ///
    /// Step 1: the Worker URL.
    ///
    /// - Since: 2.2.0
    ///
    case address;

    ///
    /// Add Worker Step - Access.
    ///
    /// Step 2: the username and access key.
    ///
    /// - Since: 2.2.0
    ///
    case access;
}

///
/// Add Worker Flow Model.
///
/// Fields, navigation path, and request state shared by the welcome screen
/// and both steps, so going back never loses what was typed.
///
/// - Since: 2.2.0
///
@MainActor
internal final class AddWorkerFlowModel: ObservableObject {
    ///
    /// Add Worker Flow Model - Path.
    ///
    /// Steps pushed on the navigation stack.
    ///
    /// - Since: 2.2.0
    ///
    @Published internal var path: [AddWorkerStep] = [];

    ///
    /// Add Worker Flow Model - Deployment address.
    ///
    /// Worker URL as typed. A bare domain such as example.com is enough,
    /// because the store adds HTTPS and drops any path.
    ///
    /// - Since: 2.2.0
    ///
    @Published internal var deploymentAddress: String = "";

    ///
    /// Add Worker Flow Model - Username.
    ///
    /// Username as typed, one of the Worker's app access users.
    ///
    /// - Since: 2.2.0
    ///
    @Published internal var username: String = "";

    ///
    /// Add Worker Flow Model - Access key.
    ///
    /// Access key as typed or pasted. It is only kept once the Worker is
    /// added.
    ///
    /// - Since: 2.2.0
    ///
    @Published internal var accessKey: String = "";

    ///
    /// Add Worker Flow Model - Address issue.
    ///
    /// Problem with the Worker URL, shown under the field on Step 1.
    ///
    /// - Since: 2.2.0
    ///
    @Published internal var addressIssue: String? = nil;

    ///
    /// Add Worker Flow Model - Access issue.
    ///
    /// Problem from the last attempt to add the Worker, shown on Step 2.
    ///
    /// - Since: 2.2.0
    ///
    @Published internal var accessIssue: String? = nil;

    ///
    /// Add Worker Flow Model - Is address related issue.
    ///
    /// Whether the Step 2 problem points at the Worker URL rather than the
    /// username or key, which adds a Change Worker URL button.
    ///
    /// - Since: 2.2.0
    ///
    @Published internal var isAddressRelatedIssue: Bool = false;

    ///
    /// Add Worker Flow Model - Is adding worker.
    ///
    /// Whether the request that checks the Worker is in flight.
    ///
    /// - Since: 2.2.0
    ///
    @Published internal var isAddingWorker: Bool = false;

    ///
    /// Add Worker Flow Model - Success count.
    ///
    /// Raised each time a Worker is added, which plays the success haptic.
    ///
    /// - Since: 2.2.0
    ///
    @Published internal var successCount: Int = 0;

    ///
    /// Add Worker Flow Model - Address host.
    ///
    /// Host of the normalized Worker URL, shown in the Step 2 summary row,
    /// or the address as typed when it can't be normalized.
    ///
    /// - Since: 2.2.0
    ///
    internal var addressHost: String {
        guard let deploymentURL = try? DeploymentCredentials.normalizedDeploymentURL(from: self.deploymentAddress), let host = deploymentURL.host else {
            return self.deploymentAddress.trimmingCharacters(in: .whitespacesAndNewlines);
        }

        return host;
    }

    ///
    /// Add Worker Flow Model - Can continue.
    ///
    /// Whether Step 1 has text to check.
    ///
    /// - Since: 2.2.0
    ///
    internal var canContinue: Bool {
        return !self.deploymentAddress.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty;
    }

    ///
    /// Add Worker Flow Model - Has input.
    ///
    /// Whether any field holds typed text, which keeps the iPad form sheet
    /// from closing on a stray swipe or tap outside.
    ///
    /// - Since: 2.2.0
    ///
    internal var hasInput: Bool {
        let fieldValues = [
            self.deploymentAddress,
            self.username,
            self.accessKey,
        ];

        return fieldValues.contains { fieldValue in !fieldValue.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty };
    }

    ///
    /// Add Worker Flow Model - Can submit.
    ///
    /// Whether Step 2 has both fields filled and no request is in flight.
    ///
    /// - Since: 2.2.0
    ///
    internal var canSubmit: Bool {
        guard !self.isAddingWorker else {
            return false;
        }

        let fieldValues = [self.username, self.accessKey];

        return fieldValues.allSatisfy { fieldValue in !fieldValue.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty };
    }

    ///
    /// Add Worker Flow Model - Continue to access.
    ///
    /// Checks the Worker URL and moves on to Step 2, or shows why the URL
    /// can't be used.
    ///
    /// - Since: 2.2.0
    ///
    internal func continueToAccess() {
        do {
            _ = try DeploymentCredentials.normalizedDeploymentURL(from: self.deploymentAddress);
        } catch {
            self.addressIssue = error.localizedDescription;

            return;
        }

        self.addressIssue = nil;

        if self.path.last != .access {
            self.path.append(.access);
        }
    }

    ///
    /// Add Worker Flow Model - Apply.
    ///
    /// Fills every field from a bsl://add-worker link and moves on to Step 2,
    /// where the person still taps Add Worker so the key is checked first.
    ///
    /// - Parameter addWorkerLink: Add worker link.
    /// - Parameter opensAddressFirst: Whether Step 1 goes under Step 2, so
    ///   Back from Step 2 lands on the Worker URL instead of the welcome.
    ///
    /// - Since: 2.2.0
    ///
    internal func apply(_ addWorkerLink: AddWorkerLink, opensAddressFirst: Bool) {
        guard !self.isAddingWorker else {
            return;
        }

        self.deploymentAddress = addWorkerLink.deploymentAddress;
        self.username = addWorkerLink.username;
        self.accessKey = addWorkerLink.accessKey;
        self.addressIssue = nil;
        self.accessIssue = nil;
        self.isAddressRelatedIssue = false;

        if self.path.last == .access {
            return;
        }

        if opensAddressFirst, self.path.isEmpty {
            self.path.append(.address);
        }

        self.path.append(.access);
    }

    ///
    /// Add Worker Flow Model - Change address.
    ///
    /// Goes back from Step 2 to the Worker URL, keeping the problem that sent
    /// the person there.
    ///
    /// - Since: 2.2.0
    ///
    internal func changeAddress() {
        if self.path.last == .access {
            self.path.removeLast();
        }

        if self.isAddressRelatedIssue {
            self.addressIssue = self.accessIssue;
        }

        self.accessIssue = nil;
        self.isAddressRelatedIssue = false;
    }

    ///
    /// Add Worker Flow Model - Submit.
    ///
    /// Adds the Worker through the store. A problem with the URL is shown
    /// with a way back to Step 1; a problem with the username or key stays
    /// on Step 2. Every field keeps its text either way.
    ///
    /// - Parameter deploymentStore: Deployment store.
    ///
    /// - Returns: Whether the Worker was added.
    ///
    /// - Since: 2.2.0
    ///
    internal func submit(to deploymentStore: DeploymentStore) async -> Bool {
        guard self.canSubmit else {
            return false;
        }

        self.isAddingWorker = true;
        self.accessIssue = nil;
        self.isAddressRelatedIssue = false;

        defer {
            self.isAddingWorker = false;
        }

        do {
            try await deploymentStore.addWorker(deploymentAddress: self.deploymentAddress, username: self.username, accessKey: self.accessKey);

            self.successCount += 1;

            return true;
        } catch {
            self.accessIssue = error.localizedDescription;
            self.isAddressRelatedIssue = AddWorkerFlowModel.isAddressRelated(error);

            return false;
        }
    }

    ///
    /// Add Worker Flow Model - Is address related.
    ///
    /// Whether an error from adding a Worker points at the Worker URL: an
    /// invalid address, a redirect, app access missing on that host, or a
    /// connection failure. Wrong credentials and missing fields do not.
    ///
    /// - Parameter error: Error.
    ///
    /// - Returns: Whether the URL is the likely problem.
    ///
    /// - Since: 2.2.0
    ///
    internal static func isAddressRelated(_ error: Error) -> Bool {
        if let validationError = error as? WorkerValidationError {
            switch validationError {
                case .missingDeploymentAddress, .insecureDeploymentAddress, .invalidDeploymentAddress:
                    return true;
                case .missingUsername, .missingAccessKey:
                    return false;
            }
        }

        if let serviceError = error as? DeploymentLinksServiceError {
            switch serviceError {
                case .invalidCredentials:
                    return false;
                case .appAccessUnavailable, .redirected, .unexpectedStatus, .unreadableResponse, .unsupportedAPIVersion, .connectionFailed:
                    return true;
            }
        }

        return false;
    }
}

///
/// Add Worker Flow View.
///
/// The whole Add Worker experience. As the first screen it opens on the
/// welcome screen; as a sheet it opens on Step 1 with a Cancel button.
///
/// - Since: 2.2.0
///
internal struct AddWorkerFlowView: View {
    ///
    /// Add Worker Flow View - Is first worker.
    ///
    /// Whether this is the screen shown while no Worker is added.
    ///
    /// - Since: 2.2.0
    ///
    internal let isFirstWorker: Bool;

    ///
    /// Add Worker Flow View - On finish.
    ///
    /// Runs after a Worker is added or Cancel is chosen, so a sheet can
    /// close.
    ///
    /// - Since: 2.2.0
    ///
    internal let onFinish: () -> Void;

    ///
    /// Add Worker Flow View - Is regular width.
    ///
    /// Whether the flow uses the iPad layout: a centered welcome column whose
    /// Connect a Worker opens the steps in a form sheet that holds its input.
    ///
    /// - Since: 2.2.0
    ///
    internal var isRegularWidth: Bool = false;

    ///
    /// Add Worker Flow View - Model.
    ///
    /// Fields and navigation shared by every screen in the flow.
    ///
    /// - Since: 2.2.0
    ///
    @StateObject private var model: AddWorkerFlowModel = AddWorkerFlowModel();

    ///
    /// Add Worker Flow View - Deployment store.
    ///
    /// Shared store handed on to the iPad steps sheet, which adds the Worker
    /// through it.
    ///
    /// - Since: 2.2.0
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// Add Worker Flow View - Is showing steps sheet.
    ///
    /// Whether the iPad welcome screen has the two steps open in a form
    /// sheet, after Connect a Worker.
    ///
    /// - Since: 2.2.0
    ///
    @State private var isShowingStepsSheet: Bool = false;

    ///
    /// Add Worker Flow View - Body.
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
                    AddWorkerWelcomeScreen(model: self.model, isRegularWidth: self.isRegularWidth) {
                        self.isShowingStepsSheet = true;
                    };
                } else {
                    AddWorkerAddressScreen(model: self.model, onCancel: self.onFinish, onAppLink: self.open);
                }
            }
            .navigationDestination(for: AddWorkerStep.self) { step in
                switch step {
                    case .address:
                        AddWorkerAddressScreen(model: self.model, onCancel: nil, onAppLink: self.open);
                    case .access:
                        AddWorkerAccessScreen(model: self.model, onFinish: self.onFinish);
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
            AddWorkerFlowView(isFirstWorker: false, onFinish: {
                self.isShowingStepsSheet = false;
            }, isRegularWidth: true)
            .environmentObject(self.deploymentStore)
            .formSheetPresentation();
        };
    }

    ///
    /// Add Worker Flow View - Take pending link.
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
    /// Add Worker Flow View - Open.
    ///
    /// Handles a link scanned or pasted on Step 1: an Add Worker link fills
    /// Step 2, and the demo link starts the demo and closes the sheet.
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
/// Add Worker Welcome Screen.
///
/// First screen with no Worker added: the mark, a headline, a preview of
/// sample links, and Connect a Worker, Try the Demo, and app access help.
///
/// - Since: 2.2.0
///
private struct AddWorkerWelcomeScreen: View {
    ///
    /// Add Worker Welcome Screen - Model.
    ///
    /// Flow model whose path Connect a Worker pushes Step 1 onto.
    ///
    /// - Since: 2.2.0
    ///
    @ObservedObject fileprivate var model: AddWorkerFlowModel;

    ///
    /// Add Worker Welcome Screen - Is regular width.
    ///
    /// Whether to draw the iPad stage: one centered column holding every
    /// part of the screen, with the actions under the sample links.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let isRegularWidth: Bool;

    ///
    /// Add Worker Welcome Screen - On connect in sheet.
    ///
    /// Opens the two steps in a form sheet when Connect a Worker is chosen
    /// on the iPad stage. The iPhone layout pushes Step 1 instead.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let onConnectInSheet: () -> Void;

    ///
    /// Add Worker Welcome Screen - Deployment store.
    ///
    /// Shared store that starts the demo.
    ///
    /// - Since: 2.2.0
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// Add Worker Welcome Screen - Column width.
    ///
    /// Widest the iPad stage's centered column grows, so the headline and
    /// sample links keep a phone-like measure on a large screen.
    ///
    /// - Since: 2.2.0
    ///
    private static let columnWidth: CGFloat = 480;

    ///
    /// Add Worker Welcome Screen - Action width.
    ///
    /// Widest the iPad stage's Connect a Worker and Try the Demo buttons
    /// grow, narrower than the column so they read as buttons.
    ///
    /// - Since: 2.2.0
    ///
    private static let actionWidth: CGFloat = 360;

    ///
    /// Add Worker Welcome Screen - Preview links.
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
    /// Add Worker Welcome Screen - Body.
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
        .hiddenNavigationBar();
    }

    ///
    /// Add Worker Welcome Screen - Stage.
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
                        .frame(maxWidth: AddWorkerWelcomeScreen.actionWidth);
                }
                .padding(.horizontal, 24)
                .padding(.vertical, 32)
                .frame(maxWidth: AddWorkerWelcomeScreen.columnWidth)
                .frame(maxWidth: .infinity, minHeight: geometryProxy.size.height);
            }
            .scrollBounceBehavior(.basedOnSize);
        };
    }

    ///
    /// Add Worker Welcome Screen - Introduction.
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
                    AddWorkerPreviewRow(link: link)
                        .opacity(index == 2 ? 0.5 : 1);
                }
            }
            .padding(.top, 8)
            .accessibilityHidden(true);
        };
    }

    ///
    /// Add Worker Welcome Screen - Actions.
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
    /// Add Worker Welcome Screen - Connect.
    ///
    /// Opens the steps in a form sheet on the iPad stage, or pushes Step 1
    /// onto the navigation stack everywhere else.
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
/// Add Worker Address Screen.
///
/// Step 1 of 2: asks for the domain the short links use and checks it before
/// moving on.
///
/// - Since: 2.2.0
///
private struct AddWorkerAddressScreen: View {
    ///
    /// Add Worker Address Screen - Model.
    ///
    /// Flow model holding the Worker URL.
    ///
    /// - Since: 2.2.0
    ///
    @ObservedObject fileprivate var model: AddWorkerFlowModel;

    ///
    /// Add Worker Address Screen - On cancel.
    ///
    /// Closes the sheet when this step is the first screen of a sheet, or
    /// nil when it was pushed from the welcome screen.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let onCancel: (() -> Void)?;

    ///
    /// Add Worker Address Screen - On app link.
    ///
    /// Runs with the bsl link from Scan QR Code on iPhone and iPad, or from
    /// Paste Link on the Mac.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let onAppLink: (AppLink) -> Void;

    ///
    /// Add Worker Address Screen - Is showing scanner.
    ///
    /// Whether the QR code scanner sheet is open on iPhone and iPad.
    ///
    /// - Since: 2.2.0
    ///
    @State private var isShowingScanner: Bool = false;

    ///
    /// Add Worker Address Screen - Is focused.
    ///
    /// Whether the URL field holds the keyboard, set when the step appears.
    ///
    /// - Since: 2.2.0
    ///
    @FocusState private var isFocused: Bool;

    ///
    /// Add Worker Address Screen - Body.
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
                        .addressInputTraits()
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
                    AddWorkerIssueLabel(message: addressIssue);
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

                self.linkButton;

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
        .scannerSheet(isPresented: self.$isShowingScanner) { appLink in
            self.isShowingScanner = false;

            self.onAppLink(appLink);
        };
    }

    ///
    /// Add Worker Address Screen - Link button.
    ///
    /// Scan QR Code on iPhone and iPad when the device can scan, hidden when
    /// it can't. Paste Link on the Mac, which reads a bsl link from the
    /// clipboard. Typing the details stays the other way in.
    ///
    /// - Since: 2.2.0
    ///
    @ViewBuilder
    private var linkButton: some View {
        #if os(iOS)
        if iOS_QRCodeScannerView.canScan {
            Button {
                self.isFocused = false;
                self.isShowingScanner = true;
            } label: {
                Label("Scan QR Code", systemImage: "qrcode.viewfinder");
            }
            .buttonStyle(BrandTonalButtonStyle());
        }
        #else
        Button {
            self.pasteLink();
        } label: {
            Label("Paste Link", systemImage: "doc.on.clipboard");
        }
        .buttonStyle(BrandTonalButtonStyle())
        .help("Paste the bsl:// link from your Worker's app access setup");
        #endif
    }

    #if os(macOS)
    ///
    /// Add Worker Address Screen - Paste link.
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
    #endif
}

///
/// Add Worker Access Screen.
///
/// Step 2 of 2: shows the Worker URL with a Change link and asks for the
/// username and access key, then adds the Worker.
///
/// - Since: 2.2.0
///
private struct AddWorkerAccessScreen: View {
    ///
    /// Add Worker Access Screen - Model.
    ///
    /// Flow model holding the credentials and the request state.
    ///
    /// - Since: 2.2.0
    ///
    @ObservedObject fileprivate var model: AddWorkerFlowModel;

    ///
    /// Add Worker Access Screen - On finish.
    ///
    /// Runs once the Worker is added, so a sheet can close.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let onFinish: () -> Void;

    ///
    /// Add Worker Access Screen - Deployment store.
    ///
    /// Shared store that checks the credentials and adds the Worker.
    ///
    /// - Since: 2.2.0
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// Add Worker Access Screen - Is showing access key.
    ///
    /// Whether the access key is shown as plain text instead of dots.
    ///
    /// - Since: 2.2.0
    ///
    @State private var isShowingAccessKey: Bool = false;

    ///
    /// Add Worker Access Screen - Focused field.
    ///
    /// Field holding the keyboard, moved from the username to the key by the
    /// Next key.
    ///
    /// - Since: 2.2.0
    ///
    @FocusState private var focusedField: AddWorkerAccessField?;

    ///
    /// Add Worker Access Screen - Body.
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
                            .usernameInputTraits()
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
                        .accessKeyInputTraits()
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
                        AddWorkerIssueLabel(message: accessIssue);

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
    /// Add Worker Access Screen - Submit.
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
/// Add Worker Access Field.
///
/// Fields on Step 2, used to move keyboard focus from the username to the
/// access key.
///
/// - Since: 2.2.0
///
private enum AddWorkerAccessField: Hashable {
    ///
    /// Add Worker Access Field - Username.
    ///
    /// Username field, whose Next key moves on to the key.
    ///
    /// - Since: 2.2.0
    ///
    case username;

    ///
    /// Add Worker Access Field - Access key.
    ///
    /// Access key field, whose Go key adds the Worker.
    ///
    /// - Since: 2.2.0
    ///
    case accessKey;
}

///
/// Add Worker Preview Row.
///
/// One sample link on the welcome screen: the path over its destination,
/// shortened the same way as the link rows, with the status code and a
/// copy symbol.
///
/// - Since: 2.2.0
///
private struct AddWorkerPreviewRow: View {
    ///
    /// Add Worker Preview Row - Link.
    ///
    /// Sample link the row shows.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let link: DeploymentLink;

    ///
    /// Add Worker Preview Row - Body.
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

            Text(verbatim: String(self.link.httpResponse))
                .font(.caption.monospaced().weight(.semibold))
                .foregroundStyle(BrandPalette.accent)
                .padding(.horizontal, 6)
                .padding(.vertical, 2)
                .background(RoundedRectangle(cornerRadius: 6).fill(BrandPalette.tonalFill));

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
/// Add Worker Issue Label.
///
/// Red warning symbol and message, so the problem is never shown by color
/// alone.
///
/// - Since: 2.2.0
///
private struct AddWorkerIssueLabel: View {
    ///
    /// Add Worker Issue Label - Message.
    ///
    /// Problem to show.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let message: String;

    ///
    /// Add Worker Issue Label - Body.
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

extension View {
    ///
    /// View - Form sheet presentation.
    ///
    /// Sizes the iPad steps sheet as a centered form on iOS 18 and later.
    /// iOS 17 keeps the system's own iPad sheet size.
    ///
    /// - Returns: The configured sheet content.
    ///
    /// - Since: 2.2.0
    ///
    @ViewBuilder
    fileprivate func formSheetPresentation() -> some View {
        #if os(iOS)
        self
            .formSheetSizing(isEnabled: true);
        #else
        self;
        #endif
    }

    ///
    /// View - Scanner sheet.
    ///
    /// Presents the QR code scanner as a sheet on iOS, a page sheet over the
    /// iPad steps. macOS has no scanner and leaves the screen as it is.
    ///
    /// - Parameter isPresented: Is presented.
    /// - Parameter onScan: On scan.
    ///
    /// - Returns: The configured screen.
    ///
    /// - Since: 2.2.0
    ///
    @ViewBuilder
    fileprivate func scannerSheet(isPresented: Binding<Bool>, onScan: @escaping (AppLink) -> Void) -> some View {
        #if os(iOS)
        self
            .sheet(isPresented: isPresented) {
                iOS_QRCodeScannerView(onScan: onScan);
            };
        #else
        self;
        #endif
    }

    ///
    /// View - Hidden navigation bar.
    ///
    /// Hides the empty navigation bar on iOS so the welcome screen runs to
    /// the top. macOS keeps its window toolbar.
    ///
    /// - Returns: The configured screen.
    ///
    /// - Since: 2.2.0
    ///
    @ViewBuilder
    fileprivate func hiddenNavigationBar() -> some View {
        #if os(iOS)
        self
            .toolbar(.hidden, for: .navigationBar);
        #else
        self;
        #endif
    }

    ///
    /// View - Address input traits.
    ///
    /// URL keyboard, no autocapitalization or autocorrection, and a Next key
    /// on iOS.
    ///
    /// - Returns: The configured field.
    ///
    /// - Since: 2.2.0
    ///
    @ViewBuilder
    fileprivate func addressInputTraits() -> some View {
        #if os(iOS)
        self
            .keyboardType(.URL)
            .textContentType(.URL)
            .textInputAutocapitalization(.never)
            .autocorrectionDisabled()
            .submitLabel(.continue);
        #else
        self
            .autocorrectionDisabled();
        #endif
    }

    ///
    /// View - Username input traits.
    ///
    /// Username autofill, no autocapitalization or autocorrection, and a Next
    /// key on iOS.
    ///
    /// - Returns: The configured field.
    ///
    /// - Since: 2.2.0
    ///
    @ViewBuilder
    fileprivate func usernameInputTraits() -> some View {
        #if os(iOS)
        self
            .textContentType(.username)
            .textInputAutocapitalization(.never)
            .autocorrectionDisabled()
            .submitLabel(.next);
        #else
        self
            .textContentType(.username)
            .autocorrectionDisabled();
        #endif
    }

    ///
    /// View - Access key input traits.
    ///
    /// Password autofill, no autocapitalization, and a Go key on iOS.
    ///
    /// - Returns: The configured field.
    ///
    /// - Since: 2.2.0
    ///
    @ViewBuilder
    fileprivate func accessKeyInputTraits() -> some View {
        #if os(iOS)
        self
            .textContentType(.password)
            .textInputAutocapitalization(.never)
            .submitLabel(.go);
        #else
        self
            .textContentType(.password);
        #endif
    }
}
