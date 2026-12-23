package io.cbnventures.brandedshortlinks

import androidx.navigation3.runtime.NavKey
import kotlinx.serialization.Serializable

/**
 * Links Key.
 *
 * Names the home screen with the showing Worker's links, always the bottom
 * entry of the back stack.
 *
 * @since 2.2.0
 */
@Serializable
public data object LinksKey : NavKey

/**
 * Link Detail Key.
 *
 * Names the detail screen for one link, found again by its list key so
 * only a short string is saved with the back stack. The list key is the
 * database ID in Database mode, so the detail stays open when the
 * shortcode is edited, and the shortcode otherwise.
 *
 * @since 2.2.0
 */
@Serializable
public data class LinkDetailKey(
    /**
     * Link Detail Key - List Key.
     *
     * Identifies which loaded link the detail screen shows.
     *
     * @since 2.2.0
     */
    public val listKey: String,
) : NavKey

/**
 * Settings Key.
 *
 * Names the Settings screen opened from the Links top bar.
 *
 * @since 2.2.0
 */
@Serializable
public data object SettingsKey : NavKey

/**
 * Add Worker Key.
 *
 * Names the Add Worker screen opened from Settings or the Workers menu,
 * which shows a Cancel button unlike the first-run screen.
 *
 * @since 2.2.0
 */
@Serializable
public data object AddWorkerKey : NavKey

/**
 * Appearance Key.
 *
 * Names the Appearance screen opened from App Customization in Settings.
 *
 * @since 2.2.0
 */
@Serializable
public data object AppearanceKey : NavKey

/**
 * Licenses Key.
 *
 * Names the Open Source Licenses screen opened from Legal in Settings.
 *
 * @since 2.2.0
 */
@Serializable
public data object LicensesKey : NavKey

/**
 * Worker Key.
 *
 * Names a Worker's page under Settings, found again by the Worker's ID so
 * only a short string is saved with the back stack.
 *
 * @since UNRELEASED
 */
@Serializable
public data class WorkerKey(
    /**
     * Worker Key - Worker ID.
     *
     * Identifies which added Worker the page shows.
     *
     * @since UNRELEASED
     */
    public val workerId: String,
) : NavKey

/**
 * Worker Details Key.
 *
 * Names the Database-mode settings of the open Worker, reached from its
 * page under Settings, or from Settings in the demo.
 *
 * @since UNRELEASED
 */
@Serializable
public data object WorkerDetailsKey : NavKey

/**
 * Trackers Key.
 *
 * Names the Trackers screen under Settings › Worker.
 *
 * @since UNRELEASED
 */
@Serializable
public data object TrackersKey : NavKey

/**
 * Access Tokens Key.
 *
 * Names the Access Tokens screen under Settings › Worker.
 *
 * @since UNRELEASED
 */
@Serializable
public data object AccessTokensKey : NavKey

/**
 * Full App Access Key.
 *
 * Names the Full App Access screen opened from the Settings card.
 *
 * @since UNRELEASED
 */
@Serializable
public data object FullAppAccessKey : NavKey
