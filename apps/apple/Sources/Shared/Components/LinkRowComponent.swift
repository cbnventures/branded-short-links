import SwiftUI;

///
/// Link Row View.
///
/// One row of the links list: the path and its redirect status badge over
/// the destination, with a Copy button on the trailing side. Used by the
/// iPhone list, the iPad sidebar, and the macOS sidebar.
///
/// - Since: 2.2.0
///
internal struct LinkRowView: View {
    ///
    /// Link Row View - Link.
    ///
    /// Link the row describes. Its values are drawn verbatim because they
    /// come from the deployment's config, not from localized copy.
    ///
    /// - Since: 2.2.0
    ///
    internal let link: DeploymentLink;

    ///
    /// Link Row View - Is copied.
    ///
    /// Whether this link was just copied, which turns the Copy button into a
    /// lime checkmark.
    ///
    /// - Since: 2.2.0
    ///
    internal let isCopied: Bool;

    ///
    /// Link Row View - Is selected.
    ///
    /// Whether the row is selected in the iPad split sidebar, which gives the
    /// status badge and Copy button higher-contrast opaque backings.
    ///
    /// - Since: UNRELEASED
    ///
    internal var isSelected: Bool = false;

    ///
    /// Link Row View - Copy button side.
    ///
    /// Side length of the trailing Copy button (42 points on iOS, 30 points
    /// on macOS).
    ///
    /// - Since: UNRELEASED
    ///
    internal let copyButtonSide: CGFloat;

    ///
    /// Link Row View - On copy.
    ///
    /// Action run by the Copy button, which copies the full short link.
    ///
    /// - Since: 2.2.0
    ///
    internal let onCopy: () -> Void;

    ///
    /// Link Row View - On open.
    ///
    /// Action run by tapping the row's texts, which opens the link's detail
    /// on iOS. Nil on macOS, where the list selection does that.
    ///
    /// - Since: 2.2.0
    ///
    internal var onOpen: (() -> Void)? = nil;

    ///
    /// Link Row View - Body.
    ///
    /// Places the texts beside the Copy button, wrapping the texts in a
    /// plain button when the row opens the detail itself.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        HStack(spacing: 12) {
            if let onOpen = self.onOpen {
                Button(action: onOpen) {
                    self.texts
                        .contentShape(Rectangle());
                }
                .buttonStyle(.plain)
                .accessibilityHint("Shows details");
            } else {
                self.texts;
            }

            LinkCopyButton(isCopied: self.isCopied, isSelected: self.isSelected, side: self.copyButtonSide, action: self.onCopy);
        };
    }

    ///
    /// Link Row View - Texts.
    ///
    /// Path and badge on the first line, destination on the second,
    /// truncating long values in the middle. VoiceOver still reads the full
    /// short link in place of the path.
    ///
    /// - Since: 2.2.0
    ///
    private var texts: some View {
        VStack(alignment: .leading, spacing: 3) {
            HStack(alignment: .center, spacing: 8) {
                Text(verbatim: self.link.displayTitle)
                    .font(.body.weight(.semibold))
                    .foregroundStyle(.primary)
                    .lineLimit(1)
                    .truncationMode(.middle)
                    .accessibilityLabel(Text(verbatim: self.link.displayBrandedURL));

                RedirectStatusBadge(httpResponse: self.link.httpResponse, isSelected: self.isSelected)
                    .fixedSize();
            }

            Text(verbatim: self.link.displayRedirectURL)
                .font(.subheadline)
                .foregroundStyle(.secondary)
                .lineLimit(1)
                .truncationMode(.middle);
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .accessibilityElement(children: .combine);
    }
}

///
/// Link Copy Button.
///
/// Rounded-square button on a link row: a tonal lime copy symbol that turns
/// into a filled lime checkmark with dark ink while the copy is confirmed.
///
/// - Since: 2.2.0
///
internal struct LinkCopyButton: View {
    ///
    /// Link Copy Button - Is copied.
    ///
    /// Whether to show the checkmark instead of the copy symbol.
    ///
    /// - Since: 2.2.0
    ///
    internal let isCopied: Bool;

    ///
    /// Link Copy Button - Is selected.
    ///
    /// Whether the parent row is selected on iPad, switching the idle tile
    /// backing to the opaque card surface so it stays legible on the lime
    /// selection fill.
    ///
    /// - Since: UNRELEASED
    ///
    internal var isSelected: Bool = false;

    ///
    /// Link Copy Button - Side.
    ///
    /// Side length: 42 points on iOS for a comfortable tap target and 30
    /// points in the denser macOS sidebar.
    ///
    /// - Since: 2.2.0
    ///
    internal let side: CGFloat;

    ///
    /// Link Copy Button - Action.
    ///
    /// Copies the short link.
    ///
    /// - Since: 2.2.0
    ///
    internal let action: () -> Void;

    ///
    /// Link Copy Button - Body.
    ///
    /// Draws the symbol on the rounded square, swapping fill and symbol when
    /// copied.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        let symbolName = (self.isCopied) ? "checkmark" : "doc.on.doc";
        let symbolColor = (self.isCopied) ? BrandPalette.ink : BrandPalette.accent;
        let fillColor = (self.isCopied) ? BrandPalette.lime : ((self.isSelected) ? BrandSurfaces.cardBackground : BrandPalette.tonalFill);
        let accessibilityTitle: LocalizedStringKey = (self.isCopied) ? "Copied" : "Copy Short Link";

        let tile = Image(systemName: symbolName)
            .font(.system(size: self.side * 0.4, weight: .semibold))
            .foregroundStyle(symbolColor)
            .frame(width: self.side, height: self.side)
            .background(
                RoundedRectangle(cornerRadius: self.side * 0.29, style: .continuous)
                    .fill(fillColor)
            )
            .contentShape(RoundedRectangle(cornerRadius: self.side * 0.29, style: .continuous))
            .contentTransition(.symbolEffect(.replace));

        return Button(action: self.action) {
            tile;
        }
        .buttonStyle(.borderless)
        .animation(.easeOut(duration: 0.15), value: self.isCopied)
        .accessibilityLabel(accessibilityTitle)
        .help("Copy Short Link");
    }
}

///
/// Redirect Status Badge.
///
/// Small monospaced badge showing a link's redirect status code: lime for
/// permanent redirects (301, 308) and amber for temporary ones.
///
/// - Since: 2.2.0
///
internal struct RedirectStatusBadge: View {
    ///
    /// Redirect Status Badge - HTTP response.
    ///
    /// Redirect status code to show, such as 301 or 302, exactly as the link
    /// is configured on the deployment.
    ///
    /// - Since: 2.2.0
    ///
    internal let httpResponse: Int;

    ///
    /// Redirect Status Badge - Is selected.
    ///
    /// Whether the badge sits on a selected sidebar row, giving it an opaque
    /// neutral backing so amber and lime badges stay crisp over the selection
    /// fill.
    ///
    /// - Since: UNRELEASED
    ///
    internal var isSelected: Bool = false;

    ///
    /// Redirect Status Badge - Status code label.
    ///
    /// Status code as plain digits, kept out of localization so it never
    /// picks up grouping separators.
    ///
    /// - Since: 2.2.0
    ///
    private var statusCodeLabel: String {
        return String(self.httpResponse);
    }

    ///
    /// Redirect Status Badge - Body.
    ///
    /// Draws the code in small monospaced digits on a tinted rounded
    /// rectangle, read by VoiceOver as, for example, "301, permanent
    /// redirect".
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        let isPermanent = DeploymentLink.isPermanentRedirect(httpResponse: self.httpResponse);
        let textColor = (isPermanent) ? BrandPalette.accent : BrandPalette.amber;
        let fillColor = (self.isSelected) ? BrandSurfaces.cardBackground : ((isPermanent) ? BrandPalette.tonalFill : BrandPalette.amberFill);
        let permanenceLabel = DeploymentLink.redirectPermanenceTitle(httpResponse: self.httpResponse).lowercased();
        let accessibilityText = "\(self.statusCodeLabel), \(permanenceLabel) redirect";

        return Text(verbatim: self.statusCodeLabel)
            .font(.caption2.monospaced().weight(.semibold))
            .foregroundStyle(textColor)
            .padding(.horizontal, 6)
            .padding(.vertical, 2)
            .background(
                RoundedRectangle(cornerRadius: 6, style: .continuous)
                    .fill(fillColor)
            )
            .accessibilityLabel(Text(verbatim: accessibilityText));
    }
}

///
/// Link Context Menu Items.
///
/// Copy, share, and open actions for a link, shown when a row is long
/// pressed on iOS or secondary clicked on macOS.
///
/// - Since: 2.2.0
///
internal struct LinkContextMenuItems<ShareItem: View>: View {
    ///
    /// Link Context Menu Items - Deployment store.
    ///
    /// Read to leave out Open Short Link during the demo, whose example.com
    /// links do not redirect anywhere.
    ///
    /// - Since: 2.2.0
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// Link Context Menu Items - Open URL.
    ///
    /// System action that opens the short link or its destination in the
    /// person's default browser.
    ///
    /// - Since: 2.2.0
    ///
    @Environment(\.openURL) private var openURL;

    ///
    /// Link Context Menu Items - Link.
    ///
    /// Link the menu acts on, supplied by the list row that was long pressed
    /// or secondary clicked.
    ///
    /// - Since: 2.2.0
    ///
    internal let link: DeploymentLink;

    ///
    /// Link Context Menu Items - On copy short link.
    ///
    /// Copies the short link with the list's confirmation, or nil to copy it
    /// without one.
    ///
    /// - Since: 2.2.0
    ///
    internal var onCopyShortLink: (() -> Void)? = nil;

    ///
    /// Link Context Menu Items - Share item.
    ///
    /// Platform-native share menu item for the link's branded URL.
    ///
    /// - Since: UNRELEASED
    ///
    @ViewBuilder internal let shareItem: (URL) -> ShareItem;

    ///
    /// Link Context Menu Items - Body.
    ///
    /// Lists the copy and share actions first, then the open actions after a
    /// divider, skipping any URL that cannot be parsed.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        Button {
            if let onCopyShortLink = self.onCopyShortLink {
                onCopyShortLink();
            } else {
                PlatformClipboard.copy(self.link.brandedURL);
            }
        } label: {
            Label("Copy Short Link", systemImage: "doc.on.doc");
        }

        Button {
            PlatformClipboard.copy(self.link.redirectURL);
        } label: {
            Label("Copy Destination", systemImage: "doc.on.clipboard");
        }

        if let brandedURL = self.link.openableBrandedURL {
            self.shareItem(brandedURL);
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
