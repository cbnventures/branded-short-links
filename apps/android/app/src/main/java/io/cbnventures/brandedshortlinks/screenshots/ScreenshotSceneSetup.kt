package io.cbnventures.brandedshortlinks.screenshots

import androidx.navigation3.runtime.NavKey
import io.cbnventures.brandedshortlinks.data.AppSettingsStorage
import io.cbnventures.brandedshortlinks.data.DeploymentStore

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
)
