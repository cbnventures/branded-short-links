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
     * Deployment Store - Demo Editor.
     *
     * Keeps the demo's edits on this device while the demo is showing; a new
     * demo starts from the sample data again.
     *
     * @private
     * @since UNRELEASED
     */
    private var demoEditor: DemoEditingService? = null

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
        val load = DeploymentApiClient(credentials, this.linksClient).loadWorker()
        val updatedWorkers = workersAdding(this.mutableState.value.workers, credentials)

        this.mutableState.update { currentState -> currentState.copy(workers = updatedWorkers) }

        this.show(credentials)

        this.applyLoad(load)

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

        this.beginDemo()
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

        this.beginDemo()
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
                this.refreshDemo()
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
     * Deployment Store - Dismiss Editing Issue.
     *
     * Clears a failed change shown outside a form once it has been read.
     *
     * @since UNRELEASED
     */
    public fun dismissEditingIssue() {
        this.mutableState.update { currentState -> currentState.copy(editingIssue = null) }
    }

    /**
     * Deployment Store - Reader.
     *
     * Returns the editor for reads, such as clicks or trackers, while the
     * given session is still showing. Reads need no purchase.
     *
     * @param sessionId - Session ID.
     *
     * @return DeploymentEditing?
     *
     * @since UNRELEASED
     */
    public fun reader(sessionId: EditingSessionId): DeploymentEditing? {
        if (sessionId != this.mutableState.value.sessionId) {
            return null
        }

        return this.currentEditor()
    }

    /**
     * Deployment Store - Editor.
     *
     * Returns the editor for a change, after checking that the session is
     * the same one, editing is unlocked, the role allows it, and the Worker
     * is reachable.
     *
     * @param sessionId - Session ID.
     * @param isPurchased - Is purchased.
     * @param permission - Permission.
     *
     * @return DeploymentEditing
     *
     * @throws EditingException When any check fails.
     *
     * @since UNRELEASED
     */
    public fun editor(sessionId: EditingSessionId, isPurchased: Boolean, permission: EditingPermission): DeploymentEditing {
        val editingBlock = this.mutableState.value.editingBlock(sessionId, isPurchased, permission)

        if (editingBlock != null) {
            throw EditingException(editingBlock)
        }

        val editor = this.currentEditor()

        if (editor == null) {
            throw EditingException(EditingIssue.ConfigMode)
        }

        return editor
    }

    /**
     * Deployment Store - Save Link.
     *
     * Changes a link that has an ID and ETag, or adds a new one, then puts
     * the answer in the list if the session hasn't changed.
     *
     * @param draft - Draft.
     * @param link - Link being changed, or null to add.
     * @param sessionId - Session ID.
     * @param isPurchased - Is purchased.
     *
     * @return DeploymentLink
     *
     * @throws EditingException When the change is blocked or fails.
     *
     * @since UNRELEASED
     */
    public suspend fun saveLink(draft: LinkDraft, link: DeploymentLink?, sessionId: EditingSessionId, isPurchased: Boolean): DeploymentLink {
        val editor = this.editor(sessionId, isPurchased, EditingPermission.EditLinks)
        val requestGeneration = this.sessionGeneration
        val linkId = if (link == null) null else link.databaseId
        val linkEtag = if (link == null) null else link.etag

        val savedLink = try {
            if (linkId != null && linkEtag != null) {
                editor.updateLink(linkId, linkEtag, draft)
            } else {
                editor.createLink(draft)
            }
        } catch (exception: EditingException) {
            throw EditingException(this.handleEditingError(exception.issue, requestGeneration))
        }

        if (requestGeneration == this.sessionGeneration) {
            this.replaceLink(savedLink, link)
        }

        return savedLink
    }

    /**
     * Deployment Store - Delete Link.
     *
     * Deletes a link; one already gone counts as deleted.
     *
     * @param link - Link.
     * @param sessionId - Session ID.
     * @param isPurchased - Is purchased.
     *
     * @throws EditingException When the change is blocked or fails.
     *
     * @since UNRELEASED
     */
    public suspend fun deleteLink(link: DeploymentLink, sessionId: EditingSessionId, isPurchased: Boolean) {
        val editor = this.editor(sessionId, isPurchased, EditingPermission.EditLinks)
        val linkId = link.databaseId
        val linkEtag = link.etag

        if (linkId == null || linkEtag == null) {
            throw EditingException(EditingIssue.ConfigMode)
        }

        val requestGeneration = this.sessionGeneration

        try {
            editor.deleteLink(linkId, linkEtag)
        } catch (exception: EditingException) {
            if (exception.issue !is EditingIssue.Removed) {
                throw EditingException(this.handleEditingError(exception.issue, requestGeneration))
            }
        }

        if (requestGeneration == this.sessionGeneration) {
            this.mutableState.update { currentState ->
                currentState.copy(links = currentState.links.filter { existingLink -> existingLink.listKey != link.listKey })
            }
        }
    }

    /**
     * Deployment Store - Delete Link Showing Issues.
     *
     * Deletes a link from the list or detail screen and shows any failure in
     * the editing alert, except a changed session.
     *
     * @param link - Link.
     * @param sessionId - Session ID.
     * @param isPurchased - Is purchased.
     *
     * @return Boolean - Whether the link is gone.
     *
     * @since UNRELEASED
     */
    public suspend fun deleteLinkShowingIssues(link: DeploymentLink, sessionId: EditingSessionId, isPurchased: Boolean): Boolean {
        try {
            this.deleteLink(link, sessionId, isPurchased)
        } catch (exception: EditingException) {
            if (exception.issue != EditingIssue.SessionChanged) {
                this.mutableState.update { currentState -> currentState.copy(editingIssue = exception.issue) }
            }

            return false
        }

        return true
    }

    /**
     * Deployment Store - Handle Editing Error.
     *
     * Updates the offline and key-changed flags for the current session, and
     * reloads when the Worker's data moved on; drafts are never touched.
     *
     * @param issue - Issue.
     * @param requestGeneration - Request generation, or null for the current one.
     *
     * @return EditingIssue
     *
     * @since UNRELEASED
     */
    public suspend fun handleEditingError(issue: EditingIssue, requestGeneration: Int? = null): EditingIssue {
        if (requestGeneration != null && requestGeneration != this.sessionGeneration) {
            return issue
        }

        if (issue.isOffline) {
            this.mutableState.update { currentState -> currentState.copy(isOffline = true) }
        }

        if (issue == EditingIssue.KeyChanged) {
            this.mutableState.update { currentState ->
                currentState.copy(
                    isKeyChanged = true,
                    refreshIssue = DeploymentIssue.KeyChanged,
                )
            }
        }

        if (issue.needsRefresh && issue != EditingIssue.KeyChanged) {
            this.refresh()
        }

        return issue
    }

    /**
     * Deployment Store - Replace Access Key.
     *
     * Applies a re-scanned QR code to the Worker showing: the new key is
     * checked first, then replaces the exact entry the re-scan started from,
     * so a Worker removed or re-keyed meanwhile keeps what is saved.
     *
     * @param addWorkerLink - Add Worker link.
     *
     * @throws AccessKeyReplacementException When the QR code is for another Worker.
     * @throws DeploymentException When the new key doesn't work.
     *
     * @since UNRELEASED
     */
    public suspend fun replaceAccessKey(addWorkerLink: AppLink.AddWorker) {
        val selectedWorker = this.mutableState.value.selectedWorker

        if (selectedWorker == null || !isSameWorker(addWorkerLink, selectedWorker)) {
            throw AccessKeyReplacementException()
        }

        val credentials = DeploymentCredentials.create(
            deploymentAddress = selectedWorker.deploymentUrl,
            username = addWorkerLink.username,
            accessKey = addWorkerLink.accessKey,
        )
        val load = DeploymentApiClient(credentials, this.linksClient).loadWorker()
        val currentWorkers = this.mutableState.value.workers

        if (!currentWorkers.contains(selectedWorker)) {
            return
        }

        val updatedWorkers = workersAdding(currentWorkers, credentials)

        this.mutableState.update { currentState -> currentState.copy(workers = updatedWorkers) }

        this.saveWorkers()

        if (this.mutableState.value.selectedWorkerId != credentials.id) {
            return
        }

        this.show(credentials)

        this.applyLoad(load)
    }

    /**
     * Deployment Store - Save Tracker.
     *
     * Changes the draft's original tracker, or adds a new one.
     *
     * @param draft - Draft.
     * @param sessionId - Session ID.
     * @param isPurchased - Is purchased.
     *
     * @return DeploymentTracker
     *
     * @throws EditingException When the change is blocked or fails.
     *
     * @since UNRELEASED
     */
    public suspend fun saveTracker(draft: TrackerDraft, sessionId: EditingSessionId, isPurchased: Boolean): DeploymentTracker {
        val editor = this.editor(sessionId, isPurchased, EditingPermission.ManageWorker)
        val original = draft.original

        return try {
            if (original != null) {
                editor.updateTracker(original.id, original.etag, draft)
            } else {
                editor.createTracker(draft)
            }
        } catch (exception: EditingException) {
            throw EditingException(this.handleEditingError(exception.issue, sessionId.generation))
        }
    }

    /**
     * Deployment Store - Delete Tracker.
     *
     * Deletes a tracker; one already gone counts as deleted.
     *
     * @param tracker - Tracker.
     * @param sessionId - Session ID.
     * @param isPurchased - Is purchased.
     *
     * @throws EditingException When the change is blocked or fails.
     *
     * @since UNRELEASED
     */
    public suspend fun deleteTracker(tracker: DeploymentTracker, sessionId: EditingSessionId, isPurchased: Boolean) {
        val editor = this.editor(sessionId, isPurchased, EditingPermission.ManageWorker)

        try {
            editor.deleteTracker(tracker.id, tracker.etag)
        } catch (exception: EditingException) {
            if (exception.issue !is EditingIssue.Removed) {
                throw EditingException(this.handleEditingError(exception.issue, sessionId.generation))
            }
        }
    }

    /**
     * Deployment Store - Reload Tracker.
     *
     * Reads the latest copy of a tracker after a conflict, keeping the draft
     * in the form.
     *
     * @param trackerId - Tracker ID.
     * @param sessionId - Session ID.
     *
     * @return TrackerReload
     *
     * @since UNRELEASED
     */
    public suspend fun reloadTracker(trackerId: String, sessionId: EditingSessionId): TrackerReload {
        val reader = this.reader(sessionId)

        if (reader == null) {
            return TrackerReload.Unavailable
        }

        val latestTrackers = try {
            reader.trackers()
        } catch (exception: EditingException) {
            return TrackerReload.Unavailable
        }

        val latestTracker = latestTrackers.firstOrNull { tracker -> tracker.id == trackerId }

        if (latestTracker == null) {
            return TrackerReload.Gone
        }

        return TrackerReload.Latest(latestTracker)
    }

    /**
     * Deployment Store - Create Access Token.
     *
     * @param draft - Draft.
     * @param sessionId - Session ID.
     * @param isPurchased - Is purchased.
     *
     * @return CreatedAccessToken
     *
     * @throws EditingException When the change is blocked or fails.
     *
     * @since UNRELEASED
     */
    public suspend fun createAccessToken(draft: AccessTokenDraft, sessionId: EditingSessionId, isPurchased: Boolean): CreatedAccessToken {
        val editor = this.editor(sessionId, isPurchased, EditingPermission.ManageWorker)

        return try {
            editor.createAccessToken(draft)
        } catch (exception: EditingException) {
            throw EditingException(this.handleEditingError(exception.issue, sessionId.generation))
        }
    }

    /**
     * Deployment Store - Revoke Access Token.
     *
     * Revokes a token. Revoking this app's own token also removes the Worker
     * it was saved under (or leaves the demo), but only if those exact
     * credentials are still saved.
     *
     * @param token - Token.
     * @param sessionId - Session ID.
     * @param isPurchased - Is purchased.
     *
     * @return Boolean - Whether this device was signed out.
     *
     * @throws EditingException When the change is blocked or fails.
     *
     * @since UNRELEASED
     */
    public suspend fun revokeAccessToken(token: DeploymentAccessToken, sessionId: EditingSessionId, isPurchased: Boolean): Boolean {
        val editor = this.editor(sessionId, isPurchased, EditingPermission.ManageWorker)
        val stateBefore = this.mutableState.value
        val isThisDevice = stateBefore.isThisDevice(token)
        val revokedCredentials = stateBefore.selectedWorker

        try {
            editor.revokeAccessToken(token.id)
        } catch (exception: EditingException) {
            throw EditingException(this.handleEditingError(exception.issue, sessionId.generation))
        }

        if (!isThisDevice) {
            return false
        }

        if (sessionId.isDemo) {
            if (sessionId != this.mutableState.value.sessionId) {
                return false
            }

            this.exitDemo()

            return true
        }

        if (revokedCredentials == null || !this.mutableState.value.workers.contains(revokedCredentials)) {
            return false
        }

        this.removeWorker(revokedCredentials.id)

        return true
    }

    /**
     * Deployment Store - Update Settings.
     *
     * @param change - Change.
     * @param sessionId - Session ID.
     * @param isPurchased - Is purchased.
     *
     * @return WorkerSettings
     *
     * @throws EditingException When the change is blocked or fails.
     *
     * @since UNRELEASED
     */
    public suspend fun updateSettings(change: WorkerSettingsChange, sessionId: EditingSessionId, isPurchased: Boolean): WorkerSettings {
        val editor = this.editor(sessionId, isPurchased, EditingPermission.ManageWorker)

        return try {
            editor.updateSettings(change)
        } catch (exception: EditingException) {
            throw EditingException(this.handleEditingError(exception.issue, sessionId.generation))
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

        /**
         * Deployment Store - Is Same Worker.
         *
         * Reports whether a scanned setup link points at the given Worker.
         *
         * @param addWorkerLink - Add Worker link.
         * @param worker - Worker.
         *
         * @return Boolean
         *
         * @since UNRELEASED
         */
        public fun isSameWorker(addWorkerLink: AppLink.AddWorker, worker: DeploymentCredentials): Boolean {
            val linkUrl = try {
                DeploymentCredentials.normalizedDeploymentUrl(addWorkerLink.deploymentAddress)
            } catch (exception: DeploymentException) {
                return false
            }

            return linkUrl == worker.deploymentUrl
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
     * Loads one Worker with mode detection; failures keep loaded links and
     * record the reason, and stale results from an old session are dropped.
     *
     * @param credentials - Credentials.
     *
     * @private
     * @since 2.2.0
     */
    private suspend fun refreshDeployment(credentials: DeploymentCredentials) {
        val requestGeneration = this.sessionGeneration

        this.mutableState.update { currentState -> currentState.copy(isRefreshing = true) }

        val load = try {
            DeploymentApiClient(credentials, this.linksClient).loadWorker()
        } catch (exception: DeploymentException) {
            if (requestGeneration != this.sessionGeneration) {
                return
            }

            val failedIssue = exception.issue
            val isOffline = failedIssue is DeploymentIssue.ConnectionFailed && failedIssue.failure == ConnectionFailure.Offline

            this.mutableState.update { currentState ->
                currentState.copy(
                    isRefreshing = false,
                    refreshIssue = failedIssue,
                    isOffline = isOffline,
                    isKeyChanged = failedIssue == DeploymentIssue.KeyChanged,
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

        this.applyLoad(load)
    }

    /**
     * Deployment Store - Begin Demo.
     *
     * Starts the demo with a fresh on-device editor, signed in as an Admin.
     *
     * @private
     * @since UNRELEASED
     */
    private fun beginDemo() {
        this.clear(DeploymentSession.Demo)

        this.demoEditor = DemoEditingService(this.currentTimeMillis)

        this.applyResponse(DemoDeployment.response)

        this.mutableState.update { currentState -> currentState.copy(access = DemoEditingService.access) }
    }

    /**
     * Deployment Store - Refresh Demo.
     *
     * Reloads the demo's links from its on-device editor, so edits stay.
     *
     * @private
     * @since UNRELEASED
     */
    private suspend fun refreshDemo() {
        val currentDemoEditor = this.demoEditor

        if (currentDemoEditor == null) {
            this.applyResponse(DemoDeployment.response)

            return
        }

        val requestGeneration = this.sessionGeneration
        val demoLinks = currentDemoEditor.links()

        if (requestGeneration != this.sessionGeneration) {
            return
        }

        this.applyResponse(DemoDeployment.response.copy(links = demoLinks))

        this.mutableState.update { currentState -> currentState.copy(access = DemoEditingService.access) }
    }

    /**
     * Deployment Store - Current Editor.
     *
     * Returns the demo editor, or a v2 client for a Database-mode Worker.
     *
     * @return DeploymentEditing?
     *
     * @private
     * @since UNRELEASED
     */
    private fun currentEditor(): DeploymentEditing? {
        val currentState = this.mutableState.value
        val currentSession = currentState.session

        return when (currentSession) {
            is DeploymentSession.Demo -> {
                this.demoEditor
            }

            is DeploymentSession.Worker -> {
                if (currentState.isDatabaseMode) DeploymentApiClient(currentSession.credentials, this.linksClient) else null
            }

            else -> {
                null
            }
        }
    }

    /**
     * Deployment Store - Replace Link.
     *
     * Puts a saved link in the list in place of its old copy, keeping the
     * shortcode order.
     *
     * @param savedLink - Saved link.
     * @param previousLink - Previous link, or null when added.
     *
     * @private
     * @since UNRELEASED
     */
    private fun replaceLink(savedLink: DeploymentLink, previousLink: DeploymentLink?) {
        this.mutableState.update { currentState ->
            val remainingLinks = currentState.links.filter { existingLink ->
                val isPrevious = previousLink != null && existingLink.listKey == previousLink.listKey

                !isPrevious && existingLink.listKey != savedLink.listKey
            }

            currentState.copy(links = DeploymentLink.sortedByShortcode(remainingLinks + savedLink))
        }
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

        this.demoEditor = null

        val nextGeneration = this.sessionGeneration

        this.mutableState.update { currentState ->
            currentState.copy(
                session = session,
                deployment = null,
                links = emptyList(),
                isRefreshing = false,
                hasLoadedLinks = false,
                lastRefreshMillis = null,
                refreshIssue = null,
                sessionGeneration = nextGeneration,
                access = null,
                editingNotice = null,
                workerUnavailableReason = null,
                linksUnavailableReason = null,
                isOffline = false,
                isKeyChanged = false,
                editingIssue = null,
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
                isOffline = false,
                isKeyChanged = false,
            )
        }
    }

    /**
     * Deployment Store - Apply Load.
     *
     * Stores a Worker load. Only a verified answer changes the mode and
     * role, and a verified one always does; when the v2 session didn't
     * answer this time, the last known access stays so open forms keep their
     * drafts while changes are blocked.
     *
     * @param load - Load.
     *
     * @private
     * @since UNRELEASED
     */
    private fun applyLoad(load: DeploymentWorkerLoad) {
        this.applyResponse(load.response)

        val linksUnavailableReason = load.linksUnavailableReason
        val isLinksOffline = linksUnavailableReason != null && linksUnavailableReason.isOffline

        this.mutableState.update { currentState ->
            currentState.copy(
                access = if (load.isAccessVerified) load.access else currentState.access,
                editingNotice = load.editingNotice,
                workerUnavailableReason = load.unavailableReason,
                linksUnavailableReason = linksUnavailableReason,
                isOffline = currentState.isOffline || isLinksOffline,
            )
        }
    }
}
