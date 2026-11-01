import SwiftUI;

///
/// Link Row View.
///
/// One row of the links list: the shortcode, its redirect status code, and
/// the destination it points to, used by the iOS list and the macOS sidebar.
///
/// - Since: 2.1.2
///
internal struct LinkRowView: View {
    ///
    /// Link Row View - Link.
    ///
    /// Link the row describes. Its values are drawn verbatim because they
    /// come from the deployment's config, not from localized copy.
    ///
    /// - Since: 2.1.2
    ///
    internal let link: DeploymentLink;

    ///
    /// Link Row View - Body.
    ///
    /// Stacks the shortcode and status badge over the shortened destination,
    /// truncating long values in the middle.
    ///
    /// - Since: 2.1.2
    ///
    internal var body: some View {
        VStack(alignment: .leading, spacing: 3) {
            HStack(alignment: .firstTextBaseline, spacing: 8) {
                Text(verbatim: self.link.shortcode)
                    .font(.body.weight(.semibold))
                    .lineLimit(1)
                    .truncationMode(.middle);

                Spacer(minLength: 4);

                RedirectStatusBadge(httpResponse: self.link.httpResponse);
            }

            Text(verbatim: self.link.displayRedirectURL)
                .font(.subheadline)
                .foregroundStyle(.secondary)
                .lineLimit(1)
                .truncationMode(.middle);
        }
        .padding(.vertical, 2)
        .accessibilityElement(children: .combine);
    }
}

///
/// Redirect Status Badge.
///
/// Small capsule showing a link's redirect status code, so permanent and
/// temporary redirects can be told apart while scanning the list.
///
/// - Since: 2.1.2
///
internal struct RedirectStatusBadge: View {
    ///
    /// Redirect Status Badge - HTTP response.
    ///
    /// Redirect status code to show, such as 301 or 302, exactly as the link
    /// is configured on the deployment.
    ///
    /// - Since: 2.1.2
    ///
    internal let httpResponse: Int;

    ///
    /// Redirect Status Badge - Status code label.
    ///
    /// Status code as plain digits, kept out of localization so it never
    /// picks up grouping separators.
    ///
    /// - Since: 2.1.2
    ///
    private var statusCodeLabel: String {
        return String(self.httpResponse);
    }

    ///
    /// Redirect Status Badge - Body.
    ///
    /// Draws the code in small monospaced digits on a tinted capsule that
    /// reads as metadata rather than a control.
    ///
    /// - Since: 2.1.2
    ///
    internal var body: some View {
        Text(verbatim: self.statusCodeLabel)
            .font(.caption2.weight(.semibold).monospacedDigit())
            .foregroundStyle(.secondary)
            .padding(.horizontal, 6)
            .padding(.vertical, 2)
            .background(Color.secondary.opacity(0.12), in: Capsule())
            .accessibilityLabel("Status \(self.statusCodeLabel)");
    }
}

///
/// Link Context Menu Items.
///
/// Copy, share, and open actions for a link, shown when a row is long
/// pressed on iOS or secondary clicked on macOS.
///
/// - Since: 2.1.2
///
internal struct LinkContextMenuItems: View {
    ///
    /// Link Context Menu Items - Deployment store.
    ///
    /// Read to leave out Open Short Link during the demo, whose example.com
    /// links do not redirect anywhere.
    ///
    /// - Since: 2.1.2
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// Link Context Menu Items - Open URL.
    ///
    /// System action that opens the short link or its destination in the
    /// person's default browser.
    ///
    /// - Since: 2.1.2
    ///
    @Environment(\.openURL) private var openURL;

    ///
    /// Link Context Menu Items - Link.
    ///
    /// Link the menu acts on, supplied by the list row that was long pressed
    /// or secondary clicked.
    ///
    /// - Since: 2.1.2
    ///
    internal let link: DeploymentLink;

    ///
    /// Link Context Menu Items - Body.
    ///
    /// Lists the copy and share actions first, then the open actions after a
    /// divider, skipping any URL that cannot be parsed.
    ///
    /// - Since: 2.1.2
    ///
    internal var body: some View {
        Button {
            PlatformClipboard.copy(self.link.brandedURL);
        } label: {
            Label("Copy Short Link", systemImage: "doc.on.doc");
        }

        Button {
            PlatformClipboard.copy(self.link.redirectURL);
        } label: {
            Label("Copy Destination", systemImage: "doc.on.clipboard");
        }

        if let brandedURL = self.link.openableBrandedURL {
            ShareLink(item: brandedURL) {
                Label("Share Short Link", systemImage: "square.and.arrow.up");
            }
        }

        Divider();

        if !self.deploymentStore.isDemo, let brandedURL = self.link.openableBrandedURL {
            Button {
                self.openURL(brandedURL);
            } label: {
                Label("Open Short Link", systemImage: "safari");
            }
        }

        if let redirectURL = self.link.openableRedirectURL {
            Button {
                self.openURL(redirectURL);
            } label: {
                Label("Open Destination", systemImage: "arrow.up.right.square");
            }
        }
    }
}
