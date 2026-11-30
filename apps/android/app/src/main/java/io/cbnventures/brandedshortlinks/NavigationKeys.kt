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
 * Names the detail screen for one link, found again by shortcode so only a
 * short string is saved with the back stack.
 *
 * @since 2.2.0
 */
@Serializable
public data class LinkDetailKey(
    /**
     * Link Detail Key - Shortcode.
     *
     * Identifies which loaded link the detail screen shows.
     *
     * @since 2.2.0
     */
    public val shortcode: String,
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
