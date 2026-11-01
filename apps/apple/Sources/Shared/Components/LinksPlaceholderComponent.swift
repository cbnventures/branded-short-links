import SwiftUI;

///
/// Links Placeholder View.
///
/// Fills an empty links list with the right state: loading, a failed first
/// load, a Worker with no links, or a search with no matches.
///
/// - Since: 2.1.2
///
internal struct LinksPlaceholderView: View {
    ///
    /// Links Placeholder View - Deployment store.
    ///
    /// Source of the load state, the refresh issue, and the actions the
    /// failed-load state offers.
    ///
    /// - Since: 2.1.2
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// Links Placeholder View - Search text.
    ///
    /// Current search, echoed back in the no-results state so the person
    /// sees what matched nothing.
    ///
    /// - Since: 2.1.2
    ///
    internal let searchText: String;

    ///
    /// Links Placeholder View - Visible link count.
    ///
    /// Number of links left after the search filter, which tells an empty
    /// deployment apart from a search with no matches.
    ///
    /// - Since: 2.1.2
    ///
    internal let visibleLinkCount: Int;

    ///
    /// Links Placeholder View - Body.
    ///
    /// Picks one placeholder, or nothing at all when links are on screen,
    /// so it can sit in an overlay above the list.
    ///
    /// - Since: 2.1.2
    ///
    internal var body: some View {
        if !self.deploymentStore.hasLoadedLinks {
            if let refreshIssue = self.deploymentStore.refreshIssue {
                ContentUnavailableView {
                    Label("Couldn't Load Links", systemImage: "exclamationmark.triangle");
                } description: {
                    Text(verbatim: refreshIssue);
                } actions: {
                    Button("Try Again") {
                        Task {
                            await self.deploymentStore.refresh();
                        };
                    }
                    .buttonStyle(.borderedProminent);

                    if let selectedWorkerID = self.deploymentStore.selectedWorkerID {
                        Button("Remove Worker", role: .destructive) {
                            self.deploymentStore.removeWorker(selectedWorkerID);
                        };
                    }
                }
            } else {
                ProgressView("Loading Links…");
            }
        } else if self.deploymentStore.links.isEmpty {
            ContentUnavailableView(
                "No Links Yet",
                systemImage: "link",
                description: Text("This Worker doesn't have any short links. Add one with the CLI, then redeploy.")
            );
        } else if self.visibleLinkCount == 0 {
            ContentUnavailableView.search(text: self.searchText);
        }
    }
}
