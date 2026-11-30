package io.cbnventures.brandedshortlinks.screenshots

import android.content.Intent
import androidx.navigation3.runtime.NavKey
import io.cbnventures.brandedshortlinks.LinkDetailKey
import io.cbnventures.brandedshortlinks.LinksKey
import io.cbnventures.brandedshortlinks.SettingsKey
import io.cbnventures.brandedshortlinks.data.AppAppearance
import io.cbnventures.brandedshortlinks.data.DeploymentCredentials
import io.cbnventures.brandedshortlinks.data.DeploymentLinksClient
import io.cbnventures.brandedshortlinks.data.DeploymentStore
import kotlinx.coroutines.runBlocking

/**
 * Screenshot Scenes.
 *
 * Debug-only store screenshot scenes. Launching the app with the
 * "bsl.screenshotScene" string extra seeds fake Workers and the demo
 * sample links in memory, then opens the scene's screen.
 *
 * @since 2.2.0
 */
public object ScreenshotScenes {
    /**
     * Screenshot Scenes - Scene Extra.
     *
     * Names the launch intent extra that picks a scene.
     *
     * @since 2.2.0
     */
    public const val SCENE_EXTRA: String = "bsl.screenshotScene"

    /**
     * Screenshot Scenes - Main Worker URL.
     *
     * Addresses the Worker every scene opens on.
     *
     * @private
     * @since 2.2.0
     */
    private const val MAIN_WORKER_URL: String = "https://go.example.com"

    /**
     * Screenshot Scenes - Detail Shortcode.
     *
     * Picks the permanent (301) sample link the detail scene shows.
     *
     * @private
     * @since 2.2.0
     */
    private const val DETAIL_SHORTCODE: String = "/github"

    /**
     * Screenshot Scenes - Search Text.
     *
     * Holds the query the search scene types into the search field.
     *
     * @private
     * @since 2.2.0
     */
    private const val SEARCH_TEXT: String = "git"

    /**
     * Screenshot Scenes - Resolve.
     *
     * Builds the setup for the scene named in the intent, or returns null
     * when no scene or an unknown one was asked for.
     *
     * @param intent - Intent.
     *
     * @return ScreenshotSceneSetup?
     *
     * @since 2.2.0
     */
    public fun resolve(intent: Intent?): ScreenshotSceneSetup? {
        if (intent == null) {
            return null
        }

        val sceneName = intent.getStringExtra(SCENE_EXTRA)

        if (sceneName == null) {
            return null
        }

        return when (sceneName) {
            "links" -> {
                makeSetup(hasWorkers = true, initialBackStack = listOf(LinksKey), initialSearchText = "", isShowingWorkerSwitcher = false)
            }

            "linkDetail" -> {
                val detailKey = LinkDetailKey(DETAIL_SHORTCODE)

                makeSetup(hasWorkers = true, initialBackStack = listOf(LinksKey, detailKey), initialSearchText = "", isShowingWorkerSwitcher = false)
            }

            "search" -> {
                makeSetup(hasWorkers = true, initialBackStack = listOf(LinksKey), initialSearchText = SEARCH_TEXT, isShowingWorkerSwitcher = false)
            }

            "workers" -> {
                makeSetup(hasWorkers = true, initialBackStack = listOf(LinksKey), initialSearchText = "", isShowingWorkerSwitcher = true)
            }

            "welcome" -> {
                makeSetup(hasWorkers = false, initialBackStack = listOf(LinksKey), initialSearchText = "", isShowingWorkerSwitcher = false)
            }

            "settings" -> {
                makeSetup(hasWorkers = true, initialBackStack = listOf(LinksKey, SettingsKey), initialSearchText = "", isShowingWorkerSwitcher = false)
            }

            else -> {
                null
            }
        }
    }

    /**
     * Screenshot Scenes - Make Setup.
     *
     * Builds an in-memory store, restores the fake Workers, and loads the
     * main Worker's links before the first frame so no spinner shows.
     *
     * @param hasWorkers - Has workers.
     * @param initialBackStack - Initial back stack.
     * @param initialSearchText - Initial search text.
     * @param isShowingWorkerSwitcher - Is showing worker switcher.
     *
     * @return ScreenshotSceneSetup
     *
     * @private
     * @since 2.2.0
     */
    private fun makeSetup(
        hasWorkers: Boolean,
        initialBackStack: List<NavKey>,
        initialSearchText: String,
        isShowingWorkerSwitcher: Boolean,
    ): ScreenshotSceneSetup {
        val workers = if (hasWorkers) fakeWorkers() else emptyList()
        val selectedWorkerId = if (hasWorkers) MAIN_WORKER_URL else null
        val appSettingsStorage = InMemoryAppSettingsStorage(
            selectedWorkerId = selectedWorkerId,
            appearance = AppAppearance.Dark,
        )
        val screenshotTransport = ScreenshotTransport(workers)
        val deploymentStore = DeploymentStore(
            linksClient = DeploymentLinksClient(screenshotTransport),
            credentialsVault = InMemoryCredentialsVault(workers),
            appSettingsStorage = appSettingsStorage,
            currentTimeMillis = { System.currentTimeMillis() },
        )

        runBlocking {
            deploymentStore.restoreWorkers()

            deploymentStore.refreshIfNeeded()
        }

        return ScreenshotSceneSetup(
            deploymentStore = deploymentStore,
            appSettingsStorage = appSettingsStorage,
            initialBackStack = initialBackStack,
            initialSearchText = initialSearchText,
            isShowingWorkerSwitcher = isShowingWorkerSwitcher,
        )
    }

    /**
     * Screenshot Scenes - Fake Workers.
     *
     * Lists three fictional Workers on reserved example domains, the main
     * one first.
     *
     * @return List<DeploymentCredentials>
     *
     * @private
     * @since 2.2.0
     */
    private fun fakeWorkers(): List<DeploymentCredentials> {
        return listOf(
            fakeWorker(MAIN_WORKER_URL, "jane"),
            fakeWorker("https://links.example.org", "jane"),
            fakeWorker("https://share.example.net", "alex"),
        )
    }

    /**
     * Screenshot Scenes - Fake Worker.
     *
     * Builds one fictional Worker with a placeholder access key.
     *
     * @param deploymentUrl - Deployment URL.
     * @param username - Username.
     *
     * @return DeploymentCredentials
     *
     * @private
     * @since 2.2.0
     */
    private fun fakeWorker(deploymentUrl: String, username: String): DeploymentCredentials {
        return DeploymentCredentials(
            deploymentUrl = deploymentUrl,
            username = username,
            accessKey = "screenshot-placeholder-key",
        )
    }
}
