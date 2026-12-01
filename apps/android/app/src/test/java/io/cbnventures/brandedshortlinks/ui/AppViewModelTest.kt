package io.cbnventures.brandedshortlinks.ui

import io.cbnventures.brandedshortlinks.data.DeploymentLinksClient
import io.cbnventures.brandedshortlinks.data.DeploymentStore
import io.cbnventures.brandedshortlinks.data.DeploymentTransport
import io.cbnventures.brandedshortlinks.data.TransportRequest
import io.cbnventures.brandedshortlinks.data.TransportResponse
import io.cbnventures.brandedshortlinks.ui.workers.MemoryAppSettingsStorage
import io.cbnventures.brandedshortlinks.ui.workers.MemoryCredentialsVault
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.test.UnconfinedTestDispatcher
import kotlinx.coroutines.test.resetMain
import kotlinx.coroutines.test.setMain
import org.junit.After
import org.junit.Assert.assertFalse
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
     * App View Model Test - Add Worker.
     *
     * Opens Add Worker from Settings, fills both steps with the sample
     * Worker, and submits it.
     *
     * @param viewModel - View model.
     *
     * @private
     * @since 2.2.2
     */
    private fun addWorker(viewModel: AppViewModel) {
        viewModel.startAddWorkerFlow()
        viewModel.addWorkerFlow.updateDeploymentAddress("example.com")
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
