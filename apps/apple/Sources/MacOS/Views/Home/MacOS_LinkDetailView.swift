import SwiftUI;

///
/// macOS Link Detail View.
///
/// Detail column for the selected short link, showing the shared detail
/// sections in a grouped form.
///
/// - Since: 2.1.2
///
internal struct MacOS_LinkDetailView: View {
    ///
    /// macOS Link Detail View - Link.
    ///
    /// Link selected in the sidebar, passed in by the home view whenever the
    /// detail column redraws.
    ///
    /// - Since: 2.1.2
    ///
    internal let link: DeploymentLink;

    ///
    /// macOS Link Detail View - Body.
    ///
    /// Shows the link's sections, rebuilt per link so a copy confirmation
    /// never carries over to the next selection.
    ///
    /// - Since: 2.1.2
    ///
    internal var body: some View {
        Form {
            LinkDetailSections(link: self.link);
        }
        .formStyle(.grouped)
        .navigationSubtitle(self.link.shortcode)
        .id(self.link.id);
    }
}
