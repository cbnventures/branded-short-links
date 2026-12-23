package io.cbnventures.brandedshortlinks.billing

import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.launch
import kotlinx.coroutines.test.UnconfinedTestDispatcher
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Purchase Store Test.
 *
 * Covers the Google Play purchase rules against a fake gateway; nothing
 * here shows purchase UI or reaches Google Play.
 *
 * @since UNRELEASED
 */
@OptIn(ExperimentalCoroutinesApi::class)
public class PurchaseStoreTest {
    /**
     * Purchase Store Test - Gateway.
     *
     * @private
     * @since UNRELEASED
     */
    private val gateway: FakeBillingGateway = FakeBillingGateway()

    /**
     * Purchase Store Test - Debug Override.
     *
     * Locked and Unlocked force the state, survive a Play re-query, and Real
     * returns to what Play reported.
     *
     * @since UNRELEASED
     */
    @Test
    public fun debugOverride() = runTest(UnconfinedTestDispatcher()) {
        val store = PurchaseStore(this@PurchaseStoreTest.gateway, this)

        assertEquals(listOf("Real", "Locked", "Unlocked"), DebugFullAppAccessOverride.entries.map { option -> option.label })

        this@PurchaseStoreTest.gateway.purchases = emptyList()

        store.refresh()
        assertFalse(store.state.value.isUnlocked)

        store.debugSetOverride(DebugFullAppAccessOverride.Unlocked)
        assertTrue(store.state.value.isUnlocked)

        store.refresh()
        assertTrue(store.state.value.isUnlocked)

        this@PurchaseStoreTest.gateway.purchases = listOf(samplePurchase(StorePurchaseState.Purchased, isAcknowledged = true))

        store.debugSetOverride(DebugFullAppAccessOverride.Locked)
        store.refresh()
        assertFalse(store.state.value.isUnlocked)

        store.debugSetOverride(DebugFullAppAccessOverride.Real)
        assertTrue(store.state.value.isUnlocked)
    }

    /**
     * Purchase Store Test - Unlocks Only When Purchased.
     *
     * @since UNRELEASED
     */
    @Test
    public fun unlocksOnlyWhenPurchased() = runTest(UnconfinedTestDispatcher()) {
        val store = PurchaseStore(this@PurchaseStoreTest.gateway, this)

        this@PurchaseStoreTest.gateway.purchases = listOf(samplePurchase(StorePurchaseState.Pending, isAcknowledged = false))

        store.refresh()

        assertFalse(store.state.value.isUnlocked)
        assertTrue(store.state.value.isPending)
        assertTrue(this@PurchaseStoreTest.gateway.acknowledgedTokens.isEmpty())

        this@PurchaseStoreTest.gateway.purchases = listOf(samplePurchase(StorePurchaseState.Purchased, isAcknowledged = false))

        store.refresh()

        assertTrue(store.state.value.isUnlocked)
        assertFalse(store.state.value.isPending)
        assertEquals(listOf("sample-token"), this@PurchaseStoreTest.gateway.acknowledgedTokens)
    }

    /**
     * Purchase Store Test - Re-Query Acknowledges Again Until Done.
     *
     * @since UNRELEASED
     */
    @Test
    public fun reQueryAcknowledgesUntilDone() = runTest(UnconfinedTestDispatcher()) {
        val store = PurchaseStore(this@PurchaseStoreTest.gateway, this)

        this@PurchaseStoreTest.gateway.purchases = listOf(samplePurchase(StorePurchaseState.Purchased, isAcknowledged = false))
        this@PurchaseStoreTest.gateway.acknowledgeResponse = StoreResponse.ServiceUnavailable

        store.refresh()
        store.refresh()

        assertEquals(2, this@PurchaseStoreTest.gateway.acknowledgedTokens.size)

        this@PurchaseStoreTest.gateway.purchases = listOf(samplePurchase(StorePurchaseState.Purchased, isAcknowledged = true))

        store.refresh()

        assertEquals(2, this@PurchaseStoreTest.gateway.acknowledgedTokens.size)
        assertTrue(store.state.value.isUnlocked)
    }

    /**
     * Purchase Store Test - Pending Then Paid Is Acknowledged Once.
     *
     * A PENDING purchase that Google Play later reports as PURCHASED through
     * the listener (with the app open but no purchase sheet running) unlocks
     * and is acknowledged, so Google Play doesn't refund it after 3 days.
     * The PENDING report is never acknowledged.
     *
     * @since UNRELEASED
     */
    @Test
    public fun pendingThenPaidIsAcknowledgedOnce() = runTest(UnconfinedTestDispatcher()) {
        val store = PurchaseStore(this@PurchaseStoreTest.gateway, this)

        this@PurchaseStoreTest.gateway.purchases = listOf(samplePurchase(StorePurchaseState.Pending, isAcknowledged = false))

        store.start()

        assertTrue(store.state.value.isPending)
        assertFalse(store.state.value.isUnlocked)

        this@PurchaseStoreTest.gateway.emit(StoreResponse.Ok, listOf(samplePurchase(StorePurchaseState.Pending, isAcknowledged = false)))

        assertFalse(store.state.value.isUnlocked)
        assertTrue(this@PurchaseStoreTest.gateway.acknowledgedTokens.isEmpty())

        this@PurchaseStoreTest.gateway.emit(StoreResponse.Ok, listOf(samplePurchase(StorePurchaseState.Purchased, isAcknowledged = false)))

        assertTrue(store.state.value.isUnlocked)
        assertFalse(store.state.value.isPending)
        assertEquals(listOf("sample-token"), this@PurchaseStoreTest.gateway.acknowledgedTokens)

        this@PurchaseStoreTest.gateway.purchases = listOf(samplePurchase(StorePurchaseState.Purchased, isAcknowledged = true))

        store.refresh()

        assertEquals(listOf("sample-token"), this@PurchaseStoreTest.gateway.acknowledgedTokens)
    }

    /**
     * Purchase Store Test - Other Products Unlock Nothing.
     *
     * @since UNRELEASED
     */
    @Test
    public fun otherProductsUnlockNothing() = runTest(UnconfinedTestDispatcher()) {
        val store = PurchaseStore(this@PurchaseStoreTest.gateway, this)

        this@PurchaseStoreTest.gateway.purchases = listOf(
            StorePurchase(listOf("sample.other_product"), StorePurchaseState.Purchased, isAcknowledged = true, purchaseToken = "other-token"),
        )

        store.refresh()

        assertFalse(store.state.value.isUnlocked)
    }

    /**
     * Purchase Store Test - Unanswered Query Keeps State.
     *
     * @since UNRELEASED
     */
    @Test
    public fun unansweredQueryKeepsState() = runTest(UnconfinedTestDispatcher()) {
        val store = PurchaseStore(this@PurchaseStoreTest.gateway, this)

        this@PurchaseStoreTest.gateway.purchases = listOf(samplePurchase(StorePurchaseState.Purchased, isAcknowledged = true))

        store.refresh()

        this@PurchaseStoreTest.gateway.connectResponse = StoreResponse.BillingUnavailable

        assertFalse(store.refresh())
        assertTrue(store.state.value.isUnlocked)
    }

    /**
     * Purchase Store Test - Product Not Found Is Handled.
     *
     * @since UNRELEASED
     */
    @Test
    public fun productNotFoundIsHandled() = runTest(UnconfinedTestDispatcher()) {
        val store = PurchaseStore(this@PurchaseStoreTest.gateway, this)

        this@PurchaseStoreTest.gateway.product = null

        store.purchase(SampleHost)

        assertEquals(ProductStatus.NotFound, store.state.value.productStatus)
        assertEquals(PurchaseIssue.ProductUnavailable, store.state.value.issue)
        assertFalse(store.state.value.isPurchasing)
        assertEquals(0, this@PurchaseStoreTest.gateway.launchCount)
    }

    /**
     * Purchase Store Test - Busy While Product Loads.
     *
     * Buy tapped before the price loaded turns busy at once, so a second tap
     * can't start another purchase while Google Play answers.
     *
     * @since UNRELEASED
     */
    @Test
    public fun busyWhileProductLoads() = runTest(UnconfinedTestDispatcher()) {
        val gate = CompletableDeferred<Unit>()

        this@PurchaseStoreTest.gateway.connectGate = gate

        val store = PurchaseStore(this@PurchaseStoreTest.gateway, this)

        val purchase = this.launch {
            store.purchase(SampleHost)
        }

        assertTrue(store.state.value.isPurchasing)
        assertEquals(0, this@PurchaseStoreTest.gateway.launchCount)

        gate.complete(Unit)
        purchase.join()

        assertEquals(1, this@PurchaseStoreTest.gateway.launchCount)
    }

    /**
     * Purchase Store Test - Restore While Pending Shows No Error.
     *
     * A pending payment is found, so Restore keeps the pending note instead
     * of saying nothing was found.
     *
     * @since UNRELEASED
     */
    @Test
    public fun restoreWhilePendingShowsNoError() = runTest(UnconfinedTestDispatcher()) {
        val store = PurchaseStore(this@PurchaseStoreTest.gateway, this)

        this@PurchaseStoreTest.gateway.purchases = listOf(samplePurchase(StorePurchaseState.Pending, isAcknowledged = false))

        store.restore()

        assertNull(store.state.value.issue)
        assertTrue(store.state.value.isPending)
        assertFalse(store.state.value.isUnlocked)
        assertFalse(store.state.value.isPurchasing)
    }

    /**
     * Purchase Store Test - Dismiss Issue Clears It.
     *
     * @since UNRELEASED
     */
    @Test
    public fun dismissIssueClearsIt() = runTest(UnconfinedTestDispatcher()) {
        val store = PurchaseStore(this@PurchaseStoreTest.gateway, this)

        store.restore()

        assertEquals(PurchaseIssue.NothingToRestore, store.state.value.issue)

        store.dismissIssue()

        assertNull(store.state.value.issue)
    }

    /**
     * Purchase Store Test - Price Comes From The Store.
     *
     * @since UNRELEASED
     */
    @Test
    public fun priceComesFromTheStore() = runTest(UnconfinedTestDispatcher()) {
        val store = PurchaseStore(this@PurchaseStoreTest.gateway, this)

        store.loadProduct()

        assertEquals("£9.99", (store.state.value.product ?: error("Missing product.")).formattedPrice)
        assertEquals(ProductStatus.Available, store.state.value.productStatus)
    }

    /**
     * Purchase Store Test - Failed Reload Keeps Price.
     *
     * A reload that Google Play doesn't answer keeps the price already
     * shown instead of blanking it.
     *
     * @since UNRELEASED
     */
    @Test
    public fun failedReloadKeepsPrice() = runTest(UnconfinedTestDispatcher()) {
        val store = PurchaseStore(this@PurchaseStoreTest.gateway, this)

        store.loadProduct()

        this@PurchaseStoreTest.gateway.queryResponse = StoreResponse.ServiceUnavailable

        store.loadProduct()

        assertEquals("£9.99", (store.state.value.product ?: error("Missing product.")).formattedPrice)
    }

    /**
     * Purchase Store Test - Purchase Completes Through Listener.
     *
     * @since UNRELEASED
     */
    @Test
    public fun purchaseCompletesThroughListener() = runTest(UnconfinedTestDispatcher()) {
        val store = PurchaseStore(this@PurchaseStoreTest.gateway, this)

        store.start()
        store.purchase(SampleHost)

        assertTrue(store.state.value.isPurchasing)

        this@PurchaseStoreTest.gateway.emit(StoreResponse.Ok, listOf(samplePurchase(StorePurchaseState.Purchased, isAcknowledged = false)))

        val state = store.state.value

        assertTrue(state.isUnlocked)
        assertFalse(state.isPurchasing)
        assertTrue(state.unlockedNotice)
        assertEquals(listOf("sample-token"), this@PurchaseStoreTest.gateway.acknowledgedTokens)
    }

    /**
     * Purchase Store Test - Cancel Shows Nothing.
     *
     * @since UNRELEASED
     */
    @Test
    public fun cancelShowsNothing() = runTest(UnconfinedTestDispatcher()) {
        val store = PurchaseStore(this@PurchaseStoreTest.gateway, this)

        store.start()
        store.purchase(SampleHost)

        this@PurchaseStoreTest.gateway.emit(StoreResponse.UserCanceled, emptyList())

        assertFalse(store.state.value.isPurchasing)
        assertNull(store.state.value.issue)
        assertFalse(store.state.value.isUnlocked)
    }

    /**
     * Purchase Store Test - Restore Re-Queries.
     *
     * @since UNRELEASED
     */
    @Test
    public fun restoreReQueries() = runTest(UnconfinedTestDispatcher()) {
        val store = PurchaseStore(this@PurchaseStoreTest.gateway, this)

        store.restore()

        assertEquals(PurchaseIssue.NothingToRestore, store.state.value.issue)

        this@PurchaseStoreTest.gateway.purchases = listOf(samplePurchase(StorePurchaseState.Purchased, isAcknowledged = true))

        store.restore()

        assertNull(store.state.value.issue)
        assertTrue(store.state.value.isUnlocked)
        assertTrue(store.state.value.unlockedNotice)

        this@PurchaseStoreTest.gateway.connectResponse = StoreResponse.ServiceUnavailable

        store.restore()

        assertEquals(PurchaseIssue.StoreUnavailable, store.state.value.issue)
    }

    /**
     * Purchase Store Test - Overlapping Connects Share One Attempt.
     *
     * The launch query and an onResume refresh that arrive while Google Play
     * is still connecting wait on the same attempt instead of starting a
     * second one; the next connect after it settles starts fresh.
     *
     * @since UNRELEASED
     */
    @Test
    public fun overlappingConnectsShareOneAttempt() = runTest(UnconfinedTestDispatcher()) {
        val gate = CompletableDeferred<Unit>()

        this@PurchaseStoreTest.gateway.connectGate = gate

        val store = PurchaseStore(this@PurchaseStoreTest.gateway, this)

        store.start()

        val resumeRefresh = this.launch {
            store.refresh()
        }

        assertEquals(1, this@PurchaseStoreTest.gateway.connectCount)

        gate.complete(Unit)
        resumeRefresh.join()

        assertTrue(store.state.value.productStatus != ProductStatus.Loading)

        this@PurchaseStoreTest.gateway.connectGate = null

        val settledCount = this@PurchaseStoreTest.gateway.connectCount

        store.refresh()

        assertEquals(settledCount + 1, this@PurchaseStoreTest.gateway.connectCount)
    }

    /**
     * Purchase Store Test - Sample Purchase.
     *
     * @param state - State.
     * @param isAcknowledged - Is acknowledged.
     *
     * @return StorePurchase
     *
     * @private
     * @since UNRELEASED
     */
    private fun samplePurchase(state: StorePurchaseState, isAcknowledged: Boolean): StorePurchase {
        return StorePurchase(
            productIds = listOf(PurchaseStore.PRODUCT_ID),
            state = state,
            isAcknowledged = isAcknowledged,
            purchaseToken = "sample-token",
        )
    }
}

/**
 * Sample Host.
 *
 * @since UNRELEASED
 */
internal object SampleHost : PurchaseHost

/**
 * Fake Billing Gateway.
 *
 * Answers like Google Play from fields the test sets.
 *
 * @since UNRELEASED
 */
internal class FakeBillingGateway : PlayBillingGateway {
    /**
     * Fake Billing Gateway - Connect Response.
     *
     * @since UNRELEASED
     */
    public var connectResponse: StoreResponse = StoreResponse.Ok

    /**
     * Fake Billing Gateway - Connect Count.
     *
     * @since UNRELEASED
     */
    public var connectCount: Int = 0

    /**
     * Fake Billing Gateway - Connect Gate.
     *
     * Holds every connect open until completed, like a slow Google Play.
     *
     * @since UNRELEASED
     */
    public var connectGate: CompletableDeferred<Unit>? = null

    /**
     * Fake Billing Gateway - Product.
     *
     * @since UNRELEASED
     */
    public var product: StoreProduct? = StoreProduct(PurchaseStore.PRODUCT_ID, "£9.99")

    /**
     * Fake Billing Gateway - Query Response.
     *
     * @since UNRELEASED
     */
    public var queryResponse: StoreResponse = StoreResponse.Ok

    /**
     * Fake Billing Gateway - Purchases.
     *
     * @since UNRELEASED
     */
    public var purchases: List<StorePurchase> = emptyList()

    /**
     * Fake Billing Gateway - Acknowledge Response.
     *
     * @since UNRELEASED
     */
    public var acknowledgeResponse: StoreResponse = StoreResponse.Ok

    /**
     * Fake Billing Gateway - Acknowledged Tokens.
     *
     * @since UNRELEASED
     */
    public val acknowledgedTokens: MutableList<String> = mutableListOf()

    /**
     * Fake Billing Gateway - Launch Count.
     *
     * @since UNRELEASED
     */
    public var launchCount: Int = 0

    /**
     * Fake Billing Gateway - Listener.
     *
     * @private
     * @since UNRELEASED
     */
    private var listener: (StoreResponse, List<StorePurchase>) -> Unit = { _, _ -> }

    /**
     * Fake Billing Gateway - Connect.
     *
     * @return StoreResponse
     *
     * @since UNRELEASED
     */
    public override suspend fun connect(): StoreResponse {
        this.connectCount += 1

        val gate = this.connectGate

        if (gate != null) {
            gate.await()
        }

        return this.connectResponse
    }

    /**
     * Fake Billing Gateway - Query Product.
     *
     * @param productId - Product ID.
     *
     * @return ProductQueryResult
     *
     * @since UNRELEASED
     */
    public override suspend fun queryProduct(productId: String): ProductQueryResult {
        return ProductQueryResult(this.queryResponse, if (this.queryResponse == StoreResponse.Ok) this.product else null)
    }

    /**
     * Fake Billing Gateway - Query Purchases.
     *
     * @return PurchasesQueryResult
     *
     * @since UNRELEASED
     */
    public override suspend fun queryPurchases(): PurchasesQueryResult {
        return PurchasesQueryResult(StoreResponse.Ok, this.purchases)
    }

    /**
     * Fake Billing Gateway - Acknowledge.
     *
     * @param purchaseToken - Purchase token.
     *
     * @return StoreResponse
     *
     * @since UNRELEASED
     */
    public override suspend fun acknowledge(purchaseToken: String): StoreResponse {
        this.acknowledgedTokens.add(purchaseToken)

        return this.acknowledgeResponse
    }

    /**
     * Fake Billing Gateway - Launch Purchase.
     *
     * @param host - Host.
     * @param productId - Product ID.
     *
     * @return StoreResponse
     *
     * @since UNRELEASED
     */
    public override fun launchPurchase(host: PurchaseHost, productId: String): StoreResponse {
        this.launchCount += 1

        return StoreResponse.Ok
    }

    /**
     * Fake Billing Gateway - Set Purchases Listener.
     *
     * @param listener - Listener.
     *
     * @since UNRELEASED
     */
    public override fun setPurchasesListener(listener: (StoreResponse, List<StorePurchase>) -> Unit) {
        this.listener = listener
    }

    /**
     * Fake Billing Gateway - Emit.
     *
     * Sends a purchase update as Google Play would.
     *
     * @param response - Response.
     * @param purchases - Purchases.
     *
     * @since UNRELEASED
     */
    public fun emit(response: StoreResponse, purchases: List<StorePurchase>) {
        this.listener(response, purchases)
    }
}
