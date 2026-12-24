package io.cbnventures.brandedshortlinks.ui.upgrade

import androidx.annotation.DrawableRes
import androidx.annotation.StringRes
import io.cbnventures.brandedshortlinks.R
import io.cbnventures.brandedshortlinks.billing.PurchaseIssue
import io.cbnventures.brandedshortlinks.billing.PurchaseState

/**
 * Full App Access Status.
 *
 * @since 2.3.0
 */
public enum class FullAppAccessStatus {
    /**
     * Full App Access Status - Locked.
     *
     * @since 2.3.0
     */
    Locked,

    /**
     * Full App Access Status - Pending.
     *
     * Google Play waits for payment; nothing unlocks yet.
     *
     * @since 2.3.0
     */
    Pending,

    /**
     * Full App Access Status - Unlocked.
     *
     * @since 2.3.0
     */
    Unlocked,
}

/**
 * Full App Access Notice.
 *
 * The one card shown above the feature list.
 *
 * @since 2.3.0
 */
public sealed interface FullAppAccessNotice {
    /**
     * Full App Access Notice - Pending.
     *
     * @since 2.3.0
     */
    public data object Pending : FullAppAccessNotice

    /**
     * Full App Access Notice - Error.
     *
     * @since 2.3.0
     */
    public data class Error(
        /**
         * Full App Access Notice - Error - Issue.
         *
         * @since 2.3.0
         */
        public val issue: PurchaseIssue,
    ) : FullAppAccessNotice
}

/**
 * Settings Badge.
 *
 * What the Settings card shows on its right.
 *
 * @since 2.3.0
 */
public sealed interface SettingsBadge {
    /**
     * Settings Badge - Price.
     *
     * @since 2.3.0
     */
    public data class Price(
        /**
         * Settings Badge - Price - Formatted Price.
         *
         * Google Play's own formatted price.
         *
         * @since 2.3.0
         */
        public val formattedPrice: String,
    ) : SettingsBadge

    /**
     * Settings Badge - Unlocked.
     *
     * @since 2.3.0
     */
    public data object Unlocked : SettingsBadge

    /**
     * Settings Badge - None.
     *
     * Nothing while the price loads.
     *
     * @since 2.3.0
     */
    public data object None : SettingsBadge
}

/**
 * Full App Access UI State.
 *
 * What the Full App Access screen, the bottom sheet, and the Settings card
 * show for the current purchase state.
 *
 * @since 2.3.0
 */
public data class FullAppAccessUiState(
    /**
     * Full App Access UI State - Status.
     *
     * @since 2.3.0
     */
    public val status: FullAppAccessStatus,

    /**
     * Full App Access UI State - Notice.
     *
     * At most one card; an error wins over pending.
     *
     * @since 2.3.0
     */
    public val notice: FullAppAccessNotice?,

    /**
     * Full App Access UI State - Shows Purchase Buttons.
     *
     * Buy and Restore Purchase show until editing is unlocked.
     *
     * @since 2.3.0
     */
    public val showsPurchaseButtons: Boolean,

    /**
     * Full App Access UI State - Is Buy Enabled.
     *
     * @since 2.3.0
     */
    public val isBuyEnabled: Boolean,

    /**
     * Full App Access UI State - Is Restore Enabled.
     *
     * @since 2.3.0
     */
    public val isRestoreEnabled: Boolean,

    /**
     * Full App Access UI State - Is Busy.
     *
     * @since 2.3.0
     */
    public val isBusy: Boolean,

    /**
     * Full App Access UI State - Formatted Price.
     *
     * @since 2.3.0
     */
    public val formattedPrice: String?,

    /**
     * Full App Access UI State - Settings Badge.
     *
     * @since 2.3.0
     */
    public val settingsBadge: SettingsBadge,

    /**
     * Full App Access UI State - Shows Settings Footer.
     *
     * Whether the Settings card shows "One-time purchase for all your
     * Workers." under it: until editing is unlocked, like the Apple app.
     *
     * @since 2.3.0
     */
    public val showsSettingsFooter: Boolean,
) {
    /**
     * Full App Access UI State - Companion.
     *
     * @since 2.3.0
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
         * @since 2.3.0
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
                showsSettingsFooter = status != FullAppAccessStatus.Unlocked,
            )
        }
    }
}

/**
 * Full App Access Feature.
 *
 * What Full App Access unlocks, in the order shown.
 *
 * @since 2.3.0
 */
public enum class FullAppAccessFeature(
    /**
     * Full App Access Feature - Title Resource.
     *
     * @since 2.3.0
     */
    @param:StringRes public val titleResource: Int,

    /**
     * Full App Access Feature - Detail Resource.
     *
     * @since 2.3.0
     */
    @param:StringRes public val detailResource: Int,

    /**
     * Full App Access Feature - Icon Resource.
     *
     * @since 2.3.0
     */
    @param:DrawableRes public val iconResource: Int,
) {
    /**
     * Full App Access Feature - Links.
     *
     * @since 2.3.0
     */
    Links(R.string.links_title, R.string.full_app_access_feature_links, R.drawable.ic_link),

    /**
     * Full App Access Feature - Trackers.
     *
     * @since 2.3.0
     */
    Trackers(R.string.trackers_title, R.string.full_app_access_feature_trackers, R.drawable.ic_track_changes),

    /**
     * Full App Access Feature - Access Tokens.
     *
     * @since 2.3.0
     */
    AccessTokens(R.string.access_tokens_title, R.string.full_app_access_feature_access_tokens, R.drawable.ic_key),

    /**
     * Full App Access Feature - Worker Settings.
     *
     * @since 2.3.0
     */
    WorkerSettings(R.string.worker_settings_title, R.string.full_app_access_feature_worker_settings, R.drawable.ic_settings),
}

/**
 * Database Mode Hint.
 *
 * The "Editing Needs Database Mode" note for a Worker in Config mode.
 *
 * @param messageResource - Message resource.
 *
 * @since 2.3.0
 */
public enum class DatabaseModeHint(
    /**
     * Database Mode Hint - Message Resource.
     *
     * Holds the note's body.
     *
     * @since 2.3.0
     */
    @param:StringRes public val messageResource: Int,
) {
    /**
     * Database Mode Hint - Before Purchase.
     *
     * Shown near Buy, so nobody buys editing for a Worker that can't use it
     * yet without knowing.
     *
     * @since 2.3.0
     */
    BeforePurchase(R.string.database_mode_hint_before_purchase),

    /**
     * Database Mode Hint - After Purchase.
     *
     * Shown where editing would appear, once editing is unlocked.
     *
     * @since 2.3.0
     */
    AfterPurchase(R.string.database_mode_hint_after_purchase);

    /**
     * Database Mode Hint - Companion.
     *
     * @since 2.3.0
     */
    public companion object {
        /**
         * Database Mode Hint - Current.
         *
         * Picks the note for the open Worker, or null.
         *
         * @param isConfigMode - Is config mode.
         * @param isUnlocked - Is unlocked.
         *
         * @return DatabaseModeHint?
         *
         * @since 2.3.0
         */
        public fun current(isConfigMode: Boolean, isUnlocked: Boolean): DatabaseModeHint? {
            if (!isConfigMode) {
                return null
            }

            return if (isUnlocked) AfterPurchase else BeforePurchase
        }

        /**
         * Database Mode Hint - Shows Links Card.
         *
         * Reports whether the card shows above the links: only after the
         * purchase, on a Config-mode Worker, until it's dismissed, and never
         * over a changed access key or a reason editing is off.
         *
         * @param isConfigMode - Is config mode.
         * @param isUnlocked - Is unlocked.
         * @param isKeyChanged - Is key changed.
         * @param hasEditingNotice - Has editing notice.
         * @param isDismissed - Is dismissed.
         *
         * @return Boolean
         *
         * @since 2.3.0
         */
        public fun showsLinksCard(isConfigMode: Boolean, isUnlocked: Boolean, isKeyChanged: Boolean, hasEditingNotice: Boolean, isDismissed: Boolean): Boolean {
            return isConfigMode && isUnlocked && !isKeyChanged && !hasEditingNotice && !isDismissed
        }
    }
}
