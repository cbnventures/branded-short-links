import Foundation;
import StoreKit;
import StoreKitTest;
import Testing;

@testable import BSL;

///
/// Purchase Store Tests.
///
/// Covers which entitlements unlock editing, the Buy button title, and a
/// full purchase against the local StoreKit configuration file, so no
/// App Store account or network is needed.
///
/// - Since: UNRELEASED
///
@MainActor
@Suite(.serialized)
internal struct PurchaseStoreTests {
    #if DEBUG
    ///
    /// Purchase Store Tests - Debug lock.
    ///
    /// The Debug-only developer lock shows Full App Access as locked and lets
    /// go again, and is remembered across launches.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func debugLockForcesLocked() async {
        let store = PurchaseStore();
        let savedLock = store.debugForcesLocked;

        defer {
            store.debugForcesLocked = savedLock;
        }

        await store.debugSetForcesLocked(true);

        #expect(store.isUnlocked == false);
        #expect(PurchaseStore().debugForcesLocked == true);

        await store.debugSetForcesLocked(false);

        #expect(store.debugForcesLocked == false);
    }
    #endif

    ///
    /// Purchase Store Tests - Entitlements.
    ///
    /// Only an unrevoked Full App Access entitlement unlocks editing.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func entitlementsUnlock() {
        #expect(!PurchaseStore.unlocks([]));
        #expect(PurchaseStore.unlocks([PurchaseEntitlement(productID: PurchaseStore.productID, isRevoked: false)]));
        #expect(!PurchaseStore.unlocks([PurchaseEntitlement(productID: PurchaseStore.productID, isRevoked: true)]));
        #expect(!PurchaseStore.unlocks([PurchaseEntitlement(productID: "io.cbnventures.sample.other", isRevoked: false)]));
    }

    ///
    /// Purchase Store Tests - Buy button title.
    ///
    /// The price comes from the App Store, and the button still reads
    /// "Buy" before it loads.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func buyButtonTitle() {
        #expect(PurchaseStore.buyButtonTitle(displayPrice: "$9.99") == "Buy for $9.99");
        #expect(PurchaseStore.buyButtonTitle(displayPrice: nil) == "Buy");
        #expect(PurchaseStore.buyButtonTitle(displayPrice: "") == "Buy");
    }

    ///
    /// Purchase Store Tests - Restore issue.
    ///
    /// Restore says nothing was found only when there's no purchase and no
    /// pending one; a pending purchase keeps its own note.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func restoreIssue() {
        #expect(PurchaseStore.restoreIssue(isUnlocked: false, isPending: false) == PurchaseStore.nothingToRestoreMessage);
        #expect(PurchaseStore.restoreIssue(isUnlocked: false, isPending: true) == nil);
        #expect(PurchaseStore.restoreIssue(isUnlocked: true, isPending: false) == nil);
    }

    ///
    /// Purchase Store Tests - Dismiss issue.
    ///
    /// Leaving or reopening Full App Access clears an old error.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func dismissIssue() {
        let purchaseStore = PurchaseStore();

        purchaseStore.purchaseIssue = PurchaseStore.purchaseFailedMessage;
        purchaseStore.dismissIssue();

        #expect(purchaseStore.purchaseIssue == nil);
    }

    ///
    /// Purchase Store Tests - Demo is always unlocked.
    ///
    /// Editing in the demo never needs the purchase.
    ///
    /// - Since: UNRELEASED
    ///
    @Test
    internal func demoIsAlwaysUnlocked() {
        #expect(EditingGate.isUnlocked(isPurchased: false, isDemo: true));
        #expect(EditingGate.isUnlocked(isPurchased: true, isDemo: false));
        #expect(!EditingGate.isUnlocked(isPurchased: false, isDemo: false));
    }

    ///
    /// Purchase Store Tests - Local purchase and refund.
    ///
    /// Loads the product from the StoreKit configuration file, buys it
    /// through the test session, and checks that a refund locks editing
    /// again. The test session makes the purchase, never Product.purchase(),
    /// so no App Store sheet appears and nothing waits for a click.
    ///
    /// - Since: UNRELEASED
    ///
    @Test(.timeLimit(.minutes(1)))
    internal func localPurchase() async throws {
        let configurationURL = try #require(Bundle(for: PurchaseStoreTestsBundleMarker.self).url(forResource: "FullAppAccess", withExtension: "storekit"));
        let testSession: SKTestSession;

        do {
            testSession = try SKTestSession(contentsOf: configurationURL);
        } catch StoreKitError.notEntitled {
            try Test.cancel(PurchaseStoreTests.unsignedHostComment);
        }

        testSession.resetToDefaultState();
        testSession.disableDialogs = true;
        testSession.askToBuyEnabled = false;
        testSession.clearTransactions();

        defer {
            testSession.clearTransactions();
        }

        let purchaseStore = PurchaseStore();

        await purchaseStore.loadProduct();

        let product = try #require(purchaseStore.product);

        #expect(product.type == .nonConsumable);
        #expect(product.isFamilyShareable);
        #expect(purchaseStore.buyButtonTitle == "Buy for \(product.displayPrice)");

        await purchaseStore.refreshEntitlement();

        #expect(!purchaseStore.isUnlocked);

        let transaction: StoreKit.Transaction;

        do {
            transaction = try await testSession.buyProduct(identifier: PurchaseStore.productID);
        } catch StoreKitError.notEntitled {
            try Test.cancel(PurchaseStoreTests.unsignedHostComment);
        }

        #expect(transaction.productID == PurchaseStore.productID, "The test session bought \(transaction.productID), not \(PurchaseStore.productID).");

        // The purchase reaches Transaction.currentEntitlements shortly after; check for up to 5 seconds.
        var didUnlock = false;

        for _ in 0..<50 {
            didUnlock = await purchaseStore.completePurchase(transaction);

            if didUnlock {
                break;
            }

            try await Task.sleep(for: .milliseconds(100));
        }

        if !didUnlock {
            Issue.record("The purchase didn't unlock editing. \(await PurchaseStoreTests.entitlementReport())");
        }

        #expect(didUnlock);
        #expect(purchaseStore.isUnlocked);
        #expect(purchaseStore.unlockedNotice);
        #expect(purchaseStore.purchaseIssue == nil);

        #if DEBUG
        let savedLock = purchaseStore.debugForcesLocked;

        await purchaseStore.debugSetForcesLocked(true);

        #expect(!purchaseStore.isUnlocked, "The developer lock didn't hide the purchase.");

        await purchaseStore.debugSetForcesLocked(false);

        #expect(purchaseStore.isUnlocked, "Turning off the developer lock didn't show the purchase again.");

        purchaseStore.debugForcesLocked = savedLock;
        #endif

        try testSession.refundTransaction(identifier: UInt(transaction.id));

        // The refund reaches Transaction.currentEntitlements shortly after; check for up to 5 seconds.
        for _ in 0..<50 {
            await purchaseStore.refreshEntitlement();

            if !purchaseStore.isUnlocked {
                break;
            }

            try await Task.sleep(for: .milliseconds(100));
        }

        #expect(!purchaseStore.isUnlocked);
    }

    ///
    /// Purchase Store Tests - Unsigned host comment.
    ///
    /// StoreKit testing only runs in a signed test host, so unsigned runs
    /// (CODE_SIGNING_ALLOWED=NO) skip the purchase test with this reason.
    ///
    /// - Since: UNRELEASED
    ///
    private static let unsignedHostComment: Comment = "StoreKit testing needs a signed test host. Run the tests with code signing to cover the purchase.";

    ///
    /// Purchase Store Tests - Entitlement report.
    ///
    /// Describes what StoreKit returned, for a failing purchase test: every
    /// current entitlement (product, verified or the verification error,
    /// revoked) and the latest transaction for the Full App Access product.
    ///
    /// - Returns: The report.
    ///
    /// - Since: UNRELEASED
    ///
    private static func entitlementReport() async -> String {
        var lines: [String] = [];

        for await verificationResult in StoreKit.Transaction.currentEntitlements {
            switch verificationResult {
                case .verified(let transaction): do {
                    lines.append("\(transaction.productID): verified, revoked \(transaction.revocationDate != nil)");
                }

                case .unverified(let transaction, let verificationError): do {
                    lines.append("\(transaction.productID): unverified (\(verificationError)), revoked \(transaction.revocationDate != nil)");
                }
            }
        }

        let latest: String;

        switch await StoreKit.Transaction.latest(for: PurchaseStore.productID) {
            case .verified(let transaction): do {
                latest = "verified, product \(transaction.productID), revoked \(transaction.revocationDate != nil)";
            }

            case .unverified(let transaction, let verificationError): do {
                latest = "unverified (\(verificationError)), product \(transaction.productID)";
            }

            case nil: do {
                latest = "none";
            }
        }

        return "Current entitlements (\(lines.count)): [\(lines.joined(separator: "; "))]. Latest for \(PurchaseStore.productID): \(latest).";
    }
}

///
/// Purchase Store Tests Bundle Marker.
///
/// A class in the test bundle, used to find the StoreKit configuration
/// file copied into the test bundle's resources.
///
/// - Since: UNRELEASED
///
internal final class PurchaseStoreTestsBundleMarker {}
