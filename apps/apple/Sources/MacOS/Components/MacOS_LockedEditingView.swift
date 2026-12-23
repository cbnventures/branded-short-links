import SwiftUI;

///
/// macOS Locked Editing View.
///
/// Shown in place of a management screen (Trackers, Access Tokens) while
/// editing isn't unlocked, such as after a refund. Unlocking from here
/// shows the screen right away.
///
/// - Since: 2.3.0
///
internal struct MacOS_LockedEditingView: View {
    ///
    /// macOS Locked Editing View - Title.
    ///
    /// The screen's title, kept in the navigation bar.
    ///
    /// - Since: 2.3.0
    ///
    internal let title: LocalizedStringKey;

    ///
    /// macOS Locked Editing View - Is showing unlock.
    ///
    /// Whether the unlock sheet is showing.
    ///
    /// - Since: 2.3.0
    ///
    @State private var isShowingUnlock: Bool = false;

    ///
    /// macOS Locked Editing View - Body.
    ///
    /// A lock, a short explanation, and Unlock Editing.
    ///
    /// - Since: 2.3.0
    ///
    internal var body: some View {
        ContentUnavailableView {
            Label("Unlock Editing", systemImage: "lock.fill");
        } description: {
            Text("Unlock Editing to manage this Worker from the app.");
        } actions: {
            Button("Unlock Editing") {
                self.isShowingUnlock = true;
            }
            .buttonStyle(.borderedProminent)
            .padding(.vertical, 8);
        }
        .navigationTitle(self.title)
        .macOS_unlockEditingSheet(isPresented: self.$isShowingUnlock);
    }
}
