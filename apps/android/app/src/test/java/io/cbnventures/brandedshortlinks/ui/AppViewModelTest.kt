package io.cbnventures.brandedshortlinks.ui

import io.cbnventures.brandedshortlinks.data.AccessTokenDraft
import io.cbnventures.brandedshortlinks.data.CreatedAccessToken
import io.cbnventures.brandedshortlinks.data.DeploymentAccessToken
import io.cbnventures.brandedshortlinks.data.DeploymentLinksClient
import io.cbnventures.brandedshortlinks.data.DeploymentStore
import io.cbnventures.brandedshortlinks.data.DeploymentTransport
import io.cbnventures.brandedshortlinks.data.LinkDraft
import io.cbnventures.brandedshortlinks.data.RouteTransport
import io.cbnventures.brandedshortlinks.data.TrackerDraft
import io.cbnventures.brandedshortlinks.data.TransportRequest
import io.cbnventures.brandedshortlinks.data.TransportResponse
import io.cbnventures.brandedshortlinks.ui.editing.LinkEditorTarget
import io.cbnventures.brandedshortlinks.ui.editing.TrackerEditorTarget
import io.cbnventures.brandedshortlinks.ui.workers.MemoryAppSettingsStorage
import io.cbnventures.brandedshortlinks.ui.workers.MemoryCredentialsVault
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.test.UnconfinedTestDispatcher
import kotlinx.coroutines.test.resetMain
import kotlinx.coroutines.test.setMain
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test

/**
 * App View Model Test.
 *
 * Checks the signals navigation uses to close Add Worker, which survive a
 * configuration change because they live in the view model.
 *
 * @since 2.2.2
 */
@OptIn(ExperimentalCoroutinesApi::class)
public class AppViewModelTest {
    /**
     * App View Model Test - Store.
     *
     * A store wired to a fake Worker and in-memory storage.
     *
     * @private
     * @since 2.2.2
     */
    private val store: DeploymentStore = DeploymentStore(
        linksClient = DeploymentLinksClient(
            object : DeploymentTransport {
                public override suspend fun get(request: TransportRequest): TransportResponse {
                    return TransportResponse(200, VALID_BODY)
                }
            },
        ),
        credentialsVault = MemoryCredentialsVault(),
        appSettingsStorage = MemoryAppSettingsStorage(),
        currentTimeMillis = { 0L },
    )

    /**
     * App View Model Test - Set Up.
     *
     * Runs the view model scope on a test dispatcher.
     *
     * @since 2.2.2
     */
    @Before
    public fun setUp() {
        Dispatchers.setMain(UnconfinedTestDispatcher())
    }

    /**
     * App View Model Test - Tear Down.
     *
     * Restores the main dispatcher.
     *
     * @since 2.2.2
     */
    @After
    public fun tearDown() {
        Dispatchers.resetMain()
    }

    /**
     * App View Model Test - Adding A Worker Signals Navigation.
     *
     * A successful Add Worker raises the added signal for whichever screen is
     * on display, and consuming it clears it.
     *
     * @since 2.2.2
     */
    @Test
    public fun addingAWorkerSignalsNavigation() {
        val viewModel = AppViewModel(this.store, MemoryAppSettingsStorage())

        this.addWorker(viewModel)

        assertTrue(viewModel.isWorkerAdded.value)
        assertTrue(this.store.state.value.selectedWorkerId != null)

        viewModel.consumeWorkerAdded()

        assertFalse(viewModel.isWorkerAdded.value)
    }

    /**
     * App View Model Test - Edit In App Dismissal Is Remembered.
     *
     * Dismissing the "Edit in the App" card hides it and keeps it hidden for
     * the next view model on the same storage.
     *
     * @since 2.3.0
     */
    @Test
    public fun editInAppDismissalIsRemembered() {
        val settingsStorage = MemoryAppSettingsStorage()
        val viewModel = AppViewModel(this.store, settingsStorage)

        assertFalse(viewModel.isEditInAppDismissed.value)

        viewModel.dismissEditInApp()

        assertTrue(viewModel.isEditInAppDismissed.value)
        assertTrue(AppViewModel(this.store, settingsStorage).isEditInAppDismissed.value)
    }

    /**
     * App View Model Test - Config Mode Dismissal Is Remembered.
     *
     * Dismissing the "Editing Needs Database Mode" card hides it and keeps it
     * hidden for the next view model on the same storage, without hiding the
     * "Edit in the App" card.
     *
     * @since 2.3.0
     */
    @Test
    public fun configModeDismissalIsRemembered() {
        val settingsStorage = MemoryAppSettingsStorage()
        val viewModel = AppViewModel(this.store, settingsStorage)

        assertFalse(viewModel.isConfigModeDismissed.value)

        viewModel.dismissConfigMode()

        assertTrue(viewModel.isConfigModeDismissed.value)
        assertFalse(viewModel.isEditInAppDismissed.value)
        assertTrue(AppViewModel(this.store, settingsStorage).isConfigModeDismissed.value)
    }

    /**
     * App View Model Test - Demo Link Closes Add Worker Over Workers.
     *
     * Scanning the demo code in Add Worker opened from Settings starts the
     * demo and asks navigation to close Add Worker.
     *
     * @since 2.2.2
     */
    @Test
    public fun demoLinkClosesAddWorkerOverWorkers() {
        val viewModel = AppViewModel(this.store, MemoryAppSettingsStorage())

        this.addWorker(viewModel)

        viewModel.consumeWorkerAdded()
        viewModel.startAddWorkerFlow()
        viewModel.openScannedCode("bsl://demo")

        assertTrue(this.store.state.value.isDemo)
        assertTrue(viewModel.isAddWorkerDismissRequested.value)

        viewModel.consumeAddWorkerDismissRequest()

        assertFalse(viewModel.isAddWorkerDismissRequested.value)
    }

    /**
     * App View Model Test - Demo Link Keeps First Run.
     *
     * On first run the demo replaces the welcome screen by itself, so no
     * dismiss is requested.
     *
     * @since 2.2.2
     */
    @Test
    public fun demoLinkKeepsFirstRun() {
        val viewModel = AppViewModel(this.store, MemoryAppSettingsStorage())

        viewModel.openScannedCode("bsl://demo")

        assertTrue(this.store.state.value.isDemo)
        assertFalse(viewModel.isAddWorkerDismissRequested.value)
    }

    /**
     * App View Model Test - Created Access Token Clears On Dismiss And Session Change.
     *
     * Showing a created access token keeps it in memory until dismissed, and
     * any session transition (worker switch, demo enter/exit, or worker
     * removal) clears it automatically.
     *
     * @since 2.3.0
     */
    @Test
    public fun createdAccessTokenClearsOnDismissAndSessionChange() {
        val viewModel = AppViewModel(this.store, MemoryAppSettingsStorage())
        val sampleToken = CreatedAccessToken(
            token = DeploymentAccessToken(
                id = "tok_123",
                name = "ci-bot",
                rawRole = "editor",
            ),
            key = "bsl_secret_example_key",
        )

        this.addWorker(viewModel, deploymentAddress = "first.example.com")
        val firstWorkerId = requireNotNull(this.store.state.value.selectedWorkerId)

        this.addWorker(viewModel, deploymentAddress = "second.example.com")
        val secondWorkerId = requireNotNull(this.store.state.value.selectedWorkerId)

        assertNull(viewModel.createdAccessToken.value)

        viewModel.showCreatedAccessToken(sampleToken)
        assertEquals(sampleToken, viewModel.createdAccessToken.value)

        viewModel.dismissCreatedAccessToken()
        assertNull(viewModel.createdAccessToken.value)

        // Switching workers clears the held secret.
        viewModel.showCreatedAccessToken(sampleToken)
        viewModel.selectWorker(firstWorkerId)
        assertNull(viewModel.createdAccessToken.value)

        // Entering demo mode clears the held secret.
        viewModel.showCreatedAccessToken(sampleToken)
        viewModel.openScannedCode("bsl://demo")
        assertTrue(this.store.state.value.isDemo)
        assertNull(viewModel.createdAccessToken.value)

        // Exiting demo mode clears the held secret.
        viewModel.showCreatedAccessToken(sampleToken)
        viewModel.exitDemo()
        assertFalse(this.store.state.value.isDemo)
        assertNull(viewModel.createdAccessToken.value)

        // Removing the active worker (logout) clears the held secret.
        val activeWorkerId = requireNotNull(this.store.state.value.selectedWorkerId)
        viewModel.showCreatedAccessToken(sampleToken)
        viewModel.removeWorker(activeWorkerId)
        assertNull(viewModel.createdAccessToken.value)

        // Switching or removing the remaining worker keeps it cleared.
        val remainingWorkerId = if (activeWorkerId == firstWorkerId) secondWorkerId else firstWorkerId
        viewModel.showCreatedAccessToken(sampleToken)
        viewModel.removeWorker(remainingWorkerId)
        assertNull(viewModel.createdAccessToken.value)
    }

    /**
     * App View Model Test - Open Editors Close On Session Change.
     *
     * The open link, tracker and token forms keep their drafts on the view
     * model, and switching Workers closes them, like the created token.
     *
     * @since 2.3.0
     */
    @Test
    public fun openEditorsCloseOnSessionChange() {
        val viewModel = AppViewModel(this.store, MemoryAppSettingsStorage())

        this.addWorker(viewModel, deploymentAddress = "first.example.com")
        val firstWorkerId = requireNotNull(this.store.state.value.selectedWorkerId)

        this.addWorker(viewModel, deploymentAddress = "second.example.com")
        val sessionId = this.store.state.value.sessionId
        val linkDraft = LinkDraft(shortcode = "/github")
        val trackerDraft = TrackerDraft(name = "website-analytics")
        val accessTokenDraft = AccessTokenDraft(name = "ci-bot")

        viewModel.linkEditor.open(LinkEditorTarget(sessionId = sessionId, link = null))
        viewModel.linkEditor.keep(draft = linkDraft, hasTriedSaving = false)
        viewModel.trackerEditor.open(TrackerEditorTarget(sessionId = sessionId, tracker = null))
        viewModel.trackerEditor.keep(draft = trackerDraft, hasTriedSaving = false)
        viewModel.accessTokenEditor.open(sessionId)
        viewModel.accessTokenEditor.keep(draft = accessTokenDraft, hasTriedSaving = false)

        assertEquals(linkDraft, viewModel.linkEditor.keptDraft)
        assertEquals(trackerDraft, viewModel.trackerEditor.keptDraft)
        assertEquals(accessTokenDraft, viewModel.accessTokenEditor.keptDraft)

        viewModel.selectWorker(firstWorkerId)

        assertNull(viewModel.linkEditor.target.value)
        assertNull(viewModel.linkEditor.keptDraft)
        assertNull(viewModel.trackerEditor.target.value)
        assertNull(viewModel.trackerEditor.keptDraft)
        assertNull(viewModel.accessTokenEditor.target.value)
        assertNull(viewModel.accessTokenEditor.keptDraft)
    }

    /**
     * App View Model Test - Admin Forms Close When The Admin Role Ends.
     *
     * The tracker and token forms open only on Admin screens, so a verified
     * answer that takes the Admin role away closes them and drops their
     * drafts, even while no screen shows them. An Editor can still edit
     * links, so the link form stays.
     *
     * @since 2.3.0
     */
    @Test
    public fun adminFormsCloseWhenTheAdminRoleEnds() {
        val transport = RouteTransport()
        val databaseStore = DeploymentStore(
            linksClient = DeploymentLinksClient(transport),
            credentialsVault = MemoryCredentialsVault(),
            appSettingsStorage = MemoryAppSettingsStorage(),
            currentTimeMillis = { 0L },
        )
        val viewModel = AppViewModel(databaseStore, MemoryAppSettingsStorage())

        transport.serveDatabaseWorker(role = "admin")
        this.addWorker(viewModel)

        val sessionId = databaseStore.state.value.sessionId
        val linkDraft = LinkDraft(shortcode = "/github")

        assertTrue(databaseStore.state.value.hasAdminRole)

        viewModel.linkEditor.open(LinkEditorTarget(sessionId = sessionId, link = null))
        viewModel.linkEditor.keep(draft = linkDraft, hasTriedSaving = true)
        viewModel.trackerEditor.open(TrackerEditorTarget(sessionId = sessionId, tracker = null))
        viewModel.trackerEditor.keep(draft = TrackerDraft(name = "website-analytics"), hasTriedSaving = true)
        viewModel.accessTokenEditor.open(sessionId)
        viewModel.accessTokenEditor.keep(draft = AccessTokenDraft(name = "ci-bot"), hasTriedSaving = true)

        transport.serveDatabaseWorker(role = "editor")
        viewModel.refresh()

        assertFalse(databaseStore.state.value.hasAdminRole)
        assertEquals(sessionId, databaseStore.state.value.sessionId)
        assertNull(viewModel.trackerEditor.target.value)
        assertNull(viewModel.trackerEditor.keptDraft)
        assertNull(viewModel.accessTokenEditor.target.value)
        assertNull(viewModel.accessTokenEditor.keptDraft)
        assertEquals(LinkEditorTarget(sessionId = sessionId, link = null), viewModel.linkEditor.target.value)
        assertEquals(linkDraft, viewModel.linkEditor.keptDraft)
    }

    /**
     * App View Model Test - Add Worker.
     *
     * Opens Add Worker from Settings, fills both steps with the sample
     * Worker, and submits it.
     *
     * @param viewModel - View model.
     * @param deploymentAddress - Deployment address.
     *
     * @private
     * @since 2.2.2
     */
    private fun addWorker(viewModel: AppViewModel, deploymentAddress: String = "example.com") {
        viewModel.startAddWorkerFlow()
        viewModel.addWorkerFlow.updateDeploymentAddress(deploymentAddress)
        viewModel.addWorkerFlow.continueToAccess()
        viewModel.addWorkerFlow.updateUsername("jane")
        viewModel.addWorkerFlow.updateAccessKey("artist-cactus-forest-magnet-river")
        viewModel.submitAddWorker()
    }

    /**
     * App View Model Test - Companion.
     *
     * Holds the sample response body.
     *
     * @private
     * @since 2.2.2
     */
    private companion object {
        /**
         * App View Model Test - Valid Body.
         *
         * A minimal app API response with one link.
         *
         * @private
         * @since 2.2.2
         */
        private const val VALID_BODY: String = "{\"api_version\":1,\"deployment\":{\"name\":\"branded-short-links\",\"base_url\":\"https://example.com\",\"fallback_url\":null},\"links\":[{\"shortcode\":\"/docs\",\"http_response\":302,\"redirect_url\":\"https://bsl.cbnventures.io/\",\"branded_url\":\"https://example.com/docs\"}]}"
    }
}
