import SwiftUI;

extension View {
    ///
    /// View - Link field traits.
    ///
    /// URL keyboard, no autocapitalization or autocorrection on iOS.
    ///
    /// - Returns: The configured field.
    ///
    /// - Since: UNRELEASED
    ///
    internal func linkFieldTraits() -> some View {
        return self
            .keyboardType(.URL)
            .textInputAutocapitalization(.never)
            .autocorrectionDisabled();
    }
}
