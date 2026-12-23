import SwiftUI;

extension View {
    ///
    /// View - Link field traits.
    ///
    /// Disables autocorrection on macOS URL and identifier fields.
    ///
    /// - Returns: The configured field.
    ///
    /// - Since: 2.3.0
    ///
    internal func linkFieldTraits() -> some View {
        return self
            .autocorrectionDisabled();
    }
}
