package io.cbnventures.brandedshortlinks.billing

/**
 * Unavailable Billing Gateway.
 *
 * Answers as if Google Play Billing isn't on this device. Used for
 * screenshot scenes and view model tests, so they never reach Google Play.
 *
 * @since UNRELEASED
 */
public class UnavailableBillingGateway : PlayBillingGateway {
    /**
     * Unavailable Billing Gateway - Connect.
     *
     * @return StoreResponse
     *
     * @since UNRELEASED
     */
    public override suspend fun connect(): StoreResponse {
        return StoreResponse.BillingUnavailable
    }

    /**
     * Unavailable Billing Gateway - Query Product.
     *
     * @param productId - Product ID.
     *
     * @return ProductQueryResult
     *
     * @since UNRELEASED
     */
    public override suspend fun queryProduct(productId: String): ProductQueryResult {
        return ProductQueryResult(StoreResponse.BillingUnavailable, null)
    }

    /**
     * Unavailable Billing Gateway - Query Purchases.
     *
     * @return PurchasesQueryResult
     *
     * @since UNRELEASED
     */
    public override suspend fun queryPurchases(): PurchasesQueryResult {
        return PurchasesQueryResult(StoreResponse.BillingUnavailable, emptyList())
    }

    /**
     * Unavailable Billing Gateway - Acknowledge.
     *
     * @param purchaseToken - Purchase token.
     *
     * @return StoreResponse
     *
     * @since UNRELEASED
     */
    public override suspend fun acknowledge(purchaseToken: String): StoreResponse {
        return StoreResponse.BillingUnavailable
    }

    /**
     * Unavailable Billing Gateway - Launch Purchase.
     *
     * @param host - Host.
     * @param productId - Product ID.
     *
     * @return StoreResponse
     *
     * @since UNRELEASED
     */
    public override fun launchPurchase(host: PurchaseHost, productId: String): StoreResponse {
        return StoreResponse.BillingUnavailable
    }

    /**
     * Unavailable Billing Gateway - Set Purchases Listener.
     *
     * @param listener - Listener.
     *
     * @since UNRELEASED
     */
    public override fun setPurchasesListener(listener: (StoreResponse, List<StorePurchase>) -> Unit) {
        // Nothing ever changes.
    }
}
