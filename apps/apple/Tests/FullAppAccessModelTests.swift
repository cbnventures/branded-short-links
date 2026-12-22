import Foundation;
import Testing;

@testable import BSL;

///
/// Full App Access Model Tests.
///
/// Covers how the purchase state maps to the Full App Access screen and the
/// Settings row: which note shows, when Buy and Restore are on, the price
/// pill, and the feature list.
///
/// - Since: UNRELEASED
///
@MainActor
internal struct FullAppAccessModelTests {
    ///
    /// Full App Access Model Tests - Locked.
    ///
    /// Nothing bought yet: Buy and Restore are on, no note shows, and the
    /// Settings row shows the store's price.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func locked() {
        let state = FullAppAccessState.make(isUnlocked: false, isPending: false, isPurchasing: false, purchaseIssue: nil, displayPrice: "$9.99");

        #expect(state.status == .locked);
        #expect(state.notice == nil);
        #expect(state.showsPurchaseButtons);
        #expect(state.isBuyEnabled);
        #expect(state.isRestoreEnabled);
        #expect(state.settingsBadge == .price("$9.99"));
    }

    ///
    /// Full App Access Model Tests - Pending.
    ///
    /// Ask to Buy waits: the pending note shows, Buy is off, Restore stays
    /// on, and nothing unlocks.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func pending() {
        let state = FullAppAccessState.make(isUnlocked: false, isPending: true, isPurchasing: false, purchaseIssue: nil, displayPrice: "$9.99");

        #expect(state.status == .pending);
        #expect(state.notice == .pending);
        #expect(state.showsPurchaseButtons);
        #expect(!state.isBuyEnabled);
        #expect(state.isRestoreEnabled);
        #expect(state.settingsBadge == .price("$9.99"));
    }

    ///
    /// Full App Access Model Tests - Error.
    ///
    /// A failed purchase shows its message, and only one note shows at a
    /// time, even while a purchase is pending.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func error() {
        let failed = FullAppAccessState.make(isUnlocked: false, isPending: false, isPurchasing: false, purchaseIssue: PurchaseStore.purchaseFailedMessage, displayPrice: "$9.99");
        let failedWhilePending = FullAppAccessState.make(isUnlocked: false, isPending: true, isPurchasing: false, purchaseIssue: PurchaseStore.storeUnavailableMessage, displayPrice: "$9.99");

        #expect(failed.notice == .error(PurchaseStore.purchaseFailedMessage));
        #expect(failed.isBuyEnabled);
        #expect(failedWhilePending.notice == .error(PurchaseStore.storeUnavailableMessage));
        #expect(!failedWhilePending.isBuyEnabled);
    }

    ///
    /// Full App Access Model Tests - Purchasing.
    ///
    /// While a purchase or restore runs, both buttons are off.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func purchasing() {
        let state = FullAppAccessState.make(isUnlocked: false, isPending: false, isPurchasing: true, purchaseIssue: nil, displayPrice: "$9.99");

        #expect(state.isBusy);
        #expect(!state.isBuyEnabled);
        #expect(!state.isRestoreEnabled);
    }

    ///
    /// Full App Access Model Tests - Unlocked.
    ///
    /// Once bought, no Buy or Restore shows, no stale note shows, and the
    /// Settings row says "Unlocked" instead of a price.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func unlocked() {
        let state = FullAppAccessState.make(isUnlocked: true, isPending: true, isPurchasing: false, purchaseIssue: PurchaseStore.nothingToRestoreMessage, displayPrice: "$9.99");

        #expect(state.status == .unlocked);
        #expect(state.notice == nil);
        #expect(!state.showsPurchaseButtons);
        #expect(state.settingsBadge == .unlocked);
    }

    ///
    /// Full App Access Model Tests - Price not loaded.
    ///
    /// Before the App Store answers, the Settings row shows no price; the
    /// price is never written into the app.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func priceNotLoaded() {
        #expect(FullAppAccessState.make(isUnlocked: false, isPending: false, isPurchasing: false, purchaseIssue: nil, displayPrice: nil).settingsBadge == .none);
        #expect(FullAppAccessState.make(isUnlocked: false, isPending: false, isPurchasing: false, purchaseIssue: nil, displayPrice: "").settingsBadge == .none);
    }

    ///
    /// Full App Access Model Tests - Features.
    ///
    /// The four paid features, in order, each with its SF Symbol and its own
    /// title and detail.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func features() {
        #expect(FullAppAccessFeature.allCases == [.links, .trackers, .accessTokens, .workerSettings]);
        #expect(FullAppAccessFeature.allCases.map(\.systemImage) == ["link", "antenna.radiowaves.left.and.right", "lock.shield", "gearshape"]);
        #expect(Set(FullAppAccessFeature.allCases.map(\.title)).count == 4);
        #expect(Set(FullAppAccessFeature.allCases.map(\.detail)).count == 4);
        #expect(FullAppAccessFeature.allCases.allSatisfy { feature in !feature.detail.isEmpty });
    }

    ///
    /// Full App Access Model Tests - Always free.
    ///
    /// Viewing, the CLI, and the demo stay free, each with an SF Symbol.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func alwaysFree() {
        #expect(FullAppAccessFreeItem.allCases == [.viewing, .cli, .demo]);
        #expect(FullAppAccessFreeItem.allCases.allSatisfy { item in !item.title.isEmpty && !item.systemImage.isEmpty });
    }
}
