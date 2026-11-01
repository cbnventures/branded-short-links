import SwiftUI;

///
/// Link Detail View.
///
/// Pushed screen for one short link, showing the shared detail sections in
/// a grouped list with a share button in the navigation bar.
///
/// - Since: 2.1.2
///
internal struct iOS_LinkDetailView: View {
    ///
    /// Link Detail View - Link.
    ///
    /// Link chosen in the list, passed in by the navigation stack when its
    /// row is tapped.
    ///
    /// - Since: 2.1.2
    ///
    internal let link: DeploymentLink;

    ///
    /// Link Detail View - Body.
    ///
    /// Shows the link's sections under its shortcode, with the branded URL
    /// offered to the system share sheet from the toolbar.
    ///
    /// - Since: 2.1.2
    ///
    internal var body: some View {
        List {
            LinkDetailSections(link: self.link);
        }
        .listStyle(.insetGrouped)
        .navigationTitle(self.link.shortcode)
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            if let brandedURL = self.link.openableBrandedURL {
                ToolbarItem(placement: .primaryAction) {
                    ShareLink(item: brandedURL);
                }
            }
        };
    }
}
