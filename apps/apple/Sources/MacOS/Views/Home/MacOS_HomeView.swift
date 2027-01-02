import SwiftUI;

///
/// macOS Home View.
///
/// Main window split view: the Worker menu, search card, links, and pinned
/// Worker Settings in the sidebar, beside the selected link's detail cards or
/// Worker Settings, with New Link, Refresh, and Settings in the toolbar beside
/// the links.
///
/// - Since: 2.2.0
///
internal struct MacOS_HomeView: View {
    ///
    /// macOS Home View - Deployment store.
    ///
    /// Shared store that supplies the links, refresh state, and demo flag
    /// the sidebar draws from.
    ///
    /// - Since: 2.2.0
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// macOS Home View - Copy feedback store.
    ///
    /// Copies short links from the rows and drives the checkmark and toast
    /// that confirm it.
    ///
    /// - Since: 2.2.0
    ///
    @StateObject private var copyFeedbackStore: CopyFeedbackStore = CopyFeedbackStore();

    ///
    /// macOS Home View - Link editing router.
    ///
    /// The window's link sheets and confirmations.
    ///
    /// - Since: 2.3.0
    ///
    @StateObject private var linkEditingRouter: LinkEditingRouter = LinkEditingRouter();

    ///
    /// macOS Home View - Purchase store.
    ///
    /// Shared store that says whether editing is unlocked.
    ///
    /// - Since: 2.3.0
    ///
    @EnvironmentObject private var purchaseStore: PurchaseStore;

    ///
    /// macOS Home View - Is edit in app dismissed.
    ///
    /// Whether the "Edit in the App" card was dismissed.
    ///
    /// - Since: 2.3.0
    ///
    @AppStorage(DatabaseModeNotice.editInAppDismissedKey) private var isEditInAppDismissed: Bool = false;

    ///
    /// macOS Home View - Navigation.
    ///
    /// The selected link, or Worker Settings and the screens pushed from it.
    ///
    /// - Since: 2.3.0
    ///
    @State private var navigation: MacOS_HomeNavigation = MacOS_HomeNavigation();

    ///
    /// macOS Home View - Search text.
    ///
    /// Text typed into the sidebar search field, matched against each link's
    /// shortcode and destination.
    ///
    /// - Since: 2.2.0
    ///
    @State private var searchText: String = "";

    ///
    /// macOS Home View - Is showing add worker.
    ///
    /// Whether the Add Worker sheet is open, toggled by Add Worker in the
    /// Worker menu.
    ///
    /// - Since: 2.2.0
    ///
    @State private var isShowingAddWorker: Bool = false;

    ///
    /// macOS Home View - Is showing sheet.
    ///
    /// Whether any sheet is open on this window, so the menu items that act on it grey
    /// out while the sheet blocks the window.
    ///
    /// - Since: 2.3.0
    ///
    @State private var isShowingSheet: Bool = false;

    ///
    /// macOS Home View - Column visibility.
    ///
    /// Columns on screen, bound so Search Links (⌘F) can bring back a
    /// hidden sidebar before focusing its search field.
    ///
    /// - Since: 2.3.0
    ///
    @State private var columnVisibility: NavigationSplitViewVisibility = .automatic;

    ///
    /// macOS Home View - Is search focused.
    ///
    /// Whether the keyboard is in the sidebar search field, set by ⌘F.
    ///
    /// - Since: 2.3.0
    ///
    @FocusState private var isSearchFocused: Bool;

    ///
    /// macOS Home View - Constructor.
    ///
    /// Starts with no link selected and no search. A Debug screenshot scene starts
    /// on its own selected link, Worker Settings screen, or search text instead.
    ///
    /// - Since: 2.2.0
    ///
    internal init() {
        #if DEBUG
        guard let screenshotScene = ScreenshotScene.active else {
            return;
        }

        var navigation = MacOS_HomeNavigation();

        if let initialDetailLink = screenshotScene.initialDetailLink {
            navigation.select(initialDetailLink.id);
        }

        switch screenshotScene.initialWorkerScreen {
            case .trackers: do {
                navigation.showWorkerSettings();
                navigation.workerScreens = [.trackers];
            }

            case .accessTokens: do {
                navigation.showWorkerSettings();
                navigation.workerScreens = [.accessTokens];
            }

            case nil: do {
                break;
            }
        }

        self._navigation = State(initialValue: navigation);
        self._searchText = State(initialValue: screenshotScene.initialSearchText);
        #endif
    }

    ///
    /// macOS Home View - Selected worker binding.
    ///
    /// Binds the Worker menu's picker to the store, so picking a Worker
    /// switches the sidebar to its links.
    ///
    /// - Since: 2.2.0
    ///
    private var selectedWorkerBinding: Binding<DeploymentCredentials.ID> {
        return Binding(
            get: {
                return self.deploymentStore.selectedWorkerID ?? "";
            },
            set: { workerID in
                self.deploymentStore.selectWorker(workerID);
            }
        );
    }

    ///
    /// macOS Home View - Visible links.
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
    /// macOS Home View - Selected link.
    ///
    /// Link matching the selected shortcode in the latest load, or nil when
    /// nothing is selected or the link is gone.
    ///
    /// - Since: 2.2.0
    ///
    private var selectedLink: DeploymentLink? {
        guard let selectedLinkID = self.navigation.selectedLinkID else {
            return nil;
        }

        return self.deploymentStore.links.first { link in link.id == selectedLinkID };
    }

    ///
    /// macOS Home View - Command actions.
    ///
    /// Search, link editing, unlock, Worker Settings, and Worker switching actions this
    /// window publishes to the menu bar commands, each nil while a sheet is open.
    ///
    /// - Since: 2.3.0
    ///
    private var commandActions: MacOS_HomeCommandActions {
        let router = self.linkEditingRouter;
        let isUnlocked = self.isEditingUnlocked;
        let sessionID = self.deploymentStore.sessionID;
        let canEditLinks = self.deploymentStore.canEditLinks;
        let showWorkerSettings = MacOS_HomeView.workerSettingsCommand(
            access: {
                return self.workerSettingsAccess;
            },
            open: {
                self.navigation.showWorkerSettings();
            }
        );
        let newLink = MacOS_HomeView.newLinkCommand(canEditLinks: canEditLinks) {
            router.newLink(isUnlocked: isUnlocked, sessionID: sessionID);
        };
        var editableSelectedLink: DeploymentLink? = nil;

        if canEditLinks, let selectedLink = self.selectedLink, selectedLink.isEditable {
            editableSelectedLink = selectedLink;
        }

        let actions = MacOS_HomeCommandActions(
            focusSearch: {
                self.columnVisibility = .all;
                self.isSearchFocused = true;
            },
            newLink: newLink,
            editSelectedLink: editableSelectedLink.map { link in
                return {
                    router.edit(link, isUnlocked: isUnlocked, sessionID: sessionID);
                };
            },
            deleteSelectedLink: editableSelectedLink.map { link in
                return {
                    router.delete(link, isUnlocked: isUnlocked, sessionID: sessionID);
                };
            },
            showUnlock: {
                router.isShowingUnlock = true;
            },
            restorePurchase: {
                router.isShowingUnlock = true;

                Task {
                    await self.purchaseStore.restore();
                };
            },
            showWorkerSettings: showWorkerSettings,
            selectWorker: { workerID in
                self.deploymentStore.selectWorker(workerID);
            }
        );

        return actions.blockedWhileSheetIsOpen {
            return self.isShowingSheet;
        };
    }

    ///
    /// macOS Home View - Is editing unlocked.
    ///
    /// Whether editing opens straight away, or the unlock sheet first.
    ///
    /// - Since: 2.3.0
    ///
    private var isEditingUnlocked: Bool {
        return EditingGate.isUnlocked(isPurchased: self.purchaseStore.isUnlocked, isDemo: self.deploymentStore.isDemo);
    }

    ///
    /// macOS Home View - Worker settings access.
    ///
    /// Worker Settings for everyone in Database mode, with Trackers and Access
    /// Tokens rows for Admins. Uses the last verified mode and role, so open screens
    /// stay while the Worker is offline or briefly unavailable.
    ///
    /// - Since: 2.3.0
    ///
    private var workerSettingsAccess: MacOS_WorkerSettingsAccess {
        return MacOS_WorkerSettingsAccess(isDatabaseMode: self.deploymentStore.isDatabaseMode, hasAdminRole: self.deploymentStore.hasAdminRole);
    }

    ///
    /// macOS Home View - Link selection.
    ///
    /// Binds the links list's selection to the navigation, so picking a link
    /// closes Worker Settings.
    ///
    /// - Since: 2.3.0
    ///
    private var linkSelection: Binding<DeploymentLink.ID?> {
        return Binding(
            get: {
                return self.navigation.selectedLinkID;
            },
            set: { linkID in
                self.navigation.select(linkID);
            }
        );
    }

    ///
    /// macOS Home View - Database mode notice.
    ///
    /// The Database-mode card, or the Config-mode card after the purchase,
    /// at the top of the sidebar list, or nil.
    ///
    /// - Since: 2.3.0
    ///
    private var databaseModeNotice: DatabaseModeNotice? {
        return DatabaseModeNoticeReader.notice(deploymentStore: self.deploymentStore, purchaseStore: self.purchaseStore, isEditInAppDismissed: self.isEditInAppDismissed, isConfigModeDismissed: false);
    }

    ///
    /// macOS Home View - Shows new link.
    ///
    /// New Link shows only beside the links, when the token can edit them.
    /// Worker Settings, and Trackers and Access Tokens pushed from it, show
    /// only Back and the title, with Add Tracker and New Token under their
    /// lists.
    ///
    /// - Parameter canEditLinks: Can edit links.
    /// - Parameter navigation: Navigation.
    ///
    /// - Returns: Whether New Link shows.
    ///
    /// - Since: 2.3.0
    ///
    internal static func showsNewLink(canEditLinks: Bool, navigation: MacOS_HomeNavigation) -> Bool {
        return canEditLinks && !navigation.isShowingWorkerSettings;
    }

    ///
    /// macOS Home View - Shows refresh and settings.
    ///
    /// Refresh and Settings show beside the links. Worker Settings, and
    /// Trackers and Access Tokens pushed from it, show only Back and the
    /// title: Refresh reloads only the links, and Settings stays in the app
    /// menu (⌘,), apart from Worker Settings.
    ///
    /// - Parameter navigation: Navigation.
    ///
    /// - Returns: Whether they show.
    ///
    /// - Since: 2.3.0
    ///
    internal static func showsRefreshAndSettings(navigation: MacOS_HomeNavigation) -> Bool {
        return !navigation.isShowingWorkerSettings;
    }

    ///
    /// macOS Home View - New link command.
    ///
    /// The File menu's New Link action: enabled whenever the token can edit
    /// links (matching the toolbar button and Edit/Delete commands), so choosing
    /// ⌘N before purchase opens the Unlock sheet instead of greying out.
    ///
    /// - Parameter canEditLinks: Can edit links.
    /// - Parameter open: Open.
    ///
    /// - Returns: The action, or nil.
    ///
    /// - Since: 2.3.3
    ///
    internal static func newLinkCommand(canEditLinks: Bool, open: @escaping () -> Void) -> (() -> Void)? {
        guard canEditLinks else {
            return nil;
        }

        return open;
    }

    ///
    /// macOS Home View - Worker settings command.
    ///
    /// The View menu's Worker Settings action, like the pinned button: nil outside
    /// Database mode, so the menu item greys out. It checks the mode again when chosen,
    /// since an open menu can outlive a mode change.
    ///
    /// - Parameter access: Access.
    /// - Parameter open: Open.
    ///
    /// - Returns: The action, or nil.
    ///
    /// - Since: 2.3.0
    ///
    internal static func workerSettingsCommand(access: @escaping () -> MacOS_WorkerSettingsAccess, open: @escaping () -> Void) -> (() -> Void)? {
        guard access().showsWorkerSettings else {
            return nil;
        }

        return {
            guard access().showsWorkerSettings else {
                return;
            }

            open();
        };
    }

    ///
    /// macOS Home View - Body.
    ///
    /// Splits the window into the links sidebar and the detail column, with the
    /// toolbar and menu bar actions. Picking another Worker clears the selected link,
    /// closes Worker Settings, and loads the new Worker's links.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        NavigationSplitView(columnVisibility: self.$columnVisibility) {
            self.sidebar
                .navigationSplitViewColumnWidth(min: 280, ideal: 320, max: 420);
        } detail: {
            self.detail;
        }
        .navigationTitle(self.deploymentStore.navigationTitle)
        .toolbar {
            ToolbarItemGroup(placement: .primaryAction) {
                if MacOS_HomeView.showsNewLink(canEditLinks: self.deploymentStore.canEditLinks, navigation: self.navigation) {
                    Button {
                        self.linkEditingRouter.newLink(isUnlocked: self.isEditingUnlocked, sessionID: self.deploymentStore.sessionID);
                    } label: {
                        Label("New Link", systemImage: "plus");
                    }
                    .help("New Link");
                }

                if MacOS_HomeView.showsRefreshAndSettings(navigation: self.navigation) {
                    if self.deploymentStore.isRefreshing {
                        ProgressView()
                            .controlSize(.small);
                    } else {
                        Button {
                            Task {
                                await self.deploymentStore.refresh();
                            };
                        } label: {
                            Label("Refresh", systemImage: "arrow.clockwise");
                        }
                        .help("Refresh Links");
                    }

                    Button {
                        MacOS_OpenSettings.invoke();
                    } label: {
                        Label("Settings", systemImage: "gearshape");
                    }
                    .help("Settings");
                }
            }
        }
        .sheetReader(isShowingSheet: self.$isShowingSheet)
        .focusedSceneValue(\.homeCommandActions, self.commandActions)
        .sheet(isPresented: self.$isShowingAddWorker) {
            MacOS_AddWorkerView(isFirstWorker: false)
                .environmentObject(self.deploymentStore);
        }
        .onChange(of: self.deploymentStore.selectedWorkerID) {
            self.navigation.reset();
            self.searchText = "";
        }
        .onChange(of: self.navigation.workerScreens) { oldWorkerScreens, newWorkerScreens in
            self.gateWorkerScreens(from: oldWorkerScreens, to: newWorkerScreens);
        }
        .onChange(of: self.workerSettingsAccess) {
            self.navigation.limit(to: self.workerSettingsAccess);
        }
        .task(id: self.deploymentStore.selectedWorkerID) {
            await self.deploymentStore.refreshIfNeeded();
        }
        .task {
            await self.presentScreenshotLinkEditor();
        }
        .macOS_linkEditingPresentations(router: self.linkEditingRouter);
    }

    ///
    /// macOS Home View - Present screenshot link editor.
    ///
    /// Debug-only. Opens the Edit Link sheet on the selected link for the
    /// edit link screenshot scene once the window is on screen.
    ///
    /// - Since: 2.3.0
    ///
    private func presentScreenshotLinkEditor() async {
        #if DEBUG
        guard let screenshotScene = ScreenshotScene.active, screenshotScene.isShowingLinkEditor, let initialDetailLink = screenshotScene.initialDetailLink else {
            return;
        }

        do {
            try await Task.sleep(for: .milliseconds(1_500));
        } catch {
            return;
        }

        self.linkEditingRouter.edit(initialDetailLink, isUnlocked: true, sessionID: self.deploymentStore.sessionID);
        #endif
    }

    ///
    /// macOS Home View - Gate worker screens.
    ///
    /// Trackers and Access Tokens open the unlock sheet until editing is
    /// unlocked. The screen still opens and shows a locked state until then,
    /// so it fills in as soon as the purchase goes through.
    ///
    /// - Parameter oldWorkerScreens: Old worker screens.
    /// - Parameter newWorkerScreens: New worker screens.
    ///
    /// - Since: 2.3.0
    ///
    private func gateWorkerScreens(from oldWorkerScreens: [MacOS_WorkerScreen], to newWorkerScreens: [MacOS_WorkerScreen]) {
        guard MacOS_HomeNavigation.opensUnlock(from: oldWorkerScreens, to: newWorkerScreens, isUnlocked: self.isEditingUnlocked) else {
            return;
        }

        self.linkEditingRouter.isShowingUnlock = true;
    }

    ///
    /// macOS Home View - Worker menu.
    ///
    /// The Worker identity (mark, host, chevron) as a menu listing the demo
    /// while it shows, the added Workers checked on the one showing, and Add
    /// Worker.
    ///
    /// - Since: 2.2.0
    ///
    private var workerMenu: some View {
        Menu {
            if self.deploymentStore.isDemo {
                Button {
                } label: {
                    Label("Offline Demo", systemImage: "checkmark");
                }
                .disabled(true);
            }

            if !self.deploymentStore.workers.isEmpty {
                Picker("Worker", selection: self.selectedWorkerBinding) {
                    ForEach(self.deploymentStore.workers) { worker in
                        Text(verbatim: worker.deploymentHost)
                            .tag(worker.id);
                    }
                }
                .pickerStyle(.inline)
                .labelsHidden();
            }

            Divider();

            Button("Add Worker…") {
                self.isShowingAddWorker = true;
            };
        } label: {
            WorkerIdentityLabel(title: self.deploymentStore.workerTitle, markSize: 26, titleFont: .title3.bold());
        }
        .menuStyle(.button)
        .buttonStyle(.plain)
        .menuIndicator(.hidden)
        .fixedSize()
        .help("Switch Workers")
        .accessibilityLabel(Text(verbatim: self.deploymentStore.workerTitle))
        .accessibilityHint("Switch Workers");
    }

    ///
    /// macOS Home View - Sidebar.
    ///
    /// Worker menu, stats line, and search card over the selectable links,
    /// with a refresh notice when the last refresh failed, the demo notice
    /// and Worker Settings pinned to the bottom, and the copy toast.
    ///
    /// - Since: 2.2.0
    ///
    private var sidebar: some View {
        VStack(alignment: .leading, spacing: 0) {
            self.workerMenu
                .padding(.horizontal, 14)
                .padding(.top, 8);

            LinksStatsLine()
                .padding(.horizontal, 16)
                .padding(.top, 6);

            MacOS_LinkSearchField(text: self.$searchText, isFocused: self.$isSearchFocused)
                .padding(.horizontal, 12)
                .padding(.top, 14)
                .padding(.bottom, 8);

            self.linksList
                .overlay(alignment: .bottom) {
                    if let toastMessage = self.copyFeedbackStore.toastMessage {
                        CopiedToastView(message: toastMessage)
                            .padding(.horizontal, 12)
                            .padding(.bottom, 16)
                            .transition(.move(edge: .bottom).combined(with: .opacity));
                    }
                };

            if self.deploymentStore.isDemo {
                DemoModeBanner {
                    self.deploymentStore.exitDemo();
                }
                .padding(.horizontal, 10)
                .padding(.vertical, 8);
            }

            if self.workerSettingsAccess.showsWorkerSettings {
                self.workerSettingsButton;
            }
        }
        .animation(.spring(response: 0.3, dampingFraction: 0.85), value: self.copyFeedbackStore.toastMessage);
    }

    ///
    /// macOS Home View - Worker settings button.
    ///
    /// Opens Worker Settings in the detail column, tinted while open. Pinned below
    /// the links, so it stays put while they scroll.
    ///
    /// - Since: 2.3.0
    ///
    private var workerSettingsButton: some View {
        let isShowingWorkerSettings = self.navigation.isShowingWorkerSettings;

        return Button {
            self.navigation.showWorkerSettings();
        } label: {
            Label("Worker Settings", systemImage: "gearshape.2")
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(.horizontal, 16)
                .padding(.vertical, 10)
                .contentShape(Rectangle());
        }
        .buttonStyle(.plain)
        .foregroundStyle((isShowingWorkerSettings) ? Color.accentColor : Color.secondary)
        .accessibilityAddTraits((isShowingWorkerSettings) ? .isSelected : []);
    }

    ///
    /// macOS Home View - Links list.
    ///
    /// Selectable rows with their Copy buttons and context menus, with the
    /// empty, loading, and no-results states drawn on top.
    ///
    /// - Since: 2.2.0
    ///
    private var linksList: some View {
        List(selection: self.linkSelection) {
            if self.deploymentStore.hasLoadedLinks, let databaseModeNotice = self.databaseModeNotice {
                Section {
                    DatabaseModeNoticeView(
                        notice: databaseModeNotice,
                        rescanButtonTitle: MacOS_AccessKeyRescan.buttonTitle,
                        isRescanAvailable: MacOS_AccessKeyRescan.isAvailable,
                        isConfigModeDismissible: false
                    )
                    .selectionDisabled();
                }
            }

            if self.deploymentStore.hasLoadedLinks, !self.deploymentStore.isKeyChanged, let refreshIssue = self.deploymentStore.refreshIssue {
                Section {
                    RefreshIssueBanner(message: refreshIssue) {
                        Task {
                            await self.deploymentStore.refresh();
                        };
                    }
                    .selectionDisabled();
                }
            }

            if !self.visibleLinks.isEmpty {
                Section {
                    ForEach(self.visibleLinks) { link in
                        let isCopied = self.copyFeedbackStore.copiedLinkID == link.id;

                        LinkRowView(link: link, isCopied: isCopied, copyButtonSide: 30) {
                            self.copyFeedbackStore.copyShortLink(link);
                        }
                        .padding(.vertical, 4)
                        .contextMenu {
                            LinkContextMenuItems(
                                link: link,
                                onCopyShortLink: {
                                    self.copyFeedbackStore.copyShortLink(link);
                                },
                                shareItem: { brandedURL in
                                    MacOS_ShareButton(url: brandedURL) {
                                        Label("Share Short Link", systemImage: "square.and.arrow.up");
                                    };
                                }
                            );

                            MacOS_LinkEditingMenuItems(link: link);
                        };
                    }
                };
            } else if self.deploymentStore.hasLoadedLinks {
                Section {
                    self.placeholder
                        .frame(maxWidth: .infinity)
                        .padding(.top, 24)
                        .selectionDisabled();
                }
            }
        }
        .listStyle(.sidebar)
        .onDeleteCommand {
            if let deleteSelectedLink = self.commandActions.deleteSelectedLink {
                deleteSelectedLink();
            }
        }
        .overlay {
            if !self.deploymentStore.hasLoadedLinks {
                self.placeholder;
            }
        };
    }

    ///
    /// macOS Home View - Placeholder.
    ///
    /// Loading, failed-load, no-links, or no-results state. It floats over
    /// the empty list before the first load, and sits in the list under the
    /// refresh notice afterward so it never covers it.
    ///
    /// - Since: 2.2.0
    ///
    private var placeholder: some View {
        MacOS_LinksPlaceholderView(searchText: self.searchText, visibleLinkCount: self.visibleLinks.count) {
            self.searchText = "";
        };
    }

    ///
    /// macOS Home View - Detail.
    ///
    /// Shows Worker Settings with the screens pushed from it, the selected
    /// link's detail cards, or a prompt to pick a link from the sidebar when
    /// nothing is selected.
    ///
    /// - Since: 2.2.0
    ///
    @ViewBuilder
    private var detail: some View {
        if self.navigation.isShowingWorkerSettings {
            NavigationStack(path: self.$navigation.workerScreens) {
                MacOS_WorkerSettingsView(workerScreens: self.workerSettingsAccess.workerScreens)
                    .navigationDestination(for: MacOS_WorkerScreen.self) { workerScreen in
                        switch workerScreen {
                            case .trackers: do {
                                MacOS_TrackersView();
                            }

                            case .accessTokens: do {
                                MacOS_AccessTokensView();
                            }
                        }
                    };
            };
        } else if let selectedLink = self.selectedLink {
            MacOS_LinkDetailView(link: selectedLink);
        } else {
            ContentUnavailableView(
                "No Link Selected",
                systemImage: "link",
                description: Text("Select a short link to see where it goes.")
            );
        }
    }
}
