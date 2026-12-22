package io.cbnventures.brandedshortlinks.ui.upgrade

import androidx.annotation.DrawableRes
import androidx.annotation.StringRes
import io.cbnventures.brandedshortlinks.R
import io.cbnventures.brandedshortlinks.billing.PurchaseIssue
import io.cbnventures.brandedshortlinks.billing.PurchaseState

/**
 * Full App Access Status.
 *
 * @since UNRELEASED
 */
public enum class FullAppAccessStatus {
    /**
     * Full App Access Status - Locked.
     *
     * @since UNRELEASED
     */
    Locked,

    /**
     * Full App Access Status - Pending.
     *
     * Google Play waits for payment; nothing unlocks yet.
     *
     * @since UNRELEASED
     */
    Pending,

    /**
     * Full App Access Status - Unlocked.
     *
     * @since UNRELEASED
     */
    Unlocked,
}

/**
 * Full App Access Notice.
 *
 * The one card shown above the feature list.
 *
 * @since UNRELEASED
 */
public sealed interface FullAppAccessNotice {
    /**
     * Full App Access Notice - Pending.
     *
     * @since UNRELEASED
     */
    public data object Pending : FullAppAccessNotice

    /**
     * Full App Access Notice - Error.
     *
     * @since UNRELEASED
     */
    public data class Error(
        /**
         * Full App Access Notice - Error - Issue.
         *
         * @since UNRELEASED
         */
        public val issue: PurchaseIssue,
    ) : FullAppAccessNotice
}

/**
 * Settings Badge.
 *
 * What the Settings card shows on its right.
 *
 * @since UNRELEASED
 */
public sealed interface SettingsBadge {
    /**
     * Settings Badge - Price.
     *
     * @since UNRELEASED
     */
    public data class Price(
        /**
         * Settings Badge - Price - Formatted Price.
         *
         * Google Play's own formatted price.
         *
         * @since UNRELEASED
         */
        public val formattedPrice: String,
    ) : SettingsBadge

    /**
     * Settings Badge - Unlocked.
     *
     * @since UNRELEASED
     */
    public data object Unlocked : SettingsBadge

    /**
     * Settings Badge - None.
     *
     * Nothing while the price loads.
     *
     * @since UNRELEASED
     */
    public data object None : SettingsBadge
}

/**
 * Full App Access UI State.
 *
 * What the Full App Access screen, the bottom sheet, and the Settings card
 * show for the current purchase state.
 *
 * @since UNRELEASED
 */
public data class FullAppAccessUiState(
    /**
     * Full App Access UI State - Status.
     *
     * @since UNRELEASED
     */
    public val status: FullAppAccessStatus,

    /**
     * Full App Access UI State - Notice.
     *
     * At most one card; an error wins over pending.
     *
     * @since UNRELEASED
     */
    public val notice: FullAppAccessNotice?,

    /**
     * Full App Access UI State - Shows Purchase Buttons.
     *
     * Buy and Restore Purchase show until editing is unlocked.
     *
     * @since UNRELEASED
     */
    public val showsPurchaseButtons: Boolean,

    /**
     * Full App Access UI State - Is Buy Enabled.
     *
     * @since UNRELEASED
     */
    public val isBuyEnabled: Boolean,

    /**
     * Full App Access UI State - Is Restore Enabled.
     *
     * @since UNRELEASED
     */
    public val isRestoreEnabled: Boolean,

    /**
     * Full App Access UI State - Is Busy.
     *
     * @since UNRELEASED
     */
    public val isBusy: Boolean,

    /**
     * Full App Access UI State - Formatted Price.
     *
     * @since UNRELEASED
     */
    public val formattedPrice: String?,

    /**
     * Full App Access UI State - Settings Badge.
     *
     * @since UNRELEASED
     */
    public val settingsBadge: SettingsBadge,
) {
    /**
     * Full App Access UI State - Companion.
     *
     * @since UNRELEASED
     */
    public companion object {
        /**
         * Full App Access UI State - From.
         *
         * Maps the purchase store's state to what the screens show.
         *
         * @param purchaseState - Purchase state.
         *
         * @return FullAppAccessUiState
         *
         * @since UNRELEASED
         */
        public fun from(purchaseState: PurchaseState): FullAppAccessUiState {
            val status = when {
                purchaseState.isUnlocked -> {
                    FullAppAccessStatus.Unlocked
                }

                purchaseState.isPending -> {
                    FullAppAccessStatus.Pending
                }

                else -> {
                    FullAppAccessStatus.Locked
                }
            }
            val issue = purchaseState.issue

            val notice = when {
                status == FullAppAccessStatus.Unlocked -> {
                    null
                }

                issue != null -> {
                    FullAppAccessNotice.Error(issue)
                }

                status == FullAppAccessStatus.Pending -> {
                    FullAppAccessNotice.Pending
                }

                else -> {
                    null
                }
            }
            val product = purchaseState.product
            val formattedPrice = if (product == null || product.formattedPrice.isEmpty()) null else product.formattedPrice

            val settingsBadge = when {
                status == FullAppAccessStatus.Unlocked -> {
                    SettingsBadge.Unlocked
                }

                formattedPrice != null -> {
                    SettingsBadge.Price(formattedPrice)
                }

                else -> {
                    SettingsBadge.None
                }
            }

            return FullAppAccessUiState(
                status = status,
                notice = notice,
                showsPurchaseButtons = status != FullAppAccessStatus.Unlocked,
                isBuyEnabled = !purchaseState.isPurchasing && status == FullAppAccessStatus.Locked,
                isRestoreEnabled = !purchaseState.isPurchasing,
                isBusy = purchaseState.isPurchasing,
                formattedPrice = formattedPrice,
                settingsBadge = settingsBadge,
            )
        }
    }
}

/**
 * Full App Access Feature.
 *
 * What Full App Access unlocks, in the order shown.
 *
 * @since UNRELEASED
 */
public enum class FullAppAccessFeature(
    /**
     * Full App Access Feature - Title Resource.
     *
     * @since UNRELEASED
     */
    @param:StringRes public val titleResource: Int,

    /**
     * Full App Access Feature - Detail Resource.
     *
     * @since UNRELEASED
     */
    @param:StringRes public val detailResource: Int,

    /**
     * Full App Access Feature - Icon Resource.
     *
     * @since UNRELEASED
     */
    @param:DrawableRes public val iconResource: Int,
) {
    /**
     * Full App Access Feature - Links.
     *
     * @since UNRELEASED
     */
    Links(R.string.links_title, R.string.full_app_access_feature_links, R.drawable.ic_link),

    /**
     * Full App Access Feature - Trackers.
     *
     * @since UNRELEASED
     */
    Trackers(R.string.trackers_title, R.string.full_app_access_feature_trackers, R.drawable.ic_track_changes),

    /**
     * Full App Access Feature - Access Tokens.
     *
     * @since UNRELEASED
     */
    AccessTokens(R.string.access_tokens_title, R.string.full_app_access_feature_access_tokens, R.drawable.ic_key),

    /**
     * Full App Access Feature - Worker Settings.
     *
     * @since UNRELEASED
     */
    WorkerSettings(R.string.worker_settings_title, R.string.full_app_access_feature_worker_settings, R.drawable.ic_settings),
}
