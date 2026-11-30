package io.cbnventures.brandedshortlinks.data

/**
 * App Appearance.
 *
 * Lists the color schemes the person can pick in Settings, saved by name and
 * applied app-wide the moment they change.
 *
 * @since 2.2.0
 */
public enum class AppAppearance(
    /**
     * App Appearance - Storage Value.
     *
     * Names the choice in SharedPreferences, kept stable so renaming an enum
     * entry never resets someone's pick.
     *
     * @since 2.2.0
     */
    public val storageValue: String,
) {
    /**
     * App Appearance - System.
     *
     * Follows the device's light or dark setting, which is the default for a
     * fresh install.
     *
     * @since 2.2.0
     */
    System("system"),

    /**
     * App Appearance - Light.
     *
     * Always uses the light color scheme regardless of the device's dark
     * theme setting.
     *
     * @since 2.2.0
     */
    Light("light"),

    /**
     * App Appearance - Dark.
     *
     * Always uses the dark color scheme regardless of the device's dark theme
     * setting.
     *
     * @since 2.2.0
     */
    Dark("dark");

    /**
     * App Appearance - Companion.
     *
     * Holds the lookup from a stored value, used when the saved preference
     * is read at launch.
     *
     * @since 2.2.0
     */
    public companion object {
        /**
         * App Appearance - From Storage Value.
         *
         * Returns the matching appearance, falling back to System for missing
         * or unknown values.
         *
         * @param storageValue - Storage value.
         *
         * @return AppAppearance
         *
         * @since 2.2.0
         */
        public fun fromStorageValue(storageValue: String?): AppAppearance {
            return entries.find { appearance -> appearance.storageValue == storageValue } ?: System
        }
    }
}
