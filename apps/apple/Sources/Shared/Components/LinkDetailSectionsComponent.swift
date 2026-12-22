import SwiftUI;

///
/// Link Detail Sections.
///
/// Cards describing one link: a hero card with the shortcode, its status
/// badge, the full short link, and the copy, share, and open actions, then
/// a card of labeled rows for the destination, redirect, and Worker.
///
/// - Since: 2.2.0
///
internal struct LinkDetailSections<ShareButton: View>: View {
    ///
    /// Link Detail Sections - Deployment store.
    ///
    /// Read for the Worker's host and to disable opening the short link
    /// during the demo, whose example.com links do not redirect anywhere.
    ///
    /// - Since: 2.2.0
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// Link Detail Sections - Open URL.
    ///
    /// System action that opens the short link or the destination in the
    /// default browser.
    ///
    /// - Since: 2.2.0
    ///
    @Environment(\.openURL) private var openURL;

    ///
    /// Link Detail Sections - Copied value.
    ///
    /// Value copied most recently, which turns its Copy button into a brief
    /// "Copied" confirmation.
    ///
    /// - Since: 2.2.0
    ///
    @State private var copiedValue: String? = nil;

    ///
    /// Link Detail Sections - Copy count.
    ///
    /// Bumped on every copy to play the success haptic.
    ///
    /// - Since: 2.2.0
    ///
    @State private var copyCount: Int = 0;

    ///
    /// Link Detail Sections - Link.
    ///
    /// Link the cards describe, chosen from the list on iOS or the sidebar
    /// on macOS.
    ///
    /// - Since: 2.2.0
    ///
    internal let link: DeploymentLink;

    ///
    /// Link Detail Sections - Action button size.
    ///
    /// Square tap/click target size for the destination copy and open buttons
    /// (44 points on iOS, 30 points on macOS).
    ///
    /// - Since: UNRELEASED
    ///
    internal let actionButtonSize: CGFloat;

    ///
    /// Link Detail Sections - Rescan button title.
    ///
    /// Title for the key-changed action button, such as "Scan QR Code" on
    /// iPhone and iPad or "Paste Link" on macOS.
    ///
    /// - Since: UNRELEASED
    ///
    internal let rescanButtonTitle: LocalizedStringKey?;

    ///
    /// Link Detail Sections - Is rescan available.
    ///
    /// Whether the current device can run the re-scan flow.
    ///
    /// - Since: UNRELEASED
    ///
    internal let isRescanAvailable: Bool;

    ///
    /// Link Detail Sections - Share button.
    ///
    /// Platform-native share control for the link's branded URL.
    ///
    /// - Since: UNRELEASED
    ///
    @ViewBuilder internal let shareButton: (URL) -> ShareButton;

    ///
    /// Link Detail Sections - Router.
    ///
    /// The window's link editing router, which runs the re-scan.
    ///
    /// - Since: UNRELEASED
    ///
    @Environment(\.linkEditingRouter) private var router;

    ///
    /// Link Detail Sections - Rescan action.
    ///
    /// Starts Scan QR Code or Paste Link, or nil when the device can't.
    ///
    /// - Since: UNRELEASED
    ///
    private var rescanAction: (() -> Void)? {
        guard let router = self.router, self.isRescanAvailable else {
            return nil;
        }

        return {
            router.isRescanRequested = true;
        };
    }

    ///
    /// Link Detail Sections - Body.
    ///
    /// Stacks the key changed card when needed, the hero card, the Clicks
    /// card in Database mode, and the labeled card.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            if self.deploymentStore.isKeyChanged {
                KeyChangedBanner(actionTitle: self.rescanButtonTitle, onRescan: self.rescanAction);
            }

            self.heroCard;

            if self.deploymentStore.isDatabaseMode && self.link.databaseID != nil && self.deploymentStore.editingNotice == nil {
                LinkClicksCard(link: self.link);
            }

            self.infoCard;
        }
        .sensoryFeedback(.success, trigger: self.copyCount);
    }

    ///
    /// Link Detail Sections - Hero card.
    ///
    /// Shortcode and badge, the full short link, a lime Copy Short Link
    /// button, and tonal Share and Open buttons, on a card with a soft lime
    /// glow at the top.
    ///
    /// - Since: 2.2.0
    ///
    private var heroCard: some View {
        let isShortLinkCopied = self.copiedValue == self.link.brandedURL;
        let copyTitle: LocalizedStringKey = (isShortLinkCopied) ? "Copied" : "Copy Short Link";
        let copySymbol = (isShortLinkCopied) ? "checkmark" : "doc.on.doc";

        return VStack(alignment: .leading, spacing: 0) {
            HStack(alignment: .center, spacing: 10) {
                Text(verbatim: self.link.shortcode)
                    .font(.title.bold())
                    .lineLimit(2)
                    .textSelection(.enabled);

                RedirectStatusBadge(httpResponse: self.link.httpResponse)
                    .fixedSize();
            }

            Text(verbatim: self.link.brandedURL)
                .font(.callout.weight(.medium))
                .foregroundStyle(.secondary)
                .textSelection(.enabled)
                .padding(.top, 6);

            Button {
                self.copy(self.link.brandedURL);
            } label: {
                Label(copyTitle, systemImage: copySymbol)
                    .contentTransition(.symbolEffect(.replace));
            }
            .buttonStyle(BrandPrimaryButtonStyle())
            .shadow(color: BrandPalette.lime.opacity(0.3), radius: 14, y: 4)
            .padding(.top, 18);

            if let brandedURL = self.link.openableBrandedURL {
                HStack(spacing: 10) {
                    self.shareButton(brandedURL)
                        .buttonStyle(BrandTonalButtonStyle());

                    Button {
                        self.openURL(brandedURL);
                    } label: {
                        Label("Open", systemImage: "arrow.up.right.square");
                    }
                    .buttonStyle(BrandTonalButtonStyle())
                    .disabled(self.deploymentStore.isDemo)
                    .opacity(self.deploymentStore.isDemo ? 0.45 : 1);
                }
                .padding(.top, 10);
            }

            if self.deploymentStore.isDemo {
                Text("Demo short links use example.com, so they don't redirect anywhere.")
                    .font(.footnote)
                    .foregroundStyle(.secondary)
                    .fixedSize(horizontal: false, vertical: true)
                    .padding(.top, 12);
            }
        }
        .padding(20)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background {
            ZStack {
                BrandSurfaces.cardBackground;

                RadialGradient(
                    colors: [
                        BrandPalette.lime.opacity(0.18),
                        BrandPalette.lime.opacity(0),
                    ],
                    center: .top,
                    startRadius: 0,
                    endRadius: 260
                );
            }
            .clipShape(RoundedRectangle(cornerRadius: 22, style: .continuous));
        }
        .overlay(
            RoundedRectangle(cornerRadius: 22, style: .continuous)
                .strokeBorder(Color.primary.opacity(0.06), lineWidth: 1)
        );
    }

    ///
    /// Link Detail Sections - Info card.
    ///
    /// Labeled rows for the destination (with copy and open buttons), the
    /// redirect status, and the Worker.
    ///
    /// - Since: 2.2.0
    ///
    private var infoCard: some View {
        return BrandCard {
            self.destinationRow;

            Divider();

            self.redirectRow;

            Divider();

            self.workerRow;
        };
    }

    ///
    /// Link Detail Sections - Destination row.
    ///
    /// The full destination, wrapping and selectable, with its copy and open
    /// buttons on the trailing side.
    ///
    /// - Since: 2.2.0
    ///
    private var destinationRow: some View {
        let isDestinationCopied = self.copiedValue == self.link.redirectURL;
        let destinationCopySymbol = (isDestinationCopied) ? "checkmark" : "doc.on.doc";
        let destinationCopyTitle: LocalizedStringKey = (isDestinationCopied) ? "Copied" : "Copy Destination";
        let actionSize = self.actionButtonSize;

        return LinkDetailRow(title: "Destination") {
            HStack(alignment: .center, spacing: 12) {
                Text(verbatim: self.link.redirectURL)
                    .textSelection(.enabled)
                    .frame(maxWidth: .infinity, alignment: .leading);

                HStack(spacing: 4) {
                    Button {
                        self.copy(self.link.redirectURL);
                    } label: {
                        Image(systemName: destinationCopySymbol)
                            .foregroundStyle(BrandPalette.accent)
                            .frame(width: actionSize, height: actionSize)
                            .contentShape(Rectangle())
                            .contentTransition(.symbolEffect(.replace));
                    }
                    .buttonStyle(.borderless)
                    .accessibilityLabel(destinationCopyTitle)
                    .help("Copy Destination");

                    if let redirectURL = self.link.openableRedirectURL {
                        Button {
                            self.openURL(redirectURL);
                        } label: {
                            Image(systemName: "arrow.up.right.square")
                                .foregroundStyle(BrandPalette.accent)
                                .frame(width: actionSize, height: actionSize)
                                .contentShape(Rectangle());
                        }
                        .buttonStyle(.borderless)
                        .accessibilityLabel("Open Destination")
                        .help("Open Destination");
                    }
                };
            };
        };
    }

    ///
    /// Link Detail Sections - Redirect row.
    ///
    /// The redirect status line over a short note on what the status code
    /// tells browsers.
    ///
    /// - Since: 2.2.0
    ///
    private var redirectRow: some View {
        return LinkDetailRow(title: "Redirect") {
            VStack(alignment: .leading, spacing: 4) {
                Text(verbatim: self.link.redirectStatusLine);

                Text(verbatim: self.link.redirectStatusSummary)
                    .font(.footnote)
                    .foregroundStyle(.secondary)
                    .fixedSize(horizontal: false, vertical: true);
            }
        };
    }

    ///
    /// Link Detail Sections - Worker row.
    ///
    /// Host of the Worker serving the link, or the demo's title while the
    /// demo is showing.
    ///
    /// - Since: 2.2.0
    ///
    private var workerRow: some View {
        let workerHost = self.deploymentStore.deploymentDisplayHost ?? self.deploymentStore.workerTitle;

        return LinkDetailRow(title: "Worker") {
            Text(verbatim: workerHost)
                .textSelection(.enabled);
        };
    }

    ///
    /// Link Detail Sections - Copy.
    ///
    /// Puts the value on the pasteboard and resets the button's confirmation
    /// after a short delay.
    ///
    /// - Parameter value: Value.
    ///
    /// - Since: 2.2.0
    ///
    private func copy(_ value: String) {
        PlatformClipboard.copy(value);

        self.copiedValue = value;
        self.copyCount += 1;

        Task {
            do {
                try await Task.sleep(for: .seconds(1.5));
            } catch {
                return;
            }

            if self.copiedValue == value {
                self.copiedValue = nil;
            }
        };
    }
}

///
/// Link Detail Row.
///
/// One labeled row of the detail card: a small uppercase label over its
/// value.
///
/// - Since: 2.2.0
///
private struct LinkDetailRow<Value: View>: View {
    ///
    /// Link Detail Row - Title.
    ///
    /// Label above the value.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let title: LocalizedStringKey;

    ///
    /// Link Detail Row - Value.
    ///
    /// The row's content.
    ///
    /// - Since: 2.2.0
    ///
    @ViewBuilder fileprivate let value: () -> Value;

    ///
    /// Link Detail Row - Body.
    ///
    /// Stacks the label over the value with even padding.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate var body: some View {
        VStack(alignment: .leading, spacing: 5) {
            Text(self.title)
                .font(.caption.weight(.semibold))
                .textCase(.uppercase)
                .tracking(0.6)
                .foregroundStyle(.secondary);

            self.value()
                .font(.body)
                .foregroundStyle(.primary);
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(.vertical, 12);
    }
}
