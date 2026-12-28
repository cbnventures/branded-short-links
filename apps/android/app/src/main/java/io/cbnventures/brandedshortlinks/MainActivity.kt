package io.cbnventures.brandedshortlinks

import android.app.ActivityManager
import android.app.UiModeManager
import android.content.Intent
import android.graphics.Color
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.os.Build
import android.os.Bundle
import android.os.StrictMode
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.lifecycle.compose.LifecycleResumeEffect
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import io.cbnventures.brandedshortlinks.billing.PlayBillingClientGateway
import io.cbnventures.brandedshortlinks.billing.UnavailableBillingGateway
import io.cbnventures.brandedshortlinks.data.AppAppearance
import io.cbnventures.brandedshortlinks.data.AppLink
import io.cbnventures.brandedshortlinks.data.DeploymentLinksClient
import io.cbnventures.brandedshortlinks.data.DeploymentStore
import io.cbnventures.brandedshortlinks.data.HttpUrlConnectionTransport
import io.cbnventures.brandedshortlinks.data.KeystoreCredentialsVault
import io.cbnventures.brandedshortlinks.data.SharedPreferencesAppSettingsStorage
import io.cbnventures.brandedshortlinks.helpers.AppVersionInfo
import io.cbnventures.brandedshortlinks.helpers.LocalIsScreenshotScene
import io.cbnventures.brandedshortlinks.screenshots.LocalScreenshotClickSelection
import io.cbnventures.brandedshortlinks.screenshots.ScreenshotSceneSetup
import io.cbnventures.brandedshortlinks.screenshots.ScreenshotScenes
import io.cbnventures.brandedshortlinks.theme.BrandedShortLinksTheme
import io.cbnventures.brandedshortlinks.ui.AppViewModel
import kotlinx.coroutines.flow.MutableStateFlow

/**
 * Main Activity.
 *
 * Hosts the whole app in one Compose tree, wiring the store to its real
 * storage and network and applying the saved appearance.
 *
 * @since 2.2.0
 */
public class MainActivity : ComponentActivity() {
    /**
     * Main Activity - Pending App Link.
     *
     * Holds a bsl link from the launch intent or a later one until the view
     * model is ready to open it.
     *
     * @private
     * @since 2.2.0
     */
    private val pendingAppLink: MutableStateFlow<AppLink?> = MutableStateFlow(null)

    /**
     * Main Activity - On Create.
     *
     * Turns on edge-to-edge drawing and sets the content, recoloring the
     * system bars whenever the appearance changes.
     *
     * @param savedInstanceState - Saved instance state.
     *
     * @since 2.2.0
     */
    public override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        this.enableStrictModeForDebugBuilds()

        enableEdgeToEdge()

        this.applyTaskLabel()

        val screenshotSceneSetup = ScreenshotScenes.resolve(this.intent)

        if (savedInstanceState == null) {
            this.takeAppLink(this.intent)
        }

        setContent {
            val appViewModel: AppViewModel = viewModel { this@MainActivity.createViewModel(screenshotSceneSetup) }
            val appearance by appViewModel.appearance.collectAsStateWithLifecycle()
            val pendingAppLink by this@MainActivity.pendingAppLink.collectAsStateWithLifecycle()

            LifecycleResumeEffect(appViewModel) {
                appViewModel.onResume()

                onPauseOrDispose {}
            }

            LaunchedEffect(pendingAppLink) {
                val appLink = pendingAppLink

                if (appLink != null) {
                    this@MainActivity.pendingAppLink.value = null

                    appViewModel.openAppLink(appLink)
                }
            }
            val isSystemDark = isSystemInDarkTheme()
            val darkTheme = when (appearance) {
                AppAppearance.Light -> {
                    false
                }

                AppAppearance.Dark -> {
                    true
                }

                else -> {
                    isSystemDark
                }
            }

            LaunchedEffect(appearance) {
                this@MainActivity.applyApplicationNightMode(appearance)
            }

            DisposableEffect(darkTheme) {
                val statusBarStyle = SystemBarStyle.auto(Color.TRANSPARENT, Color.TRANSPARENT) { _ -> darkTheme }
                val navigationBarStyle = SystemBarStyle.auto(LIGHT_SCRIM, DARK_SCRIM) { _ -> darkTheme }

                this@MainActivity.enableEdgeToEdge(statusBarStyle, navigationBarStyle)

                onDispose {}
            }

            BrandedShortLinksTheme(darkTheme = darkTheme) {
                CompositionLocalProvider(
                    LocalIsScreenshotScene provides (screenshotSceneSetup != null),
                    LocalScreenshotClickSelection provides screenshotSceneSetup?.clickSelection,
                ) {
                    Surface(
                        modifier = Modifier.fillMaxSize(),
                        color = MaterialTheme.colorScheme.background,
                    ) {
                        if (screenshotSceneSetup == null) {
                            MainNavigation(viewModel = appViewModel)
                        } else {
                            MainNavigation(
                                viewModel = appViewModel,
                                initialBackStack = screenshotSceneSetup.initialBackStack,
                                initialSearchText = screenshotSceneSetup.initialSearchText,
                                isShowingWorkerSwitcherInitially = screenshotSceneSetup.isShowingWorkerSwitcher,
                                initialEditLinkShortcode = screenshotSceneSetup.initialEditLinkShortcode,
                            )
                        }
                    }
                }
            }
        }
    }

    /**
     * Main Activity - On New Intent.
     *
     * Picks up a bsl link opened while the app is already running, such as
     * one from the Camera app or adb, and queues it for the view model.
     *
     * @param intent - Intent.
     *
     * @since 2.2.0
     */
    public override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)

        this.setIntent(intent)

        this.takeAppLink(intent)
    }

    /**
     * Main Activity - Take App Link.
     *
     * Reads a bsl link from a VIEW intent and queues it for the view model.
     * Other intents and links that are missing a field are ignored.
     *
     * @param intent - Intent.
     *
     * @private
     * @since 2.2.0
     */
    private fun takeAppLink(intent: Intent?) {
        if (intent == null || intent.action != Intent.ACTION_VIEW) {
            return
        }

        val intentData = intent.dataString

        if (intentData == null) {
            return
        }

        val appLink = AppLink.parse(intentData)

        if (appLink != null) {
            this.pendingAppLink.value = appLink
        }
    }

    /**
     * Main Activity - Apply Task Label.
     *
     * Names the task "Branded Short Links" in recents; the launcher
     * activity's own label stays the short "BSL" for the home screen.
     *
     * @private
     * @since 2.2.0
     */
    private fun applyTaskLabel() {
        val taskLabel = this.getString(R.string.app_name)

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            val taskDescription = ActivityManager.TaskDescription.Builder()
                .setLabel(taskLabel)
                .build()

            this.setTaskDescription(taskDescription)

            return
        }

        @Suppress("DEPRECATION")
        val legacyTaskDescription = ActivityManager.TaskDescription(taskLabel)

        this.setTaskDescription(legacyTaskDescription)
    }

    /**
     * Main Activity - Enable Strict Mode For Debug Builds.
     *
     * Logs any disk or network access on the main thread in debuggable
     * builds only, so slow calls show up in logcat before they cause ANRs.
     *
     * @private
     * @since 2.2.0
     */
    private fun enableStrictModeForDebugBuilds() {
        if (!AppVersionInfo.isDebugBuild(this)) {
            return
        }

        val threadPolicy = StrictMode.ThreadPolicy.Builder()
            .detectDiskReads()
            .detectDiskWrites()
            .detectNetwork()
            .penaltyLog()
            .build()

        StrictMode.setThreadPolicy(threadPolicy)
    }

    /**
     * Main Activity - Apply Application Night Mode.
     *
     * Tells Android 12 and newer which night mode the app uses, so the
     * launch window already matches a forced Light or Dark appearance.
     *
     * @param appearance - Appearance.
     *
     * @private
     * @since 2.2.0
     */
    private fun applyApplicationNightMode(appearance: AppAppearance) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) {
            return
        }

        val uiModeManager = this.getSystemService(UiModeManager::class.java)

        if (uiModeManager == null) {
            return
        }

        val nightMode = when (appearance) {
            AppAppearance.Light -> {
                UiModeManager.MODE_NIGHT_NO
            }

            AppAppearance.Dark -> {
                UiModeManager.MODE_NIGHT_YES
            }

            else -> {
                UiModeManager.MODE_NIGHT_AUTO
            }
        }

        uiModeManager.setApplicationNightMode(nightMode)
    }

    /**
     * Main Activity - Create View Model.
     *
     * Builds the store around the Keystore vault, plain preferences, and the
     * HTTPS transport, or uses a debug screenshot scene's in-memory store;
     * only called once per view model lifetime.
     *
     * @param screenshotSceneSetup - Screenshot scene setup.
     *
     * @return AppViewModel
     *
     * @private
     * @since 2.2.0
     */
    private fun createViewModel(screenshotSceneSetup: ScreenshotSceneSetup?): AppViewModel {
        if (screenshotSceneSetup != null) {
            val billingGateway = screenshotSceneSetup.billingGateway ?: UnavailableBillingGateway()

            return AppViewModel(screenshotSceneSetup.deploymentStore, screenshotSceneSetup.appSettingsStorage, billingGateway)
        }

        val applicationContext = this.applicationContext
        val appSettingsStorage = SharedPreferencesAppSettingsStorage(applicationContext)
        val connectivityManager = applicationContext.getSystemService(ConnectivityManager::class.java)
        val transport = HttpUrlConnectionTransport { isNetworkAvailable(connectivityManager) }
        val deploymentStore = DeploymentStore(
            linksClient = DeploymentLinksClient(transport),
            credentialsVault = KeystoreCredentialsVault(applicationContext),
            appSettingsStorage = appSettingsStorage,
            currentTimeMillis = { System.currentTimeMillis() },
        )

        return AppViewModel(deploymentStore, appSettingsStorage, PlayBillingClientGateway(applicationContext))
    }

    /**
     * Main Activity - Is Network Available.
     *
     * Reports whether the device has a network that reaches the internet;
     * unknown counts as available, so only a clear "offline" is shown.
     *
     * @param connectivityManager - Connectivity manager.
     *
     * @return Boolean
     *
     * @private
     * @since 2.3.0
     */
    private fun isNetworkAvailable(connectivityManager: ConnectivityManager?): Boolean {
        if (connectivityManager == null) {
            return true
        }

        val activeNetwork = connectivityManager.activeNetwork

        if (activeNetwork == null) {
            return false
        }

        val capabilities = connectivityManager.getNetworkCapabilities(activeNetwork)

        if (capabilities == null) {
            return false
        }

        return capabilities.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
    }

    /**
     * Main Activity - Companion.
     *
     * Holds the navigation bar scrims used for three-button navigation,
     * matching the AndroidX edge-to-edge defaults.
     *
     * @private
     * @since 2.2.0
     */
    private companion object {
        /**
         * Main Activity - Light Scrim.
         *
         * Tints the navigation bar in light mode where the system draws a
         * scrim behind its buttons.
         *
         * @private
         * @since 2.2.0
         */
        private val LIGHT_SCRIM: Int = Color.argb(0xE6, 0xFF, 0xFF, 0xFF)

        /**
         * Main Activity - Dark Scrim.
         *
         * Tints the navigation bar in dark mode where the system draws a
         * scrim behind its buttons.
         *
         * @private
         * @since 2.2.0
         */
        private val DARK_SCRIM: Int = Color.argb(0x80, 0x1B, 0x1B, 0x1B)
    }
}
