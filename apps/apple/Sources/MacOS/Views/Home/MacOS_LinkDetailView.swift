import SwiftUI;

///
/// macOS Link Detail View.
///
/// Detail column for the selected short link: the shared hero card and
/// labeled card, centered in a readable column.
///
/// - Since: 2.2.0
///
internal struct MacOS_LinkDetailView: View {
    ///
    /// macOS Link Detail View - Link.
    ///
    /// Link selected in the sidebar, passed in by the home view whenever the
    /// detail column redraws.
    ///
    /// - Since: 2.2.0
    ///
    internal let link: DeploymentLink;

    ///
    /// macOS Link Detail View - Body.
    ///
    /// Scrolls the cards on the page background, rebuilt per link so a copy
    /// confirmation never carries over to the next selection.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        ScrollView {
            LinkDetailSections(
                link: self.link,
                actionButtonSize: 30,
                rescanButtonTitle: MacOS_AccessKeyRescan.buttonTitle,
                isRescanAvailable: MacOS_AccessKeyRescan.isAvailable
            ) { brandedURL in
                MacOS_ShareButton(url: brandedURL) {
                    Label("Share", systemImage: "square.and.arrow.up");
                };
            }
                .padding(24)
                .frame(maxWidth: 560)
                .frame(maxWidth: .infinity);
        }
        .background(BrandSurfaces.pageBackground)
        .navigationSubtitle(self.link.shortcode)
        .id(self.link.id);
    }
}
