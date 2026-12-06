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
    /// - Since: UNRELEASED
    ///
    @State private var columnVisibility: NavigationSplitViewVisibility = .automatic;

    ///
    /// macOS Home View - Is search focused.
    ///
    /// Whether the keyboard is in the sidebar search field, set by ⌘F.
    ///
    /// - Since: UNRELEASED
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
    /// - Since: UNRELEASED
    ///
    private var commandActions: MacOS_HomeCommandActions {
        return MacOS_HomeCommandActions(
            focusSearch: {
                self.columnVisibility = .all;
                self.isSearchFocused = true;
            }
        );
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
        .task(id: self.deploymentStore.selectedWorkerID) {
            await self.deploymentStore.refreshIfNeeded();
        };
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

            LinkSearchField(text: self.$searchText, isFocused: self.$isSearchFocused)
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
            if self.deploymentStore.hasLoadedLinks, let refreshIssue = self.deploymentStore.refreshIssue {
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

                        LinkRowView(link: link, isCopied: isCopied) {
                            self.copyFeedbackStore.copyShortLink(link);
                        }
                        .padding(.vertical, 4)
                        .contextMenu {
                            LinkContextMenuItems(link: link) {
                                self.copyFeedbackStore.copyShortLink(link);
                            };
                        };
                    }
                }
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
        LinksPlaceholderView(searchText: self.searchText, visibleLinkCount: self.visibleLinks.count) {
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
        if let selectedLink = self.selectedLink {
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
