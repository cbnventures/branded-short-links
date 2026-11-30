package io.cbnventures.brandedshortlinks.ui.workers

import io.cbnventures.brandedshortlinks.data.AppLink
import io.cbnventures.brandedshortlinks.data.DeploymentCredentials
import io.cbnventures.brandedshortlinks.data.DeploymentException
import io.cbnventures.brandedshortlinks.data.DeploymentIssue
import io.cbnventures.brandedshortlinks.data.DeploymentStore
import java.net.URI
import java.net.URISyntaxException
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update

/**
 * Add Worker Step.
 *
 * Names the screens of the Add Worker flow, matching the Apple flow's
 * welcome, address, and access steps.
 *
 * @since 2.2.0
 */
public enum class AddWorkerStep {
    /**
     * Add Worker Step - Welcome.
     *
     * The first-run screen with the brand mark, preview rows, Connect a
     * Worker, and Try the Demo.
     *
     * @since 2.2.0
     */
    Welcome,

    /**
     * Add Worker Step - Address.
     *
     * Step 1 of 2, where the person enters the domain their short links
     * use.
     *
     * @since 2.2.0
     */
    Address,

    /**
     * Add Worker Step - Access.
     *
     * Step 2 of 2, where the person enters the username and access key and
     * the Worker is checked.
     *
     * @since 2.2.0
     */
    Access,
}

/**
 * Add Worker Flow State.
 *
 * Snapshots the flow: which steps are open, what was typed, and which issue
 * belongs to which step; fields are never cleared by errors.
 *
 * @since 2.2.0
 */
public data class AddWorkerFlowState(
    /**
     * Add Worker Flow State - Is First Worker.
     *
     * Starts the flow on the welcome screen on first run, or straight on Step
     * 1 when opened from Settings.
     *
     * @since 2.2.0
     */
    public val isFirstWorker: Boolean = true,

    /**
     * Add Worker Flow State - Path.
     *
     * Lists the steps pushed above the root screen, like the Apple
     * navigation path.
     *
     * @since 2.2.0
     */
    public val path: List<AddWorkerStep> = emptyList(),

    /**
     * Add Worker Flow State - Deployment Address.
     *
     * Holds the Worker URL as typed on Step 1.
     *
     * @since 2.2.0
     */
    public val deploymentAddress: String = "",

    /**
     * Add Worker Flow State - Username.
     *
     * Holds the username as typed on Step 2.
     *
     * @since 2.2.0
     */
    public val username: String = "",

    /**
     * Add Worker Flow State - Access Key.
     *
     * Holds the access key as typed on Step 2; it stays in memory and is
     * never written to saved instance state.
     *
     * @since 2.2.0
     */
    public val accessKey: String = "",

    /**
     * Add Worker Flow State - Address Issue.
     *
     * Holds the problem shown under the Step 1 field, either from Continue
     * or carried back from Step 2.
     *
     * @since 2.2.0
     */
    public val addressIssue: DeploymentIssue? = null,

    /**
     * Add Worker Flow State - Access Issue.
     *
     * Holds the problem shown on Step 2 after Add Worker failed.
     *
     * @since 2.2.0
     */
    public val accessIssue: DeploymentIssue? = null,

    /**
     * Add Worker Flow State - Is Address Related Issue.
     *
     * Marks the Step 2 issue as caused by the Worker URL, which offers the
     * Change Worker URL button.
     *
     * @since 2.2.0
     */
    public val isAddressRelatedIssue: Boolean = false,

    /**
     * Add Worker Flow State - Is Adding Worker.
     *
     * Marks a Worker check in flight, which shows progress in the Add Worker
     * button and disables Change.
     *
     * @since 2.2.0
     */
    public val isAddingWorker: Boolean = false,

    /**
     * Add Worker Flow State - Success Count.
     *
     * Counts successful adds so the screen can play the success haptic once
     * per new Worker.
     *
     * @since 2.2.0
     */
    public val successCount: Int = 0,
) {
    /**
     * Add Worker Flow State - Current Step.
     *
     * Returns the screen on top: the last pushed step, or the root for this
     * flow.
     *
     * @since 2.2.0
     */
    public val currentStep: AddWorkerStep
        get() {
            val lastStep = this.path.lastOrNull()

            if (lastStep != null) {
                return lastStep
            }

            return if (this.isFirstWorker) AddWorkerStep.Welcome else AddWorkerStep.Address
        }

    /**
     * Add Worker Flow State - Address Host.
     *
     * Gives the normalized host for the Step 2 summary row, or the trimmed
     * input when it cannot be normalized.
     *
     * @since 2.2.0
     */
    public val addressHost: String
        get() {
            val trimmedAddress = this.deploymentAddress.trim()
            val normalizedUrl = try {
                DeploymentCredentials.normalizedDeploymentUrl(this.deploymentAddress)
            } catch (exception: DeploymentException) {
                return trimmedAddress
            }
            val normalizedUri = try {
                URI(normalizedUrl)
            } catch (exception: URISyntaxException) {
                return trimmedAddress
            }

            return normalizedUri.host ?: trimmedAddress
        }

    /**
     * Add Worker Flow State - Can Continue.
     *
     * Enables Continue on Step 1 once the field has any non-space text.
     *
     * @since 2.2.0
     */
    public val canContinue: Boolean
        get() = this.deploymentAddress.isNotBlank()

    /**
     * Add Worker Flow State - Can Submit.
     *
     * Enables Add Worker once both Step 2 fields have text and no check is
     * running.
     *
     * @since 2.2.0
     */
    public val canSubmit: Boolean
        get() {
            if (this.isAddingWorker) {
                return false
            }

            return this.username.isNotBlank() && this.accessKey.isNotBlank()
        }
}

/**
 * Add Worker Flow Model.
 *
 * Holds the Add Worker flow's state and rules, ported from the Apple
 * AddWorkerFlowModel, so the screens only draw and forward input.
 *
 * @since 2.2.0
 */
public class AddWorkerFlowModel {
    /**
     * Add Worker Flow Model - Mutable State.
     *
     * Holds the latest flow snapshot.
     *
     * @private
     * @since 2.2.0
     */
    private val mutableState: MutableStateFlow<AddWorkerFlowState> = MutableStateFlow(AddWorkerFlowState())

    /**
     * Add Worker Flow Model - State.
     *
     * Publishes the flow snapshot the screens render from.
     *
     * @since 2.2.0
     */
    public val state: StateFlow<AddWorkerFlowState> = this.mutableState.asStateFlow()

    /**
     * Add Worker Flow Model - Reset.
     *
     * Starts a fresh flow, on the welcome screen for first run or on Step 1
     * when opened from Settings.
     *
     * @param isFirstWorker - Is first worker.
     *
     * @since 2.2.0
     */
    public fun reset(isFirstWorker: Boolean) {
        val successCount = this.mutableState.value.successCount

        this.mutableState.value = AddWorkerFlowState(isFirstWorker = isFirstWorker, successCount = successCount)
    }

    /**
     * Add Worker Flow Model - Update Deployment Address.
     *
     * Stores the Step 1 text and clears its error, like the Apple screen
     * does on every edit.
     *
     * @param deploymentAddress - Deployment address.
     *
     * @since 2.2.0
     */
    public fun updateDeploymentAddress(deploymentAddress: String) {
        this.mutableState.update { currentState ->
            currentState.copy(
                deploymentAddress = deploymentAddress,
                addressIssue = null,
            )
        }
    }

    /**
     * Add Worker Flow Model - Update Username.
     *
     * Stores the Step 2 username text.
     *
     * @param username - Username.
     *
     * @since 2.2.0
     */
    public fun updateUsername(username: String) {
        this.mutableState.update { currentState -> currentState.copy(username = username) }
    }

    /**
     * Add Worker Flow Model - Update Access Key.
     *
     * Stores the Step 2 access key text.
     *
     * @param accessKey - Access key.
     *
     * @since 2.2.0
     */
    public fun updateAccessKey(accessKey: String) {
        this.mutableState.update { currentState -> currentState.copy(accessKey = accessKey) }
    }

    /**
     * Add Worker Flow Model - Connect.
     *
     * Opens Step 1 from the welcome screen.
     *
     * @since 2.2.0
     */
    public fun connect() {
        this.mutableState.update { currentState ->
            if (currentState.path.lastOrNull() == AddWorkerStep.Address) {
                currentState
            } else {
                currentState.copy(path = currentState.path + AddWorkerStep.Address)
            }
        }
    }

    /**
     * Add Worker Flow Model - Continue To Access.
     *
     * Validates the address with the same normalization as saving, showing
     * the problem on Step 1 or opening Step 2.
     *
     * @since 2.2.0
     */
    public fun continueToAccess() {
        val currentState = this.mutableState.value

        try {
            DeploymentCredentials.normalizedDeploymentUrl(currentState.deploymentAddress)
        } catch (exception: DeploymentException) {
            this.mutableState.update { latestState -> latestState.copy(addressIssue = exception.issue) }

            return
        }

        this.mutableState.update { latestState ->
            val updatedPath = if (latestState.path.lastOrNull() == AddWorkerStep.Access) latestState.path else latestState.path + AddWorkerStep.Access

            latestState.copy(
                path = updatedPath,
                addressIssue = null,
            )
        }
    }

    /**
     * Add Worker Flow Model - Apply.
     *
     * Fills every field from a bsl://add-worker link and moves on to Step 2,
     * where the person still taps Add Worker so the key is checked first.
     * From the welcome screen, Step 1 goes underneath so Back lands on it.
     *
     * @param addWorkerLink - Add worker link.
     *
     * @since 2.2.0
     */
    public fun apply(addWorkerLink: AppLink.AddWorker) {
        this.mutableState.update { currentState ->
            if (currentState.isAddingWorker) {
                currentState
            } else {
                val isOnAccess = currentState.path.lastOrNull() == AddWorkerStep.Access
                val opensAddressFirst = currentState.isFirstWorker && currentState.path.isEmpty()
                val addressPath = if (opensAddressFirst) listOf(AddWorkerStep.Address) else currentState.path
                val updatedPath = if (isOnAccess) currentState.path else addressPath + AddWorkerStep.Access

                currentState.copy(
                    path = updatedPath,
                    deploymentAddress = addWorkerLink.deploymentAddress,
                    username = addWorkerLink.username,
                    accessKey = addWorkerLink.accessKey,
                    addressIssue = null,
                    accessIssue = null,
                    isAddressRelatedIssue = false,
                )
            }
        }
    }

    /**
     * Add Worker Flow Model - Show Unrecognized Setup Code.
     *
     * Explains under the Worker URL field that the scanned QR code is not a
     * Branded Short Links setup code, leaving every field as it was.
     *
     * @since 2.2.0
     */
    public fun showUnrecognizedSetupCode() {
        this.mutableState.update { currentState -> currentState.copy(addressIssue = DeploymentIssue.UnrecognizedSetupCode) }
    }

    /**
     * Add Worker Flow Model - Change Address.
     *
     * Returns to Step 1, carrying an address-related Step 2 error along so
     * it shows under the Worker URL field.
     *
     * @since 2.2.0
     */
    public fun changeAddress() {
        this.mutableState.update { currentState ->
            val updatedPath = if (currentState.path.lastOrNull() == AddWorkerStep.Access) currentState.path.dropLast(1) else currentState.path
            val carriedIssue = if (currentState.isAddressRelatedIssue) currentState.accessIssue else currentState.addressIssue

            currentState.copy(
                path = updatedPath,
                addressIssue = carriedIssue,
                accessIssue = null,
                isAddressRelatedIssue = false,
            )
        }
    }

    /**
     * Add Worker Flow Model - Go Back.
     *
     * Pops the top step for the back arrow or system back gesture, keeping
     * every field, and returns whether a step was popped.
     *
     * @return Boolean
     *
     * @since 2.2.0
     */
    public fun goBack(): Boolean {
        val currentState = this.mutableState.value

        if (currentState.isAddingWorker || currentState.path.isEmpty()) {
            return false
        }

        this.mutableState.update { latestState -> latestState.copy(path = latestState.path.dropLast(1)) }

        return true
    }

    /**
     * Add Worker Flow Model - Submit.
     *
     * Checks the Worker through the store; on failure the issue is kept on
     * Step 2 and classified, on success the success count goes up.
     *
     * @param deploymentStore - Deployment store.
     *
     * @return Boolean
     *
     * @since 2.2.0
     */
    public suspend fun submit(deploymentStore: DeploymentStore): Boolean {
        val currentState = this.mutableState.value

        if (!currentState.canSubmit) {
            return false
        }

        this.mutableState.update { latestState ->
            latestState.copy(
                isAddingWorker = true,
                accessIssue = null,
                isAddressRelatedIssue = false,
            )
        }

        try {
            deploymentStore.addWorker(
                deploymentAddress = currentState.deploymentAddress,
                username = currentState.username,
                accessKey = currentState.accessKey,
            )
        } catch (exception: DeploymentException) {
            this.mutableState.update { latestState ->
                latestState.copy(
                    isAddingWorker = false,
                    accessIssue = exception.issue,
                    isAddressRelatedIssue = isAddressRelated(exception.issue),
                )
            }

            return false
        } finally {
            this.mutableState.update { latestState -> latestState.copy(isAddingWorker = false) }
        }

        this.mutableState.update { latestState -> latestState.copy(successCount = latestState.successCount + 1) }

        return true
    }

    /**
     * Add Worker Flow Model - Companion.
     *
     * Holds the error classification shared with tests.
     *
     * @since 2.2.0
     */
    public companion object {
        /**
         * Add Worker Flow Model - Is Address Related.
         *
         * Reports whether an issue points at the Worker URL rather than the
         * credentials; only 401 and missing fields stay on Step 2.
         *
         * @param issue - Issue.
         *
         * @return Boolean
         *
         * @since 2.2.0
         */
        public fun isAddressRelated(issue: DeploymentIssue): Boolean {
            return when (issue) {
                is DeploymentIssue.MissingDeploymentAddress -> {
                    true
                }

                is DeploymentIssue.InsecureDeploymentAddress -> {
                    true
                }

                is DeploymentIssue.InvalidDeploymentAddress -> {
                    true
                }

                is DeploymentIssue.AppAccessUnavailable -> {
                    true
                }

                is DeploymentIssue.Redirected -> {
                    true
                }

                is DeploymentIssue.UnexpectedStatus -> {
                    true
                }

                is DeploymentIssue.UnreadableResponse -> {
                    true
                }

                is DeploymentIssue.UnsupportedApiVersion -> {
                    true
                }

                is DeploymentIssue.ConnectionFailed -> {
                    true
                }

                else -> {
                    false
                }
            }
        }
    }
}
