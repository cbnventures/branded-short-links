package io.cbnventures.brandedshortlinks.data

import kotlin.coroutines.cancellation.CancellationException
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update

/**
 * Deployment Store.
 *
 * Owns the added Workers, the session, and the loaded links, mirroring the
 * Apple DeploymentStore so both apps behave the same way.
 *
 * @since 2.2.0
 */
public class DeploymentStore(
    /**
     * Deployment Store - Links Client.
     *
     * Fetches links from a Worker; tests build it around a fake transport so
     * no request leaves the machine.
     *
     * @private
     * @since 2.2.0
     */
    private val linksClient: DeploymentLinksClient,

    /**
     * Deployment Store - Credentials Vault.
     *
     * Persists the Worker list with its access keys, encrypted on device in
     * production.
     *
     * @private
     * @since 2.2.0
     */
    private val credentialsVault: CredentialsVault,

    /**
     * Deployment Store - App Settings Storage.
     *
     * Remembers which Worker was showing, so the next launch reopens the
     * same one.
     *
     * @private
     * @since 2.2.0
     */
    private val appSettingsStorage: AppSettingsStorage,

    /**
     * Deployment Store - Current Time Millis.
     *
     * Supplies the time stamped on each successful load, injectable so tests
     * get predictable values.
     *
     * @private
     * @since 2.2.0
     */
    private val currentTimeMillis: () -> Long,
) {
    /**
     * Deployment Store - Mutable State.
     *
     * Holds the latest snapshot; every change goes through it so collectors
     * always see a consistent state.
     *
     * @private
     * @since 2.2.0
     */
    private val mutableState: MutableStateFlow<DeploymentState> = MutableStateFlow(DeploymentState())

    /**
     * Deployment Store - State.
     *
     * Publishes the read-only snapshot the view model and screens observe.
     *
     * @since 2.2.0
     */
    public val state: StateFlow<DeploymentState> = this.mutableState.asStateFlow()

    /**
     * Deployment Store - Session Generation.
     *
     * Counts session changes so a response for a Worker that is no longer
     * showing is ignored when it arrives.
     *
     * @private
     * @since 2.2.0
     */
    private var sessionGeneration: Int = 0

    /**
     * Deployment Store - Restore Workers.
     *
     * Loads saved Workers at launch without blocking the first frame, shows
     * the one selected last or the first, then marks restoring as done.
     *
     * @since 2.2.0
     */
    public suspend fun restoreWorkers() {
        try {
            this.restoreStoredWorkers()
        } finally {
            this.mutableState.update { currentState -> currentState.copy(hasRestoredWorkers = true) }
        }
    }

    /**
     * Deployment Store - Add Worker.
     *
     * Validates the fields, checks them against the Worker, then saves and
     * shows it; any failure is thrown before anything is saved.
     *
     * @param deploymentAddress - Deployment address.
     * @param username - Username.
     * @param accessKey - Access key.
     *
     * @since 2.2.0
     */
    public suspend fun addWorker(deploymentAddress: String, username: String, accessKey: String) {
        val credentials = DeploymentCredentials.create(
            deploymentAddress = deploymentAddress,
            username = username,
            accessKey = accessKey,
        )
        val response = this.linksClient.fetchLinks(credentials)
        val updatedWorkers = workersAdding(this.mutableState.value.workers, credentials)

        this.mutableState.update { currentState -> currentState.copy(workers = updatedWorkers) }

        this.show(credentials)

        this.applyResponse(response)

        this.saveWorkers()
    }

    /**
     * Deployment Store - Select Worker.
     *
     * Switches to another added Worker, clearing the old links so the new
     * Worker's list loads fresh.
     *
     * @param workerId - Worker ID.
     *
     * @since 2.2.0
     */
    public fun selectWorker(workerId: String) {
        val currentState = this.mutableState.value

        if (workerId == currentState.selectedWorkerId) {
            return
        }

        val worker = currentState.workers.find { worker -> worker.id == workerId }

        if (worker == null) {
            return
        }

        this.show(worker)
    }

    /**
     * Deployment Store - Remove Worker.
     *
     * Deletes a Worker and its access key; removing the one showing moves to
     * the next Worker or back to the first-run screen.
     *
     * @param workerId - Worker ID.
     *
     * @since 2.2.0
     */
    public suspend fun removeWorker(workerId: String) {
        val currentState = this.mutableState.value
        val isRemovingSelectedWorker = workerId == currentState.selectedWorkerId
        val remainingWorkers = workersRemoving(currentState.workers, workerId)
        val nextWorker = remainingWorkers.firstOrNull()

        this.mutableState.update { latestState -> latestState.copy(workers = remainingWorkers) }

        if (isRemovingSelectedWorker && nextWorker != null) {
            this.show(nextWorker)
        } else if (isRemovingSelectedWorker) {
            this.appSettingsStorage.saveSelectedWorkerId(null)

            this.clear(DeploymentSession.NoWorker)
        }

        this.saveWorkers()
    }

    /**
     * Deployment Store - Start Demo.
     *
     * Shows the offline sample links, only allowed from the first-run screen
     * when no Worker is added.
     *
     * @since 2.2.0
     */
    public fun startDemo() {
        if (!this.mutableState.value.hasNoWorker) {
            return
        }

        this.clear(DeploymentSession.Demo)

        this.applyResponse(DemoDeployment.response)
    }

    /**
     * Deployment Store - Show Demo.
     *
     * Shows the built-in sample deployment from the bsl://demo link, even when
     * Workers are added; they stay saved, and Exit Demo returns to the first.
     *
     * @since 2.2.0
     */
    public fun showDemo() {
        if (this.mutableState.value.isDemo) {
            return
        }

        this.clear(DeploymentSession.Demo)

        this.applyResponse(DemoDeployment.response)
    }

    /**
     * Deployment Store - Exit Demo.
     *
     * Leaves the demo for the first added Worker, or returns to the first-run
     * screen when there is none.
     *
     * @since 2.2.0
     */
    public fun exitDemo() {
        val currentState = this.mutableState.value

        if (!currentState.isDemo) {
            return
        }

        val firstWorker = currentState.workers.firstOrNull()

        if (firstWorker != null) {
            this.show(firstWorker)

            return
        }

        this.clear(DeploymentSession.NoWorker)
    }

    /**
     * Deployment Store - Dismiss Credential Storage Issue.
     *
     * Clears the "Workers Not Saved" alert once the person has read it.
     *
     * @since 2.2.0
     */
    public fun dismissCredentialStorageIssue() {
        this.mutableState.update { currentState -> currentState.copy(hasCredentialStorageIssue = false) }
    }

    /**
     * Deployment Store - Refresh If Needed.
     *
     * Loads links only when this session has none yet, used when the Links
     * screen appears or the Worker changes.
     *
     * @since 2.2.0
     */
    public suspend fun refreshIfNeeded() {
        if (this.mutableState.value.hasLoadedLinks) {
            return
        }

        this.refresh()
    }

    /**
     * Deployment Store - Refresh.
     *
     * Reloads the current session's links, skipping the call when a refresh
     * is already running.
     *
     * @since 2.2.0
     */
    public suspend fun refresh() {
        val currentState = this.mutableState.value

        if (currentState.isRefreshing) {
            return
        }

        val currentSession = currentState.session

        when (currentSession) {
            is DeploymentSession.Demo -> {
                this.applyResponse(DemoDeployment.response)
            }

            is DeploymentSession.Worker -> {
                this.refreshDeployment(currentSession.credentials)
            }

            else -> {
                return
            }
        }
    }

    /**
     * Deployment Store - Companion.
     *
     * Holds the pure list helpers for adding and removing Workers, shared
     * with tests.
     *
     * @since 2.2.0
     */
    public companion object {
        /**
         * Deployment Store - Workers Adding.
         *
         * Appends a new Worker, or replaces the entry with the same address so
         * re-adding updates its username and key.
         *
         * @param workers - Workers.
         * @param worker - Worker.
         *
         * @return List<DeploymentCredentials>
         *
         * @since 2.2.0
         */
        public fun workersAdding(workers: List<DeploymentCredentials>, worker: DeploymentCredentials): List<DeploymentCredentials> {
            val existingWorkerIndex = workers.indexOfFirst { existingWorker -> existingWorker.id == worker.id }

            if (existingWorkerIndex == -1) {
                return workers + worker
            }

            val updatedWorkers = workers.toMutableList()

            updatedWorkers[existingWorkerIndex] = worker

            return updatedWorkers.toList()
        }

        /**
         * Deployment Store - Workers Removing.
         *
         * Drops the Worker with the given ID, leaving the rest in their
         * original order.
         *
         * @param workers - Workers.
         * @param workerId - Worker ID.
         *
         * @return List<DeploymentCredentials>
         *
         * @since 2.2.0
         */
        public fun workersRemoving(workers: List<DeploymentCredentials>, workerId: String): List<DeploymentCredentials> {
            return workers.filter { worker -> worker.id != workerId }
        }
    }

    /**
     * Deployment Store - Restore Stored Workers.
     *
     * Reads the vault and the saved selection, both off the main thread, and
     * shows the restored Worker when there is one.
     *
     * @private
     * @since 2.2.0
     */
    private suspend fun restoreStoredWorkers() {
        if (!this.mutableState.value.hasNoWorker) {
            return
        }

        val storedWorkers = this.credentialsVault.load()

        if (storedWorkers.isEmpty() || !this.mutableState.value.hasNoWorker) {
            return
        }

        val storedSelectedWorkerId = this.appSettingsStorage.loadSelectedWorkerId()
        val storedSelectedWorker = storedWorkers.find { storedWorker -> storedWorker.id == storedSelectedWorkerId }
        val restoredWorker = storedSelectedWorker ?: storedWorkers.first()

        this.mutableState.update { currentState -> currentState.copy(workers = storedWorkers) }

        this.show(restoredWorker)
    }

    /**
     * Deployment Store - Refresh Deployment.
     *
     * Fetches one Worker's links; failures keep loaded links and record the
     * reason, and stale results from an old session are dropped.
     *
     * @param credentials - Credentials.
     *
     * @private
     * @since 2.2.0
     */
    private suspend fun refreshDeployment(credentials: DeploymentCredentials) {
        val requestGeneration = this.sessionGeneration

        this.mutableState.update { currentState -> currentState.copy(isRefreshing = true) }

        val response = try {
            this.linksClient.fetchLinks(credentials)
        } catch (exception: DeploymentException) {
            if (requestGeneration != this.sessionGeneration) {
                return
            }

            this.mutableState.update { currentState ->
                currentState.copy(
                    isRefreshing = false,
                    refreshIssue = exception.issue,
                )
            }

            return
        } catch (exception: CancellationException) {
            if (requestGeneration == this.sessionGeneration) {
                this.mutableState.update { currentState -> currentState.copy(isRefreshing = false) }
            }

            throw exception
        }

        if (requestGeneration != this.sessionGeneration) {
            return
        }

        this.mutableState.update { currentState -> currentState.copy(isRefreshing = false) }

        this.applyResponse(response)
    }

    /**
     * Deployment Store - Show.
     *
     * Starts a fresh session for a Worker and remembers it as the one to
     * reopen on the next launch.
     *
     * @param worker - Worker.
     *
     * @private
     * @since 2.2.0
     */
    private fun show(worker: DeploymentCredentials) {
        this.clear(DeploymentSession.Worker(worker))

        this.appSettingsStorage.saveSelectedWorkerId(worker.id)
    }

    /**
     * Deployment Store - Clear.
     *
     * Switches session and drops everything loaded for the previous one,
     * bumping the generation so in-flight results are ignored.
     *
     * @param session - Session.
     *
     * @private
     * @since 2.2.0
     */
    private fun clear(session: DeploymentSession) {
        this.sessionGeneration += 1

        this.mutableState.update { currentState ->
            currentState.copy(
                session = session,
                deployment = null,
                links = emptyList(),
                isRefreshing = false,
                hasLoadedLinks = false,
                lastRefreshMillis = null,
                refreshIssue = null,
            )
        }
    }

    /**
     * Deployment Store - Save Workers.
     *
     * Writes the Worker list to the vault, deleting it entirely when empty,
     * and raises the storage alert if the write fails.
     *
     * @private
     * @since 2.2.0
     */
    private suspend fun saveWorkers() {
        val currentWorkers = this.mutableState.value.workers

        if (currentWorkers.isEmpty()) {
            this.credentialsVault.delete()

            return
        }

        try {
            this.credentialsVault.save(currentWorkers)
        } catch (exception: CredentialsVaultException) {
            this.mutableState.update { currentState -> currentState.copy(hasCredentialStorageIssue = true) }
        }
    }

    /**
     * Deployment Store - Apply Response.
     *
     * Stores a successful response, sorting links by shortcode and stamping
     * the refresh time.
     *
     * @param response - Response.
     *
     * @private
     * @since 2.2.0
     */
    private fun applyResponse(response: DeploymentLinksResponse) {
        val sortedLinks = DeploymentLink.sortedByShortcode(response.links)
        val refreshMillis = this.currentTimeMillis()

        this.mutableState.update { currentState ->
            currentState.copy(
                deployment = response.deployment,
                links = sortedLinks,
                hasLoadedLinks = true,
                lastRefreshMillis = refreshMillis,
                refreshIssue = null,
            )
        }
    }
}
