import SwiftUI;

///
/// macOS Add Worker View.
///
/// The shared Add Worker flow on the Mac. In the main window while no Worker
/// is added it opens on the welcome screen; as a sheet it opens on Step 1
/// with a Cancel button and a fixed size.
///
/// - Since: 2.2.0
///
internal struct MacOS_AddWorkerView: View {
    ///
    /// macOS Add Worker View - Is first worker.
    ///
    /// Whether this is the main window's screen while no Worker is added.
    /// Otherwise the view is a sheet.
    ///
    /// - Since: 2.2.0
    ///
    internal let isFirstWorker: Bool;

    ///
    /// macOS Add Worker View - Dismiss.
    ///
    /// Closes the sheet from the Cancel button, or once the Worker is added.
    ///
    /// - Since: 2.2.0
    ///
    @Environment(\.dismiss) private var dismiss;

    ///
    /// macOS Add Worker View - Body.
    ///
    /// Fills the window for the first Worker, or sizes the sheet to fit the
    /// steps.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        if self.isFirstWorker {
            MacOS_AddWorkerFlowView(isFirstWorker: true) {};
        } else {
            MacOS_AddWorkerFlowView(isFirstWorker: false) {
                self.dismiss();
            }
            .frame(width: 520, height: 560);
        }
    }
}
