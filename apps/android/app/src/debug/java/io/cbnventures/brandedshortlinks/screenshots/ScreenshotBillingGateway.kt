package io.cbnventures.brandedshortlinks.screenshots

import io.cbnventures.brandedshortlinks.billing.PlayBillingGateway
import io.cbnventures.brandedshortlinks.billing.ProductQueryResult
import io.cbnventures.brandedshortlinks.billing.PurchaseHost
import io.cbnventures.brandedshortlinks.billing.PurchaseStore
import io.cbnventures.brandedshortlinks.billing.PurchasesQueryResult
import io.cbnventures.brandedshortlinks.billing.StoreProduct
import io.cbnventures.brandedshortlinks.billing.StorePurchase
import io.cbnventures.brandedshortlinks.billing.StorePurchaseState
import io.cbnventures.brandedshortlinks.billing.StoreResponse

/**
 * Screenshot Billing Gateway.
 *
 * Debug-only stand-in for Google Play in screenshot scenes. Full App Access
 * is already bought and acknowledged, so editing screens show unlocked and
 * no purchase notice appears. Nothing reaches Google Play.
 *
 * @since 2.3.0
 */
public class ScreenshotBillingGateway : PlayBillingGateway {
    /**
     * Screenshot Billing Gateway - Connect.
     *
     * Connects straight away.
     *
     * @return StoreResponse
     *
     * @since 2.3.0
     */
    public override suspend fun connect(): StoreResponse {
        return StoreResponse.Ok
    }

    /**
     * Screenshot Billing Gateway - Query Product.
     *
     * Returns Full App Access at its store price.
     *
     * @param productId - Product ID.
     *
     * @return ProductQueryResult
     *
     * @since 2.3.0
     */
    public override suspend fun queryProduct(productId: String): ProductQueryResult {
        return ProductQueryResult(StoreResponse.Ok, StoreProduct(productId = productId, formattedPrice = "\$9.99"))
    }

    /**
     * Screenshot Billing Gateway - Query Purchases.
     *
     * Returns one bought, acknowledged Full App Access purchase.
     *
     * @return PurchasesQueryResult
     *
     * @since 2.3.0
     */
    public override suspend fun queryPurchases(): PurchasesQueryResult {
        val purchase = StorePurchase(
            productIds = listOf(PurchaseStore.PRODUCT_ID),
            state = StorePurchaseState.Purchased,
            isAcknowledged = true,
            purchaseToken = "screenshot-purchase-token",
        )

        return PurchasesQueryResult(StoreResponse.Ok, listOf(purchase))
    }

    /**
     * Screenshot Billing Gateway - Acknowledge.
     *
     * Accepts the acknowledgement.
     *
     * @param purchaseToken - Purchase token.
     *
     * @return StoreResponse
     *
     * @since 2.3.0
     */
    public override suspend fun acknowledge(purchaseToken: String): StoreResponse {
        return StoreResponse.Ok
    }

    /**
     * Screenshot Billing Gateway - Launch Purchase.
     *
     * Says the product is already owned.
     *
     * @param host - Host.
     * @param productId - Product ID.
     *
     * @return StoreResponse
     *
     * @since 2.3.0
     */
    public override fun launchPurchase(host: PurchaseHost, productId: String): StoreResponse {
        return StoreResponse.ItemAlreadyOwned
    }

    /**
     * Screenshot Billing Gateway - Set Purchases Listener.
     *
     * @param listener - Listener.
     *
     * @since 2.3.0
     */
    public override fun setPurchasesListener(listener: (StoreResponse, List<StorePurchase>) -> Unit) {
        // Nothing ever changes.
    }
}
