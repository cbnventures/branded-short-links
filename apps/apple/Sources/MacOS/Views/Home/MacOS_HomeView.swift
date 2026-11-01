import SwiftUI;

///
/// macOS Home View.
///
/// Main window split view: a searchable sidebar of the shown Worker's short
/// links beside the selected link's details, with the Workers menu, refresh,
/// and settings.
///
/// - Since: 2.1.2
///
internal struct MacOS_HomeView: View {
    ///
    /// macOS Home View - Deployment store.
    ///
    /// Shared store that supplies the links, refresh state, and demo flag
    /// the sidebar draws from.
    ///
    /// - Since: 2.1.2
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// macOS Home View - Selected link ID.
    ///
    /// Shortcode of the selected link. It survives refreshes, so the detail
    /// stays put while the same shortcode exists.
    ///
    /// - Since: 2.1.2
    ///
    @State private var selectedLinkID: DeploymentLink.ID? = nil;

    ///
    /// macOS Home View - Search text.
    ///
    /// Text typed into the sidebar search field, matched against each link's
    /// shortcode and destination.
    ///
    /// - Since: 2.1.2
    ///
    @State private var searchText: String = "";

    ///
    /// macOS Home View - Is showing add worker.
    ///
    /// Whether the Add Worker sheet is open, toggled by Add Worker in the
    /// Workers menu.
    ///
    /// - Since: 2.1.2
    ///
    @State private var isShowingAddWorker: Bool = false;

    ///
    /// macOS Home View - Selected worker binding.
    ///
    /// Binds the Workers menu's picker to the store, so picking a Worker
    /// switches the sidebar to its links.
    ///
    /// - Since: 2.1.2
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
    /// - Since: 2.1.2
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
    /// - Since: 2.1.2
    ///
    private var selectedLink: DeploymentLink? {
        guard let selectedLinkID = self.selectedLinkID else {
            return nil;
        }

        return self.deploymentStore.links.first { link in link.id == selectedLinkID };
    }

    ///
    /// macOS Home View - Body.
    ///
    /// Splits the window into the links sidebar and the detail column, with
    /// the Workers menu, refresh, and settings in the toolbar. Picking another
    /// Worker clears the selected link and loads the new Worker's links.
    ///
    /// - Since: 2.1.2
    ///
    internal var body: some View {
        NavigationSplitView {
            self.sidebar
                .navigationSplitViewColumnWidth(min: 260, ideal: 300, max: 400);
        } detail: {
            self.detail;
        }
        .navigationTitle(self.deploymentStore.navigationTitle)
        .searchable(text: self.$searchText, placement: .sidebar, prompt: "Search Links")
        .toolbar {
            ToolbarItemGroup(placement: .primaryAction) {
                if !self.deploymentStore.isDemo {
                    self.workersMenu;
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
        .sheet(isPresented: self.$isShowingAddWorker) {
            MacOS_AddWorkerView(isFirstWorker: false)
                .environmentObject(self.deploymentStore);
        }
        .onChange(of: self.deploymentStore.selectedWorkerID) {
            self.selectedLinkID = nil;
        }
        .task(id: self.deploymentStore.selectedWorkerID) {
            await self.deploymentStore.refreshIfNeeded();
        };
    }

    ///
    /// macOS Home View - Workers menu.
    ///
    /// Picker of the added Workers, checked on the one showing, followed by
    /// Add Worker.
    ///
    /// - Since: 2.1.2
    ///
    private var workersMenu: some View {
        Menu {
            Picker("Worker", selection: self.selectedWorkerBinding) {
                ForEach(self.deploymentStore.workers) { worker in
                    Text(verbatim: worker.deploymentHost)
                        .tag(worker.id);
                }
            }
            .pickerStyle(.inline)
            .labelsHidden();

            Divider();

            Button("Add Worker…") {
                self.isShowingAddWorker = true;
            };
        } label: {
            Label("Workers", systemImage: "server.rack");
        }
        .help("Workers");
    }

    ///
    /// macOS Home View - Sidebar.
    ///
    /// Selectable list of links under a refresh banner when the last refresh
    /// failed, with the demo banner pinned to the bottom during the demo.
    ///
    /// - Since: 2.1.2
    ///
    private var sidebar: some View {
        List(selection: self.$selectedLinkID) {
            if self.deploymentStore.hasLoadedLinks, let refreshIssue = self.deploymentStore.refreshIssue {
                Section {
                    RefreshIssueBanner(message: refreshIssue) {
                        Task {
                            await self.deploymentStore.refresh();
                        };
                    };
                }
            }

            if !self.visibleLinks.isEmpty {
                Section {
                    ForEach(self.visibleLinks) { link in
                        LinkRowView(link: link)
                            .contextMenu {
                                LinkContextMenuItems(link: link);
                            };
                    }
                } header: {
                    Text(verbatim: self.deploymentStore.linkCountLabel);
                }
            }
        }
        .listStyle(.sidebar)
        .overlay {
            LinksPlaceholderView(searchText: self.searchText, visibleLinkCount: self.visibleLinks.count);
        }
        .safeAreaInset(edge: .bottom) {
            if self.deploymentStore.isDemo {
                DemoModeBanner {
                    self.deploymentStore.exitDemo();
                }
                .padding(.horizontal, 12)
                .padding(.vertical, 8)
                .background(.bar);
            }
        };
    }

    ///
    /// macOS Home View - Detail.
    ///
    /// Shows the selected link's details, or a prompt to pick one from the
    /// sidebar when nothing is selected.
    ///
    /// - Since: 2.1.2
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
