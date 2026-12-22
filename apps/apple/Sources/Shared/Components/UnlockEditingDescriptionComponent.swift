import StoreKit;
import SwiftUI;

///
/// Unlock Editing Description.
///
/// Shared description block for the unlock sheet: title, product name,
/// explanation, the three unlocked features, and any pending or failure
/// notice.
///
/// - Since: UNRELEASED
///
internal struct UnlockEditingDescription: View {
    ///
    /// Unlock Editing Description - Purchase store.
    ///
    /// Shared store holding the product metadata, pending flag, and any
    /// purchase error.
    ///
    /// - Since: UNRELEASED
    ///
    @EnvironmentObject private var purchaseStore: PurchaseStore;

    ///
    /// Unlock Editing Description - Body.
    ///
    /// Stacks the headline, summary, feature list, and status notices.
    ///
    /// - Since: UNRELEASED
    ///
    internal var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            VStack(alignment: .leading, spacing: 4) {
                Text("Unlock Editing")
                    .font(.title2.bold());

                if let product = self.purchaseStore.product {
                    Text(verbatim: product.displayName)
                        .font(.subheadline.weight(.medium))
                        .foregroundStyle(BrandPalette.accent);
                }
            }

            Text("Create, edit and manage this Worker's links, trackers and access tokens in the app. One-time purchase for all your Workers. Viewing links and clicks, the CLI and the demo stay free.")
                .font(.subheadline)
                .foregroundStyle(.secondary)
                .fixedSize(horizontal: false, vertical: true);

            VStack(alignment: .leading, spacing: 10) {
                Label("Links", systemImage: "link");
                Label("Trackers", systemImage: "antenna.radiowaves.left.and.right");
                Label("Access Tokens", systemImage: "lock.shield");
            }
            .font(.subheadline.weight(.medium))
            .labelStyle(UnlockFeatureLabelStyle());

            if self.purchaseStore.isPending {
                Label("Purchase pending", systemImage: "clock")
                    .font(.footnote)
                    .foregroundStyle(.secondary);
            }

            if let purchaseIssue = self.purchaseStore.purchaseIssue {
                Label {
                    Text(verbatim: purchaseIssue);
                } icon: {
                    Image(systemName: "exclamationmark.triangle.fill")
                        .foregroundStyle(.red);
                }
                .font(.footnote);
            }
        }
    }
}

///
/// Unlock Feature Label Style.
///
/// A feature line with its SF Symbol in the brand color.
///
/// - Since: UNRELEASED
///
private struct UnlockFeatureLabelStyle: LabelStyle {
    ///
    /// Unlock Feature Label Style - Make body.
    ///
    /// The symbol in a fixed-width column, then the title.
    ///
    /// - Parameter configuration: Configuration.
    ///
    /// - Returns: The styled label.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate func makeBody(configuration: Configuration) -> some View {
        HStack(spacing: 12) {
            configuration.icon
                .foregroundStyle(BrandPalette.accent)
                .frame(width: 24);

            configuration.title;
        }
    }
}
