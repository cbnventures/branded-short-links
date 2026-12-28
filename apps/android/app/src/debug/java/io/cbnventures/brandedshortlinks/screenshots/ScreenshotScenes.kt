package io.cbnventures.brandedshortlinks.screenshots

import android.content.Intent
import androidx.navigation3.runtime.NavKey
import io.cbnventures.brandedshortlinks.AccessTokensKey
import io.cbnventures.brandedshortlinks.LinkDetailKey
import io.cbnventures.brandedshortlinks.LinksKey
import io.cbnventures.brandedshortlinks.SettingsKey
import io.cbnventures.brandedshortlinks.TrackersKey
import io.cbnventures.brandedshortlinks.data.AppAppearance
import io.cbnventures.brandedshortlinks.data.ClickRange
import io.cbnventures.brandedshortlinks.data.DeploymentCredentials
import io.cbnventures.brandedshortlinks.data.DeploymentLinksClient
import io.cbnventures.brandedshortlinks.data.DeploymentStore
import kotlinx.coroutines.runBlocking

/**
 * Screenshot Scenes.
 *
 * Debug-only store screenshot scenes. Launching the app with the
 * "bsl.screenshotScene" string extra seeds fake Workers and the demo
 * sample links in memory, then opens the scene's screen. The main Worker
 * answers as a Database-mode Worker signed in as an Admin, and Full App
 * Access shows as bought, so no demo banner or demo label shows.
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
     * @since 2.2.0
     */
    public const val MAIN_WORKER_URL: String = "https://go.example.com"

    /**
     * Screenshot Scenes - Detail Shortcode.
     *
     * Picks the permanent (301) sample link the detail, clicks, and edit
     * link scenes show.
     *
     * @since 2.2.0
     */
    public const val DETAIL_SHORTCODE: String = "/github"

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

        return resolve(intent.getStringExtra(SCENE_EXTRA))
    }

    /**
     * Screenshot Scenes - Resolve Scene Name.
     *
     * Builds the setup for the named scene, or returns null when no scene or
     * an unknown one was asked for.
     *
     * @param sceneName - Scene name.
     *
     * @return ScreenshotSceneSetup?
     *
     * @since 2.3.0
     */
    public fun resolve(sceneName: String?): ScreenshotSceneSetup? {
        val detailKey = LinkDetailKey(DETAIL_SHORTCODE)

        return when (sceneName) {
            "links" -> {
                makeSetup(hasWorkers = true, initialBackStack = listOf(LinksKey))
            }

            "linkDetail" -> {
                makeSetup(hasWorkers = true, initialBackStack = listOf(LinksKey, detailKey))
            }

            "linkClicks" -> {
                makeSetup(
                    hasWorkers = true,
                    initialBackStack = listOf(LinksKey, detailKey),
                    clickSelection = ScreenshotClickSelection(rangeDays = ClickRange.ThirtyDays.days),
                )
            }

            "editLink" -> {
                makeSetup(hasWorkers = true, initialBackStack = listOf(LinksKey, detailKey), initialEditLinkShortcode = DETAIL_SHORTCODE)
            }

            "search" -> {
                makeSetup(hasWorkers = true, initialBackStack = listOf(LinksKey), initialSearchText = SEARCH_TEXT)
            }

            "workers" -> {
                makeSetup(hasWorkers = true, initialBackStack = listOf(LinksKey), isShowingWorkerSwitcher = true)
            }

            "trackers" -> {
                makeSetup(hasWorkers = true, initialBackStack = listOf(LinksKey, SettingsKey, TrackersKey))
            }

            "accessTokens" -> {
                makeSetup(hasWorkers = true, initialBackStack = listOf(LinksKey, SettingsKey, AccessTokensKey))
            }

            "welcome" -> {
                makeSetup(hasWorkers = false, initialBackStack = listOf(LinksKey))
            }

            "settings" -> {
                makeSetup(hasWorkers = true, initialBackStack = listOf(LinksKey, SettingsKey))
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
     * main Worker's links before the first frame so no spinner shows. The
     * main Worker answers the v2 session, so the store verifies Database
     * mode and the Admin role the way it does for a real Worker.
     *
     * @param hasWorkers - Has workers.
     * @param initialBackStack - Initial back stack.
     * @param initialSearchText - Initial search text.
     * @param isShowingWorkerSwitcher - Is showing worker switcher.
     * @param initialEditLinkShortcode - Initial edit link shortcode.
     * @param clickSelection - Click selection.
     *
     * @return ScreenshotSceneSetup
     *
     * @private
     * @since 2.2.0
     */
    private fun makeSetup(
        hasWorkers: Boolean,
        initialBackStack: List<NavKey>,
        initialSearchText: String = "",
        isShowingWorkerSwitcher: Boolean = false,
        initialEditLinkShortcode: String? = null,
        clickSelection: ScreenshotClickSelection? = null,
    ): ScreenshotSceneSetup {
        val workers = if (hasWorkers) fakeWorkers() else emptyList()
        val selectedWorkerId = if (hasWorkers) MAIN_WORKER_URL else null
        val appSettingsStorage = InMemoryAppSettingsStorage(
            selectedWorkerId = selectedWorkerId,
            appearance = AppAppearance.Dark,
        )
        val screenshotTransport = ScreenshotTransport(workers, databaseWorkerUrl = MAIN_WORKER_URL)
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
            initialEditLinkShortcode = initialEditLinkShortcode,
            clickSelection = clickSelection,
            billingGateway = ScreenshotBillingGateway(),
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
