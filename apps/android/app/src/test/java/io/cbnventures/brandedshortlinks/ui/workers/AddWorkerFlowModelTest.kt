package io.cbnventures.brandedshortlinks.ui.workers

import io.cbnventures.brandedshortlinks.data.AppAppearance
import io.cbnventures.brandedshortlinks.data.AppLink
import io.cbnventures.brandedshortlinks.data.AppSettingsStorage
import io.cbnventures.brandedshortlinks.data.ConnectionFailure
import io.cbnventures.brandedshortlinks.data.CredentialsVault
import io.cbnventures.brandedshortlinks.data.DeploymentCredentials
import io.cbnventures.brandedshortlinks.data.DeploymentIssue
import io.cbnventures.brandedshortlinks.data.DeploymentLinksClient
import io.cbnventures.brandedshortlinks.data.DeploymentStore
import io.cbnventures.brandedshortlinks.data.DeploymentTransport
import io.cbnventures.brandedshortlinks.data.TransportRequest
import io.cbnventures.brandedshortlinks.data.TransportResponse
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Add Worker Flow Model Test.
 *
 * Checks the flow's step path, Continue validation, error classification,
 * and how Change Worker URL carries an error back to Step 1.
 *
 * @since 2.2.0
 */
public class AddWorkerFlowModelTest {
    /**
     * Add Worker Flow Model Test - Status Code.
     *
     * The status the fake Worker answers with; 200 returns a valid body.
     *
     * @private
     * @since 2.2.0
     */
    private var statusCode: Int = 200

    /**
     * Add Worker Flow Model Test - Store.
     *
     * A store wired to a fake Worker and in-memory storage.
     *
     * @private
     * @since 2.2.0
     */
    private val store: DeploymentStore = DeploymentStore(
        linksClient = DeploymentLinksClient(
            object : DeploymentTransport {
                public override suspend fun get(request: TransportRequest): TransportResponse {
                    return TransportResponse(this@AddWorkerFlowModelTest.statusCode, VALID_BODY)
                }
            },
        ),
        credentialsVault = MemoryCredentialsVault(),
        appSettingsStorage = MemoryAppSettingsStorage(),
        currentTimeMillis = { 0L },
    )

    /**
     * Add Worker Flow Model Test - Model.
     *
     * The flow under test, starting on the welcome screen.
     *
     * @private
     * @since 2.2.0
     */
    private val model: AddWorkerFlowModel = AddWorkerFlowModel()

    /**
     * Add Worker Flow Model Test - Classifies Address Related Issues.
     *
     * Only credential problems stay on Step 2; everything about the Worker
     * URL or its response is address-related.
     *
     * @since 2.2.0
     */
    @Test
    public fun classifiesAddressRelatedIssues() {
        val addressRelatedIssues = listOf(
            DeploymentIssue.MissingDeploymentAddress,
            DeploymentIssue.InsecureDeploymentAddress,
            DeploymentIssue.InvalidDeploymentAddress,
            DeploymentIssue.AppAccessUnavailable,
            DeploymentIssue.Redirected(301),
            DeploymentIssue.UnexpectedStatus(500),
            DeploymentIssue.UnreadableResponse,
            DeploymentIssue.UnsupportedApiVersion(2),
            DeploymentIssue.ConnectionFailed(ConnectionFailure.HostNotFound, "UnknownHostException"),
        )
        val credentialIssues = listOf(
            DeploymentIssue.InvalidCredentials,
            DeploymentIssue.MissingUsername,
            DeploymentIssue.MissingAccessKey,
        )

        for (addressRelatedIssue in addressRelatedIssues) {
            assertTrue(addressRelatedIssue.toString(), AddWorkerFlowModel.isAddressRelated(addressRelatedIssue))
        }

        for (credentialIssue in credentialIssues) {
            assertFalse(credentialIssue.toString(), AddWorkerFlowModel.isAddressRelated(credentialIssue))
        }
    }

    /**
     * Add Worker Flow Model Test - First Run Starts On Welcome.
     *
     * First run shows the welcome screen; Settings starts on Step 1.
     *
     * @since 2.2.0
     */
    @Test
    public fun firstRunStartsOnWelcome() {
        assertEquals(AddWorkerStep.Welcome, this.model.state.value.currentStep)

        this.model.connect()

        assertEquals(AddWorkerStep.Address, this.model.state.value.currentStep)

        this.model.reset(isFirstWorker = false)

        assertEquals(AddWorkerStep.Address, this.model.state.value.currentStep)
        assertTrue(this.model.state.value.path.isEmpty())
    }

    /**
     * Add Worker Flow Model Test - Applying Link Opens Step Two.
     *
     * A bsl://add-worker link fills every field and opens Step 2. From the
     * welcome screen Step 1 goes underneath; from Settings only Step 2 is added.
     *
     * @since 2.2.0
     */
    @Test
    public fun applyingLinkOpensStepTwo() {
        val addWorkerLink = AppLink.AddWorker(deploymentAddress = "go.example.com", username = "jane", accessKey = "abc")

        this.model.apply(addWorkerLink)

        assertEquals(listOf(AddWorkerStep.Address, AddWorkerStep.Access), this.model.state.value.path)
        assertEquals("go.example.com", this.model.state.value.deploymentAddress)
        assertEquals("jane", this.model.state.value.username)
        assertEquals("abc", this.model.state.value.accessKey)
        assertTrue(this.model.state.value.canSubmit)

        this.model.reset(isFirstWorker = false)
        this.model.apply(addWorkerLink)

        assertEquals(listOf(AddWorkerStep.Access), this.model.state.value.path)
    }

    /**
     * Add Worker Flow Model Test - Unrecognized Setup Code Shows On Step One.
     *
     * A scanned code that isn't a setup link explains itself under the Worker
     * URL field and leaves the fields alone.
     *
     * @since 2.2.0
     */
    @Test
    public fun unrecognizedSetupCodeShowsOnStepOne() {
        this.model.connect()
        this.model.updateDeploymentAddress("example.com")
        this.model.showUnrecognizedSetupCode()

        assertEquals(DeploymentIssue.UnrecognizedSetupCode, this.model.state.value.addressIssue)
        assertEquals("example.com", this.model.state.value.deploymentAddress)
        assertEquals(AddWorkerStep.Address, this.model.state.value.currentStep)
    }

    /**
     * Add Worker Flow Model Test - Demo Link Shows Demo With Workers.
     *
     * The demo link shows the sample deployment even after a Worker is
     * added, and Exit Demo returns to that Worker.
     *
     * @since 2.2.0
     */
    @Test
    public fun demoLinkShowsDemoWithWorkers() {
        runTest {
            this@AddWorkerFlowModelTest.store.restoreWorkers()
            this@AddWorkerFlowModelTest.store.addWorker("example.com", "jane", "abc")

            this@AddWorkerFlowModelTest.store.showDemo()

            assertTrue(this@AddWorkerFlowModelTest.store.state.value.isDemo)

            this@AddWorkerFlowModelTest.store.exitDemo()

            assertFalse(this@AddWorkerFlowModelTest.store.state.value.isDemo)
            assertEquals(1, this@AddWorkerFlowModelTest.store.state.value.workers.size)
        }
    }

    /**
     * Add Worker Flow Model Test - Continue Validates Address.
     *
     * Continue needs text, stops on an invalid or insecure address, and
     * opens Step 2 for a valid one; editing clears the error.
     *
     * @since 2.2.0
     */
    @Test
    public fun continueValidatesAddress() {
        this.model.connect()

        assertFalse(this.model.state.value.canContinue)

        this.model.updateDeploymentAddress("http://example.com")
        this.model.continueToAccess()

        assertEquals(DeploymentIssue.InsecureDeploymentAddress, this.model.state.value.addressIssue)
        assertEquals(AddWorkerStep.Address, this.model.state.value.currentStep)

        this.model.updateDeploymentAddress("localhost")

        assertNull(this.model.state.value.addressIssue)

        this.model.continueToAccess()

        assertEquals(DeploymentIssue.InvalidDeploymentAddress, this.model.state.value.addressIssue)

        this.model.updateDeploymentAddress(" Links.Example.com/path ")
        this.model.continueToAccess()

        val state = this.model.state.value

        assertNull(state.addressIssue)
        assertEquals(AddWorkerStep.Access, state.currentStep)
        assertEquals("links.example.com", state.addressHost)
    }

    /**
     * Add Worker Flow Model Test - Address Related Failure Carries Back.
     *
     * A 404 offers Change Worker URL, which returns to Step 1 showing the
     * same error, with every field kept.
     *
     * @since 2.2.0
     */
    @Test
    public fun addressRelatedFailureCarriesBack() = runTest {
        this@AddWorkerFlowModelTest.statusCode = 404

        this@AddWorkerFlowModelTest.fillAccessStep()

        val isAdded = this@AddWorkerFlowModelTest.model.submit(this@AddWorkerFlowModelTest.store)
        val failedState = this@AddWorkerFlowModelTest.model.state.value

        assertFalse(isAdded)
        assertEquals(DeploymentIssue.AppAccessUnavailable, failedState.accessIssue)
        assertTrue(failedState.isAddressRelatedIssue)
        assertFalse(failedState.isAddingWorker)

        this@AddWorkerFlowModelTest.model.changeAddress()

        val changedState = this@AddWorkerFlowModelTest.model.state.value

        assertEquals(AddWorkerStep.Address, changedState.currentStep)
        assertEquals(DeploymentIssue.AppAccessUnavailable, changedState.addressIssue)
        assertNull(changedState.accessIssue)
        assertFalse(changedState.isAddressRelatedIssue)
        assertEquals("example.com", changedState.deploymentAddress)
        assertEquals("jane", changedState.username)
        assertEquals("artist-cactus-forest-magnet-river", changedState.accessKey)
    }

    /**
     * Add Worker Flow Model Test - Invalid Credentials Stay On Access.
     *
     * A 401 stays on Step 2 without Change Worker URL, and Change carries no
     * error back.
     *
     * @since 2.2.0
     */
    @Test
    public fun invalidCredentialsStayOnAccess() = runTest {
        this@AddWorkerFlowModelTest.statusCode = 401

        this@AddWorkerFlowModelTest.fillAccessStep()

        this@AddWorkerFlowModelTest.model.submit(this@AddWorkerFlowModelTest.store)

        val failedState = this@AddWorkerFlowModelTest.model.state.value

        assertEquals(AddWorkerStep.Access, failedState.currentStep)
        assertEquals(DeploymentIssue.InvalidCredentials, failedState.accessIssue)
        assertFalse(failedState.isAddressRelatedIssue)

        this@AddWorkerFlowModelTest.model.changeAddress()

        assertNull(this@AddWorkerFlowModelTest.model.state.value.addressIssue)
    }

    /**
     * Add Worker Flow Model Test - Success Adds Worker.
     *
     * A good Worker is saved in the store and the success count goes up for
     * the haptic.
     *
     * @since 2.2.0
     */
    @Test
    public fun successAddsWorker() = runTest {
        this@AddWorkerFlowModelTest.fillAccessStep()

        val isAdded = this@AddWorkerFlowModelTest.model.submit(this@AddWorkerFlowModelTest.store)

        assertTrue(isAdded)
        assertEquals(1, this@AddWorkerFlowModelTest.model.state.value.successCount)
        assertNull(this@AddWorkerFlowModelTest.model.state.value.accessIssue)
        assertEquals("https://example.com", this@AddWorkerFlowModelTest.store.state.value.selectedWorkerId)
    }

    /**
     * Add Worker Flow Model Test - Submit Needs Both Fields.
     *
     * Add Worker stays disabled until username and access key both have
     * text.
     *
     * @since 2.2.0
     */
    @Test
    public fun submitNeedsBothFields() = runTest {
        this@AddWorkerFlowModelTest.model.updateDeploymentAddress("example.com")
        this@AddWorkerFlowModelTest.model.updateUsername("jane")

        assertFalse(this@AddWorkerFlowModelTest.model.state.value.canSubmit)
        assertFalse(this@AddWorkerFlowModelTest.model.submit(this@AddWorkerFlowModelTest.store))
    }

    /**
     * Add Worker Flow Model Test - Go Back Pops Steps.
     *
     * Back pops Step 2 then Step 1 and stops at the welcome root.
     *
     * @since 2.2.0
     */
    @Test
    public fun goBackPopsSteps() {
        this.fillAccessStep()

        assertTrue(this.model.goBack())
        assertEquals(AddWorkerStep.Address, this.model.state.value.currentStep)
        assertTrue(this.model.goBack())
        assertEquals(AddWorkerStep.Welcome, this.model.state.value.currentStep)
        assertFalse(this.model.goBack())
    }

    /**
     * Add Worker Flow Model Test - Fill Access Step.
     *
     * Walks from welcome to Step 2 with the sample Worker and credentials.
     *
     * @private
     * @since 2.2.0
     */
    private fun fillAccessStep() {
        this.model.connect()
        this.model.updateDeploymentAddress("example.com")
        this.model.continueToAccess()
        this.model.updateUsername("jane")
        this.model.updateAccessKey("artist-cactus-forest-magnet-river")
    }

    /**
     * Add Worker Flow Model Test - Companion.
     *
     * Holds the sample response body.
     *
     * @private
     * @since 2.2.0
     */
    private companion object {
        /**
         * Add Worker Flow Model Test - Valid Body.
         *
         * A minimal app API response with one link.
         *
         * @private
         * @since 2.2.0
         */
        private const val VALID_BODY: String = "{\"api_version\":1,\"deployment\":{\"name\":\"branded-short-links\",\"base_url\":\"https://example.com\",\"fallback_url\":null},\"links\":[{\"shortcode\":\"/docs\",\"http_response\":302,\"redirect_url\":\"https://bsl.cbnventures.io/\",\"branded_url\":\"https://example.com/docs\"}]}"
    }
}

/**
 * Memory Credentials Vault.
 *
 * Keeps Workers in memory for the flow and view model tests.
 *
 * @since 2.2.0
 */
internal class MemoryCredentialsVault : CredentialsVault {
    /**
     * Memory Credentials Vault - Workers.
     *
     * The saved Workers.
     *
     * @private
     * @since 2.2.0
     */
    private var workers: List<DeploymentCredentials> = emptyList()

    /**
     * Memory Credentials Vault - Load.
     *
     * Returns the saved Workers.
     *
     * @return List<DeploymentCredentials>
     *
     * @since 2.2.0
     */
    public override suspend fun load(): List<DeploymentCredentials> {
        return this.workers
    }

    /**
     * Memory Credentials Vault - Save.
     *
     * Keeps the Workers.
     *
     * @param workers - Workers.
     *
     * @since 2.2.0
     */
    public override suspend fun save(workers: List<DeploymentCredentials>) {
        this.workers = workers
    }

    /**
     * Memory Credentials Vault - Delete.
     *
     * Forgets the Workers.
     *
     * @since 2.2.0
     */
    public override suspend fun delete() {
        this.workers = emptyList()
    }
}

/**
 * Memory App Settings Storage.
 *
 * Keeps plain settings in memory for the flow and view model tests.
 *
 * @since 2.2.0
 */
internal class MemoryAppSettingsStorage : AppSettingsStorage {
    /**
     * Memory App Settings Storage - Selected Worker ID.
     *
     * The remembered Worker.
     *
     * @private
     * @since 2.2.0
     */
    private var selectedWorkerId: String? = null

    /**
     * Memory App Settings Storage - Is Edit In App Dismissed.
     *
     * @private
     * @since UNRELEASED
     */
    private var isEditInAppDismissed: Boolean = false

    /**
     * Memory App Settings Storage - Is Config Mode Dismissed.
     *
     * @private
     * @since UNRELEASED
     */
    private var isConfigModeDismissed: Boolean = false

    /**
     * Memory App Settings Storage - Load Selected Worker ID.
     *
     * Returns the remembered Worker.
     *
     * @return String?
     *
     * @since 2.2.0
     */
    public override suspend fun loadSelectedWorkerId(): String? {
        return this.selectedWorkerId
    }

    /**
     * Memory App Settings Storage - Save Selected Worker ID.
     *
     * Remembers the Worker.
     *
     * @param workerId - Worker ID.
     *
     * @since 2.2.0
     */
    public override fun saveSelectedWorkerId(workerId: String?) {
        this.selectedWorkerId = workerId
    }

    /**
     * Memory App Settings Storage - Load Appearance.
     *
     * Always returns System.
     *
     * @return AppAppearance
     *
     * @since 2.2.0
     */
    public override fun loadAppearance(): AppAppearance {
        return AppAppearance.System
    }

    /**
     * Memory App Settings Storage - Save Appearance.
     *
     * Ignores the appearance.
     *
     * @param appearance - Appearance.
     *
     * @since 2.2.0
     */
    public override fun saveAppearance(appearance: AppAppearance) {
        return
    }

    /**
     * Memory App Settings Storage - Load Edit In App Dismissed.
     *
     * @return Boolean
     *
     * @since UNRELEASED
     */
    public override fun loadEditInAppDismissed(): Boolean {
        return this.isEditInAppDismissed
    }

    /**
     * Memory App Settings Storage - Save Edit In App Dismissed.
     *
     * @param isDismissed - Is dismissed.
     *
     * @since UNRELEASED
     */
    public override fun saveEditInAppDismissed(isDismissed: Boolean) {
        this.isEditInAppDismissed = isDismissed
    }

    /**
     * Memory App Settings Storage - Load Config Mode Dismissed.
     *
     * @return Boolean
     *
     * @since UNRELEASED
     */
    public override fun loadConfigModeDismissed(): Boolean {
        return this.isConfigModeDismissed
    }

    /**
     * Memory App Settings Storage - Save Config Mode Dismissed.
     *
     * @param isDismissed - Is dismissed.
     *
     * @since UNRELEASED
     */
    public override fun saveConfigModeDismissed(isDismissed: Boolean) {
        this.isConfigModeDismissed = isDismissed
    }
}
