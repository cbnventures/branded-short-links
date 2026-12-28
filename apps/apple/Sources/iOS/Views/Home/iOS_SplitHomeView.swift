import SwiftUI;

///
/// Split Home View.
///
/// The iPad layout of the links screen: the iPhone's links column as the
/// sidebar, with selectable rows, beside the iPhone's link detail. Workers
/// open as a popover and Settings and Add Worker as form sheets. Used only
/// while the horizontal size class is regular.
///
/// - Since: 2.2.0
///
internal struct iOS_SplitHomeView: View {
    ///
    /// Split Home View - Deployment store.
    ///
    /// Shared store that supplies the Workers and links the selection
    /// follows.
    ///
    /// - Since: 2.2.0
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// Split Home View - Copy feedback store.
    ///
    /// Copies short links from the rows and drives the checkmark, toast, and
    /// haptic that confirm it.
    ///
    /// - Since: 2.2.0
    ///
    @StateObject private var copyFeedbackStore: CopyFeedbackStore = CopyFeedbackStore();

    ///
    /// Split Home View - Link editing router.
    ///
    /// The screen's link sheets and confirmations, shown as form sheets.
    ///
    /// - Since: 2.3.0
    ///
    @StateObject private var linkEditingRouter: LinkEditingRouter = LinkEditingRouter();

    ///
    /// Split Home View - Purchase store.
    ///
    /// Shared store passed into the Settings sheet.
    ///
    /// - Since: 2.3.0
    ///
    @EnvironmentObject private var purchaseStore: PurchaseStore;

    ///
    /// Split Home View - Selected link ID.
    ///
    /// Shortcode of the selected link. It survives refreshes, falls back to
    /// the first link when it is gone, and resets when the Worker changes.
    ///
    /// - Since: 2.2.0
    ///
    @State private var selectedLinkID: DeploymentLink.ID? = nil;

    ///
    /// Split Home View - Search text.
    ///
    /// Text typed into the sidebar search field, matched against each link's
    /// shortcode and destination.
    ///
    /// - Since: 2.2.0
    ///
    @State private var searchText: String = "";

    ///
    /// Split Home View - Column visibility.
    ///
    /// Columns on screen, left to the split view so landscape shows both and
    /// narrower portrait windows slide the sidebar over the detail.
    ///
    /// - Since: 2.2.0
    ///
    @State private var columnVisibility: NavigationSplitViewVisibility = .automatic;

    ///
    /// Split Home View - Is showing settings.
    ///
    /// Whether the Settings form sheet is open, from the gear button or ⌘,.
    ///
    /// - Since: 2.2.0
    ///
    @State private var isShowingSettings: Bool = false;

    ///
    /// Split Home View - Is showing add worker.
    ///
    /// Whether the Add Worker form sheet is open, from Add Worker in the
    /// Workers popover.
    ///
    /// - Since: 2.2.0
    ///
    @State private var isShowingAddWorker: Bool = false;

    ///
    /// Split Home View - Is showing worker popover.
    ///
    /// Whether the Workers list is open in a popover on the identity button.
    ///
    /// - Since: 2.2.0
    ///
    @State private var isShowingWorkerPopover: Bool = false;

    ///
    /// Split Home View - Is search focused.
    ///
    /// Whether the keyboard is in the sidebar search field, set by ⌘F.
    ///
    /// - Since: 2.2.0
    ///
    @FocusState private var isSearchFocused: Bool;

    ///
    /// Split Home View - Constructor.
    ///
    /// Starts with no search and the first link selected once links load. A
    /// Debug screenshot scene starts on its own link, search, or sheet.
    ///
    /// - Since: 2.2.0
    ///
    internal init() {
        #if DEBUG
        guard let screenshotScene = ScreenshotScene.active else {
            return;
        }

        if let initialDetailLink = screenshotScene.initialDetailLink {
            self._selectedLinkID = State(initialValue: initialDetailLink.id);
        }

        self._searchText = State(initialValue: screenshotScene.initialSearchText);
        self._columnVisibility = State(initialValue: .all);
        self._isShowingSettings = State(initialValue: screenshotScene.isShowingSettings);
        #endif
    }

    ///
    /// Split Home View - Visible links.
    ///
    /// Loaded links narrowed by the search text, kept in the shortcode order
    /// the store sorted them into.
    ///
    /// - Since: 2.2.0
    ///
    private var visibleLinks: [DeploymentLink] {
        return DeploymentLink.filtered(self.deploymentStore.links, matching: self.searchText);
    }

    ///
    /// Split Home View - Selected link.
    ///
    /// Link matching the selected shortcode in the latest load, or nil when
    /// nothing is selected or the link is gone.
    ///
    /// - Since: 2.2.0
    ///
    private var selectedLink: DeploymentLink? {
        guard let selectedLinkID = self.selectedLinkID else {
            return nil;
        }

        return self.deploymentStore.links.first { link in link.id == selectedLinkID };
    }

    ///
    /// Split Home View - Selected branded URL.
    ///
    /// Full short link of the selected link, handed to the system Copy
    /// command, or nil when nothing is selected.
    ///
    /// - Since: 2.2.0
    ///
    private var selectedBrandedURL: String? {
        guard let selectedLink = self.selectedLink else {
            return nil;
        }

        return selectedLink.brandedURL;
    }

    ///
    /// Split Home View - Command actions.
    ///
    /// Settings and search actions published to the menu bar commands.
    ///
    /// - Since: 2.2.0
    ///
    private var commandActions: iOS_SplitHomeCommandActions {
        return iOS_SplitHomeCommandActions(
            openSettings: {
                self.isShowingSettings = true;
            },
            focusSearch: {
                self.columnVisibility = .all;
                self.isSearchFocused = true;
            }
        );
    }

    ///
    /// Split Home View - Body.
    ///
    /// Splits the screen into the links column and the detail column, with
    /// Settings and Add Worker as form sheets. Picking another Worker clears
    /// the selection and loads its links, then selects the first one.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        NavigationSplitView(columnVisibility: self.$columnVisibility) {
            self.sidebar
                .navigationSplitViewColumnWidth(min: 320, ideal: 360, max: 420);
        } detail: {
            self.detail;
        }
        .navigationSplitViewStyle(.balanced)
        .tint(BrandPalette.accent)
        .sensoryFeedback(.success, trigger: self.copyFeedbackStore.copyCount)
        .focusedSceneValue(\.splitHomeCommandActions, self.commandActions)
        .sheet(isPresented: self.$isShowingSettings) {
            NavigationStack {
                iOS_SettingsView();
            }
            .environmentObject(self.deploymentStore)
            .environmentObject(self.purchaseStore)
            .formSheetSizing(isEnabled: true);
        }
        .sheet(isPresented: self.$isShowingAddWorker) {
            iOS_AddWorkerView(isFirstWorker: false)
                .environmentObject(self.deploymentStore);
        }
        .onChange(of: self.deploymentStore.selectedWorkerID) {
            self.selectedLinkID = LinkSelection.afterWorkerSwitch(links: self.deploymentStore.links);
            self.searchText = "";
        }
        .onChange(of: self.deploymentStore.links) {
            self.resolveSelection();
        }
        .onChange(of: self.searchText) {
            self.resolveSelection();
        }
        .onAppear {
            self.resolveSelection();
        }
        .task {
            await self.presentScreenshotWorkerPopover();
        }
        .task {
            await self.presentScreenshotLinkEditor();
        }
        .task(id: self.deploymentStore.selectedWorkerID) {
            await self.deploymentStore.refreshIfNeeded();
        }
        .iOS_linkEditingPresentations(router: self.linkEditingRouter);
    }

    ///
    /// Split Home View - Resolve selection.
    ///
    /// Keeps the selected link while it is listed, otherwise selects the
    /// first listed link, so the detail column is never left empty.
    ///
    /// - Since: 2.2.0
    ///
    private func resolveSelection() {
        self.selectedLinkID = LinkSelection.resolved(self.selectedLinkID, in: self.deploymentStore.links, visibleLinks: self.visibleLinks);
    }

    ///
    /// Split Home View - Present screenshot worker popover.
    ///
    /// Debug-only. Opens the Workers popover for the workers screenshot scene
    /// once the window is on screen, since a popover cannot open earlier.
    ///
    /// - Since: 2.2.0
    ///
    private func presentScreenshotWorkerPopover() async {
        #if DEBUG
        guard let screenshotScene = ScreenshotScene.active, screenshotScene.isShowingWorkerSwitcher else {
            return;
        }

        do {
            try await Task.sleep(for: .milliseconds(600));
        } catch {
            return;
        }

        self.isShowingWorkerPopover = true;
        #endif
    }

    ///
    /// Split Home View - Present screenshot link editor.
    ///
    /// Debug-only. Opens the Edit Link form on the detail link for the edit
    /// link screenshot scene once the window is on screen.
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
    /// Split Home View - Sidebar.
    ///
    /// The iPhone's links column with its own header in place of a navigation
    /// bar, its rows bound to the selection, and the selected link handed to
    /// the system Copy command.
    ///
    /// - Since: 2.2.0
    ///
    private var sidebar: some View {
        iOS_LinksColumnView(
            copyFeedbackStore: self.copyFeedbackStore,
            searchText: self.$searchText,
            selection: self.$selectedLinkID,
            isSearchFocused: self.$isSearchFocused,
            workerSwitcherPopover: self.$isShowingWorkerPopover,
            onSwitchWorker: {
                self.isShowingWorkerPopover = true;
            },
            onOpenSettings: {
                self.isShowingSettings = true;
            },
            onAddWorker: {
                self.isShowingAddWorker = true;
            }
        )
        .copyableShortLink(self.selectedBrandedURL)
        .navigationTitle(self.deploymentStore.workerTitle)
        .toolbar(.hidden, for: .navigationBar);
    }

    ///
    /// Split Home View - Detail.
    ///
    /// The selected link's detail, the same view the iPhone pushes, or the
    /// links placeholder's prompt to pick one when no link can be selected.
    ///
    /// - Since: 2.2.0
    ///
    @ViewBuilder
    private var detail: some View {
        if let selectedLink = self.selectedLink {
            iOS_LinkDetailView(link: selectedLink)
                .id(selectedLink.id);
        } else {
            LinksPlaceholderLayout(title: "No Link Selected", message: "Select a short link to see where it goes.") {
                EmptyView();
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .background(BrandSurfaces.pageBackground.ignoresSafeArea());
        }
    }
}
