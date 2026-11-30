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
    /// Shows the demo label and a short explanation on a lime-tinted notice
    /// card, with the Exit Demo button on the trailing side.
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
            actionTitle: "Exit Demo",
            action: self.onExit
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
    /// Bold first line.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let title: LocalizedStringKey;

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
    /// Notice Card - Action title.
    ///
    /// Words on the button.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let actionTitle: LocalizedStringKey;

    ///
    /// Notice Card - Action.
    ///
    /// Runs when the button is pressed.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let action: () -> Void;

    ///
    /// Notice Card - Body.
    ///
    /// Lays the tile, texts, and button out in one row on the card surface.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate var body: some View {
        HStack(alignment: .center, spacing: 12) {
            Image(systemName: self.systemImage)
                .font(.body.weight(.semibold))
                .foregroundStyle(self.tint)
                .frame(width: 34, height: 34)
                .background(
                    RoundedRectangle(cornerRadius: 10, style: .continuous)
                        .fill(self.tintFill)
                )
                .accessibilityHidden(true);

            VStack(alignment: .leading, spacing: 2) {
                Text(self.title)
                    .font(.subheadline.weight(.semibold));

                Text(verbatim: self.message)
                    .font(.caption)
                    .foregroundStyle(.secondary)
                    .fixedSize(horizontal: false, vertical: true);
            }
            .frame(maxWidth: .infinity, alignment: .leading);

            Button(action: self.action) {
                Text(self.actionTitle)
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
        .padding(12)
        .background(
            RoundedRectangle(cornerRadius: 18, style: .continuous)
                .fill(BrandSurfaces.cardBackground)
        );
    }
}
