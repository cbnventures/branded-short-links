import SwiftUI;

///
/// Home View.
///
/// Searchable list of the shown Worker's short links in a navigation stack,
/// with pull-to-refresh, a settings button at the leading edge, and a
/// Workers menu at the trailing edge.
///
/// - Since: 2.1.2
///
internal struct iOS_HomeView: View {
    ///
    /// Home View - Deployment store.
    ///
    /// Shared store that supplies the links, refresh state, and demo flag
    /// the list draws from.
    ///
    /// - Since: 2.1.2
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// Home View - Search text.
    ///
    /// Text typed into the search field, matched against each link's
    /// shortcode and destination.
    ///
    /// - Since: 2.1.2
    ///
    @State private var searchText: String = "";

    ///
    /// Home View - Is showing settings.
    ///
    /// Whether the settings sheet is open, toggled by the gear button in
    /// the navigation bar.
    ///
    /// - Since: 2.1.2
    ///
    @State private var isShowingSettings: Bool = false;

    ///
    /// Home View - Is showing add worker.
    ///
    /// Whether the Add Worker sheet is open, toggled by Add Worker in the
    /// Workers menu.
    ///
    /// - Since: 2.1.2
    ///
    @State private var isShowingAddWorker: Bool = false;

    ///
    /// Home View - Selected worker binding.
    ///
    /// Binds the Workers menu's picker to the store, so picking a Worker
    /// switches the list to its links.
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
    /// Home View - Visible links.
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
    /// Home View - Body.
    ///
    /// Wraps the list in a navigation stack that pushes link details and
    /// presents settings and Add Worker as sheets. Picking another Worker
    /// loads its links.
    ///
    /// - Since: 2.1.2
    ///
    internal var body: some View {
        NavigationStack {
            self.linksList
                .navigationTitle(self.deploymentStore.navigationTitle)
                .searchable(text: self.$searchText, prompt: "Search Links")
                .refreshable {
                    await self.deploymentStore.refresh();
                }
                .navigationDestination(for: DeploymentLink.self) { link in
                    iOS_LinkDetailView(link: link);
                }
                .toolbar {
                    ToolbarItem(placement: .topBarLeading) {
                        Button {
                            self.isShowingSettings = true;
                        } label: {
                            Image(systemName: "gearshape");
                        }
                        .accessibilityLabel("Settings");
                    }

                    if !self.deploymentStore.isDemo {
                        ToolbarItem(placement: .topBarTrailing) {
                            self.workersMenu;
                        }
                    }
                }
                .sheet(isPresented: self.$isShowingSettings) {
                    NavigationStack {
                        iOS_SettingsView();
                    };
                }
                .sheet(isPresented: self.$isShowingAddWorker) {
                    iOS_AddWorkerView(isFirstWorker: false)
                        .environmentObject(self.deploymentStore);
                }
                .task(id: self.deploymentStore.selectedWorkerID) {
                    await self.deploymentStore.refreshIfNeeded();
                };
        }
    }

    ///
    /// Home View - Workers menu.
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
            };

            Divider();

            Button {
                self.isShowingAddWorker = true;
            } label: {
                Label("Add Worker", systemImage: "plus");
            };
        } label: {
            Image(systemName: "server.rack");
        }
        .accessibilityLabel("Workers");
    }

    ///
    /// Home View - Links list.
    ///
    /// Demo banner, refresh problem, and the links themselves, with the
    /// empty, loading, and no-results states drawn on top.
    ///
    /// - Since: 2.1.2
    ///
    private var linksList: some View {
        List {
            if self.deploymentStore.isDemo {
                Section {
                    DemoModeBanner {
                        self.deploymentStore.exitDemo();
                    };
                }
            }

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
                        NavigationLink(value: link) {
                            LinkRowView(link: link);
                        }
                        .contextMenu {
                            LinkContextMenuItems(link: link);
                        };
                    }
                } header: {
                    Text(verbatim: self.deploymentStore.linkCountLabel);
                } footer: {
                    if let lastUpdatedLabel = self.deploymentStore.lastUpdatedLabel {
                        Text(verbatim: lastUpdatedLabel);
                    }
                }
            }
        }
        .listStyle(.insetGrouped)
        .overlay {
            LinksPlaceholderView(searchText: self.searchText, visibleLinkCount: self.visibleLinks.count);
        };
    }
}
