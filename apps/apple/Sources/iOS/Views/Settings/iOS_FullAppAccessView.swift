import SwiftUI;

///
/// iOS Full App Access View.
///
/// The Full App Access screen pushed inside the Settings sheet. It keeps
/// the back button and has no Done or Close button; swiping down still
/// closes Settings.
///
/// - Since: UNRELEASED
///
internal struct iOS_FullAppAccessView: View {
    ///
    /// iOS Full App Access View - Body.
    ///
    /// - Since: UNRELEASED
    ///
    internal var body: some View {
        iOS_FullAppAccessPanel()
            .navigationTitle(FullAppAccessCopy.title)
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                // The large title in the panel already names the screen.
                ToolbarItem(placement: .principal) {
                    EmptyView();
                }
            };
    }
}

///
/// iOS Full App Access Settings Section.
///
/// The top Settings section: the app icon, title, summary, and the price or
/// "Unlocked" pill, opening the Full App Access screen.
///
/// - Since: UNRELEASED
///
internal struct iOS_FullAppAccessSettingsSection: View {
    ///
    /// iOS Full App Access Settings Section - Purchase store.
    ///
    /// - Since: UNRELEASED
    ///
    @EnvironmentObject private var purchaseStore: PurchaseStore;

    ///
    /// iOS Full App Access Settings Section - Dynamic type size.
    ///
    /// At accessibility text sizes the badge moves under the text so the
    /// title and summary keep their width.
    ///
    /// - Since: UNRELEASED
    ///
    @Environment(\.dynamicTypeSize) private var dynamicTypeSize: DynamicTypeSize;

    ///
    /// iOS Full App Access Settings Section - Body.
    ///
    /// - Since: UNRELEASED
    ///
    internal var body: some View {
        let state = self.purchaseStore.fullAppAccessState;

        Section {
            NavigationLink {
                iOS_FullAppAccessView();
            } label: {
                HStack(spacing: 12) {
                    Image("BrandedShortLinksIcon")
                        .resizable()
                        .scaledToFit()
                        .frame(width: 48, height: 48)
                        .accessibilityHidden(true);

                    VStack(alignment: .leading, spacing: 2) {
                        Text(verbatim: FullAppAccessCopy.title)
                            .font(.headline);

                        Text(verbatim: state.status == .unlocked ? FullAppAccessCopy.settingsSummaryUnlocked : FullAppAccessCopy.settingsSummary)
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                            .fixedSize(horizontal: false, vertical: true);

                        if self.dynamicTypeSize.isAccessibilitySize {
                            self.badge(state.settingsBadge)
                                .padding(.top, 6);
                        }
                    }

                    if !self.dynamicTypeSize.isAccessibilitySize {
                        Spacer(minLength: 8);

                        self.badge(state.settingsBadge);
                    }
                }
                .padding(.vertical, 6);
            }
            .accessibilityIdentifier("settings_full_app_access")
            .task {
                // The launch load may have failed offline; try again when Settings opens.
                if self.purchaseStore.product == nil {
                    await self.purchaseStore.loadProduct();
                }
            };
        } header: {
            Text(verbatim: FullAppAccessCopy.title);
        } footer: {
            if state.status != .unlocked {
                Text(verbatim: FullAppAccessCopy.settingsFooter);
            }
        }
    }

    ///
    /// iOS Full App Access Settings Section - Badge.
    ///
    /// The price, the "Unlocked" pill, or nothing while the price loads.
    ///
    /// - Parameter settingsBadge: Settings badge.
    ///
    /// - Returns: The badge.
    ///
    /// - Since: UNRELEASED
    ///
    @ViewBuilder
    private func badge(_ settingsBadge: FullAppAccessSettingsBadge) -> some View {
        switch settingsBadge {
            case .price(let displayPrice): do {
                iOS_FullAppAccessPill(text: displayPrice, systemImage: nil);
            }

            case .unlocked: do {
                iOS_FullAppAccessPill(text: FullAppAccessCopy.unlockedPill, systemImage: "checkmark");
            }

            case .none: do {
                EmptyView();
            }
        }
    }
}
