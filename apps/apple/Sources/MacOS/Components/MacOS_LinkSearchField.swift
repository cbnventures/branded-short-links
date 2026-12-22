import SwiftUI;

///
/// macOS Link Search Field.
///
/// Compact rounded search card above the links sidebar on macOS, matched
/// against each link's shortcode and destination, with a clear button once
/// text is typed.
///
/// - Since: 2.2.0
///
internal struct MacOS_LinkSearchField: View {
    ///
    /// macOS Link Search Field - Text.
    ///
    /// Search text, owned by the home view.
    ///
    /// - Since: 2.2.0
    ///
    @Binding internal var text: String;

    ///
    /// macOS Link Search Field - Is focused.
    ///
    /// Focus binding the Search Links command (Command-F) moves into the
    /// field.
    ///
    /// - Since: 2.2.0
    ///
    internal let isFocused: FocusState<Bool>.Binding;

    ///
    /// macOS Link Search Field - Body.
    ///
    /// Draws the magnifier, the plain text field, and the clear button on a
    /// 32-point capsule card with a hairline border.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        HStack(spacing: 10) {
            Image(systemName: "magnifyingglass")
                .foregroundStyle(.secondary)
                .accessibilityHidden(true);

            TextField("Search shortcodes or destinations", text: self.$text)
                .textFieldStyle(.plain)
                .autocorrectionDisabled()
                .focused(self.isFocused)
                .tint(BrandPalette.accent)
                .accessibilityLabel("Search Links");

            if !self.text.isEmpty {
                Button {
                    self.text = "";
                } label: {
                    Image(systemName: "xmark.circle.fill")
                        .foregroundStyle(.secondary);
                }
                .buttonStyle(.plain)
                .accessibilityLabel("Clear Search");
            }
        }
        .padding(.horizontal, 14)
        .frame(height: 32)
        .background(
            Capsule()
                .fill(BrandSurfaces.cardBackground)
        )
        .overlay(
            Capsule()
                .strokeBorder(Color.primary.opacity(0.08), lineWidth: 1)
        );
    }
}
