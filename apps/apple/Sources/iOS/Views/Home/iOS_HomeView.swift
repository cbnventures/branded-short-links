import SwiftUI;

///
/// Home View.
///
/// The shown Worker's short links in a navigation stack: the links column,
/// with link details pushed onto the stack and Settings, Workers, and Add
/// Worker opened as sheets.
///
/// - Since: 2.2.0
///
internal struct iOS_HomeView: View {
    ///
    /// Home View - Deployment store.
    ///
    /// Shared store that supplies the shown Worker and loads its links.
    ///
    /// - Since: 2.2.0
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// Home View - Copy feedback store.
    ///
    /// Copies short links from the rows and drives the checkmark, toast, and
    /// haptic that confirm it.
    ///
    /// - Since: 2.2.0
    ///
    @StateObject private var copyFeedbackStore: CopyFeedbackStore = CopyFeedbackStore();

    ///
    /// Home View - Link editing router.
    ///
    /// The screen's link sheets and confirmations.
    ///
    /// - Since: 2.3.0
    ///
    @StateObject private var linkEditingRouter: LinkEditingRouter = LinkEditingRouter();

    ///
    /// Home View - Purchase store.
    ///
    /// Shared store passed into the Settings sheet.
    ///
    /// - Since: 2.3.0
    ///
    @EnvironmentObject private var purchaseStore: PurchaseStore;

    ///
    /// Home View - Navigation path.
    ///
    /// Links pushed onto the stack, so tapping a row opens its detail and
    /// switching Workers returns to the list.
    ///
    /// - Since: 2.2.0
    ///
    @State private var navigationPath: [DeploymentLink] = [];

    ///
    /// Home View - Search text.
    ///
    /// Text typed into the search field, matched against each link's
    /// shortcode and destination.
    ///
    /// - Since: 2.2.0
    ///
    @State private var searchText: String = "";

    ///
    /// Home View - Is showing settings.
    ///
    /// Whether the settings sheet is open, toggled by the gear button in
    /// the header.
    ///
    /// - Since: 2.2.0
    ///
    @State private var isShowingSettings: Bool = false;

    ///
    /// Home View - Is showing worker switcher.
    ///
    /// Whether the Workers sheet is open, toggled by the Worker identity
    /// button in the header.
    ///
    /// - Since: 2.2.0
    ///
    @State private var isShowingWorkerSwitcher: Bool = false;

    ///
    /// Home View - Is add worker pending.
    ///
    /// Set by Add Worker in the Workers sheet, so the Add Worker sheet opens
    /// once the Workers sheet has closed.
    ///
    /// - Since: 2.2.0
    ///
    @State private var isAddWorkerPending: Bool = false;

    ///
    /// Home View - Is showing add worker.
    ///
    /// Whether the Add Worker sheet is open.
    ///
    /// - Since: 2.2.0
    ///
    @State private var isShowingAddWorker: Bool = false;

    ///
    /// Home View - Constructor.
    ///
    /// Starts on the list with nothing open. A Debug screenshot scene starts
    /// on its own detail, search text, or sheet instead.
    ///
    /// - Since: 2.2.0
    ///
    internal init() {
        #if DEBUG
        guard let screenshotScene = ScreenshotScene.active else {
            return;
        }

        if let initialDetailLink = screenshotScene.initialDetailLink {
            self._navigationPath = State(initialValue: [initialDetailLink]);
        }

        self._searchText = State(initialValue: screenshotScene.initialSearchText);
        self._isShowingSettings = State(initialValue: screenshotScene.isShowingSettings);
        self._isShowingWorkerSwitcher = State(initialValue: screenshotScene.isShowingWorkerSwitcher);
        #endif
    }

    ///
    /// Home View - Body.
    ///
    /// Shows the links column at the root of the stack. Link details push
    /// onto the stack, and Settings, Workers, and Add Worker open as sheets.
    /// Picking another Worker loads its links.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        NavigationStack(path: self.$navigationPath) {
            iOS_LinksColumnView(
                copyFeedbackStore: self.copyFeedbackStore,
                searchText: self.$searchText,
                onOpenLink: { link in
                    self.navigationPath.append(link);
                },
                onSwitchWorker: {
                    self.isShowingWorkerSwitcher = true;
                },
                onOpenSettings: {
                    self.isShowingSettings = true;
                }
            )
            .sensoryFeedback(.success, trigger: self.copyFeedbackStore.copyCount)
            .navigationTitle(self.deploymentStore.workerTitle)
            .toolbar(.hidden, for: .navigationBar)
            .navigationDestination(for: DeploymentLink.self) { link in
                iOS_LinkDetailView(link: link);
            }
            .sheet(isPresented: self.$isShowingSettings) {
                NavigationStack {
                    iOS_SettingsView();
                }
                .environmentObject(self.deploymentStore)
                .environmentObject(self.purchaseStore)
                .presentationDragIndicator(.visible);
            }
            .sheet(isPresented: self.$isShowingWorkerSwitcher, onDismiss: self.openPendingAddWorker) {
                iOS_WorkerSwitcherView {
                    self.isAddWorkerPending = true;
                    self.isShowingWorkerSwitcher = false;
                }
                .environmentObject(self.deploymentStore);
            }
            .sheet(isPresented: self.$isShowingAddWorker) {
                iOS_AddWorkerView(isFirstWorker: false)
                    .environmentObject(self.deploymentStore);
            }
            .onChange(of: self.deploymentStore.selectedWorkerID) {
                self.navigationPath = [];
                self.searchText = "";
            }
            .task(id: self.deploymentStore.selectedWorkerID) {
                await self.deploymentStore.refreshIfNeeded();
            };
        }
        .iOS_linkEditingPresentations(router: self.linkEditingRouter)
        .task {
            await self.presentScreenshotLinkEditor();
        };
    }

    ///
    /// Home View - Present screenshot link editor.
    ///
    /// Debug-only. Opens the Edit Link form over the detail link for the edit
    /// link screenshot scene once the detail is on screen.
    ///
    /// - Since: 2.3.0
    ///
    private func presentScreenshotLinkEditor() async {
        #if DEBUG
        guard let screenshotScene = ScreenshotScene.active, screenshotScene.isShowingLinkEditor, let initialDetailLink = screenshotScene.initialDetailLink else {
            return;
        }

        do {
            try await Task.sleep(for: .milliseconds(600));
        } catch {
            return;
        }

        self.linkEditingRouter.edit(initialDetailLink, isUnlocked: true, sessionID: self.deploymentStore.sessionID);
        #endif
    }

    ///
    /// Home View - Open pending add worker.
    ///
    /// Opens the Add Worker sheet after the Workers sheet closes, when Add
    /// Worker was pressed there.
    ///
    /// - Since: 2.2.0
    ///
    private func openPendingAddWorker() {
        guard self.isAddWorkerPending else {
            return;
        }

        self.isAddWorkerPending = false;
        self.isShowingAddWorker = true;
    }
}
