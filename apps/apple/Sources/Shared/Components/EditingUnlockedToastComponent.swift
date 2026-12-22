import SwiftUI;

///
/// Editing Unlocked Toast.
///
/// Shows "Editing Unlocked" for a moment after a purchase or restore.
///
/// - Since: UNRELEASED
///
private struct EditingUnlockedToast: ViewModifier {
    ///
    /// Editing Unlocked Toast - Purchase store.
    ///
    /// Shared store whose notice flag drives the toast.
    ///
    /// - Since: UNRELEASED
    ///
    @EnvironmentObject private var purchaseStore: PurchaseStore;

    ///
    /// Editing Unlocked Toast - Body.
    ///
    /// The toast at the bottom, cleared after two seconds.
    ///
    /// - Parameter content: Content.
    ///
    /// - Returns: The content with the toast.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate func body(content: Content) -> some View {
        content
            .overlay(alignment: .bottom) {
                if self.purchaseStore.unlockedNotice {
                    CopiedToastView(message: "Editing Unlocked")
                        .padding(.horizontal, 24)
                        .padding(.bottom, 16)
                        .transition(.move(edge: .bottom).combined(with: .opacity))
                        .task {
                            try? await Task.sleep(for: .seconds(2));

                            self.purchaseStore.unlockedNotice = false;
                        };
                }
            }
            .animation(.spring(response: 0.3, dampingFraction: 0.85), value: self.purchaseStore.unlockedNotice);
    }
}

extension View {
    ///
    /// View - Editing unlocked toast.
    ///
    /// Adds the "Editing Unlocked" toast.
    ///
    /// - Returns: The view with the toast.
    ///
    /// - Since: UNRELEASED
    ///
    internal func editingUnlockedToast() -> some View {
        return self.modifier(EditingUnlockedToast());
    }
}
