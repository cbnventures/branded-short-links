package io.cbnventures.brandedshortlinks.ui.upgrade

import io.cbnventures.brandedshortlinks.R
import io.cbnventures.brandedshortlinks.billing.ProductStatus
import io.cbnventures.brandedshortlinks.billing.PurchaseIssue
import io.cbnventures.brandedshortlinks.billing.PurchaseState
import io.cbnventures.brandedshortlinks.billing.StoreProduct
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Full App Access Model Test.
 *
 * Checks how the purchase state maps to the Full App Access screen and the
 * Settings card: which card shows, when Buy and Restore are on, the price
 * chip, and the feature list.
 *
 * @since UNRELEASED
 */
public class FullAppAccessModelTest {
    /**
     * Full App Access Model Test - Product.
     *
     * @private
     * @since UNRELEASED
     */
    private val product: StoreProduct = StoreProduct(productId = "io.cbnventures.brandedshortlinks.full_app_access", formattedPrice = "£9.99")

    /**
     * Full App Access Model Test - Locked.
     *
     * @since UNRELEASED
     */
    @Test
    public fun locked() {
        val state = FullAppAccessUiState.from(PurchaseState(product = this.product, productStatus = ProductStatus.Available))

        assertEquals(FullAppAccessStatus.Locked, state.status)
        assertNull(state.notice)
        assertTrue(state.showsPurchaseButtons)
        assertTrue(state.isBuyEnabled)
        assertTrue(state.isRestoreEnabled)
        assertEquals("£9.99", state.formattedPrice)
        assertEquals(SettingsBadge.Price("£9.99"), state.settingsBadge)
    }

    /**
     * Full App Access Model Test - Pending.
     *
     * A PENDING purchase unlocks nothing: Buy is off, Restore stays on.
     *
     * @since UNRELEASED
     */
    @Test
    public fun pending() {
        val state = FullAppAccessUiState.from(PurchaseState(isPending = true, product = this.product))

        assertEquals(FullAppAccessStatus.Pending, state.status)
        assertEquals(FullAppAccessNotice.Pending, state.notice)
        assertTrue(state.showsPurchaseButtons)
        assertFalse(state.isBuyEnabled)
        assertTrue(state.isRestoreEnabled)
        assertEquals(SettingsBadge.Price("£9.99"), state.settingsBadge)
    }

    /**
     * Full App Access Model Test - Error.
     *
     * Only one card shows at a time; the latest error wins over pending.
     *
     * @since UNRELEASED
     */
    @Test
    public fun error() {
        val failed = FullAppAccessUiState.from(PurchaseState(product = this.product, issue = PurchaseIssue.PurchaseFailed))
        val failedWhilePending = FullAppAccessUiState.from(PurchaseState(isPending = true, product = this.product, issue = PurchaseIssue.StoreUnavailable))

        assertEquals(FullAppAccessNotice.Error(PurchaseIssue.PurchaseFailed), failed.notice)
        assertTrue(failed.isBuyEnabled)
        assertEquals(FullAppAccessNotice.Error(PurchaseIssue.StoreUnavailable), failedWhilePending.notice)
        assertFalse(failedWhilePending.isBuyEnabled)
    }

    /**
     * Full App Access Model Test - Purchasing.
     *
     * @since UNRELEASED
     */
    @Test
    public fun purchasing() {
        val state = FullAppAccessUiState.from(PurchaseState(isPurchasing = true, product = this.product))

        assertTrue(state.isBusy)
        assertFalse(state.isBuyEnabled)
        assertFalse(state.isRestoreEnabled)
    }

    /**
     * Full App Access Model Test - Unlocked.
     *
     * No Buy or Restore, no stale card, and the Settings card says
     * "Unlocked".
     *
     * @since UNRELEASED
     */
    @Test
    public fun unlocked() {
        val state = FullAppAccessUiState.from(PurchaseState(isUnlocked = true, product = this.product, issue = PurchaseIssue.NothingToRestore))

        assertEquals(FullAppAccessStatus.Unlocked, state.status)
        assertNull(state.notice)
        assertFalse(state.showsPurchaseButtons)
        assertEquals(SettingsBadge.Unlocked, state.settingsBadge)
    }

    /**
     * Full App Access Model Test - Price Not Loaded.
     *
     * Before Google Play answers there's no price; it's never hardcoded.
     *
     * @since UNRELEASED
     */
    @Test
    public fun priceNotLoaded() {
        val state = FullAppAccessUiState.from(PurchaseState())

        assertNull(state.formattedPrice)
        assertEquals(SettingsBadge.None, state.settingsBadge)
    }

    /**
     * Full App Access Model Test - Features.
     *
     * The four paid features in order, each with its own title, detail and
     * Material icon.
     *
     * @since UNRELEASED
     */
    @Test
    public fun features() {
        val features = FullAppAccessFeature.entries

        assertEquals(
            listOf(FullAppAccessFeature.Links, FullAppAccessFeature.Trackers, FullAppAccessFeature.AccessTokens, FullAppAccessFeature.WorkerSettings),
            features,
        )
        assertEquals(
            listOf(R.drawable.ic_link, R.drawable.ic_track_changes, R.drawable.ic_key, R.drawable.ic_settings),
            features.map { feature -> feature.iconResource },
        )
        assertEquals(
            listOf(R.string.links_title, R.string.trackers_title, R.string.access_tokens_title, R.string.worker_settings_title),
            features.map { feature -> feature.titleResource },
        )
        assertEquals(4, features.map { feature -> feature.detailResource }.toSet().size)
    }
}
