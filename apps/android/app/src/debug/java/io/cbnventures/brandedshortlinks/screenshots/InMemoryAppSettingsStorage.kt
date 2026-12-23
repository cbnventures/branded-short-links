package io.cbnventures.brandedshortlinks.screenshots

import io.cbnventures.brandedshortlinks.data.AppAppearance
import io.cbnventures.brandedshortlinks.data.AppSettingsStorage

/**
 * In Memory App Settings Storage.
 *
 * Keeps the selected Worker and appearance in memory for a screenshot
 * scene, leaving the saved preferences untouched.
 *
 * @since 2.2.0
 */
public class InMemoryAppSettingsStorage(
    /**
     * In Memory App Settings Storage - Selected Worker ID.
     *
     * Holds the Worker the scene opens on.
     *
     * @private
     * @since 2.2.0
     */
    private var selectedWorkerId: String?,

    /**
     * In Memory App Settings Storage - Appearance.
     *
     * Holds the appearance the scene renders in.
     *
     * @private
     * @since 2.2.0
     */
    private var appearance: AppAppearance,
) : AppSettingsStorage {
    /**
     * In Memory App Settings Storage - Load Selected Worker ID.
     *
     * Returns the Worker ID held in memory.
     *
     * @return String?
     *
     * @since 2.2.0
     */
    public override suspend fun loadSelectedWorkerId(): String? {
        return this.selectedWorkerId
    }

    /**
     * In Memory App Settings Storage - Save Selected Worker ID.
     *
     * Replaces the Worker ID held in memory.
     *
     * @param workerId - Worker ID.
     *
     * @since 2.2.0
     */
    public override fun saveSelectedWorkerId(workerId: String?) {
        this.selectedWorkerId = workerId
    }

    /**
     * In Memory App Settings Storage - Load Appearance.
     *
     * Returns the appearance held in memory.
     *
     * @return AppAppearance
     *
     * @since 2.2.0
     */
    public override fun loadAppearance(): AppAppearance {
        return this.appearance
    }

    /**
     * In Memory App Settings Storage - Save Appearance.
     *
     * Replaces the appearance held in memory.
     *
     * @param appearance - Appearance.
     *
     * @since 2.2.0
     */
    public override fun saveAppearance(appearance: AppAppearance) {
        this.appearance = appearance
    }

    /**
     * In Memory App Settings Storage - Load Edit In App Dismissed.
     *
     * Scenes always show the card when it applies.
     *
     * @return Boolean
     *
     * @since UNRELEASED
     */
    public override fun loadEditInAppDismissed(): Boolean {
        return false
    }

    /**
     * In Memory App Settings Storage - Save Edit In App Dismissed.
     *
     * @param isDismissed - Is dismissed.
     *
     * @since UNRELEASED
     */
    public override fun saveEditInAppDismissed(isDismissed: Boolean) {
        return
    }

    /**
     * In Memory App Settings Storage - Load Config Mode Dismissed.
     *
     * Scenes always show the card when it applies.
     *
     * @return Boolean
     *
     * @since UNRELEASED
     */
    public override fun loadConfigModeDismissed(): Boolean {
        return false
    }

    /**
     * In Memory App Settings Storage - Save Config Mode Dismissed.
     *
     * @param isDismissed - Is dismissed.
     *
     * @since UNRELEASED
     */
    public override fun saveConfigModeDismissed(isDismissed: Boolean) {
        return
    }
}
