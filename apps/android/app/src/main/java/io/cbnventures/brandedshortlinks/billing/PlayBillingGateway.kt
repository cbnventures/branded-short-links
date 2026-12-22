package io.cbnventures.brandedshortlinks.billing

/**
 * Play Billing Gateway.
 *
 * The project-owned boundary around Google Play Billing. The app talks only
 * to this interface; the real gateway wraps BillingClient, and tests use a
 * fake so they never show purchase UI or reach Google Play.
 *
 * @since UNRELEASED
 */
public interface PlayBillingGateway {
    /**
     * Play Billing Gateway - Connect.
     *
     * Connects to Google Play, or answers OK when already connected.
     *
     * @return StoreResponse
     *
     * @since UNRELEASED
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
     * @since UNRELEASED
     */
    public suspend fun queryProduct(productId: String): ProductQueryResult

    /**
     * Play Billing Gateway - Query Purchases.
     *
     * Reads the one-time purchases this Google account owns or has pending.
     *
     * @return PurchasesQueryResult
     *
     * @since UNRELEASED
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
     * @since UNRELEASED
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
     * @since UNRELEASED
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
     * @since UNRELEASED
     */
    public fun setPurchasesListener(listener: (StoreResponse, List<StorePurchase>) -> Unit)
}

/**
 * Purchase Host.
 *
 * What the purchase sheet opens over. The real gateway needs an Activity;
 * the interface stays free of Android types so tests can pass a stand-in.
 *
 * @since UNRELEASED
 */
public interface PurchaseHost

/**
 * Store Response.
 *
 * Google Play's answer codes, in the app's own type.
 *
 * @since UNRELEASED
 */
public enum class StoreResponse {
    /**
     * Store Response - Ok.
     *
     * @since UNRELEASED
     */
    Ok,

    /**
     * Store Response - User Canceled.
     *
     * @since UNRELEASED
     */
    UserCanceled,

    /**
     * Store Response - Item Already Owned.
     *
     * @since UNRELEASED
     */
    ItemAlreadyOwned,

    /**
     * Store Response - Item Unavailable.
     *
     * @since UNRELEASED
     */
    ItemUnavailable,

    /**
     * Store Response - Service Unavailable.
     *
     * Covers a lost connection and timeouts too.
     *
     * @since UNRELEASED
     */
    ServiceUnavailable,

    /**
     * Store Response - Billing Unavailable.
     *
     * @since UNRELEASED
     */
    BillingUnavailable,

    /**
     * Store Response - Network Error.
     *
     * @since UNRELEASED
     */
    NetworkError,

    /**
     * Store Response - Developer Error.
     *
     * @since UNRELEASED
     */
    DeveloperError,

    /**
     * Store Response - Error.
     *
     * Any other failure.
     *
     * @since UNRELEASED
     */
    Error,
}

/**
 * Store Product.
 *
 * A product Google Play can sell, with its localized price.
 *
 * @since UNRELEASED
 */
public data class StoreProduct(
    /**
     * Store Product - Product ID.
     *
     * @since UNRELEASED
     */
    public val productId: String,

    /**
     * Store Product - Formatted Price.
     *
     * The price exactly as Google Play formats it, such as "£9.99".
     *
     * @since UNRELEASED
     */
    public val formattedPrice: String,
)

/**
 * Store Purchase State.
 *
 * @since UNRELEASED
 */
public enum class StorePurchaseState {
    /**
     * Store Purchase State - Purchased.
     *
     * @since UNRELEASED
     */
    Purchased,

    /**
     * Store Purchase State - Pending.
     *
     * Waiting for payment, such as cash at a store; it unlocks nothing yet.
     *
     * @since UNRELEASED
     */
    Pending,

    /**
     * Store Purchase State - Unspecified.
     *
     * @since UNRELEASED
     */
    Unspecified,
}

/**
 * Store Purchase.
 *
 * One purchase from Google Play.
 *
 * @since UNRELEASED
 */
public data class StorePurchase(
    /**
     * Store Purchase - Product IDs.
     *
     * @since UNRELEASED
     */
    public val productIds: List<String>,

    /**
     * Store Purchase - State.
     *
     * @since UNRELEASED
     */
    public val state: StorePurchaseState,

    /**
     * Store Purchase - Is Acknowledged.
     *
     * @since UNRELEASED
     */
    public val isAcknowledged: Boolean,

    /**
     * Store Purchase - Purchase Token.
     *
     * @since UNRELEASED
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
     * @since UNRELEASED
     */
    public override fun toString(): String {
        return "StorePurchase(productIds=${this.productIds}, state=${this.state}, isAcknowledged=${this.isAcknowledged})"
    }
}

/**
 * Product Query Result.
 *
 * @since UNRELEASED
 */
public data class ProductQueryResult(
    /**
     * Product Query Result - Response.
     *
     * @since UNRELEASED
     */
    public val response: StoreResponse,

    /**
     * Product Query Result - Product.
     *
     * Null when the query failed or Google Play doesn't know the product.
     *
     * @since UNRELEASED
     */
    public val product: StoreProduct?,
)

/**
 * Purchases Query Result.
 *
 * @since UNRELEASED
 */
public data class PurchasesQueryResult(
    /**
     * Purchases Query Result - Response.
     *
     * @since UNRELEASED
     */
    public val response: StoreResponse,

    /**
     * Purchases Query Result - Purchases.
     *
     * @since UNRELEASED
     */
    public val purchases: List<StorePurchase>,
)
