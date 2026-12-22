import SwiftUI;

///
/// iOS Link Search Field.
///
/// Rounded search card above the links list on iPhone and iPad, matched
/// against each link's shortcode and destination, with a clear button once
/// text is typed.
///
/// - Since: 2.2.0
///
internal struct iOS_LinkSearchField: View {
    ///
    /// iOS Link Search Field - Text.
    ///
    /// Search text, owned by the links screen.
    ///
    /// - Since: 2.2.0
    ///
    @Binding internal var text: String;

    ///
    /// iOS Link Search Field - Is focused.
    ///
    /// Focus binding the iPad Search Links command (Command-F) moves into
    /// the field, or nil on iPhone where no command focuses it.
    ///
    /// - Since: 2.2.0
    ///
    internal var isFocused: FocusState<Bool>.Binding? = nil;

    ///
    /// iOS Link Search Field - Body.
    ///
    /// Draws the magnifier, the plain text field, and the clear button on a
    /// 44-point capsule card with a hairline border.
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
                .textInputAutocapitalization(.never)
                .autocorrectionDisabled()
                .submitLabel(.search)
                .iOS_searchFieldFocus(self.isFocused)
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
        .frame(height: 44)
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

extension View {
    ///
    /// View - iOS search field focus.
    ///
    /// Binds the field's focus when a focus binding is given, and leaves the
    /// field untouched otherwise.
    ///
    /// - Parameter isFocused: Is focused.
    ///
    /// - Returns: The configured field.
    ///
    /// - Since: 2.2.0
    ///
    @ViewBuilder
    fileprivate func iOS_searchFieldFocus(_ isFocused: FocusState<Bool>.Binding?) -> some View {
        if let isFocused {
            self
                .focused(isFocused);
        } else {
            self;
        }
    }
}
