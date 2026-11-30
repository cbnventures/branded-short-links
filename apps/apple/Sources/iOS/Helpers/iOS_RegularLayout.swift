import SwiftUI;

extension EnvironmentValues {
    ///
    /// Environment Values - Uses regular layout.
    ///
    /// Whether the window is wide enough for the iPad layout: the split view,
    /// the centered welcome column, and form sheets. Set once by the root view
    /// from the horizontal size class, so sheets inherit the same answer.
    ///
    /// - Since: 2.2.0
    ///
    @Entry internal var usesRegularLayout: Bool = false;
}

extension View {
    ///
    /// View - Form sheet sizing.
    ///
    /// Sizes a sheet as a centered form on iOS 18 and later in the iPad
    /// layout. iOS 17 and the iPhone layout keep the system's own sizing.
    ///
    /// - Parameter isEnabled: Is enabled.
    ///
    /// - Returns: The configured sheet content.
    ///
    /// - Since: 2.2.0
    ///
    @ViewBuilder
    internal func formSheetSizing(isEnabled: Bool) -> some View {
        if isEnabled, #available(iOS 18.0, *) {
            self
                .presentationSizing(.form);
        } else {
            self;
        }
    }

    ///
    /// View - Copyable short link.
    ///
    /// Hands the selected short link to the system Copy command (⌘C) on
    /// iOS 27 and later, which text fields override while they are focused.
    ///
    /// - Parameter brandedURL: Branded URL.
    ///
    /// - Returns: The configured view.
    ///
    /// - Since: 2.2.0
    ///
    @ViewBuilder
    internal func copyableShortLink(_ brandedURL: String?) -> some View {
        if #available(iOS 27.0, *) {
            self
                .copyable(LinkSelection.copyPayload(brandedURL: brandedURL));
        } else {
            self;
        }
    }
}
