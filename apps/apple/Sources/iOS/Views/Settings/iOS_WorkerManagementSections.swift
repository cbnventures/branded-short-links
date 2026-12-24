import SwiftUI;

///
/// Worker Management Sections.
///
/// What a Database-mode Worker adds to its details in Settings: the Worker
/// settings for everyone, then Trackers and Access Tokens for Admins. Before
/// editing is unlocked, the two rows open the unlock sheet.
///
/// - Since: 2.3.0
///
internal struct iOS_WorkerManagementSections: View {
    ///
    /// Worker Management Sections - Deployment store.
    ///
    /// Shared store holding the mode and role.
    ///
    /// - Since: 2.3.0
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// Worker Management Sections - Purchase store.
    ///
    /// Shared store that says whether editing is unlocked.
    ///
    /// - Since: 2.3.0
    ///
    @EnvironmentObject private var purchaseStore: PurchaseStore;

    ///
    /// Worker Management Sections - Is showing unlock.
    ///
    /// Whether the unlock sheet shows.
    ///
    /// - Since: 2.3.0
    ///
    @State private var isShowingUnlock: Bool = false;

    ///
    /// Worker Management Sections - Is unlocked.
    ///
    /// Whether the rows open their screens straight away.
    ///
    /// - Since: 2.3.0
    ///
    private var isUnlocked: Bool {
        return EditingGate.isUnlocked(isPurchased: self.purchaseStore.isUnlocked, isDemo: self.deploymentStore.isDemo);
    }

    ///
    /// Worker Management Sections - Body.
    ///
    /// The settings section, then the Admin rows. Based on the last verified
    /// mode and role, so pushed screens (and any form open on them) stay
    /// while the Worker is offline or briefly unavailable.
    ///
    /// - Since: 2.3.0
    ///
    internal var body: some View {
        if self.deploymentStore.isDatabaseMode {
            iOS_WorkerSettingsView();
        }

        if self.deploymentStore.hasAdminRole {
            Section {
                // On one row only: a modifier on the Section repeats on every
                // row and would present the unlock sheet twice.
                self.row(title: "Trackers", systemImage: "antenna.radiowaves.left.and.right") {
                    iOS_TrackersView();
                }
                .iOS_unlockEditingSheet(isPresented: self.$isShowingUnlock);

                self.row(title: "Access Tokens", systemImage: "lock.shield") {
                    iOS_AccessTokensView();
                };
            };
        }
    }

    ///
    /// Worker Management Sections - Row.
    ///
    /// A navigation row when unlocked; otherwise a row that opens the unlock
    /// sheet, so people can see what the purchase does.
    ///
    /// - Parameter title: Title.
    /// - Parameter systemImage: System image.
    /// - Parameter destination: Destination.
    ///
    /// - Returns: The row.
    ///
    /// - Since: 2.3.0
    ///
    @ViewBuilder
    private func row<Destination: View>(title: LocalizedStringKey, systemImage: String, @ViewBuilder destination: @escaping () -> Destination) -> some View {
        if self.isUnlocked {
            NavigationLink {
                destination();
            } label: {
                Label(title, systemImage: systemImage);
            };
        } else {
            Button {
                self.isShowingUnlock = true;
            } label: {
                HStack {
                    Label(title, systemImage: systemImage)
                        .foregroundStyle(Color.primary);

                    Spacer(minLength: 8);

                    Image(systemName: "chevron.right")
                        .font(.footnote.weight(.semibold))
                        .foregroundStyle(Color(uiColor: .tertiaryLabel))
                        .accessibilityHidden(true);
                }
                .contentShape(Rectangle());
            };
        }
    }
}
