package io.cbnventures.brandedshortlinks.billing

import android.app.Activity
import android.content.Context
import com.android.billingclient.api.AcknowledgePurchaseParams
import com.android.billingclient.api.BillingClient
import com.android.billingclient.api.BillingClientStateListener
import com.android.billingclient.api.BillingFlowParams
import com.android.billingclient.api.BillingResult
import com.android.billingclient.api.PendingPurchasesParams
import com.android.billingclient.api.ProductDetails
import com.android.billingclient.api.Purchase
import com.android.billingclient.api.QueryProductDetailsParams
import com.android.billingclient.api.QueryPurchasesParams
import kotlin.coroutines.resume
import kotlinx.coroutines.suspendCancellableCoroutine

/**
 * Activity Purchase Host.
 *
 * Opens Google Play's purchase sheet over an Activity.
 *
 * @since UNRELEASED
 */
public class ActivityPurchaseHost(
    /**
     * Activity Purchase Host - Activity.
     *
     * @since UNRELEASED
     */
    public val activity: Activity,
) : PurchaseHost

/**
 * Play Billing Client Gateway.
 *
 * The real gateway: wraps Google Play Billing Library 8's BillingClient
 * with pending one-time purchases and automatic reconnection turned on.
 *
 * @since UNRELEASED
 */
public class PlayBillingClientGateway(context: Context) : PlayBillingGateway {
    /**
     * Play Billing Client Gateway - Purchases Listener.
     *
     * @private
     * @since UNRELEASED
     */
    private var purchasesListener: (StoreResponse, List<StorePurchase>) -> Unit = { _, _ -> }

    /**
     * Play Billing Client Gateway - Product Details.
     *
     * Keeps the details read by queryProduct, which the purchase sheet needs.
     *
     * @private
     * @since UNRELEASED
     */
    private val productDetails: MutableMap<String, ProductDetails> = mutableMapOf()

    /**
     * Play Billing Client Gateway - Billing Client.
     *
     * @private
     * @since UNRELEASED
     */
    private val billingClient: BillingClient = BillingClient.newBuilder(context.applicationContext)
        .setListener { billingResult, purchases ->
            val storePurchases = if (purchases == null) emptyList() else purchases.map { purchase -> storePurchase(purchase) }

            this.purchasesListener(storeResponse(billingResult), storePurchases)
        }
        .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
        .enableAutoServiceReconnection()
        .build()

    /**
     * Play Billing Client Gateway - Connect.
     *
     * @return StoreResponse
     *
     * @since UNRELEASED
     */
    public override suspend fun connect(): StoreResponse {
        if (this.billingClient.isReady) {
            return StoreResponse.Ok
        }

        return suspendCancellableCoroutine { continuation ->
            this.billingClient.startConnection(object : BillingClientStateListener {
                public override fun onBillingSetupFinished(billingResult: BillingResult) {
                    if (continuation.isActive) {
                        continuation.resume(storeResponse(billingResult))
                    }
                }

                public override fun onBillingServiceDisconnected() {
                    if (continuation.isActive) {
                        continuation.resume(StoreResponse.ServiceUnavailable)
                    }
                }
            })
        }
    }

    /**
     * Play Billing Client Gateway - Query Product.
     *
     * @param productId - Product ID.
     *
     * @return ProductQueryResult
     *
     * @since UNRELEASED
     */
    public override suspend fun queryProduct(productId: String): ProductQueryResult {
        val queryProduct = QueryProductDetailsParams.Product.newBuilder()
            .setProductId(productId)
            .setProductType(BillingClient.ProductType.INAPP)
            .build()
        val queryParams = QueryProductDetailsParams.newBuilder()
            .setProductList(listOf(queryProduct))
            .build()

        return suspendCancellableCoroutine { continuation ->
            this.billingClient.queryProductDetailsAsync(queryParams) { billingResult, queryResult ->
                val response = storeResponse(billingResult)
                val matchingDetails = queryResult.productDetailsList.firstOrNull { details -> details.productId == productId }
                val offerDetails = if (matchingDetails == null) null else matchingDetails.oneTimePurchaseOfferDetails

                val product = if (matchingDetails != null && offerDetails != null) {
                    this.productDetails[productId] = matchingDetails

                    StoreProduct(productId = productId, formattedPrice = offerDetails.formattedPrice)
                } else {
                    null
                }

                if (continuation.isActive) {
                    continuation.resume(ProductQueryResult(response = response, product = product))
                }
            }
        }
    }

    /**
     * Play Billing Client Gateway - Query Purchases.
     *
     * @return PurchasesQueryResult
     *
     * @since UNRELEASED
     */
    public override suspend fun queryPurchases(): PurchasesQueryResult {
        val queryParams = QueryPurchasesParams.newBuilder()
            .setProductType(BillingClient.ProductType.INAPP)
            .build()

        return suspendCancellableCoroutine { continuation ->
            this.billingClient.queryPurchasesAsync(queryParams) { billingResult, purchases ->
                val storePurchases = purchases.map { purchase -> storePurchase(purchase) }

                if (continuation.isActive) {
                    continuation.resume(PurchasesQueryResult(response = storeResponse(billingResult), purchases = storePurchases))
                }
            }
        }
    }

    /**
     * Play Billing Client Gateway - Acknowledge.
     *
     * @param purchaseToken - Purchase token.
     *
     * @return StoreResponse
     *
     * @since UNRELEASED
     */
    public override suspend fun acknowledge(purchaseToken: String): StoreResponse {
        val acknowledgeParams = AcknowledgePurchaseParams.newBuilder()
            .setPurchaseToken(purchaseToken)
            .build()

        return suspendCancellableCoroutine { continuation ->
            this.billingClient.acknowledgePurchase(acknowledgeParams) { billingResult ->
                if (continuation.isActive) {
                    continuation.resume(storeResponse(billingResult))
                }
            }
        }
    }

    /**
     * Play Billing Client Gateway - Launch Purchase.
     *
     * @param host - Host.
     * @param productId - Product ID.
     *
     * @return StoreResponse
     *
     * @since UNRELEASED
     */
    public override fun launchPurchase(host: PurchaseHost, productId: String): StoreResponse {
        val details = this.productDetails[productId]

        if (host !is ActivityPurchaseHost || details == null) {
            return StoreResponse.DeveloperError
        }

        val offerDetails = details.oneTimePurchaseOfferDetails
        val offerToken = if (offerDetails == null) null else offerDetails.offerToken

        if (offerToken == null) {
            return StoreResponse.ItemUnavailable
        }

        val productParams = BillingFlowParams.ProductDetailsParams.newBuilder()
            .setProductDetails(details)
            .setOfferToken(offerToken)
            .build()
        val flowParams = BillingFlowParams.newBuilder()
            .setProductDetailsParamsList(listOf(productParams))
            .build()
        val billingResult = this.billingClient.launchBillingFlow(host.activity, flowParams)

        return storeResponse(billingResult)
    }

    /**
     * Play Billing Client Gateway - Set Purchases Listener.
     *
     * @param listener - Listener.
     *
     * @since UNRELEASED
     */
    public override fun setPurchasesListener(listener: (StoreResponse, List<StorePurchase>) -> Unit) {
        this.purchasesListener = listener
    }

    /**
     * Play Billing Client Gateway - Companion.
     *
     * @since UNRELEASED
     */
    public companion object {
        /**
         * Play Billing Client Gateway - Store Response.
         *
         * @param billingResult - Billing result.
         *
         * @return StoreResponse
         *
         * @private
         * @since UNRELEASED
         */
        private fun storeResponse(billingResult: BillingResult): StoreResponse {
            return when (billingResult.responseCode) {
                BillingClient.BillingResponseCode.OK -> {
                    StoreResponse.Ok
                }

                BillingClient.BillingResponseCode.USER_CANCELED -> {
                    StoreResponse.UserCanceled
                }

                BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED -> {
                    StoreResponse.ItemAlreadyOwned
                }

                BillingClient.BillingResponseCode.ITEM_UNAVAILABLE -> {
                    StoreResponse.ItemUnavailable
                }

                BillingClient.BillingResponseCode.SERVICE_UNAVAILABLE,
                BillingClient.BillingResponseCode.SERVICE_DISCONNECTED,
                -> {
                    StoreResponse.ServiceUnavailable
                }

                BillingClient.BillingResponseCode.BILLING_UNAVAILABLE -> {
                    StoreResponse.BillingUnavailable
                }

                BillingClient.BillingResponseCode.NETWORK_ERROR -> {
                    StoreResponse.NetworkError
                }

                BillingClient.BillingResponseCode.DEVELOPER_ERROR -> {
                    StoreResponse.DeveloperError
                }

                else -> {
                    StoreResponse.Error
                }
            }
        }

        /**
         * Play Billing Client Gateway - Store Purchase.
         *
         * @param purchase - Purchase.
         *
         * @return StorePurchase
         *
         * @private
         * @since UNRELEASED
         */
        private fun storePurchase(purchase: Purchase): StorePurchase {
            val purchaseState = when (purchase.purchaseState) {
                Purchase.PurchaseState.PURCHASED -> {
                    StorePurchaseState.Purchased
                }

                Purchase.PurchaseState.PENDING -> {
                    StorePurchaseState.Pending
                }

                else -> {
                    StorePurchaseState.Unspecified
                }
            }

            return StorePurchase(
                productIds = purchase.products.toList(),
                state = purchaseState,
                isAcknowledged = purchase.isAcknowledged,
                purchaseToken = purchase.purchaseToken,
            )
        }
    }
}
