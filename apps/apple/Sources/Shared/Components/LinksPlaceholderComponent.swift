import SwiftUI;

///
/// Links Placeholder View.
///
/// Fills an empty links list with the right state: loading, a failed first
/// load, a Worker with no links, or a search with no matches. Each state
/// carries the mark tile, short copy, and its next step.
///
/// - Since: 2.2.0
///
internal struct LinksPlaceholderView: View {
    ///
    /// Links Placeholder View - Deployment store.
    ///
    /// Source of the load state, the refresh issue, and the actions the
    /// failed-load state offers.
    ///
    /// - Since: 2.2.0
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// Links Placeholder View - Search text.
    ///
    /// Current search, echoed back in the no-results state so the person
    /// sees what matched nothing.
    ///
    /// - Since: 2.2.0
    ///
    internal let searchText: String;

    ///
    /// Links Placeholder View - Visible link count.
    ///
    /// Number of links left after the search filter, which tells an empty
    /// deployment apart from a search with no matches.
    ///
    /// - Since: 2.2.0
    ///
    internal let visibleLinkCount: Int;

    ///
    /// Links Placeholder View - On clear search.
    ///
    /// Empties the search field from the no-results state.
    ///
    /// - Since: 2.2.0
    ///
    internal let onClearSearch: () -> Void;

    ///
    /// Links Placeholder View - Worker pending removal.
    ///
    /// Worker the failed-load state asked to remove, held while the
    /// confirmation is on screen.
    ///
    /// - Since: 2.2.2
    ///
    @State private var workerPendingRemoval: DeploymentCredentials? = nil;

    ///
    /// Links Placeholder View - Removal confirmation title.
    ///
    /// Question the confirmation asks, naming the Worker the person is about
    /// to remove.
    ///
    /// - Since: 2.2.2
    ///
    private var removalConfirmationTitle: String {
        guard let workerPendingRemoval = self.workerPendingRemoval else {
            return "Remove Worker?";
        }

        return "Remove \(workerPendingRemoval.deploymentHost)?";
    }

    ///
    /// Links Placeholder View - Removal confirmation binding.
    ///
    /// Presents the removal confirmation while a Worker is pending and clears
    /// it when the confirmation closes.
    ///
    /// - Since: 2.2.2
    ///
    private var removalConfirmationBinding: Binding<Bool> {
        return Binding(
            get: {
                return self.workerPendingRemoval != nil;
            },
            set: { isPresented in
                if !isPresented {
                    self.workerPendingRemoval = nil;
                }
            }
        );
    }

    ///
    /// Links Placeholder View - Body.
    ///
    /// Picks one placeholder, or nothing at all when links are on screen,
    /// so it can sit in an overlay above the list.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        if !self.deploymentStore.hasLoadedLinks {
            if let refreshIssue = self.deploymentStore.refreshIssue {
                LinksPlaceholderLayout(title: "Couldn't Load Links", message: refreshIssue) {
                    Button("Try Again") {
                        self.refresh();
                    }
                    .buttonStyle(BrandPrimaryButtonStyle());

                    if let selectedWorker = self.deploymentStore.selectedWorker {
                        Button("Remove Worker", role: .destructive) {
                            self.workerPendingRemoval = selectedWorker;
                        }
                        .buttonStyle(.borderless)
                        .font(.subheadline.weight(.medium));
                    }
                }
                .confirmationDialog(self.removalConfirmationTitle, isPresented: self.removalConfirmationBinding, titleVisibility: .visible, presenting: self.workerPendingRemoval) { worker in
                    Button("Remove Worker", role: .destructive) {
                        self.deploymentStore.removeWorker(worker.id);
                    };

                    Button("Cancel", role: .cancel) {};
                } message: { _ in
                    #if os(macOS)
                    Text("Its access key is removed from all your Apple devices through iCloud Keychain. You'll need it to add this Worker again.");
                    #else
                    Text("Its access key will be deleted from iCloud Keychain on all your Apple devices. Your Worker and short links won't be affected.");
                    #endif
                };
            } else {
                ProgressView("Loading Links…");
            }
        } else if self.deploymentStore.links.isEmpty {
            LinksPlaceholderLayout(title: "No Links Yet", message: "This Worker doesn't have any short links. Add one with the CLI, then redeploy.") {
                #if os(macOS)
                Button {
                    self.refresh();
                } label: {
                    Label("Refresh", systemImage: "arrow.clockwise");
                }
                .buttonStyle(BrandTonalButtonStyle());
                #endif
            };
        } else if self.visibleLinkCount == 0 {
            let trimmedSearchText = self.searchText.trimmingCharacters(in: .whitespacesAndNewlines);
            let noResultsMessage = "Nothing matches “\(trimmedSearchText)”. Try another shortcode or destination.";

            LinksPlaceholderLayout(title: "No Results", message: noResultsMessage) {
                Button {
                    self.onClearSearch();
                } label: {
                    Label("Clear Search", systemImage: "xmark");
                }
                .buttonStyle(BrandTonalButtonStyle());
            };
        }
    }

    ///
    /// Links Placeholder View - Refresh.
    ///
    /// Asks the store to load the links again.
    ///
    /// - Since: 2.2.0
    ///
    private func refresh() {
        Task {
            await self.deploymentStore.refresh();
        };
    }
}

///
/// Links Placeholder Layout.
///
/// Centered mark tile, title, message, and actions shared by the
/// placeholder states and the iPad's empty detail column.
///
/// - Since: 2.2.0
///
internal struct LinksPlaceholderLayout<Actions: View>: View {
    ///
    /// Links Placeholder Layout - Title.
    ///
    /// Bold headline.
    ///
    /// - Since: 2.2.0
    ///
    internal let title: LocalizedStringKey;

    ///
    /// Links Placeholder Layout - Message.
    ///
    /// Explanation under the headline, drawn verbatim because it can come
    /// from a request error or the search text.
    ///
    /// - Since: 2.2.0
    ///
    internal let message: String;

    ///
    /// Links Placeholder Layout - Actions.
    ///
    /// Buttons under the message.
    ///
    /// - Since: 2.2.0
    ///
    @ViewBuilder internal let actions: () -> Actions;

    ///
    /// Links Placeholder Layout - Body.
    ///
    /// Stacks the tile, texts, and actions in a narrow centered column.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        VStack(spacing: 12) {
            BrandMarkView(size: 56)
                .padding(.bottom, 4);

            Text(self.title)
                .font(.title3.bold());

            Text(verbatim: self.message)
                .font(.subheadline)
                .foregroundStyle(.secondary)
                .multilineTextAlignment(.center)
                .fixedSize(horizontal: false, vertical: true);

            VStack(spacing: 10) {
                self.actions();
            }
            .frame(maxWidth: 240)
            .padding(.top, 6);
        }
        .padding(.horizontal, 32)
        .frame(maxWidth: 420);
    }
}
