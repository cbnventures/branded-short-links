package io.cbnventures.brandedshortlinks.billing

/**
 * Play Billing Gateway.
 *
 * The project-owned boundary around Google Play Billing. The app talks only
 * to this interface; the real gateway wraps BillingClient, and tests use a
 * fake so they never show purchase UI or reach Google Play.
 *
 * @since 2.3.0
 */
public interface PlayBillingGateway {
    /**
     * Play Billing Gateway - Connect.
     *
     * Connects to Google Play, or answers OK when already connected.
     *
     * @return StoreResponse
     *
     * @since 2.3.0
     */
    public suspend fun connect(): StoreResponse

    /**
     * Play Billing Gateway - Query Product.
     *
     * Reads a one-time product and its localized price; the product is null
     * when Google Play doesn't know it.
     *
     * @param productId - Product ID.
     *
     * @return ProductQueryResult
     *
     * @since 2.3.0
     */
    public suspend fun queryProduct(productId: String): ProductQueryResult

    /**
     * Play Billing Gateway - Query Purchases.
     *
     * Reads the one-time purchases this Google account owns or has pending.
     *
     * @return PurchasesQueryResult
     *
     * @since 2.3.0
     */
    public suspend fun queryPurchases(): PurchasesQueryResult

    /**
     * Play Billing Gateway - Acknowledge.
     *
     * Acknowledges a purchase, so Google Play doesn't refund it after three
     * days.
     *
     * @param purchaseToken - Purchase token.
     *
     * @return StoreResponse
     *
     * @since 2.3.0
     */
    public suspend fun acknowledge(purchaseToken: String): StoreResponse

    /**
     * Play Billing Gateway - Launch Purchase.
     *
     * Opens Google Play's purchase sheet for a product read by
     * queryProduct; the result arrives through the purchases listener.
     *
     * @param host - Host.
     * @param productId - Product ID.
     *
     * @return StoreResponse
     *
     * @since 2.3.0
     */
    public fun launchPurchase(host: PurchaseHost, productId: String): StoreResponse

    /**
     * Play Billing Gateway - Set Purchases Listener.
     *
     * Receives purchases that change outside a query, such as the result of
     * the purchase sheet or a pending purchase that completes.
     *
     * @param listener - Listener.
     *
     * @since 2.3.0
     */
    public fun setPurchasesListener(listener: (StoreResponse, List<StorePurchase>) -> Unit)
}

/**
 * Purchase Host.
 *
 * What the purchase sheet opens over. The real gateway needs an Activity;
 * the interface stays free of Android types so tests can pass a stand-in.
 *
 * @since 2.3.0
 */
public interface PurchaseHost

/**
 * Store Response.
 *
 * Google Play's answer codes, in the app's own type.
 *
 * @since 2.3.0
 */
public enum class StoreResponse {
    /**
     * Store Response - Ok.
     *
     * @since 2.3.0
     */
    Ok,

    /**
     * Store Response - User Canceled.
     *
     * @since 2.3.0
     */
    UserCanceled,

    /**
     * Store Response - Item Already Owned.
     *
     * @since 2.3.0
     */
    ItemAlreadyOwned,

    /**
     * Store Response - Item Unavailable.
     *
     * @since 2.3.0
     */
    ItemUnavailable,

    /**
     * Store Response - Service Unavailable.
     *
     * Covers a lost connection and timeouts too.
     *
     * @since 2.3.0
     */
    ServiceUnavailable,

    /**
     * Store Response - Billing Unavailable.
     *
     * @since 2.3.0
     */
    BillingUnavailable,

    /**
     * Store Response - Network Error.
     *
     * @since 2.3.0
     */
    NetworkError,

    /**
     * Store Response - Developer Error.
     *
     * @since 2.3.0
     */
    DeveloperError,

    /**
     * Store Response - Error.
     *
     * Any other failure.
     *
     * @since 2.3.0
     */
    Error,
}

/**
 * Store Product.
 *
 * A product Google Play can sell, with its localized price.
 *
 * @since 2.3.0
 */
public data class StoreProduct(
    /**
     * Store Product - Product ID.
     *
     * @since 2.3.0
     */
    public val productId: String,

    /**
     * Store Product - Formatted Price.
     *
     * The price exactly as Google Play formats it, such as "£9.99".
     *
     * @since 2.3.0
     */
    public val formattedPrice: String,
)

/**
 * Store Purchase State.
 *
 * @since 2.3.0
 */
public enum class StorePurchaseState {
    /**
     * Store Purchase State - Purchased.
     *
     * @since 2.3.0
     */
    Purchased,

    /**
     * Store Purchase State - Pending.
     *
     * Waiting for payment, such as cash at a store; it unlocks nothing yet.
     *
     * @since 2.3.0
     */
    Pending,

    /**
     * Store Purchase State - Unspecified.
     *
     * @since 2.3.0
     */
    Unspecified,
}

/**
 * Store Purchase.
 *
 * One purchase from Google Play.
 *
 * @since 2.3.0
 */
public data class StorePurchase(
    /**
     * Store Purchase - Product IDs.
     *
     * @since 2.3.0
     */
    public val productIds: List<String>,

    /**
     * Store Purchase - State.
     *
     * @since 2.3.0
     */
    public val state: StorePurchaseState,

    /**
     * Store Purchase - Is Acknowledged.
     *
     * @since 2.3.0
     */
    public val isAcknowledged: Boolean,

    /**
     * Store Purchase - Purchase Token.
     *
     * @since 2.3.0
     */
    public val purchaseToken: String,
) {
    /**
     * Store Purchase - To String.
     *
     * Leaves the purchase token out of logs.
     *
     * @return String
     *
     * @since 2.3.0
     */
    public override fun toString(): String {
        return "StorePurchase(productIds=${this.productIds}, state=${this.state}, isAcknowledged=${this.isAcknowledged})"
    }
}

/**
 * Product Query Result.
 *
 * @since 2.3.0
 */
public data class ProductQueryResult(
    /**
     * Product Query Result - Response.
     *
     * @since 2.3.0
     */
    public val response: StoreResponse,

    /**
     * Product Query Result - Product.
     *
     * Null when the query failed or Google Play doesn't know the product.
     *
     * @since 2.3.0
     */
    public val product: StoreProduct?,
)

/**
 * Purchases Query Result.
 *
 * @since 2.3.0
 */
public data class PurchasesQueryResult(
    /**
     * Purchases Query Result - Response.
     *
     * @since 2.3.0
     */
    public val response: StoreResponse,

    /**
     * Purchases Query Result - Purchases.
     *
     * @since 2.3.0
     */
    public val purchases: List<StorePurchase>,
)
