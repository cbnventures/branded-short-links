package io.cbnventures.brandedshortlinks.billing

import io.cbnventures.brandedshortlinks.debugtools.DebugTools
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

/**
 * Purchase Store.
 *
 * Owns the one-time "Full App Access" purchase on Google Play. Editing
 * unlocks only for a PURCHASED purchase; a PENDING one shows "Purchase
 * pending" and unlocks nothing. Every purchased, unacknowledged purchase is
 * acknowledged, including ones found on a later query. There is no server:
 * the purchase is checked at launch and every time the app comes back.
 *
 * @since UNRELEASED
 */
public class PurchaseStore(
    /**
     * Purchase Store - Gateway.
     *
     * @private
     * @since UNRELEASED
     */
    private val gateway: PlayBillingGateway,

    /**
     * Purchase Store - Scope.
     *
     * Runs work started by Google Play's listener.
     *
     * @private
     * @since UNRELEASED
     */
    private val scope: CoroutineScope,
) {
    /**
     * Purchase Store - Mutable State.
     *
     * @private
     * @since UNRELEASED
     */
    private val mutableState: MutableStateFlow<PurchaseState> = MutableStateFlow(PurchaseState())

    /**
     * Purchase Store - State.
     *
     * @since UNRELEASED
     */
    public val state: StateFlow<PurchaseState> = this.mutableState.asStateFlow()

    /**
     * Purchase Store - Is Play Unlocked.
     *
     * What Google Play last reported, before the debug override.
     *
     * @since UNRELEASED
     */
    private var isPlayUnlocked: Boolean = false

    /**
     * Purchase Store - Debug Set Override.
     *
     * Debug-only developer override (only the debug build's Debug section
     * calls it): Real shows what Google Play reports, Locked and Unlocked
     * force Full App Access off or on, since the .debug app can't buy.
     *
     * @param override - Override.
     *
     * @since UNRELEASED
     */
    public fun debugSetOverride(override: DebugFullAppAccessOverride) {
        if (!DebugTools.IS_AVAILABLE) {
            return
        }

        this.mutableState.update { currentState ->
            currentState.copy(
                debugOverride = override,
                isUnlocked = override.apply(this.isPlayUnlocked),
            )
        }
    }

    /**
     * Purchase Store - Has Started.
     *
     * @private
     * @since UNRELEASED
     */
    private var hasStarted: Boolean = false

    /**
     * Purchase Store - Connect Lock.
     *
     * Guards the check and set of the pending connect.
     *
     * @private
     * @since UNRELEASED
     */
    private val connectLock: Any = Any()

    /**
     * Purchase Store - Pending Connect.
     *
     * The connection attempt in flight, shared by every caller that arrives
     * while Google Play is still connecting; null once it settles.
     *
     * @private
     * @since UNRELEASED
     */
    private var pendingConnect: CompletableDeferred<StoreResponse>? = null

    /**
     * Purchase Store - Start.
     *
     * Listens for purchase changes, then checks the purchase and loads the
     * price. Safe to call more than once.
     *
     * @since UNRELEASED
     */
    public fun start() {
        if (this.hasStarted) {
            return
        }

        this.hasStarted = true

        this.gateway.setPurchasesListener { response, purchases ->
            this.scope.launch {
                this@PurchaseStore.handlePurchasesUpdated(response, purchases)
            }
        }

        this.scope.launch {
            this@PurchaseStore.refresh()

            this@PurchaseStore.loadProduct()
        }
    }

    /**
     * Purchase Store - Connect.
     *
     * Connects to Google Play once at a time: a caller that arrives while an
     * attempt is in flight (the launch query and an onResume refresh, say)
     * waits for that attempt's answer instead of starting another.
     *
     * @return StoreResponse
     *
     * @private
     * @since UNRELEASED
     */
    private suspend fun connect(): StoreResponse {
        var isOwner = false
        val attempt = synchronized(this.connectLock) {
            val pending = this.pendingConnect

            if (pending != null) {
                pending
            } else {
                val created = CompletableDeferred<StoreResponse>()

                this.pendingConnect = created
                isOwner = true

                created
            }
        }

        if (!isOwner) {
            return attempt.await()
        }

        var response: StoreResponse = StoreResponse.ServiceUnavailable

        try {
            response = this.gateway.connect()
        } finally {
            synchronized(this.connectLock) {
                this.pendingConnect = null
            }

            attempt.complete(response)
        }

        return response
    }

    /**
     * Purchase Store - Refresh.
     *
     * Re-queries Google Play's purchases (at launch and in onResume). When
     * Google Play can't answer, the last known state stays.
     *
     * @return Boolean - Whether Google Play answered.
     *
     * @since UNRELEASED
     */
    public suspend fun refresh(): Boolean {
        val connectResponse = this.connect()

        if (connectResponse != StoreResponse.Ok) {
            return false
        }

        val queryResult = this.gateway.queryPurchases()

        if (queryResult.response != StoreResponse.Ok) {
            return false
        }

        this.applyPurchases(queryResult.purchases)

        return true
    }

    /**
     * Purchase Store - Load Product.
     *
     * Reads the product and its localized price. A product Google Play
     * doesn't know (for example before it's published) is marked not found,
     * and the sheet says it can't be bought yet.
     *
     * @since UNRELEASED
     */
    public suspend fun loadProduct() {
        val connectResponse = this.connect()

        if (connectResponse != StoreResponse.Ok) {
            this.mutableState.update { currentState -> currentState.copy(productStatus = ProductStatus.Unavailable) }

            return
        }

        val queryResult = this.gateway.queryProduct(PRODUCT_ID)
        val product = queryResult.product
        val didAnswer = queryResult.response == StoreResponse.Ok || queryResult.response == StoreResponse.ItemUnavailable

        // Overlapping reloads can fail; keep the price already shown.
        if (!didAnswer && this.mutableState.value.product != null) {
            return
        }

        val productStatus = when {
            queryResult.response == StoreResponse.Ok && product != null -> {
                ProductStatus.Available
            }

            queryResult.response == StoreResponse.Ok || queryResult.response == StoreResponse.ItemUnavailable -> {
                ProductStatus.NotFound
            }

            else -> {
                ProductStatus.Unavailable
            }
        }

        this.mutableState.update { currentState ->
            currentState.copy(
                product = product,
                productStatus = productStatus,
            )
        }
    }

    /**
     * Purchase Store - Purchase.
     *
     * Opens Google Play's purchase sheet. The result arrives through the
     * listener; a cancel just closes it.
     *
     * @param host - Host.
     *
     * @since UNRELEASED
     */
    public suspend fun purchase(host: PurchaseHost) {
        this.mutableState.update { latestState ->
            latestState.copy(
                isPurchasing = true,
                issue = null,
            )
        }

        if (this.mutableState.value.product == null) {
            this.loadProduct()
        }

        val currentState = this.mutableState.value

        if (currentState.product == null) {
            val unavailableIssue = if (currentState.productStatus == ProductStatus.NotFound) PurchaseIssue.ProductUnavailable else PurchaseIssue.StoreUnavailable

            this.mutableState.update { latestState ->
                latestState.copy(
                    isPurchasing = false,
                    issue = unavailableIssue,
                )
            }

            return
        }

        val launchResponse = this.gateway.launchPurchase(host, PRODUCT_ID)

        when (launchResponse) {
            StoreResponse.Ok -> {
                // The sheet is open; the listener finishes the purchase.
            }

            StoreResponse.UserCanceled -> {
                this.mutableState.update { latestState -> latestState.copy(isPurchasing = false) }
            }

            StoreResponse.ItemAlreadyOwned -> {
                this.refresh()

                this.finishPurchasing(wasUnlocked = false)
            }

            else -> {
                this.mutableState.update { latestState ->
                    latestState.copy(
                        isPurchasing = false,
                        issue = issueFor(launchResponse),
                    )
                }
            }
        }
    }

    /**
     * Purchase Store - Restore.
     *
     * Re-queries Google Play; purchases sync on their own, so this only
     * checks again and says what it found.
     *
     * @since UNRELEASED
     */
    public suspend fun restore() {
        val wasUnlocked = this.mutableState.value.isUnlocked

        this.mutableState.update { currentState ->
            currentState.copy(
                isPurchasing = true,
                issue = null,
            )
        }

        val didAnswer = this.refresh()
        val currentState = this.mutableState.value

        val restoreIssue = when {
            !didAnswer -> {
                PurchaseIssue.StoreUnavailable
            }

            !currentState.isUnlocked && !currentState.isPending -> {
                PurchaseIssue.NothingToRestore
            }

            else -> {
                null
            }
        }

        this.mutableState.update { latestState ->
            latestState.copy(
                isPurchasing = false,
                issue = restoreIssue,
                unlockedNotice = latestState.unlockedNotice || (latestState.isUnlocked && !wasUnlocked),
            )
        }
    }

    /**
     * Purchase Store - Dismiss Issue.
     *
     * @since UNRELEASED
     */
    public fun dismissIssue() {
        this.mutableState.update { currentState -> currentState.copy(issue = null) }
    }

    /**
     * Purchase Store - Dismiss Unlocked Notice.
     *
     * @since UNRELEASED
     */
    public fun dismissUnlockedNotice() {
        this.mutableState.update { currentState -> currentState.copy(unlockedNotice = false) }
    }

    /**
     * Purchase Store - Companion.
     *
     * @since UNRELEASED
     */
    public companion object {
        /**
         * Purchase Store - Product ID.
         *
         * The Play product for editing; the same ID as the App Store product.
         *
         * @since UNRELEASED
         */
        public const val PRODUCT_ID: String = "io.cbnventures.brandedshortlinks.full_app_access"

        /**
         * Purchase Store - Issue For.
         *
         * Maps a failed answer to what the sheet says.
         *
         * @param response - Response.
         *
         * @return PurchaseIssue
         *
         * @since UNRELEASED
         */
        public fun issueFor(response: StoreResponse): PurchaseIssue {
            return when (response) {
                StoreResponse.ItemUnavailable -> {
                    PurchaseIssue.ProductUnavailable
                }

                StoreResponse.ServiceUnavailable, StoreResponse.BillingUnavailable, StoreResponse.NetworkError -> {
                    PurchaseIssue.StoreUnavailable
                }

                else -> {
                    PurchaseIssue.PurchaseFailed
                }
            }
        }
    }

    /**
     * Purchase Store - Handle Purchases Updated.
     *
     * Finishes what the purchase sheet started, or applies a purchase that
     * changed on its own, such as a pending one that completed.
     *
     * @param response - Response.
     * @param purchases - Purchases.
     *
     * @private
     * @since UNRELEASED
     */
    private suspend fun handlePurchasesUpdated(response: StoreResponse, purchases: List<StorePurchase>) {
        val wasUnlocked = this.mutableState.value.isUnlocked

        when (response) {
            StoreResponse.Ok -> {
                this.applyPurchases(purchases)

                this.finishPurchasing(wasUnlocked)
            }

            StoreResponse.UserCanceled -> {
                this.mutableState.update { currentState -> currentState.copy(isPurchasing = false) }
            }

            StoreResponse.ItemAlreadyOwned -> {
                this.refresh()

                this.finishPurchasing(wasUnlocked)
            }

            else -> {
                this.mutableState.update { currentState ->
                    currentState.copy(
                        isPurchasing = false,
                        issue = issueFor(response),
                    )
                }
            }
        }
    }

    /**
     * Purchase Store - Finish Purchasing.
     *
     * Ends the busy state and raises "Editing Unlocked" when this purchase
     * unlocked editing.
     *
     * @param wasUnlocked - Was unlocked.
     *
     * @private
     * @since UNRELEASED
     */
    private fun finishPurchasing(wasUnlocked: Boolean) {
        this.mutableState.update { currentState ->
            currentState.copy(
                isPurchasing = false,
                unlockedNotice = currentState.unlockedNotice || (currentState.isUnlocked && !wasUnlocked),
            )
        }
    }

    /**
     * Purchase Store - Apply Purchases.
     *
     * Unlocks only for a PURCHASED purchase of this product, marks a PENDING
     * one, and acknowledges every purchased one not yet acknowledged.
     *
     * @param purchases - Purchases.
     *
     * @private
     * @since UNRELEASED
     */
    private suspend fun applyPurchases(purchases: List<StorePurchase>) {
        val productPurchases = purchases.filter { purchase -> purchase.productIds.contains(PRODUCT_ID) }
        val isUnlocked = productPurchases.any { purchase -> purchase.state == StorePurchaseState.Purchased }
        val isPending = !isUnlocked && productPurchases.any { purchase -> purchase.state == StorePurchaseState.Pending }

        this.isPlayUnlocked = isUnlocked

        this.mutableState.update { currentState ->
            currentState.copy(
                isUnlocked = currentState.debugOverride.apply(isUnlocked),
                isPending = isPending,
            )
        }

        for (purchase in productPurchases) {
            if (purchase.state == StorePurchaseState.Purchased && !purchase.isAcknowledged) {
                // A failed acknowledgement is retried on the next query.
                this.gateway.acknowledge(purchase.purchaseToken)
            }
        }
    }
}

/**
 * Purchase State.
 *
 * @since UNRELEASED
 */
public data class PurchaseState(
    /**
     * Purchase State - Debug Override.
     *
     * The debug build's developer override; Real outside the debug build.
     *
     * @since UNRELEASED
     */
    public val debugOverride: DebugFullAppAccessOverride = DebugFullAppAccessOverride.Real,

    /**
     * Purchase State - Is Unlocked.
     *
     * @since UNRELEASED
     */
    public val isUnlocked: Boolean = false,

    /**
     * Purchase State - Is Pending.
     *
     * A purchase waits for payment; it unlocks nothing yet.
     *
     * @since UNRELEASED
     */
    public val isPending: Boolean = false,

    /**
     * Purchase State - Is Purchasing.
     *
     * The purchase sheet or a restore is running.
     *
     * @since UNRELEASED
     */
    public val isPurchasing: Boolean = false,

    /**
     * Purchase State - Product.
     *
     * @since UNRELEASED
     */
    public val product: StoreProduct? = null,

    /**
     * Purchase State - Product Status.
     *
     * @since UNRELEASED
     */
    public val productStatus: ProductStatus = ProductStatus.Loading,

    /**
     * Purchase State - Issue.
     *
     * @since UNRELEASED
     */
    public val issue: PurchaseIssue? = null,

    /**
     * Purchase State - Unlocked Notice.
     *
     * Shows "Editing Unlocked" once after a purchase or restore unlocks
     * editing.
     *
     * @since UNRELEASED
     */
    public val unlockedNotice: Boolean = false,
)

/**
 * Product Status.
 *
 * @since UNRELEASED
 */
public enum class ProductStatus {
    /**
     * Product Status - Loading.
     *
     * @since UNRELEASED
     */
    Loading,

    /**
     * Product Status - Available.
     *
     * @since UNRELEASED
     */
    Available,

    /**
     * Product Status - Not Found.
     *
     * Google Play answered but doesn't sell this product here.
     *
     * @since UNRELEASED
     */
    NotFound,

    /**
     * Product Status - Unavailable.
     *
     * Google Play didn't answer.
     *
     * @since UNRELEASED
     */
    Unavailable,
}

/**
 * Purchase Issue.
 *
 * @since UNRELEASED
 */
public enum class PurchaseIssue {
    /**
     * Purchase Issue - Purchase Failed.
     *
     * @since UNRELEASED
     */
    PurchaseFailed,

    /**
     * Purchase Issue - Store Unavailable.
     *
     * @since UNRELEASED
     */
    StoreUnavailable,

    /**
     * Purchase Issue - Product Unavailable.
     *
     * @since UNRELEASED
     */
    ProductUnavailable,

    /**
     * Purchase Issue - Nothing To Restore.
     *
     * @since UNRELEASED
     */
    NothingToRestore,
}

/**
 * Debug Full App Access Override.
 *
 * Debug-only developer override, in picker order. Only the debug build's
 * Debug section changes it; release always stays Real.
 *
 * @since UNRELEASED
 */
public enum class DebugFullAppAccessOverride(
    /**
     * Debug Full App Access Override - Label.
     *
     * Name shown in the Debug section's picker.
     *
     * @since UNRELEASED
     */
    public val label: String,
) {
    /**
     * Debug Full App Access Override - Real.
     *
     * Shows what Google Play reports.
     *
     * @since UNRELEASED
     */
    Real("Real"),

    /**
     * Debug Full App Access Override - Locked.
     *
     * Shows Full App Access as locked, even with a purchase.
     *
     * @since UNRELEASED
     */
    Locked("Locked"),

    /**
     * Debug Full App Access Override - Unlocked.
     *
     * Shows Full App Access as unlocked, even without a purchase.
     *
     * @since UNRELEASED
     */
    Unlocked("Unlocked");

    /**
     * Debug Full App Access Override - Apply.
     *
     * @param isPlayUnlocked - What Google Play reported.
     *
     * @return Boolean
     *
     * @since UNRELEASED
     */
    public fun apply(isPlayUnlocked: Boolean): Boolean {
        return when (this) {
            Real -> isPlayUnlocked
            Locked -> false
            Unlocked -> true
        }
    }
}
