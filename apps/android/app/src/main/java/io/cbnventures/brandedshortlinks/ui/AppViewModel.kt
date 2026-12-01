package io.cbnventures.brandedshortlinks.ui

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import io.cbnventures.brandedshortlinks.data.AppAppearance
import io.cbnventures.brandedshortlinks.data.AppLink
import io.cbnventures.brandedshortlinks.data.AppSettingsStorage
import io.cbnventures.brandedshortlinks.data.DeploymentState
import io.cbnventures.brandedshortlinks.data.DeploymentStore
import io.cbnventures.brandedshortlinks.ui.workers.AddWorkerFlowModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.launch

/**
 * App View Model.
 *
 * Bridges the deployment store and the appearance setting to the screens,
 * running store work in the view model scope so it survives rotation.
 *
 * @since 2.2.0
 */
public class AppViewModel(
    /**
     * App View Model - Deployment Store.
     *
     * Owns Workers, the session, and links; the view model only forwards
     * actions and exposes its state.
     *
     * @private
     * @since 2.2.0
     */
    private val deploymentStore: DeploymentStore,

    /**
     * App View Model - App Settings Storage.
     *
     * Persists the appearance choice so the theme comes back the same on the
     * next launch.
     *
     * @private
     * @since 2.2.0
     */
    private val appSettingsStorage: AppSettingsStorage,
) : ViewModel() {
    /**
     * App View Model - Deployment State.
     *
     * Publishes the store snapshot every screen renders from.
     *
     * @since 2.2.0
     */
    public val deploymentState: StateFlow<DeploymentState> = this.deploymentStore.state

    /**
     * App View Model - Mutable Appearance.
     *
     * Holds the current appearance so the theme switches the moment a new
     * one is picked.
     *
     * @private
     * @since 2.2.0
     */
    private val mutableAppearance: MutableStateFlow<AppAppearance> = MutableStateFlow(this.appSettingsStorage.loadAppearance())

    /**
     * App View Model - Appearance.
     *
     * Publishes the chosen appearance for the activity theme and the
     * Appearance screen check mark.
     *
     * @since 2.2.0
     */
    public val appearance: StateFlow<AppAppearance> = this.mutableAppearance.asStateFlow()

    /**
     * App View Model - Add Worker Flow.
     *
     * Holds the Add Worker flow outside the screens, so typed fields and an
     * in-flight check survive rotation.
     *
     * @since 2.2.0
     */
    public val addWorkerFlow: AddWorkerFlowModel = AddWorkerFlowModel()

    /**
     * App View Model - Mutable Is Add Worker Requested.
     *
     * Set when a bsl://add-worker link is opened while a Worker is added, and
     * cleared once navigation shows Add Worker.
     *
     * @private
     * @since 2.2.0
     */
    private val mutableIsAddWorkerRequested: MutableStateFlow<Boolean> = MutableStateFlow(false)

    /**
     * App View Model - Is Add Worker Requested.
     *
     * Tells navigation that an opened link needs the Add Worker screen shown
     * over the links screen.
     *
     * @since 2.2.0
     */
    public val isAddWorkerRequested: StateFlow<Boolean> = this.mutableIsAddWorkerRequested.asStateFlow()

    /**
     * App View Model - Mutable Is Worker Added.
     *
     * Set when Add Worker saves a Worker, and cleared once navigation has
     * played the success haptic and closed the screen.
     *
     * @private
     * @since 2.2.2
     */
    private val mutableIsWorkerAdded: MutableStateFlow<Boolean> = MutableStateFlow(false)

    /**
     * App View Model - Is Worker Added.
     *
     * Tells navigation that Add Worker finished, so the screen on display
     * closes even after a rotation or resize recreated it mid-check.
     *
     * @since 2.2.2
     */
    public val isWorkerAdded: StateFlow<Boolean> = this.mutableIsWorkerAdded.asStateFlow()

    /**
     * App View Model - Mutable Is Add Worker Dismiss Requested.
     *
     * Set when a bsl://demo link starts the demo while Add Worker is open
     * over added Workers, and cleared once navigation closes it.
     *
     * @private
     * @since 2.2.2
     */
    private val mutableIsAddWorkerDismissRequested: MutableStateFlow<Boolean> = MutableStateFlow(false)

    /**
     * App View Model - Is Add Worker Dismiss Requested.
     *
     * Tells navigation to close Add Worker because the demo took its place,
     * like the Apple flow.
     *
     * @since 2.2.2
     */
    public val isAddWorkerDismissRequested: StateFlow<Boolean> = this.mutableIsAddWorkerDismissRequested.asStateFlow()

    /**
     * App View Model - Init.
     *
     * Restores the saved Workers in the background when the view model is
     * created; a loading page shows until it finishes.
     *
     * @since 2.2.0
     */
    init {
        this.viewModelScope.launch {
            this@AppViewModel.deploymentStore.restoreWorkers()
        }
    }

    /**
     * App View Model - Refresh.
     *
     * Reloads the current links, used by pull-to-refresh and the Try Again
     * buttons.
     *
     * @since 2.2.0
     */
    public fun refresh() {
        this.viewModelScope.launch {
            this@AppViewModel.deploymentStore.refresh()
        }
    }

    /**
     * App View Model - Refresh If Needed.
     *
     * Loads links the first time a session is shown, leaving loaded lists
     * alone.
     *
     * @since 2.2.0
     */
    public fun refreshIfNeeded() {
        this.viewModelScope.launch {
            this@AppViewModel.deploymentStore.refreshIfNeeded()
        }
    }

    /**
     * App View Model - Select Worker.
     *
     * Switches the Links screen to another added Worker.
     *
     * @param workerId - Worker ID.
     *
     * @since 2.2.0
     */
    public fun selectWorker(workerId: String) {
        this.deploymentStore.selectWorker(workerId)
    }

    /**
     * App View Model - Remove Worker.
     *
     * Deletes a Worker and its access key from this device after the person
     * confirms.
     *
     * @param workerId - Worker ID.
     *
     * @since 2.2.0
     */
    public fun removeWorker(workerId: String) {
        this.viewModelScope.launch {
            this@AppViewModel.deploymentStore.removeWorker(workerId)

            this@AppViewModel.resetFlowIfNoWorker()
        }
    }

    /**
     * App View Model - Start Demo.
     *
     * Shows the offline sample links from the first-run screen.
     *
     * @since 2.2.0
     */
    public fun startDemo() {
        this.deploymentStore.startDemo()
    }

    /**
     * App View Model - Open App Link.
     *
     * Handles a bsl link from a deep link or Scan QR Code once the saved
     * Workers are restored: the demo link starts the demo, and an Add Worker
     * link fills Add Worker at Step 2, opening it over the links if needed.
     *
     * @param appLink - App link.
     *
     * @since 2.2.0
     */
    public fun openAppLink(appLink: AppLink) {
        this.viewModelScope.launch {
            this@AppViewModel.deploymentStore.state.first { deploymentState -> deploymentState.hasRestoredWorkers }

            when (appLink) {
                is AppLink.Demo -> {
                    this@AppViewModel.deploymentStore.showDemo()

                    if (!this@AppViewModel.addWorkerFlow.state.value.isFirstWorker) {
                        this@AppViewModel.mutableIsAddWorkerDismissRequested.value = true
                    }
                }

                is AppLink.AddWorker -> {
                    this@AppViewModel.openAddWorkerLink(appLink)
                }
            }
        }
    }

    /**
     * App View Model - Open Scanned Code.
     *
     * Reads the text from Scan QR Code as an app link, or explains on Step 1
     * that the code is not a Branded Short Links setup code.
     *
     * @param scannedText - Scanned text.
     *
     * @since 2.2.0
     */
    public fun openScannedCode(scannedText: String) {
        val appLink = AppLink.parse(scannedText)

        if (appLink == null) {
            this.addWorkerFlow.showUnrecognizedSetupCode()

            return
        }

        this.openAppLink(appLink)
    }

    /**
     * App View Model - Consume Add Worker Request.
     *
     * Clears the request once navigation has shown Add Worker, so it isn't
     * shown again after a configuration change.
     *
     * @since 2.2.0
     */
    public fun consumeAddWorkerRequest() {
        this.mutableIsAddWorkerRequested.value = false
    }

    /**
     * App View Model - Consume Worker Added.
     *
     * Clears the added signal once navigation has closed Add Worker, so it
     * isn't handled again after a configuration change.
     *
     * @since 2.2.2
     */
    public fun consumeWorkerAdded() {
        this.mutableIsWorkerAdded.value = false
    }

    /**
     * App View Model - Consume Add Worker Dismiss Request.
     *
     * Clears the dismiss request once navigation has closed Add Worker.
     *
     * @since 2.2.2
     */
    public fun consumeAddWorkerDismissRequest() {
        this.mutableIsAddWorkerDismissRequested.value = false
    }

    /**
     * App View Model - Exit Demo.
     *
     * Leaves the demo for the first added Worker or the first-run screen.
     *
     * @since 2.2.0
     */
    public fun exitDemo() {
        this.deploymentStore.exitDemo()

        this.resetFlowIfNoWorker()
    }

    /**
     * App View Model - Dismiss Credential Storage Issue.
     *
     * Closes the "Workers Not Saved" alert.
     *
     * @since 2.2.0
     */
    public fun dismissCredentialStorageIssue() {
        this.deploymentStore.dismissCredentialStorageIssue()
    }

    /**
     * App View Model - Set Appearance.
     *
     * Saves the picked appearance and publishes it, which re-themes every
     * screen immediately.
     *
     * @param appearance - Appearance.
     *
     * @since 2.2.0
     */
    public fun setAppearance(appearance: AppAppearance) {
        this.appSettingsStorage.saveAppearance(appearance)

        this.mutableAppearance.value = appearance
    }

    /**
     * App View Model - Start Add Worker Flow.
     *
     * Opens a fresh Add Worker flow from Settings or the Workers menu,
     * starting on Step 1 with no welcome screen.
     *
     * @since 2.2.0
     */
    public fun startAddWorkerFlow() {
        this.addWorkerFlow.reset(isFirstWorker = false)
    }

    /**
     * App View Model - Cancel Add Worker Flow.
     *
     * Drops the typed fields, including the access key, when the Settings
     * flow is cancelled.
     *
     * @since 2.2.0
     */
    public fun cancelAddWorkerFlow() {
        this.addWorkerFlow.reset(isFirstWorker = false)
    }

    /**
     * App View Model - Submit Add Worker.
     *
     * Checks and saves the Worker from Step 2 in the view model scope, then
     * signals navigation and clears the typed access key on success.
     *
     * @since 2.2.0
     */
    public fun submitAddWorker() {
        if (this.addWorkerFlow.state.value.isAddingWorker) {
            return
        }

        this.viewModelScope.launch {
            val isAdded = this@AppViewModel.addWorkerFlow.submit(this@AppViewModel.deploymentStore)

            if (isAdded) {
                this@AppViewModel.mutableIsWorkerAdded.value = true

                val isFirstWorker = this@AppViewModel.addWorkerFlow.state.value.isFirstWorker

                this@AppViewModel.addWorkerFlow.reset(isFirstWorker = isFirstWorker)
            }
        }
    }

    /**
     * App View Model - Open Add Worker Link.
     *
     * Fills the first-run flow directly while no Worker is added. Otherwise
     * it starts a fresh flow unless one is open, fills it, and asks
     * navigation to show Add Worker.
     *
     * @param addWorkerLink - Add worker link.
     *
     * @private
     * @since 2.2.0
     */
    private fun openAddWorkerLink(addWorkerLink: AppLink.AddWorker) {
        val hasNoWorker = this.deploymentStore.state.value.hasNoWorker

        if (hasNoWorker) {
            if (!this.addWorkerFlow.state.value.isFirstWorker) {
                this.addWorkerFlow.reset(isFirstWorker = true)
            }

            this.addWorkerFlow.apply(addWorkerLink)

            return
        }

        if (this.addWorkerFlow.state.value.isFirstWorker) {
            this.addWorkerFlow.reset(isFirstWorker = false)
        }

        this.addWorkerFlow.apply(addWorkerLink)

        this.mutableIsAddWorkerRequested.value = true
    }

    /**
     * App View Model - Reset Flow If No Worker.
     *
     * Puts the flow back on the welcome screen whenever the app returns to
     * first run, after removing the last Worker or leaving the demo.
     *
     * @private
     * @since 2.2.0
     */
    private fun resetFlowIfNoWorker() {
        if (this.deploymentStore.state.value.hasNoWorker) {
            this.addWorkerFlow.reset(isFirstWorker = true)
        }
    }
}
