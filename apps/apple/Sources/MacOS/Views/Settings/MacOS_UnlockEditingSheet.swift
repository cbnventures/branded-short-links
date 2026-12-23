import SwiftUI;

///
/// macOS Unlock Editing Sheet.
///
/// The unlock window sheet on macOS: what Full App Access does, Restore
/// Purchase, Not Now, and Buy with the store's localized price.
///
/// - Since: UNRELEASED
///
internal struct MacOS_UnlockEditingSheet: View {
    ///
    /// macOS Unlock Editing Sheet - Purchase store.
    ///
    /// Shared store that holds the product and buys it.
    ///
    /// - Since: UNRELEASED
    ///
    @EnvironmentObject private var purchaseStore: PurchaseStore;

    ///
    /// macOS Unlock Editing Sheet - Deployment store.
    ///
    /// Shared store holding the open Worker's mode.
    ///
    /// - Since: UNRELEASED
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// macOS Unlock Editing Sheet - Dismiss.
    ///
    /// Closes the sheet once editing is unlocked, or from Not Now.
    ///
    /// - Since: UNRELEASED
    ///
    @Environment(\.dismiss) private var dismiss;

    ///
    /// macOS Unlock Editing Sheet - Body.
    ///
    /// The description and feature list over the bottom button bar.
    ///
    /// - Since: UNRELEASED
    ///
    internal var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            UnlockEditingDescription()
                .padding(24);

            if let databaseModeHint = DatabaseModeHint.current(isConfigMode: self.deploymentStore.isConfigMode, isUnlocked: self.purchaseStore.isUnlocked) {
                DatabaseModeHintCard(hint: databaseModeHint)
                    .padding(.horizontal, 24)
                    .padding(.bottom, 24);
            }

            Divider();

            HStack(spacing: 12) {
                Button("Restore Purchase") {
                    self.restore();
                }
                .disabled(self.purchaseStore.isPurchasing);

                Spacer(minLength: 16);

                Button("Not Now", role: .cancel) {
                    self.dismiss();
                }
                .keyboardShortcut(.cancelAction);

                Button(self.purchaseStore.buyButtonTitle) {
                    self.buy();
                }
                .keyboardShortcut(.defaultAction)
                .disabled(self.purchaseStore.isPurchasing);
            }
            .padding(.horizontal, 24)
            .padding(.vertical, 16);
        }
        .frame(width: 460)
        .onAppear {
            self.purchaseStore.dismissIssue();
        }
        .onChange(of: self.purchaseStore.isUnlocked) { _, isUnlocked in
            if isUnlocked {
                self.dismiss();
            }
        };
    }

    ///
    /// macOS Unlock Editing Sheet - Buy.
    ///
    /// Starts the purchase.
    ///
    /// - Since: UNRELEASED
    ///
    private func buy() {
        Task {
            await self.purchaseStore.purchase();
        };
    }

    ///
    /// macOS Unlock Editing Sheet - Restore.
    ///
    /// Syncs purchases from the App Store, only from this click.
    ///
    /// - Since: UNRELEASED
    ///
    private func restore() {
        Task {
            await self.purchaseStore.restore();
        };
    }
}

///
/// macOS Unlock Editing Sheet Modifier.
///
/// Presents the macOS unlock sheet with the purchase store passed in, since
/// a Mac window sheet doesn't always inherit environment objects.
///
/// - Since: UNRELEASED
///
private struct MacOS_UnlockEditingSheetModifier: ViewModifier {
    ///
    /// macOS Unlock Editing Sheet Modifier - Is presented.
    ///
    /// Whether the sheet shows.
    ///
    /// - Since: UNRELEASED
    ///
    @Binding fileprivate var isPresented: Bool;

    ///
    /// macOS Unlock Editing Sheet Modifier - Purchase store.
    ///
    /// Shared store passed into the sheet.
    ///
    /// - Since: UNRELEASED
    ///
    @EnvironmentObject private var purchaseStore: PurchaseStore;

    ///
    /// macOS Unlock Editing Sheet Modifier - Deployment store.
    ///
    /// Shared store passed into the sheet, for the open Worker's mode.
    ///
    /// - Since: UNRELEASED
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// macOS Unlock Editing Sheet Modifier - Body.
    ///
    /// The content with the sheet attached.
    ///
    /// - Parameter content: Content.
    ///
    /// - Returns: The content with the sheet.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate func body(content: Content) -> some View {
        content
            .sheet(isPresented: self.$isPresented) {
                MacOS_UnlockEditingSheet()
                    .environmentObject(self.purchaseStore)
                    .environmentObject(self.deploymentStore);
            };
    }
}

extension View {
    ///
    /// View - macOS unlock editing sheet.
    ///
    /// Presents the macOS unlock window sheet.
    ///
    /// - Parameter isPresented: Is presented.
    ///
    /// - Returns: The view with the sheet attached.
    ///
    /// - Since: UNRELEASED
    ///
    internal func macOS_unlockEditingSheet(isPresented: Binding<Bool>) -> some View {
        return self.modifier(MacOS_UnlockEditingSheetModifier(isPresented: isPresented));
    }
}
