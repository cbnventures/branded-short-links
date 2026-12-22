import SwiftUI;

///
/// Link Detail View.
///
/// Pushed screen for one short link: the hero card with its copy, share,
/// and open actions over the labeled destination, redirect, and Worker
/// card. The back button names the Worker.
///
/// - Since: 2.2.0
///
internal struct iOS_LinkDetailView: View {
    ///
    /// Link Detail View - Link.
    ///
    /// Link chosen in the list, passed in by the navigation stack when its
    /// row is tapped.
    ///
    /// - Since: 2.2.0
    ///
    internal let link: DeploymentLink;

    ///
    /// Link Detail View - Deployment store.
    ///
    /// Shared store holding the latest version of the link.
    ///
    /// - Since: UNRELEASED
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// Link Detail View - Purchase store.
    ///
    /// Shared store that says whether editing is unlocked.
    ///
    /// - Since: UNRELEASED
    ///
    @EnvironmentObject private var purchaseStore: PurchaseStore;

    ///
    /// Link Detail View - Router.
    ///
    /// The window's link editing router, behind Edit.
    ///
    /// - Since: UNRELEASED
    ///
    @Environment(\.linkEditingRouter) private var router;

    ///
    /// Link Detail View - Dismiss.
    ///
    /// Goes back to the list once the link is deleted.
    ///
    /// - Since: UNRELEASED
    ///
    @Environment(\.dismiss) private var dismiss;

    ///
    /// Link Detail View - Uses regular layout.
    ///
    /// Whether the detail sits in the iPad split view, where the selection
    /// handles a deleted link instead of going back.
    ///
    /// - Since: UNRELEASED
    ///
    @Environment(\.usesRegularLayout) private var usesRegularLayout;

    ///
    /// Link Detail View - Current link.
    ///
    /// The latest version of the link after an edit, or the one passed in.
    ///
    /// - Since: UNRELEASED
    ///
    private var currentLink: DeploymentLink {
        return self.deploymentStore.link(withID: self.link.id) ?? self.link;
    }

    ///
    /// Link Detail View - Body.
    ///
    /// Scrolls the shared detail cards on the page background with an
    /// untitled inline navigation bar, since the hero card names the link.
    /// Editors and Admins get Edit in the navigation bar.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        let currentLink = self.currentLink;

        ScrollView {
            LinkDetailSections(
                link: currentLink,
                actionButtonSize: 44,
                rescanButtonTitle: iOS_AccessKeyRescan.buttonTitle,
                isRescanAvailable: iOS_AccessKeyRescan.isAvailable
            ) { brandedURL in
                iOS_ShareButton(url: brandedURL) {
                    Label("Share", systemImage: "square.and.arrow.up");
                };
            }
                .padding(.horizontal, 16)
                .padding(.top, 8)
                .padding(.bottom, 24)
                .frame(maxWidth: 640)
                .frame(maxWidth: .infinity);
        }
        .background(BrandSurfaces.pageBackground.ignoresSafeArea())
        .navigationTitle("")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            if self.deploymentStore.canEditLinks, currentLink.isEditable, let router = self.router {
                ToolbarItem(placement: .primaryAction) {
                    Button("Edit") {
                        router.edit(currentLink, isUnlocked: EditingGate.isUnlocked(isPurchased: self.purchaseStore.isUnlocked, isDemo: self.deploymentStore.isDemo), sessionID: self.deploymentStore.sessionID);
                    }
                    .accessibilityIdentifier("link_detail_edit");
                }
            }
        }
        .onChange(of: self.deploymentStore.links) {
            guard !self.usesRegularLayout else {
                return;
            }

            if self.deploymentStore.hasLoadedLinks && self.deploymentStore.link(withID: self.link.id) == nil {
                self.dismiss();
            }
        };
    }
}
