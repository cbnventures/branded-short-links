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
    /// Link Detail View - Body.
    ///
    /// Scrolls the shared detail cards on the page background with an
    /// untitled inline navigation bar, since the hero card names the link.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        ScrollView {
            LinkDetailSections(link: self.link)
                .padding(.horizontal, 16)
                .padding(.top, 8)
                .padding(.bottom, 24)
                .frame(maxWidth: 640)
                .frame(maxWidth: .infinity);
        }
        .background(BrandSurfaces.pageBackground.ignoresSafeArea())
        .navigationTitle("")
        .navigationBarTitleDisplayMode(.inline);
    }
}
