import SwiftUI;
import UIKit;

///
/// iOS Full App Access Panel.
///
/// The Full App Access content on iPhone and iPad: the icon, title, pill and
/// description, one pending or error note, what's included and what stays
/// free, over a pinned bottom area with Buy, Restore Purchase, and the legal
/// links. Used by the screen pushed from Settings and by the quick sheet that
/// locked actions open.
///
/// - Since: UNRELEASED
///
internal struct iOS_FullAppAccessPanel: View {
    ///
    /// iOS Full App Access Panel - Purchase store.
    ///
    /// Shared store that holds the product and buys it.
    ///
    /// - Since: UNRELEASED
    ///
    @EnvironmentObject private var purchaseStore: PurchaseStore;

    ///
    /// iOS Full App Access Panel - Deployment store.
    ///
    /// Shared store holding the open Worker's mode.
    ///
    /// - Since: UNRELEASED
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// iOS Full App Access Panel - Is restoring.
    ///
    /// Restore was tapped, so its button shows the spinner instead of Buy.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var isRestoring: Bool = false;

    ///
    /// iOS Full App Access Panel - Database mode hint ID.
    ///
    /// List row ID of the "Editing Needs Database Mode" note, for scrolling
    /// to it from above Buy.
    ///
    /// - Since: UNRELEASED
    ///
    private static let databaseModeHintID: String = "databaseModeHint";

    ///
    /// iOS Full App Access Panel - State.
    ///
    /// - Since: UNRELEASED
    ///
    private var state: FullAppAccessState {
        return self.purchaseStore.fullAppAccessState;
    }

    ///
    /// iOS Full App Access Panel - Database mode hint.
    ///
    /// The "Editing Needs Database Mode" note when the open Worker is in
    /// Config mode, or nil.
    ///
    /// - Since: UNRELEASED
    ///
    private var databaseModeHint: DatabaseModeHint? {
        return DatabaseModeHint.current(isConfigMode: self.deploymentStore.isConfigMode, isUnlocked: self.state.status == .unlocked);
    }

    ///
    /// iOS Full App Access Panel - Body.
    ///
    /// An inset grouped list with the purchase buttons pinned below it.
    ///
    /// - Since: UNRELEASED
    ///
    internal var body: some View {
        ScrollViewReader { scrollProxy in
            self.list
                .safeAreaInset(edge: .bottom, spacing: 0) {
                    self.bottomArea(scrollProxy: scrollProxy);
                };
        }
        .onAppear {
            self.purchaseStore.dismissIssue();
        }
        .task {
            // The launch load may have failed offline; try again when the screen opens.
            if self.purchaseStore.product == nil {
                await self.purchaseStore.loadProduct();
            }
        }
        .onChange(of: self.state.notice) { _, notice in
            switch notice {
                case .pending: do {
                    AccessibilityNotification.Announcement("\(String(localized: "Purchase pending")). \(FullAppAccessCopy.pendingMessage)").post();
                }

                case .error(let message): do {
                    AccessibilityNotification.Announcement(message).post();
                }

                case nil: do {
                    break;
                }
            }
        };
    }

    ///
    /// iOS Full App Access Panel - List.
    ///
    /// The header, any notes, the feature list, and what stays free.
    ///
    /// - Since: UNRELEASED
    ///
    private var list: some View {
        List {
            Section {
                self.header
                    .frame(maxWidth: .infinity)
                    .listRowBackground(Color.clear)
                    .listRowInsets(EdgeInsets(top: 8, leading: 16, bottom: 4, trailing: 16));

                if let notice = self.state.notice {
                    iOS_FullAppAccessNoticeView(notice: notice)
                        .listRowBackground(Color.clear)
                        .listRowInsets(EdgeInsets(top: 8, leading: 0, bottom: 0, trailing: 0));
                }

                if let databaseModeHint = self.databaseModeHint {
                    DatabaseModeHintCard(hint: databaseModeHint)
                        .id(iOS_FullAppAccessPanel.databaseModeHintID)
                        .listRowBackground(Color.clear)
                        .listRowSeparator(.hidden)
                        .listRowInsets(EdgeInsets(top: 8, leading: 0, bottom: 0, trailing: 0));
                }
            }
            .listSectionSeparator(.hidden);

            Section(FullAppAccessCopy.includesHeader) {
                ForEach(FullAppAccessFeature.allCases) { feature in
                    iOS_FullAppAccessFeatureRow(feature: feature, isUnlocked: self.state.status == .unlocked);
                }
            }

            if self.state.status != .unlocked {
                Section(FullAppAccessCopy.alwaysFreeHeader) {
                    ForEach(FullAppAccessFreeItem.allCases) { item in
                        Label(item.title, systemImage: item.systemImage)
                            .foregroundStyle(.secondary);
                    }
                }
            }

            #if DEBUG
            Section {
                Picker(selection: Binding(
                    get: {
                        return self.purchaseStore.debugOverride;
                    },
                    set: { override in
                        Task {
                            await self.purchaseStore.debugSetOverride(override);
                        };
                    }
                )) {
                    ForEach(DebugFullAppAccessOverride.allCases) { override in
                        Text(verbatim: override.rawValue)
                            .tag(override);
                    }
                } label: {
                    Text(verbatim: "Debug: Full App Access");

                    Text(verbatim: "StoreKit purchase: \(self.purchaseStore.debugEntitlementEnvironment ?? "none")");
                };
            } header: {
                Text(verbatim: "Debug");
            }
            #endif
        }
        .listStyle(.insetGrouped);
    }

    ///
    /// iOS Full App Access Panel - Header.
    ///
    /// The app icon (with a check badge once unlocked), the title, the
    /// one-time purchase or "Unlocked" pill, and the description.
    ///
    /// - Since: UNRELEASED
    ///
    private var header: some View {
        VStack(spacing: 12) {
            Image("BrandedShortLinksIcon")
                .resizable()
                .scaledToFit()
                .frame(width: 88, height: 88)
                .overlay(alignment: .bottomTrailing) {
                    if self.state.status == .unlocked {
                        Image(systemName: "checkmark.seal.fill")
                            .font(.title2)
                            .symbolRenderingMode(.palette)
                            .foregroundStyle(.white, BrandPalette.accent)
                            .background(Circle().fill(BrandSurfaces.pageBackground).padding(-3))
                            .offset(x: 6, y: 6);
                    }
                }
                .accessibilityHidden(true);

            Text(verbatim: FullAppAccessCopy.title)
                .font(.title.bold())
                .multilineTextAlignment(.center)
                .accessibilityAddTraits(.isHeader);

            if self.state.status == .unlocked {
                iOS_FullAppAccessPill(text: FullAppAccessCopy.unlockedPill, systemImage: "checkmark");
            } else {
                iOS_FullAppAccessPill(text: FullAppAccessCopy.pill, systemImage: nil);
            }

            Text(verbatim: self.state.status == .unlocked ? FullAppAccessCopy.unlockedMessage : FullAppAccessCopy.description)
                .font(.subheadline)
                .foregroundStyle(.secondary)
                .multilineTextAlignment(.center)
                .fixedSize(horizontal: false, vertical: true);
        }
        .padding(.vertical, 8);
    }

    ///
    /// iOS Full App Access Panel - Bottom area.
    ///
    /// Buy and Restore Purchase with 16 points between them, then Terms of
    /// Use and Privacy Policy. Once unlocked, only the legal links stay. On a
    /// Config-mode Worker, a short reminder sits above Buy and scrolls to
    /// the note, so it's seen before buying even when the note is below the
    /// fold.
    ///
    /// - Parameter scrollProxy: Scroll proxy of the list.
    ///
    /// - Returns: The pinned area.
    ///
    /// - Since: UNRELEASED
    ///
    private func bottomArea(scrollProxy: ScrollViewProxy) -> some View {
        VStack(spacing: 16) {
            if self.databaseModeHint == .beforePurchase {
                Button {
                    withAnimation {
                        scrollProxy.scrollTo(iOS_FullAppAccessPanel.databaseModeHintID, anchor: .center);
                    }
                } label: {
                    Label(DatabaseModeHintCopy.purchaseReminder, systemImage: "cylinder.split.1x2")
                        .font(.footnote.weight(.semibold))
                        .foregroundStyle(BrandPalette.amber)
                        .multilineTextAlignment(.center)
                        .frame(minHeight: 44)
                        .contentShape(Rectangle());
                }
                .buttonStyle(.borderless)
                .padding(.vertical, -8);
            }

            if self.state.showsPurchaseButtons {
                Button {
                    self.buy();
                } label: {
                    if self.state.isBusy && !self.isRestoring {
                        ProgressView();
                    } else {
                        Text(verbatim: self.purchaseStore.buyButtonTitle);
                    }
                }
                .buttonStyle(BrandPrimaryButtonStyle())
                .disabled(!self.state.isBuyEnabled)
                .accessibilityIdentifier("full_app_access_buy");

                Button {
                    self.restore();
                } label: {
                    if self.state.isBusy && self.isRestoring {
                        ProgressView();
                    } else {
                        Text("Restore Purchase");
                    }
                }
                .buttonStyle(BrandTonalButtonStyle())
                .disabled(!self.state.isRestoreEnabled)
                .opacity(self.state.isRestoreEnabled ? 1 : 0.4)
                .accessibilityIdentifier("full_app_access_restore");
            }

            ViewThatFits(in: .horizontal) {
                HStack(spacing: 6) {
                    self.termsLink;

                    Text(verbatim: "·")
                        .foregroundStyle(.secondary)
                        .accessibilityHidden(true);

                    self.privacyLink;
                }

                VStack(spacing: 0) {
                    self.termsLink;
                    self.privacyLink;
                }
            }
            .font(.footnote)
            .tint(BrandPalette.accent);
        }
        .padding(.horizontal, 20)
        .padding(.top, 16)
        .padding(.bottom, 16)
        .frame(maxWidth: .infinity)
        .background(.bar);
    }

    ///
    /// iOS Full App Access Panel - Terms link.
    ///
    /// At least 44 points tall so it's easy to tap.
    ///
    /// - Since: UNRELEASED
    ///
    @ViewBuilder
    private var termsLink: some View {
        if let termsOfUseURL = ProductLinks.termsOfUseURL {
            Link(destination: termsOfUseURL) {
                Text("Terms of Use")
                    .frame(minHeight: 44)
                    .contentShape(Rectangle());
            };
        }
    }

    ///
    /// iOS Full App Access Panel - Privacy link.
    ///
    /// At least 44 points tall so it's easy to tap.
    ///
    /// - Since: UNRELEASED
    ///
    @ViewBuilder
    private var privacyLink: some View {
        if let privacyPolicyURL = ProductLinks.privacyPolicyURL {
            Link(destination: privacyPolicyURL) {
                Text("Privacy Policy")
                    .frame(minHeight: 44)
                    .contentShape(Rectangle());
            };
        }
    }

    ///
    /// iOS Full App Access Panel - Buy.
    ///
    /// - Since: UNRELEASED
    ///
    private func buy() {
        self.isRestoring = false;

        Task {
            await self.purchaseStore.purchase();
        };
    }

    ///
    /// iOS Full App Access Panel - Restore.
    ///
    /// Syncs purchases from the App Store, only from this tap.
    ///
    /// - Since: UNRELEASED
    ///
    private func restore() {
        self.isRestoring = true;

        Task {
            await self.purchaseStore.restore();

            self.isRestoring = false;
        };
    }
}

///
/// iOS Full App Access Pill.
///
/// A lime-tinted capsule, such as "One-time purchase · All your Workers",
/// "Unlocked", or the price.
///
/// - Since: UNRELEASED
///
internal struct iOS_FullAppAccessPill: View {
    ///
    /// iOS Full App Access Pill - Text.
    ///
    /// - Since: UNRELEASED
    ///
    internal let text: String;

    ///
    /// iOS Full App Access Pill - System image.
    ///
    /// - Since: UNRELEASED
    ///
    internal let systemImage: String?;

    ///
    /// iOS Full App Access Pill - Body.
    ///
    /// - Since: UNRELEASED
    ///
    internal var body: some View {
        HStack(spacing: 4) {
            if let systemImage = self.systemImage {
                Image(systemName: systemImage)
                    .accessibilityHidden(true);
            }

            Text(verbatim: self.text)
                .multilineTextAlignment(.center);
        }
        .font(.footnote.weight(.semibold))
        .foregroundStyle(BrandPalette.accent)
        .padding(.horizontal, 10)
        .padding(.vertical, 4)
        .background(RoundedRectangle(cornerRadius: 12, style: .continuous).fill(BrandPalette.tonalFill));
    }
}

///
/// iOS Full App Access Error Text.
///
/// Darker red (#B3261E) in light mode and light red (#F2B8B5) in dark mode,
/// readable on the red-tinted fill where system red is too light. Declared
/// outside any view so UIKit can resolve it from any thread.
///
/// - Since: UNRELEASED
///
private let iOS_fullAppAccessErrorText: Color = Color(uiColor: UIColor { (traitCollection: UITraitCollection) -> UIColor in
    if traitCollection.userInterfaceStyle == .dark {
        return UIColor(red: 0xF2 / 255, green: 0xB8 / 255, blue: 0xB5 / 255, alpha: 1);
    }

    return UIColor(red: 0xB3 / 255, green: 0x26 / 255, blue: 0x1E / 255, alpha: 1);
});

///
/// iOS Full App Access Notice View.
///
/// The amber "Purchase pending" note or the red error message.
///
/// - Since: UNRELEASED
///
private struct iOS_FullAppAccessNoticeView: View {
    ///
    /// iOS Full App Access Notice View - Notice.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate let notice: FullAppAccessNotice;

    ///
    /// iOS Full App Access Notice View - Error text.
    ///
    /// - Since: UNRELEASED
    ///
    private static let errorText: Color = iOS_fullAppAccessErrorText;

    ///
    /// iOS Full App Access Notice View - Body.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate var body: some View {
        switch self.notice {
            case .pending: do {
                HStack(alignment: .top, spacing: 10) {
                    Image(systemName: "clock")
                        .foregroundStyle(BrandPalette.amber);

                    VStack(alignment: .leading, spacing: 2) {
                        Text("Purchase pending")
                            .font(.subheadline.weight(.semibold))
                            .foregroundStyle(BrandPalette.amber);

                        Text(verbatim: FullAppAccessCopy.pendingMessage)
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                            .fixedSize(horizontal: false, vertical: true);
                    }

                    Spacer(minLength: 0);
                }
                .padding(14)
                .background(RoundedRectangle(cornerRadius: 14, style: .continuous).fill(BrandPalette.amberFill))
                .accessibilityElement(children: .combine);
            }

            case .error(let message): do {
                HStack(alignment: .top, spacing: 10) {
                    Image(systemName: "exclamationmark.triangle.fill")
                        .foregroundStyle(iOS_FullAppAccessNoticeView.errorText);

                    Text(verbatim: message)
                        .font(.subheadline)
                        .foregroundStyle(iOS_FullAppAccessNoticeView.errorText)
                        .fixedSize(horizontal: false, vertical: true);

                    Spacer(minLength: 0);
                }
                .padding(14)
                .background(RoundedRectangle(cornerRadius: 14, style: .continuous).fill(Color.red.opacity(0.1)))
                .accessibilityElement(children: .combine);
            }
        }
    }
}

///
/// iOS Full App Access Feature Row.
///
/// A feature's SF Symbol in a lime tile, its name and detail, and a check
/// once unlocked.
///
/// - Since: UNRELEASED
///
private struct iOS_FullAppAccessFeatureRow: View {
    ///
    /// iOS Full App Access Feature Row - Feature.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate let feature: FullAppAccessFeature;

    ///
    /// iOS Full App Access Feature Row - Is unlocked.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate let isUnlocked: Bool;

    ///
    /// iOS Full App Access Feature Row - Body.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate var body: some View {
        HStack(spacing: 12) {
            Image(systemName: self.feature.systemImage)
                .font(.body)
                .foregroundStyle(BrandPalette.accent)
                .frame(width: 32, height: 32)
                .background(RoundedRectangle(cornerRadius: 8, style: .continuous).fill(BrandPalette.tonalFill))
                .accessibilityHidden(true);

            VStack(alignment: .leading, spacing: 2) {
                Text(verbatim: self.feature.title)
                    .font(.body.weight(.semibold));

                Text(verbatim: self.feature.detail)
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                    .fixedSize(horizontal: false, vertical: true);
            }

            Spacer(minLength: 8);

            if self.isUnlocked {
                Image(systemName: "checkmark")
                    .font(.body.weight(.semibold))
                    .foregroundStyle(BrandPalette.accent)
                    .accessibilityLabel(FullAppAccessCopy.unlockedPill);
            }
        }
        .padding(.vertical, 2)
        .accessibilityElement(children: .combine);
    }
}
