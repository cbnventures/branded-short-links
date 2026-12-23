package io.cbnventures.brandedshortlinks.data

/**
 * App Settings Storage.
 *
 * Abstracts the plain, non-secret preferences: which Worker is showing and
 * the chosen appearance, so tests can keep them in memory.
 *
 * @since 2.2.0
 */
public interface AppSettingsStorage {
    /**
     * App Settings Storage - Load Selected Worker ID.
     *
     * Returns the ID of the Worker shown last, or null when none was saved;
     * suspends so the disk read happens off the main thread.
     *
     * @return String?
     *
     * @since 2.2.0
     */
    public suspend fun loadSelectedWorkerId(): String?

    /**
     * App Settings Storage - Save Selected Worker ID.
     *
     * Remembers the Worker being shown for the next launch, null clears it;
     * implementations write in the background and return at once.
     *
     * @param workerId - Worker ID.
     *
     * @since 2.2.0
     */
    public fun saveSelectedWorkerId(workerId: String?)

    /**
     * App Settings Storage - Load Appearance.
     *
     * Returns the saved appearance, defaulting to System; a plain preference
     * read with no crypto, so the theme is known before the first frame.
     *
     * @return AppAppearance
     *
     * @since 2.2.0
     */
    public fun loadAppearance(): AppAppearance

    /**
     * App Settings Storage - Save Appearance.
     *
     * Persists the appearance picked in Settings for the next launch,
     * writing in the background and returning at once.
     *
     * @param appearance - Appearance.
     *
     * @since 2.2.0
     */
    public fun saveAppearance(appearance: AppAppearance)

    /**
     * App Settings Storage - Load Edit In App Dismissed.
     *
     * Reports whether the "Edit in the App" card was dismissed, with a plain
     * preference read.
     *
     * @return Boolean
     *
     * @since UNRELEASED
     */
    public fun loadEditInAppDismissed(): Boolean

    /**
     * App Settings Storage - Save Edit In App Dismissed.
     *
     * Remembers the "Edit in the App" card's dismissal for later launches,
     * writing in the background and returning at once.
     *
     * @param isDismissed - Is dismissed.
     *
     * @since UNRELEASED
     */
    public fun saveEditInAppDismissed(isDismissed: Boolean)

    /**
     * App Settings Storage - Load Config Mode Dismissed.
     *
     * Reports whether the "Editing Needs Database Mode" card was dismissed,
     * with a plain preference read.
     *
     * @return Boolean
     *
     * @since UNRELEASED
     */
    public fun loadConfigModeDismissed(): Boolean

    /**
     * App Settings Storage - Save Config Mode Dismissed.
     *
     * Remembers the "Editing Needs Database Mode" card's dismissal for later
     * launches, writing in the background and returning at once.
     *
     * @param isDismissed - Is dismissed.
     *
     * @since UNRELEASED
     */
    public fun saveConfigModeDismissed(isDismissed: Boolean)
}
