import SwiftUI;

///
/// iOS Unlock Editing Sheet.
///
/// The quick Full App Access sheet that locked actions open on iPhone and
/// iPad. It reuses the Settings screen's panel: what's included, Buy with
/// the store's localized price, and Restore Purchase. Dismisses by swiping,
/// so it has no close button, and closes itself once editing unlocks.
///
/// - Since: 2.3.0
///
internal struct iOS_UnlockEditingSheet: View {
    ///
    /// iOS Unlock Editing Sheet - Purchase store.
    ///
    /// Shared store that says when editing unlocks.
    ///
    /// - Since: 2.3.0
    ///
    @EnvironmentObject private var purchaseStore: PurchaseStore;

    ///
    /// iOS Unlock Editing Sheet - Dismiss.
    ///
    /// Closes the sheet once editing is unlocked.
    ///
    /// - Since: 2.3.0
    ///
    @Environment(\.dismiss) private var dismiss;

    ///
    /// iOS Unlock Editing Sheet - Body.
    ///
    /// - Since: 2.3.0
    ///
    internal var body: some View {
        iOS_FullAppAccessPanel()
            .padding(.top, 8)
            .presentationDetents([.large])
            .presentationDragIndicator(.visible)
            .onChange(of: self.purchaseStore.isUnlocked) { _, isUnlocked in
                if isUnlocked {
                    self.dismiss();
                }
            };
    }
}

///
/// iOS Unlock Editing Sheet Modifier.
///
/// Presents the iOS unlock sheet with the purchase store passed in.
///
/// - Since: 2.3.0
///
private struct iOS_UnlockEditingSheetModifier: ViewModifier {
    ///
    /// iOS Unlock Editing Sheet Modifier - Is presented.
    ///
    /// Whether the sheet shows.
    ///
    /// - Since: 2.3.0
    ///
    @Binding fileprivate var isPresented: Bool;

    ///
    /// iOS Unlock Editing Sheet Modifier - Purchase store.
    ///
    /// Shared store passed into the sheet.
    ///
    /// - Since: 2.3.0
    ///
    @EnvironmentObject private var purchaseStore: PurchaseStore;

    ///
    /// iOS Unlock Editing Sheet Modifier - Deployment store.
    ///
    /// Shared store passed into the sheet, for the open Worker's mode.
    ///
    /// - Since: 2.3.0
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// iOS Unlock Editing Sheet Modifier - Body.
    ///
    /// The content with the sheet attached.
    ///
    /// - Parameter content: Content.
    ///
    /// - Returns: The content with the sheet.
    ///
    /// - Since: 2.3.0
    ///
    fileprivate func body(content: Content) -> some View {
        content
            .sheet(isPresented: self.$isPresented) {
                iOS_UnlockEditingSheet()
                    .environmentObject(self.purchaseStore)
                    .environmentObject(self.deploymentStore);
            };
    }
}

extension View {
    ///
    /// View - iOS unlock editing sheet.
    ///
    /// Presents the swipe-to-dismiss unlock sheet on iPhone and iPad.
    ///
    /// - Parameter isPresented: Is presented.
    ///
    /// - Returns: The view with the sheet attached.
    ///
    /// - Since: 2.3.0
    ///
    internal func iOS_unlockEditingSheet(isPresented: Binding<Bool>) -> some View {
        return self.modifier(iOS_UnlockEditingSheetModifier(isPresented: isPresented));
    }
}
