import SwiftUI;

///
/// macOS Home View.
///
/// Main window split view: a sidebar with the Worker identity menu, stats
/// line, search card, and the shown Worker's short links beside the
/// selected link's detail cards, with refresh and settings in the toolbar.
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
    /// macOS Home View - Selected link ID.
    ///
    /// Shortcode of the selected link. It survives refreshes, so the detail
    /// stays put while the same shortcode exists.
    ///
    /// - Since: 2.2.0
    ///
    @State private var selectedLinkID: DeploymentLink.ID? = nil;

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
    /// Starts with no link selected and no search. A Debug screenshot scene
    /// starts on its own selected link or search text instead.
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
        guard let selectedLinkID = self.selectedLinkID else {
            return nil;
        }

        return self.deploymentStore.links.first { link in link.id == selectedLinkID };
    }

    ///
    /// macOS Home View - Command actions.
    ///
    /// Search action published to the menu bar commands.
    ///
    /// - Since: 2.3.0
    ///
    private var commandActions: MacOS_HomeCommandActions {
        let router = self.linkEditingRouter;
        let isUnlocked = self.isEditingUnlocked;
        let sessionID = self.deploymentStore.sessionID;
        let canEditLinks = self.deploymentStore.canEditLinks;
        let canStartNewLink = self.deploymentStore.canEdit(.editLinks, isPurchased: self.purchaseStore.isUnlocked);
        var editableSelectedLink: DeploymentLink? = nil;

        if canEditLinks, let selectedLink = self.selectedLink, selectedLink.isEditable {
            editableSelectedLink = selectedLink;
        }

        return MacOS_HomeCommandActions(
            focusSearch: {
                self.columnVisibility = .all;
                self.isSearchFocused = true;
            },
            newLink: (canStartNewLink) ? {
                router.newLink(isUnlocked: isUnlocked, sessionID: sessionID);
            } : nil,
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
            }
        );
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
    /// macOS Home View - Selected sidebar item.
    ///
    /// Trackers, Worker Settings, or Access Tokens when one of them is
    /// selected instead of a link.
    ///
    /// - Since: 2.3.0
    ///
    private var selectedSidebarItem: MacOS_SidebarItem? {
        guard let selectedLinkID = self.selectedLinkID else {
            return nil;
        }

        return MacOS_SidebarItem(rawValue: selectedLinkID);
    }

    ///
    /// macOS Home View - Sidebar items.
    ///
    /// Worker sections in the sidebar: Worker Settings for everyone in
    /// Database mode, plus Trackers and Access Tokens for Admins. Based on
    /// the last verified mode and role, so the sections (and any form open
    /// on them) stay while the Worker is offline or briefly unavailable.
    ///
    /// - Since: 2.3.0
    ///
    private var sidebarItems: [MacOS_SidebarItem] {
        guard self.deploymentStore.isDatabaseMode else {
            return [];
        }

        if self.deploymentStore.hasAdminRole {
            return [.trackers, .workerSettings, .accessTokens];
        }

        return [.workerSettings];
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
    /// Trackers, Worker Settings, and Access Tokens hide it, so Add Tracker
    /// and New Token never sit next to a second plus button.
    ///
    /// - Parameter canEditLinks: Can edit links.
    /// - Parameter selectedSidebarItem: Selected sidebar item.
    ///
    /// - Returns: Whether New Link shows.
    ///
    /// - Since: 2.3.0
    ///
    internal static func showsNewLink(canEditLinks: Bool, selectedSidebarItem: MacOS_SidebarItem?) -> Bool {
        return canEditLinks && selectedSidebarItem == nil;
    }

    ///
    /// macOS Home View - Body.
    ///
    /// Splits the window into the links sidebar and the detail column, with
    /// refresh and settings in the toolbar and the search action published
    /// to the menu bar. Picking another Worker clears the selected link and
    /// loads the new Worker's links.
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
                if MacOS_HomeView.showsNewLink(canEditLinks: self.deploymentStore.canEditLinks, selectedSidebarItem: self.selectedSidebarItem) {
                    Button {
                        self.linkEditingRouter.newLink(isUnlocked: self.isEditingUnlocked, sessionID: self.deploymentStore.sessionID);
                    } label: {
                        Label("New Link", systemImage: "plus");
                    }
                    .help("New Link");
                }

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
        .focusedSceneValue(\.homeCommandActions, self.commandActions)
        .sheet(isPresented: self.$isShowingAddWorker) {
            MacOS_AddWorkerView(isFirstWorker: false)
                .environmentObject(self.deploymentStore);
        }
        .onChange(of: self.deploymentStore.selectedWorkerID) {
            self.selectedLinkID = nil;
            self.searchText = "";
        }
        .onChange(of: self.selectedLinkID) { oldSelection, newSelection in
            self.gateSidebarSelection(from: oldSelection, to: newSelection);
        }
        .onChange(of: self.sidebarItems) {
            if let selectedSidebarItem = self.selectedSidebarItem, !self.sidebarItems.contains(selectedSidebarItem) {
                self.selectedLinkID = nil;
            }
        }
        .task(id: self.deploymentStore.selectedWorkerID) {
            await self.deploymentStore.refreshIfNeeded();
        }
        .macOS_linkEditingPresentations(router: self.linkEditingRouter);
    }

    ///
    /// macOS Home View - Gate sidebar selection.
    ///
    /// Trackers and Access Tokens open the unlock sheet until editing is
    /// unlocked. The selection stays on the item, whose pane shows a locked
    /// state until then, so it opens as soon as the purchase goes through.
    ///
    /// - Parameter oldSelection: Old selection.
    /// - Parameter newSelection: New selection.
    ///
    /// - Since: 2.3.0
    ///
    private func gateSidebarSelection(from oldSelection: DeploymentLink.ID?, to newSelection: DeploymentLink.ID?) {
        guard let newSelection, let sidebarItem = MacOS_SidebarItem(rawValue: newSelection), sidebarItem.needsUnlock else {
            return;
        }

        guard !self.isEditingUnlocked else {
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
    /// pinned to the bottom during the demo, and the copy toast.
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

            self.linksList;
        }
        .safeAreaInset(edge: .bottom) {
            if self.deploymentStore.isDemo {
                DemoModeBanner {
                    self.deploymentStore.exitDemo();
                }
                .padding(.horizontal, 10)
                .padding(.vertical, 8);
            }
        }
        .overlay(alignment: .bottom) {
            if let toastMessage = self.copyFeedbackStore.toastMessage {
                CopiedToastView(message: toastMessage)
                    .padding(.horizontal, 12)
                    .padding(.bottom, 16)
                    .transition(.move(edge: .bottom).combined(with: .opacity));
            }
        }
        .animation(.spring(response: 0.3, dampingFraction: 0.85), value: self.copyFeedbackStore.toastMessage);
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
        List(selection: self.$selectedLinkID) {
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

            if !self.sidebarItems.isEmpty {
                Section {
                    ForEach(self.sidebarItems) { sidebarItem in
                        Label(sidebarItem.title, systemImage: sidebarItem.systemImage)
                            .tag(sidebarItem.rawValue);
                    }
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
                } header: {
                    if !self.sidebarItems.isEmpty {
                        Text("Links");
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
    /// Shows the selected link's detail cards, or a prompt to pick one from
    /// the sidebar when nothing is selected.
    ///
    /// - Since: 2.2.0
    ///
    @ViewBuilder
    private var detail: some View {
        if let selectedSidebarItem = self.selectedSidebarItem {
            switch selectedSidebarItem {
                case .trackers: do {
                    MacOS_TrackersView();
                }

                case .workerSettings: do {
                    MacOS_WorkerSettingsView();
                }

                case .accessTokens: do {
                    MacOS_AccessTokensView();
                }
            }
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
