import SwiftUI;

///
/// Demo Mode Banner.
///
/// Compact card marking the links screen as the built-in demo, with the way
/// back to Add Worker, above the iOS list and at the foot of the macOS
/// sidebar.
///
/// - Since: 2.2.0
///
internal struct DemoModeBanner: View {
    ///
    /// Demo Mode Banner - On exit.
    ///
    /// Action run by the Exit Demo button, which ends the demo and returns
    /// to the Add Worker screen.
    ///
    /// - Since: 2.2.0
    ///
    internal let onExit: () -> Void;

    ///
    /// Demo Mode Banner - Body.
    ///
    /// Shows the demo label, a short explanation, and the note that editing
    /// is free in the demo on a lime-tinted notice card, with the Exit Demo
    /// button on the trailing side.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        NoticeCard(
            systemImage: "play.rectangle.on.rectangle",
            tint: BrandPalette.accent,
            tintFill: BrandPalette.tonalFill,
            title: "Demo Worker",
            message: "Sample links on this device. Nothing is sent over the network.",
            secondaryMessage: "Editing is free in the demo. Changes reset when you exit.",
            actionTitle: "Exit Demo",
            action: self.onExit
        );
    }
}

///
/// Edit In App Card.
///
/// Card at the top of a Database-mode Worker's links until editing is
/// unlocked or the card is dismissed. Tapping it opens the unlock sheet.
///
/// - Since: UNRELEASED
///
internal struct EditInAppCard: View {
    ///
    /// Edit In App Card - On open.
    ///
    /// Opens the unlock sheet.
    ///
    /// - Since: UNRELEASED
    ///
    internal let onOpen: () -> Void;

    ///
    /// Edit In App Card - On dismiss.
    ///
    /// Hides the card for good.
    ///
    /// - Since: UNRELEASED
    ///
    internal let onDismiss: () -> Void;

    ///
    /// Edit In App Card - Body.
    ///
    /// The whole card is a button, with a separate dismiss button on the
    /// trailing side.
    ///
    /// - Since: UNRELEASED
    ///
    internal var body: some View {
        HStack(alignment: .center, spacing: 12) {
            Button(action: self.onOpen) {
                HStack(alignment: .center, spacing: 12) {
                    NoticeTile(systemImage: "pencil", tint: BrandPalette.accent, tintFill: BrandPalette.tonalFill);

                    VStack(alignment: .leading, spacing: 2) {
                        Text("Edit in the App")
                            .font(.subheadline.weight(.semibold))
                            .foregroundStyle(.primary);

                        Text("Create and edit links, trackers and access tokens right here.")
                            .font(.caption)
                            .foregroundStyle(.secondary)
                            .fixedSize(horizontal: false, vertical: true);
                    }
                    .frame(maxWidth: .infinity, alignment: .leading);

                    Image(systemName: "chevron.right")
                        .font(.footnote.weight(.semibold))
                        .foregroundStyle(.tertiary)
                        .accessibilityHidden(true);
                }
                .contentShape(Rectangle());
            }
            .buttonStyle(.plain)
            .accessibilityHint(Text("Opens Unlock Editing"));

            Button(action: self.onDismiss) {
                Image(systemName: "xmark")
                    .font(.caption.weight(.bold))
                    .foregroundStyle(.secondary)
                    .frame(width: 28, height: 28)
                    .background(Circle().fill(Color.secondary.opacity(0.12)))
                    .contentShape(Circle());
            }
            .buttonStyle(.borderless)
            .accessibilityLabel(Text("Dismiss"));
        }
        .padding(12)
        .background(
            RoundedRectangle(cornerRadius: 18, style: .continuous)
                .fill(BrandSurfaces.cardBackground)
        );
    }
}

///
/// Editing Warning Banner.
///
/// Warning card for why editing is off right now, such as a Viewer token,
/// an older Worker, or no connection. Short links keep working.
///
/// - Since: UNRELEASED
///
internal struct EditingWarningBanner: View {
    ///
    /// Editing Warning Banner - Message.
    ///
    /// The reason, word for word.
    ///
    /// - Since: UNRELEASED
    ///
    internal let message: String;

    ///
    /// Editing Warning Banner - System image.
    ///
    /// SF Symbol that fits the reason.
    ///
    /// - Since: UNRELEASED
    ///
    internal var systemImage: String = "exclamationmark.triangle.fill";

    ///
    /// Editing Warning Banner - Body.
    ///
    /// The message on an amber notice card, without a button.
    ///
    /// - Since: UNRELEASED
    ///
    internal var body: some View {
        NoticeCard(
            systemImage: self.systemImage,
            tint: BrandPalette.amber,
            tintFill: BrandPalette.amberFill,
            title: nil,
            message: self.message,
            actionTitle: nil,
            action: nil
        );
    }
}

///
/// Key Changed Banner.
///
/// Card shown when the Worker's access key changed, with Scan QR Code on
/// iPhone and iPad, or Paste Link on the Mac.
///
/// - Since: UNRELEASED
///
internal struct KeyChangedBanner: View {
    ///
    /// Key Changed Banner - Action title.
    ///
    /// Title on the re-scan button, or nil when unavailable.
    ///
    /// - Since: UNRELEASED
    ///
    internal let actionTitle: LocalizedStringKey?;

    ///
    /// Key Changed Banner - On rescan.
    ///
    /// Starts the scan or paste.
    ///
    /// - Since: UNRELEASED
    ///
    internal let onRescan: (() -> Void)?;

    ///
    /// Key Changed Banner - Body.
    ///
    /// The message with a key symbol and the platform's button.
    ///
    /// - Since: UNRELEASED
    ///
    internal var body: some View {
        NoticeCard(
            systemImage: "key.fill",
            tint: BrandPalette.amber,
            tintFill: BrandPalette.amberFill,
            title: nil,
            message: DeploymentLinksServiceError.keyChanged.errorDescription ?? "",
            actionTitle: (self.onRescan == nil) ? nil : self.actionTitle,
            action: self.onRescan
        );
    }
}

///
/// Refresh Issue Banner.
///
/// Compact card explaining why the latest refresh failed while older links
/// stay on screen, with a button to try again.
///
/// - Since: 2.2.0
///
internal struct RefreshIssueBanner: View {
    ///
    /// Refresh Issue Banner - Message.
    ///
    /// Plain sentence from the failed request, such as an offline notice or
    /// rejected credentials.
    ///
    /// - Since: 2.2.0
    ///
    internal let message: String;

    ///
    /// Refresh Issue Banner - On retry.
    ///
    /// Action run by the Try Again button, which asks the store to load the
    /// deployment's links again.
    ///
    /// - Since: 2.2.0
    ///
    internal let onRetry: () -> Void;

    ///
    /// Refresh Issue Banner - Body.
    ///
    /// Shows a warning symbol and the message on an amber-tinted notice
    /// card, with the Try Again button on the trailing side.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        NoticeCard(
            systemImage: "exclamationmark.triangle.fill",
            tint: BrandPalette.amber,
            tintFill: BrandPalette.amberFill,
            title: "Couldn't Refresh",
            message: self.message,
            actionTitle: "Try Again",
            action: self.onRetry
        );
    }
}

///
/// Database Mode Hint Card.
///
/// The "Editing Needs Database Mode" note for a Worker in Config mode: why
/// editing can't work, the CLI command that turns on Database mode with a
/// copy button, and a link to the Database mode docs.
///
/// - Since: UNRELEASED
///
internal struct DatabaseModeHintCard: View {
    ///
    /// Database Mode Hint Card - Hint.
    ///
    /// Which message to show, before or after the purchase.
    ///
    /// - Since: UNRELEASED
    ///
    internal let hint: DatabaseModeHint;

    ///
    /// Database Mode Hint Card - On dismiss.
    ///
    /// Hides the card for good, or nil when it can't be dismissed.
    ///
    /// - Since: UNRELEASED
    ///
    internal var onDismiss: (() -> Void)? = nil;

    ///
    /// Database Mode Hint Card - Is copied.
    ///
    /// Whether the command was just copied.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var isCopied: Bool = false;

    ///
    /// Database Mode Hint Card - Copy count.
    ///
    /// Counts copies, so each one plays the haptic and restarts the reset.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var copyCount: Int = 0;

    ///
    /// Database Mode Hint Card - Dynamic type size.
    ///
    /// Puts the Copy button under the command at accessibility sizes.
    ///
    /// - Since: UNRELEASED
    ///
    @Environment(\.dynamicTypeSize) private var dynamicTypeSize: DynamicTypeSize;

    ///
    /// Database Mode Hint Card - Body.
    ///
    /// The title and message, the command row, and the docs link.
    ///
    /// - Since: UNRELEASED
    ///
    internal var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack(alignment: .top, spacing: 12) {
                NoticeTile(systemImage: "cylinder.split.1x2", tint: BrandPalette.amber, tintFill: BrandPalette.amberFill);

                VStack(alignment: .leading, spacing: 2) {
                    Text(verbatim: DatabaseModeHintCopy.title)
                        .font(.subheadline.weight(.semibold))
                        .foregroundStyle(.primary)
                        .accessibilityAddTraits(.isHeader);

                    Text(verbatim: self.hint.message)
                        .font(.caption)
                        .foregroundStyle(.secondary)
                        .fixedSize(horizontal: false, vertical: true);
                }
                .frame(maxWidth: .infinity, alignment: .leading);

                if let onDismiss = self.onDismiss {
                    Button(action: onDismiss) {
                        Image(systemName: "xmark")
                            .font(.caption.weight(.bold))
                            .foregroundStyle(.secondary)
                            .frame(width: 28, height: 28)
                            .background(Circle().fill(Color.secondary.opacity(0.12)))
                            .frame(width: 44, height: 44)
                            .contentShape(Rectangle());
                    }
                    .buttonStyle(.borderless)
                    .padding(-8)
                    .accessibilityLabel(Text("Dismiss"));
                }
            }

            Group {
                if self.dynamicTypeSize.isAccessibilitySize {
                    VStack(alignment: .leading, spacing: 4) {
                        self.commandText
                            .padding(.top, 10);

                        self.copyButton
                            .padding(.bottom, 4);
                    }
                } else {
                    HStack(alignment: .center, spacing: 8) {
                        self.commandText
                            .padding(.vertical, 12);

                        self.copyButton;
                    }
                }
            }
            .padding(.leading, 12)
            .padding(.trailing, 8)
            .background(
                RoundedRectangle(cornerRadius: 10, style: .continuous)
                    .fill(Color.secondary.opacity(0.1))
            );

            if let databaseModeGuideURL = ProductLinks.databaseModeGuideURL {
                Link(destination: databaseModeGuideURL) {
                    Label(DatabaseModeHintCopy.docsLink, systemImage: "book")
                        .font(.footnote.weight(.semibold))
                        .foregroundStyle(BrandPalette.accent)
                        .frame(minHeight: 44)
                        .contentShape(Rectangle());
                }
                .buttonStyle(.borderless);
            }
        }
        .padding(12)
        .background(
            RoundedRectangle(cornerRadius: 18, style: .continuous)
                .fill(BrandSurfaces.cardBackground)
        )
        .sensoryFeedback(.success, trigger: self.copyCount);
    }

    ///
    /// Database Mode Hint Card - Command text.
    ///
    /// The CLI command, selectable.
    ///
    /// - Since: UNRELEASED
    ///
    private var commandText: some View {
        return Text(verbatim: DatabaseModeHintCopy.command)
            .font(.system(.footnote, design: .monospaced))
            .foregroundStyle(.primary)
            .textSelection(.enabled)
            .fixedSize(horizontal: false, vertical: true)
            .frame(maxWidth: .infinity, alignment: .leading);
    }

    ///
    /// Database Mode Hint Card - Copy button.
    ///
    /// Copies the command; shows a checkmark for a moment after. A 44 pt
    /// icon button that only grows at accessibility sizes, where it sits
    /// under the command. The copy symbol always sets its size, so the
    /// checkmark never moves the command or the link below, and the block
    /// hugs its text.
    ///
    /// - Since: UNRELEASED
    ///
    private var copyButton: some View {
        return Button {
            self.copyCommand();
        } label: {
            Image(systemName: "doc.on.doc")
                .hidden()
                .overlay {
                    Image(systemName: (self.isCopied) ? "checkmark" : "doc.on.doc")
                        .foregroundStyle(BrandPalette.accent)
                        .contentTransition(.symbolEffect(.replace));
                }
                .font(.body.weight(.semibold))
                .frame(minWidth: 44, minHeight: 44)
                .contentShape(Rectangle());
        }
        .buttonStyle(.borderless)
        .help(Text(verbatim: DatabaseModeHintCopy.copyCommandLabel))
        .accessibilityLabel((self.isCopied) ? Text("Copied") : Text(verbatim: DatabaseModeHintCopy.copyCommandLabel));
    }

    ///
    /// Database Mode Hint Card - Copy command.
    ///
    /// Puts the command on the pasteboard, announces it, and resets the
    /// button after a short delay.
    ///
    /// - Since: UNRELEASED
    ///
    private func copyCommand() {
        PlatformClipboard.copy(DatabaseModeHintCopy.command);

        self.isCopied = true;
        self.copyCount += 1;

        AccessibilityNotification.Announcement(String(localized: "Copied")).post();

        let currentCopyCount = self.copyCount;

        Task {
            do {
                try await Task.sleep(for: .seconds(1.5));
            } catch {
                return;
            }

            if self.copyCount == currentCopyCount {
                self.isCopied = false;
            }
        };
    }
}

///
/// Notice Tile.
///
/// Tinted symbol tile at the leading edge of a notice card.
///
/// - Since: UNRELEASED
///
private struct NoticeTile: View {
    ///
    /// Notice Tile - System image.
    ///
    /// SF Symbol in the tile.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate let systemImage: String;

    ///
    /// Notice Tile - Tint.
    ///
    /// Color of the symbol.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate let tint: Color;

    ///
    /// Notice Tile - Tint fill.
    ///
    /// Fill behind the symbol.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate let tintFill: Color;

    ///
    /// Notice Tile - Body.
    ///
    /// The symbol on a rounded square.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate var body: some View {
        Image(systemName: self.systemImage)
            .font(.body.weight(.semibold))
            .foregroundStyle(self.tint)
            .frame(width: 34, height: 34)
            .background(
                RoundedRectangle(cornerRadius: 10, style: .continuous)
                    .fill(self.tintFill)
            )
            .accessibilityHidden(true);
    }
}

///
/// Notice Card.
///
/// Shared layout of the links screen notices: a tinted symbol tile, a title
/// over a message, and a small tonal button, on a rounded card.
///
/// - Since: 2.2.0
///
private struct NoticeCard: View {
    ///
    /// Notice Card - System image.
    ///
    /// SF Symbol in the tile.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let systemImage: String;

    ///
    /// Notice Card - Tint.
    ///
    /// Text-safe color of the symbol and button title.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let tint: Color;

    ///
    /// Notice Card - Tint fill.
    ///
    /// Translucent fill behind the symbol and button.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let tintFill: Color;

    ///
    /// Notice Card - Title.
    ///
    /// Bold first line, or nil for a message-only card.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let title: LocalizedStringKey?;

    ///
    /// Notice Card - Message.
    ///
    /// Explanation under the title, drawn verbatim because it can come from
    /// a request error.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let message: String;

    ///
    /// Notice Card - Secondary message.
    ///
    /// Optional second line under the message.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate var secondaryMessage: String? = nil;

    ///
    /// Notice Card - Action title.
    ///
    /// Words on the button, or nil for a card without one.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let actionTitle: LocalizedStringKey?;

    ///
    /// Notice Card - Action.
    ///
    /// Runs when the button is pressed.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let action: (() -> Void)?;

    ///
    /// Notice Card - Body.
    ///
    /// Lays the tile, texts, and button out in one row on the card surface.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate var body: some View {
        HStack(alignment: .center, spacing: 12) {
            NoticeTile(systemImage: self.systemImage, tint: self.tint, tintFill: self.tintFill);

            VStack(alignment: .leading, spacing: 2) {
                if let title = self.title {
                    Text(title)
                        .font(.subheadline.weight(.semibold));
                }

                Text(verbatim: self.message)
                    .font((self.title == nil) ? .footnote : .caption)
                    .foregroundStyle((self.title == nil) ? .primary : .secondary)
                    .fixedSize(horizontal: false, vertical: true);

                if let secondaryMessage = self.secondaryMessage {
                    Text(verbatim: secondaryMessage)
                        .font(.caption)
                        .foregroundStyle(.secondary)
                        .fixedSize(horizontal: false, vertical: true)
                        .padding(.top, 2);
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading);

            if let actionTitle = self.actionTitle, let action = self.action {
                Button(action: action) {
                    Text(actionTitle)
                        .font(.footnote.weight(.semibold))
                        .foregroundStyle(self.tint)
                        .padding(.horizontal, 12)
                        .padding(.vertical, 7)
                        .background(
                            Capsule()
                                .fill(self.tintFill)
                        )
                        .contentShape(Capsule());
                }
                .buttonStyle(.borderless)
                .fixedSize();
            }
        }
        .padding(12)
        .background(
            RoundedRectangle(cornerRadius: 18, style: .continuous)
                .fill(BrandSurfaces.cardBackground)
        );
    }
}
