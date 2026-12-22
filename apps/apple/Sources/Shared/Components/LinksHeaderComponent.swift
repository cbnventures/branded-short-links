import SwiftUI;

///
/// Worker Identity Label.
///
/// The links header's Worker name: a small mark tile, the Worker's host (or
/// "Offline Demo"), and an accent chevron that hints it opens the Worker
/// switcher.
///
/// - Since: 2.2.0
///
internal struct WorkerIdentityLabel: View {
    ///
    /// Worker Identity Label - Title.
    ///
    /// Worker host or "Offline Demo".
    ///
    /// - Since: 2.2.0
    ///
    internal let title: String;

    ///
    /// Worker Identity Label - Mark size.
    ///
    /// Side length of the mark tile.
    ///
    /// - Since: 2.2.0
    ///
    internal var markSize: CGFloat = 30;

    ///
    /// Worker Identity Label - Title font.
    ///
    /// Font of the Worker name.
    ///
    /// - Since: 2.2.0
    ///
    internal var titleFont: Font = .title2.bold();

    ///
    /// Worker Identity Label - Body.
    ///
    /// Lines the tile, name, and chevron up in one row.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        HStack(spacing: 10) {
            BrandMarkView(size: self.markSize);

            Text(verbatim: self.title)
                .font(self.titleFont)
                .foregroundStyle(.primary)
                .lineLimit(1)
                .truncationMode(.middle);

            Image(systemName: "chevron.down")
                .font(.subheadline.weight(.bold))
                .foregroundStyle(BrandPalette.accent)
                .accessibilityHidden(true);
        };
    }
}

///
/// Links Stats Line.
///
/// Count and freshness of the links under the header, such as "9 links ·
/// Updated just now", re-checked every 30 seconds so "just now" ages.
///
/// - Since: 2.2.0
///
internal struct LinksStatsLine: View {
    ///
    /// Links Stats Line - Deployment store.
    ///
    /// Source of the count, refresh state, and last refresh time.
    ///
    /// - Since: 2.2.0
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// Links Stats Line - Font.
    ///
    /// Font of the label, smaller inside the Workers list.
    ///
    /// - Since: 2.2.0
    ///
    internal var font: Font = .subheadline.weight(.medium);

    ///
    /// Links Stats Line - Body.
    ///
    /// Redraws the label on a 30-second timeline.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        TimelineView(.periodic(from: .now, by: 30)) { context in
            Text(verbatim: self.deploymentStore.linkSummaryLabel(now: context.date))
                .font(self.font)
                .foregroundStyle(.secondary)
                .lineLimit(1);
        };
    }
}

///
/// Copied Toast View.
///
/// Small capsule near the bottom of the links screen confirming a copy,
/// such as "Copied example.com/github", with a lime checkmark.
///
/// - Since: 2.2.0
///
internal struct CopiedToastView: View {
    ///
    /// Copied Toast View - Message.
    ///
    /// Words in the toast.
    ///
    /// - Since: 2.2.0
    ///
    internal let message: String;

    ///
    /// Copied Toast View - Body.
    ///
    /// Draws the checkmark and message on a card capsule with a lime border
    /// and a soft shadow.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        HStack(spacing: 8) {
            Image(systemName: "checkmark")
                .font(.subheadline.weight(.bold))
                .foregroundStyle(BrandPalette.accent);

            Text(verbatim: self.message)
                .font(.subheadline.weight(.medium))
                .foregroundStyle(.primary)
                .lineLimit(1)
                .truncationMode(.middle);
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 10)
        .background(
            Capsule()
                .fill(BrandSurfaces.cardBackground)
        )
        .overlay(
            Capsule()
                .strokeBorder(BrandPalette.lime.opacity(0.35), lineWidth: 1)
        )
        .shadow(color: Color.black.opacity(0.18), radius: 12, y: 4)
        .accessibilityHidden(true);
    }
}
