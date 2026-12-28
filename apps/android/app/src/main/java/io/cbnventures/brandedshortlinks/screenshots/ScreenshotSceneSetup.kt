package io.cbnventures.brandedshortlinks.screenshots

import androidx.compose.runtime.ProvidableCompositionLocal
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.navigation3.runtime.NavKey
import io.cbnventures.brandedshortlinks.billing.PlayBillingGateway
import io.cbnventures.brandedshortlinks.data.AppSettingsStorage
import io.cbnventures.brandedshortlinks.data.DeploymentStore
import io.cbnventures.brandedshortlinks.data.LinkClicks

/**
 * Screenshot Scene Setup.
 *
 * Describes how the app opens for one store screenshot scene: the store
 * and settings to run on, and the screen state to start from. Only the
 * debug build ever creates one; the release build has no scenes.
 *
 * @since 2.2.0
 */
public data class ScreenshotSceneSetup(
    /**
     * Screenshot Scene Setup - Deployment Store.
     *
     * Runs on in-memory Workers and canned links, already loaded, so the
     * scene never touches the network or the Keystore.
     *
     * @since 2.2.0
     */
    public val deploymentStore: DeploymentStore,

    /**
     * Screenshot Scene Setup - App Settings Storage.
     *
     * Keeps the selected Worker and appearance in memory instead of the
     * saved preferences.
     *
     * @since 2.2.0
     */
    public val appSettingsStorage: AppSettingsStorage,

    /**
     * Screenshot Scene Setup - Initial Back Stack.
     *
     * Lists the screens to open, bottom first, starting with the Links home.
     *
     * @since 2.2.0
     */
    public val initialBackStack: List<NavKey>,

    /**
     * Screenshot Scene Setup - Initial Search Text.
     *
     * Prefills the Links search field without focusing it, so no keyboard
     * shows.
     *
     * @since 2.2.0
     */
    public val initialSearchText: String,

    /**
     * Screenshot Scene Setup - Is Showing Worker Switcher.
     *
     * Opens the Worker switcher sheet over the Links home on launch.
     *
     * @since 2.2.0
     */
    public val isShowingWorkerSwitcher: Boolean,

    /**
     * Screenshot Scene Setup - Initial Edit Link Shortcode.
     *
     * Opens the Edit Link form on this link once Full App Access shows as
     * bought, or null to open no form.
     *
     * @since 2.3.0
     */
    public val initialEditLinkShortcode: String? = null,

    /**
     * Screenshot Scene Setup - Click Selection.
     *
     * Range and picked day the Clicks card starts with, or null for the
     * card's defaults.
     *
     * @since 2.3.0
     */
    public val clickSelection: ScreenshotClickSelection? = null,

    /**
     * Screenshot Scene Setup - Billing Gateway.
     *
     * Stands in for Google Play so Full App Access shows as bought, or null
     * for the default gateway.
     *
     * @since 2.3.0
     */
    public val billingGateway: PlayBillingGateway? = null,
)

/**
 * Screenshot Click Selection.
 *
 * Range a screenshot scene's Clicks card starts on, with the busiest day
 * before today picked so the header shows a day and its clicks.
 *
 * @since 2.3.0
 */
public data class ScreenshotClickSelection(
    /**
     * Screenshot Click Selection - Range Days.
     *
     * Days the card starts on: 7, 30, or 90.
     *
     * @since 2.3.0
     */
    public val rangeDays: Int,
) {
    /**
     * Screenshot Click Selection - Initial Day Index.
     *
     * Picks the busiest day before today, or null when there is no earlier
     * day.
     *
     * @param clicks - Clicks.
     *
     * @return Int?
     *
     * @since 2.3.0
     */
    public fun initialDayIndex(clicks: LinkClicks?): Int? {
        if (clicks == null || clicks.buckets.size < 2) {
            return null
        }

        val earlierIndices = clicks.buckets.indices.toList().dropLast(1)

        return earlierIndices.maxByOrNull { index -> clicks.buckets[index].clicks }
    }
}

/**
 * Local Screenshot Click Selection.
 *
 * The screenshot scene's Clicks card start, or null outside screenshot
 * scenes.
 *
 * @since 2.3.0
 */
public val LocalScreenshotClickSelection: ProvidableCompositionLocal<ScreenshotClickSelection?> = staticCompositionLocalOf { null }
