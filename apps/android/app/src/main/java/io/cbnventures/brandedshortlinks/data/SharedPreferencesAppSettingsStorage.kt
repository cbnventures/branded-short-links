package io.cbnventures.brandedshortlinks.data

import android.content.Context
import android.content.SharedPreferences
import kotlinx.coroutines.CoroutineDispatcher
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

/**
 * Shared Preferences App Settings Storage.
 *
 * Keeps the selected Worker ID and appearance in a plain preferences file,
 * reading and writing the Worker selection off the main thread.
 *
 * @since 2.2.0
 */
public class SharedPreferencesAppSettingsStorage(
    /**
     * Shared Preferences App Settings Storage - Context.
     *
     * Opens the preferences file; only the application context is kept so
     * no activity leaks.
     *
     * @since 2.2.0
     */
    context: Context,

    /**
     * Shared Preferences App Settings Storage - IO Dispatcher.
     *
     * Runs preference reads and writes in the background; writes go through
     * one lane so they land in the order they were made.
     *
     * @private
     * @since 2.2.0
     */
    private val ioDispatcher: CoroutineDispatcher = Dispatchers.IO,
) : AppSettingsStorage {
    /**
     * Shared Preferences App Settings Storage - Preferences.
     *
     * Holds the two plain settings in their own file, separate from the
     * encrypted credentials; Android starts loading it in the background.
     *
     * @private
     * @since 2.2.0
     */
    private val preferences: SharedPreferences = context.applicationContext.getSharedPreferences(PREFERENCES_NAME, Context.MODE_PRIVATE)

    /**
     * Shared Preferences App Settings Storage - Write Scope.
     *
     * Runs background writes one at a time for the life of the app process.
     *
     * @private
     * @since 2.2.0
     */
    private val writeScope: CoroutineScope = CoroutineScope(SupervisorJob() + this.ioDispatcher.limitedParallelism(1))

    /**
     * Shared Preferences App Settings Storage - Load Selected Worker ID.
     *
     * Reads the saved Worker ID on the IO dispatcher, returning null when
     * nothing has been saved yet.
     *
     * @return String?
     *
     * @since 2.2.0
     */
    public override suspend fun loadSelectedWorkerId(): String? {
        return withContext(this.ioDispatcher) {
            this@SharedPreferencesAppSettingsStorage.preferences.getString(KEY_SELECTED_WORKER_ID, null)
        }
    }

    /**
     * Shared Preferences App Settings Storage - Save Selected Worker ID.
     *
     * Queues the write in the background, removing the key when null is
     * given.
     *
     * @param workerId - Worker ID.
     *
     * @since 2.2.0
     */
    public override fun saveSelectedWorkerId(workerId: String?) {
        this.writeScope.launch {
            val editor = this@SharedPreferencesAppSettingsStorage.preferences.edit()

            if (workerId == null) {
                editor.remove(KEY_SELECTED_WORKER_ID)
            } else {
                editor.putString(KEY_SELECTED_WORKER_ID, workerId)
            }

            editor.apply()
        }
    }

    /**
     * Shared Preferences App Settings Storage - Load Appearance.
     *
     * Reads the saved appearance name with a plain preference get, so the
     * theme is known before the first frame.
     *
     * @return AppAppearance
     *
     * @since 2.2.0
     */
    public override fun loadAppearance(): AppAppearance {
        val storedAppearance = this.preferences.getString(KEY_APPEARANCE, null)

        return AppAppearance.fromStorageValue(storedAppearance)
    }

    /**
     * Shared Preferences App Settings Storage - Save Appearance.
     *
     * Queues the appearance write in the background so the pick survives
     * the next launch.
     *
     * @param appearance - Appearance.
     *
     * @since 2.2.0
     */
    public override fun saveAppearance(appearance: AppAppearance) {
        this.writeScope.launch {
            this@SharedPreferencesAppSettingsStorage.preferences.edit()
                .putString(KEY_APPEARANCE, appearance.storageValue)
                .apply()
        }
    }

    /**
     * Shared Preferences App Settings Storage - Load Edit In App Dismissed.
     *
     * @return Boolean
     *
     * @since UNRELEASED
     */
    public override fun loadEditInAppDismissed(): Boolean {
        return this.preferences.getBoolean(KEY_EDIT_IN_APP_DISMISSED, false)
    }

    /**
     * Shared Preferences App Settings Storage - Save Edit In App Dismissed.
     *
     * @param isDismissed - Is dismissed.
     *
     * @since UNRELEASED
     */
    public override fun saveEditInAppDismissed(isDismissed: Boolean) {
        this.writeScope.launch {
            this@SharedPreferencesAppSettingsStorage.preferences.edit()
                .putBoolean(KEY_EDIT_IN_APP_DISMISSED, isDismissed)
                .apply()
        }
    }

    /**
     * Shared Preferences App Settings Storage - Load Config Mode Dismissed.
     *
     * @return Boolean
     *
     * @since UNRELEASED
     */
    public override fun loadConfigModeDismissed(): Boolean {
        return this.preferences.getBoolean(KEY_CONFIG_MODE_DISMISSED, false)
    }

    /**
     * Shared Preferences App Settings Storage - Save Config Mode Dismissed.
     *
     * @param isDismissed - Is dismissed.
     *
     * @since UNRELEASED
     */
    public override fun saveConfigModeDismissed(isDismissed: Boolean) {
        this.writeScope.launch {
            this@SharedPreferencesAppSettingsStorage.preferences.edit()
                .putBoolean(KEY_CONFIG_MODE_DISMISSED, isDismissed)
                .apply()
        }
    }

    /**
     * Shared Preferences App Settings Storage - Companion.
     *
     * Holds the file and key names used for the plain settings.
     *
     * @private
     * @since 2.2.0
     */
    private companion object {
        /**
         * Shared Preferences App Settings Storage - Preferences Name.
         *
         * Names the preferences file for plain settings, which is safe to
         * include in backups.
         *
         * @private
         * @since 2.2.0
         */
        private const val PREFERENCES_NAME: String = "bsl_settings"

        /**
         * Shared Preferences App Settings Storage - Key Selected Worker ID.
         *
         * Names the preference holding the ID of the Worker shown last.
         *
         * @private
         * @since 2.2.0
         */
        private const val KEY_SELECTED_WORKER_ID: String = "selected_worker_id"

        /**
         * Shared Preferences App Settings Storage - Key Appearance.
         *
         * Names the preference holding the chosen System, Light, or Dark
         * appearance.
         *
         * @private
         * @since 2.2.0
         */
        private const val KEY_APPEARANCE: String = "app_appearance"

        /**
         * Shared Preferences App Settings Storage - Key Edit In App Dismissed.
         *
         * Names the preference remembering that the "Edit in the App" card
         * was dismissed.
         *
         * @private
         * @since UNRELEASED
         */
        private const val KEY_EDIT_IN_APP_DISMISSED: String = "edit_in_app_dismissed"

        /**
         * Shared Preferences App Settings Storage - Key Config Mode Dismissed.
         *
         * Names the preference remembering that the "Editing Needs Database
         * Mode" card was dismissed.
         *
         * @private
         * @since UNRELEASED
         */
        private const val KEY_CONFIG_MODE_DISMISSED: String = "config_mode_dismissed"
    }
}
