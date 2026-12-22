import SwiftUI;

///
/// macOS Links Placeholder View.
///
/// Fills an empty links sidebar on macOS with the right state: loading, a
/// failed first load, a Worker with no links, or a search with no matches.
/// Each state carries the mark tile, short copy, and its next step.
///
/// - Since: 2.2.0
///
internal struct MacOS_LinksPlaceholderView: View {
    ///
    /// macOS Links Placeholder View - Deployment store.
    ///
    /// Source of the load state, the refresh issue, and the actions the
    /// failed-load state offers.
    ///
    /// - Since: 2.2.0
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// macOS Links Placeholder View - Purchase store.
    ///
    /// Shared store that says whether editing is unlocked.
    ///
    /// - Since: UNRELEASED
    ///
    @EnvironmentObject private var purchaseStore: PurchaseStore;

    ///
    /// macOS Links Placeholder View - Router.
    ///
    /// The window's link editing router, behind Add Link and the re-scan.
    ///
    /// - Since: UNRELEASED
    ///
    @Environment(\.linkEditingRouter) private var router;

    ///
    /// macOS Links Placeholder View - Search text.
    ///
    /// Current search, echoed back in the no-results state so the person
    /// sees what matched nothing.
    ///
    /// - Since: 2.2.0
    ///
    internal let searchText: String;

    ///
    /// macOS Links Placeholder View - Visible link count.
    ///
    /// Number of links left after the search filter, which tells an empty
    /// deployment apart from a search with no matches.
    ///
    /// - Since: 2.2.0
    ///
    internal let visibleLinkCount: Int;

    ///
    /// macOS Links Placeholder View - On clear search.
    ///
    /// Empties the search field from the no-results state.
    ///
    /// - Since: 2.2.0
    ///
    internal let onClearSearch: () -> Void;

    ///
    /// macOS Links Placeholder View - Worker pending removal.
    ///
    /// Worker the failed-load state asked to remove, held while the
    /// confirmation is on screen.
    ///
    /// - Since: 2.2.2
    ///
    @State private var workerPendingRemoval: DeploymentCredentials? = nil;

    ///
    /// macOS Links Placeholder View - Removal confirmation title.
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
    /// macOS Links Placeholder View - Removal confirmation binding.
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
    /// macOS Links Placeholder View - Body.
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
                    if self.deploymentStore.isKeyChanged, MacOS_AccessKeyRescan.isAvailable, let router = self.router {
                        Button {
                            router.isRescanRequested = true;
                        } label: {
                            Text(MacOS_AccessKeyRescan.buttonTitle);
                        }
                        .buttonStyle(BrandPrimaryButtonStyle());
                    } else {
                        Button("Try Again") {
                            self.refresh();
                        }
                        .buttonStyle(BrandPrimaryButtonStyle());
                    }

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
                    Text("Its access key is removed from all your Apple devices through iCloud Keychain. You'll need it to add this Worker again.");
                };
            } else {
                ProgressView("Loading Links…");
            }
        } else if self.deploymentStore.links.isEmpty {
            LinksPlaceholderLayout(title: "No Links Yet", message: "This Worker doesn't have any short links. \(self.deploymentStore.emptyLinksMessage)") {
                if self.deploymentStore.canEditLinks, let router = self.router {
                    Button {
                        router.newLink(isUnlocked: EditingGate.isUnlocked(isPurchased: self.purchaseStore.isUnlocked, isDemo: self.deploymentStore.isDemo), sessionID: self.deploymentStore.sessionID);
                    } label: {
                        Label("Add Link", systemImage: "plus");
                    }
                    .buttonStyle(BrandPrimaryButtonStyle());
                }

                Button {
                    self.refresh();
                } label: {
                    Label("Refresh", systemImage: "arrow.clockwise");
                }
                .buttonStyle(BrandTonalButtonStyle());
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
    /// macOS Links Placeholder View - Refresh.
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
