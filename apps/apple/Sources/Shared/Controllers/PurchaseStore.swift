import Foundation;
import StoreKit;
import SwiftUI;

///
/// Purchase Store.
///
/// Owns the Full App Access purchase: the product and its localized price,
/// whether editing is unlocked, and buying and restoring. The unlock lives
/// only on the device; Workers never check it.
///
/// - Since: UNRELEASED
///
@MainActor
internal final class PurchaseStore: ObservableObject {
    ///
    /// Purchase Store - Product ID.
    ///
    /// Non-consumable product that unlocks editing on every Worker.
    ///
    /// - Since: UNRELEASED
    ///
    internal static let productID: String = "io.cbnventures.brandedshortlinks.full_app_access";

    ///
    /// Purchase Store - Product.
    ///
    /// The product from the App Store, with its display name and localized
    /// price, or nil before it loads.
    ///
    /// - Since: UNRELEASED
    ///
    @Published internal private(set) var product: Product? = nil;

    ///
    /// Purchase Store - Is unlocked.
    ///
    /// Whether this Apple Account, or its Family Sharing group, owns the
    /// purchase.
    ///
    /// - Since: UNRELEASED
    ///
    @Published internal private(set) var isUnlocked: Bool = false;

    ///
    /// Purchase Store - Is purchasing.
    ///
    /// Whether a purchase or restore is in progress, which disables the
    /// buttons.
    ///
    /// - Since: UNRELEASED
    ///
    @Published internal private(set) var isPurchasing: Bool = false;

    ///
    /// Purchase Store - Is pending.
    ///
    /// Whether the last purchase waits for approval, such as Ask to Buy.
    ///
    /// - Since: UNRELEASED
    ///
    @Published internal private(set) var isPending: Bool = false;

    ///
    /// Purchase Store - Purchase issue.
    ///
    /// Why the last purchase, restore, or product load failed, shown on the
    /// unlock sheet.
    ///
    /// - Since: UNRELEASED
    ///
    @Published internal var purchaseIssue: String? = nil;

    ///
    /// Purchase Store - Unlocked notice.
    ///
    /// Set once a purchase or restore unlocks editing, so the screen can
    /// show "Editing Unlocked" and clear it.
    ///
    /// - Since: UNRELEASED
    ///
    @Published internal var unlockedNotice: Bool = false;

    ///
    /// Purchase Store - Updates task.
    ///
    /// Listens for transactions made outside the sheet: Ask to Buy approvals,
    /// refunds, Family Sharing changes, and purchases on other devices.
    ///
    /// - Since: UNRELEASED
    ///
    private var updatesTask: Task<Void, Never>? = nil;

    ///
    /// Purchase Store - Constructor.
    ///
    /// Starts locked. The app entry point calls start.
    ///
    /// - Since: UNRELEASED
    ///
    internal init() {}

    ///
    /// Purchase Store - Start.
    ///
    /// Listens for transaction updates, checks the current entitlement, and
    /// loads the product.
    ///
    /// - Since: UNRELEASED
    ///
    internal func start() {
        guard self.updatesTask == nil else {
            return;
        }

        self.updatesTask = Task { [weak self] in
            for await verificationResult in Transaction.updates {
                guard case .verified(let transaction) = verificationResult else {
                    continue;
                }

                await transaction.finish();

                guard let self else {
                    return;
                }

                #if DEBUG
                if transaction.productID == PurchaseStore.productID, transaction.revocationDate == nil, self.debugOverride == .locked {
                    self.debugOverride = .real;
                }
                #endif

                await self.refreshEntitlement();
            }
        };

        Task {
            await self.refreshEntitlement();
            await self.loadProduct();
        };
    }

    ///
    /// Purchase Store - Load product.
    ///
    /// Fetches the product so the sheet can show its name and price.
    ///
    /// - Since: UNRELEASED
    ///
    internal func loadProduct() async {
        do {
            let products = try await Product.products(for: [PurchaseStore.productID]);

            self.product = products.first { product in product.id == PurchaseStore.productID };
        } catch {
            // Keep the price already shown; the screens try again when they open.
            return;
        }
    }

    ///
    /// Purchase Store - Refresh entitlement.
    ///
    /// Reads the current entitlements, including ones shared through Family
    /// Sharing, and unlocks when a verified, unrevoked one is found.
    ///
    /// - Since: UNRELEASED
    ///
    internal func refreshEntitlement() async {
        var entitlements: [PurchaseEntitlement] = [];

        for await verificationResult in Transaction.currentEntitlements {
            guard case .verified(let transaction) = verificationResult else {
                continue;
            }

            entitlements.append(PurchaseEntitlement(productID: transaction.productID, isRevoked: transaction.revocationDate != nil));

            #if DEBUG
            if transaction.productID == PurchaseStore.productID {
                self.debugEntitlementEnvironment = transaction.environment.rawValue;
            }
            #endif
        }

        let wasUnlocked = self.isUnlocked;

        self.isUnlocked = PurchaseStore.unlocks(entitlements);

        #if DEBUG
        if entitlements.isEmpty {
            self.debugEntitlementEnvironment = nil;
        }

        switch self.debugOverride {
            case .real: do {
                break;
            }

            case .locked: do {
                self.isUnlocked = false;
            }

            case .unlocked: do {
                self.isUnlocked = true;
            }
        }
        #endif

        if self.isUnlocked {
            self.isPending = false;
        }

        if self.isUnlocked && !wasUnlocked && self.isPurchasing {
            self.unlockedNotice = true;
        }
    }

    ///
    /// Purchase Store - Purchase.
    ///
    /// Buys the product. A pending purchase unlocks nothing until it is
    /// approved; cancelling leaves the sheet as it was.
    ///
    /// - Returns: Whether editing is unlocked afterwards.
    ///
    /// - Since: UNRELEASED
    ///
    @discardableResult
    internal func purchase() async -> Bool {
        // Busy before the product loads, so a second tap can't start another purchase.
        self.isPurchasing = true;
        self.purchaseIssue = nil;

        defer {
            self.isPurchasing = false;
        }

        if self.product == nil {
            await self.loadProduct();
        }

        guard let product = self.product else {
            self.purchaseIssue = PurchaseStore.storeUnavailableMessage;

            return false;
        }

        do {
            let purchaseResult = try await product.purchase();

            switch purchaseResult {
                case .success(let verificationResult): do {
                    guard case .verified(let transaction) = verificationResult else {
                        self.purchaseIssue = PurchaseStore.purchaseFailedMessage;

                        return false;
                    }

                    return await self.completePurchase(transaction);
                }

                case .pending: do {
                    self.isPending = true;

                    return false;
                }

                case .userCancelled: do {
                    return false;
                }

                @unknown default: do {
                    return false;
                }
            }
        } catch {
            self.purchaseIssue = PurchaseStore.purchaseFailedMessage;

            return false;
        }
    }

    ///
    /// Purchase Store - Complete purchase.
    ///
    /// Finishes a verified purchase transaction, rereads the entitlements,
    /// and shows "Editing Unlocked" when they unlock editing.
    ///
    /// - Parameter transaction: Verified transaction.
    ///
    /// - Returns: Whether editing is unlocked afterwards.
    ///
    /// - Since: UNRELEASED
    ///
    @discardableResult
    internal func completePurchase(_ transaction: StoreKit.Transaction) async -> Bool {
        await transaction.finish();

        #if DEBUG
        if self.debugOverride == .locked {
            self.debugOverride = .real;
        }
        #endif

        await self.refreshEntitlement();

        if self.isUnlocked {
            self.unlockedNotice = true;
        }

        return self.isUnlocked;
    }

    ///
    /// Purchase Store - Restore.
    ///
    /// Asks the App Store to sync this Apple Account's purchases. Apple asks
    /// for this only from a person's tap, as Restore Purchase does.
    ///
    /// - Returns: Whether editing is unlocked afterwards.
    ///
    /// - Since: UNRELEASED
    ///
    @discardableResult
    internal func restore() async -> Bool {
        self.isPurchasing = true;
        self.purchaseIssue = nil;

        defer {
            self.isPurchasing = false;
        }

        do {
            try await AppStore.sync();
        } catch StoreKitError.userCancelled {
            return self.isUnlocked;
        } catch {
            self.purchaseIssue = PurchaseStore.storeUnavailableMessage;

            return self.isUnlocked;
        }

        await self.refreshEntitlement();

        if self.isUnlocked {
            self.unlockedNotice = true;
        }

        self.purchaseIssue = PurchaseStore.restoreIssue(isUnlocked: self.isUnlocked, isPending: self.isPending);

        return self.isUnlocked;
    }

    ///
    /// Purchase Store - Dismiss issue.
    ///
    /// Clears the last purchase or restore error, such as when Full App
    /// Access opens again.
    ///
    /// - Since: UNRELEASED
    ///
    internal func dismissIssue() {
        self.purchaseIssue = nil;
    }

    ///
    /// Purchase Store - Restore issue.
    ///
    /// The message after a restore: "nothing to restore" only when there's
    /// no purchase and no pending one.
    ///
    /// - Parameter isUnlocked: Is unlocked.
    /// - Parameter isPending: Is pending.
    ///
    /// - Returns: The message, or nil.
    ///
    /// - Since: UNRELEASED
    ///
    internal static func restoreIssue(isUnlocked: Bool, isPending: Bool) -> String? {
        if isUnlocked || isPending {
            return nil;
        }

        return PurchaseStore.nothingToRestoreMessage;
    }

    ///
    /// Purchase Store - Buy button title.
    ///
    /// "Buy for £9.99" with the store's localized price, or "Buy" while the
    /// product loads. The price is never written into the app.
    ///
    /// - Since: UNRELEASED
    ///
    internal var buyButtonTitle: String {
        return PurchaseStore.buyButtonTitle(displayPrice: self.product.map { product in product.displayPrice });
    }

    ///
    /// Purchase Store - Unlocks.
    ///
    /// Whether any entitlement is the Full App Access product and hasn't been
    /// refunded or revoked.
    ///
    /// - Parameter entitlements: Entitlements.
    ///
    /// - Returns: Whether editing is unlocked.
    ///
    /// - Since: UNRELEASED
    ///
    internal static func unlocks(_ entitlements: [PurchaseEntitlement]) -> Bool {
        return entitlements.contains { entitlement in
            return entitlement.productID == PurchaseStore.productID && !entitlement.isRevoked;
        };
    }

    ///
    /// Purchase Store - Buy button title for a price.
    ///
    /// "Buy for %1$s", or "Buy" without a price.
    ///
    /// - Parameter displayPrice: Display price.
    ///
    /// - Returns: The title.
    ///
    /// - Since: UNRELEASED
    ///
    internal static func buyButtonTitle(displayPrice: String?) -> String {
        guard let displayPrice, !displayPrice.isEmpty else {
            return "Buy";
        }

        return "Buy for \(displayPrice)";
    }

    #if DEBUG
    ///
    /// Purchase Store - Set unlocked for previews.
    ///
    /// Debug-only. Unlocks or locks editing without StoreKit, for previews and
    /// screenshots.
    ///
    /// - Parameter isUnlocked: Is unlocked.
    ///
    /// - Since: UNRELEASED
    ///
    internal func setUnlockedForPreviews(_ isUnlocked: Bool) {
        self.isUnlocked = isUnlocked;
    }

    ///
    /// Purchase Store - Debug override key.
    ///
    /// Debug-only. User defaults key of the developer override.
    ///
    /// - Since: UNRELEASED
    ///
    private static let debugOverrideKey: String = "debug.fullAppAccess.override";

    ///
    /// Purchase Store - Debug override.
    ///
    /// Debug-only. Real shows what StoreKit reports; Locked and Unlocked force
    /// Full App Access off or on. A completed purchase turns Locked back to
    /// Real, so the purchase flow can be tested again and again.
    ///
    /// - Since: UNRELEASED
    ///
    internal var debugOverride: DebugFullAppAccessOverride {
        get {
            return DebugFullAppAccessOverride(rawValue: UserDefaults.standard.string(forKey: PurchaseStore.debugOverrideKey) ?? "") ?? .real;
        }
        set {
            UserDefaults.standard.set(newValue.rawValue, forKey: PurchaseStore.debugOverrideKey);
        }
    }

    ///
    /// Purchase Store - Debug entitlement environment.
    ///
    /// Debug-only. StoreKit environment of the Full App Access purchase
    /// (Xcode, Sandbox or Production), or nil when there is none.
    ///
    /// - Since: UNRELEASED
    ///
    @Published internal private(set) var debugEntitlementEnvironment: String? = nil;

    ///
    /// Purchase Store - Debug set override.
    ///
    /// Debug-only. Sets the developer override and re-reads StoreKit.
    ///
    /// - Parameter override: Override.
    ///
    /// - Since: UNRELEASED
    ///
    internal func debugSetOverride(_ override: DebugFullAppAccessOverride) async {
        self.objectWillChange.send();

        self.debugOverride = override;

        await self.refreshEntitlement();
    }
    #endif

    ///
    /// Purchase Store - Purchase failed message.
    ///
    /// Shown when the App Store refused or couldn't check the purchase.
    ///
    /// - Since: UNRELEASED
    ///
    internal static let purchaseFailedMessage: String = "The purchase didn't go through. Try again.";

    ///
    /// Purchase Store - Store unavailable message.
    ///
    /// Shown when the App Store can't be reached.
    ///
    /// - Since: UNRELEASED
    ///
    internal static let storeUnavailableMessage: String = "The App Store isn't available right now. Try again later.";

    ///
    /// Purchase Store - Nothing to restore message.
    ///
    /// Shown when Restore Purchase found no purchase for this Apple Account.
    ///
    /// - Since: UNRELEASED
    ///
    internal static let nothingToRestoreMessage: String = "No purchase was found for this Apple Account.";
}

///
/// Purchase Entitlement.
///
/// The parts of a verified transaction that decide the unlock.
///
/// - Since: UNRELEASED
///
internal struct PurchaseEntitlement: Equatable, Sendable {
    ///
    /// Purchase Entitlement - Product ID.
    ///
    /// Product the transaction is for.
    ///
    /// - Since: UNRELEASED
    ///
    internal let productID: String;

    ///
    /// Purchase Entitlement - Is revoked.
    ///
    /// Whether the App Store refunded or revoked it.
    ///
    /// - Since: UNRELEASED
    ///
    internal let isRevoked: Bool;
}

#if DEBUG
///
/// Debug Full App Access Override.
///
/// Debug-only developer override, in picker order.
///
/// - Since: UNRELEASED
///
internal enum DebugFullAppAccessOverride: String, CaseIterable, Identifiable {
    ///
    /// Debug Full App Access Override - Real.
    ///
    /// Shows what StoreKit reports.
    ///
    /// - Since: UNRELEASED
    ///
    case real = "Real";

    ///
    /// Debug Full App Access Override - Locked.
    ///
    /// Shows Full App Access as locked, even with a purchase.
    ///
    /// - Since: UNRELEASED
    ///
    case locked = "Locked";

    ///
    /// Debug Full App Access Override - Unlocked.
    ///
    /// Shows Full App Access as unlocked, even without a purchase.
    ///
    /// - Since: UNRELEASED
    ///
    case unlocked = "Unlocked";

    ///
    /// Debug Full App Access Override - ID.
    ///
    /// - Since: UNRELEASED
    ///
    internal var id: String {
        return self.rawValue;
    }
}
#endif
