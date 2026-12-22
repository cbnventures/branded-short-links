import SwiftUI;

///
/// Add Worker View.
///
/// The shared Add Worker flow on iPhone and iPad. As the first screen it
/// opens on the welcome screen; as a sheet it opens on Step 1 with a Cancel
/// button.
///
/// - Since: 2.2.0
///
internal struct iOS_AddWorkerView: View {
    ///
    /// Add Worker View - Is first worker.
    ///
    /// Whether this is the screen shown while no Worker is added. Otherwise
    /// the view is a sheet over the links screen or Settings.
    ///
    /// - Since: 2.2.0
    ///
    internal let isFirstWorker: Bool;

    ///
    /// Add Worker View - Dismiss.
    ///
    /// Closes the sheet from the Cancel button, or once the Worker is added.
    ///
    /// - Since: 2.2.0
    ///
    @Environment(\.dismiss) private var dismiss;

    ///
    /// Add Worker View - Uses regular layout.
    ///
    /// Whether the iPad layout is on, which centers the welcome screen and
    /// keeps the sheet open while its fields hold input.
    ///
    /// - Since: 2.2.0
    ///
    @Environment(\.usesRegularLayout) private var usesRegularLayout;

    ///
    /// Add Worker View - Body.
    ///
    /// Hosts the flow, closing the sheet when it finishes. The first screen
    /// has nothing to close; adding the Worker swaps the root view instead.
    /// As a sheet in the iPad layout it opens as a centered form.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        let isFormSheet = !self.isFirstWorker && self.usesRegularLayout;

        return iOS_AddWorkerFlowView(isFirstWorker: self.isFirstWorker, onFinish: {
            if !self.isFirstWorker {
                self.dismiss();
            }
        }, isRegularWidth: self.usesRegularLayout)
        .formSheetSizing(isEnabled: isFormSheet);
    }
}
