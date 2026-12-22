import SwiftUI;

///
/// Links Placeholder Layout.
///
/// Centered mark tile, title, message, and actions shared by the
/// placeholder states and the iPad's empty detail column.
///
/// - Since: 2.2.0
///
internal struct LinksPlaceholderLayout<Actions: View>: View {
    ///
    /// Links Placeholder Layout - Title.
    ///
    /// Bold headline.
    ///
    /// - Since: 2.2.0
    ///
    internal let title: LocalizedStringKey;

    ///
    /// Links Placeholder Layout - Message.
    ///
    /// Explanation under the headline, drawn verbatim because it can come
    /// from a request error or the search text.
    ///
    /// - Since: 2.2.0
    ///
    internal let message: String;

    ///
    /// Links Placeholder Layout - Actions.
    ///
    /// Buttons under the message.
    ///
    /// - Since: 2.2.0
    ///
    @ViewBuilder internal let actions: () -> Actions;

    ///
    /// Links Placeholder Layout - Body.
    ///
    /// Stacks the tile, texts, and actions in a narrow centered column.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        VStack(spacing: 12) {
            BrandMarkView(size: 56)
                .padding(.bottom, 4);

            Text(self.title)
                .font(.title3.bold());

            Text(verbatim: self.message)
                .font(.subheadline)
                .foregroundStyle(.secondary)
                .multilineTextAlignment(.center)
                .fixedSize(horizontal: false, vertical: true);

            VStack(spacing: 10) {
                self.actions();
            }
            .frame(maxWidth: 240)
            .padding(.top, 6);
        }
        .padding(.horizontal, 32)
        .frame(maxWidth: 420);
    }
}
