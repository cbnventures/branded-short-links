package io.cbnventures.brandedshortlinks.data

import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Deployment Store Test.
 *
 * Checks adding, selecting, removing, refreshing, and the demo, using fakes
 * for the network and both kinds of storage.
 *
 * @since 2.2.0
 */
public class DeploymentStoreTest {
    /**
     * Deployment Store Test - Transport.
     *
     * Answers with the sample body unless a test swaps the handler.
     *
     * @private
     * @since 2.2.0
     */
    private val transport: FakeDeploymentTransport = FakeDeploymentTransport { _ -> TransportResponse(200, SAMPLE_BODY) }

    /**
     * Deployment Store Test - Vault.
     *
     * Keeps saved Workers in memory.
     *
     * @private
     * @since 2.2.0
     */
    private val vault: FakeCredentialsVault = FakeCredentialsVault()

    /**
     * Deployment Store Test - Settings.
     *
     * Keeps the selected Worker and appearance in memory.
     *
     * @private
     * @since 2.2.0
     */
    private val settings: FakeAppSettingsStorage = FakeAppSettingsStorage()

    /**
     * Deployment Store Test - Store.
     *
     * The store under test, stamping every refresh at a fixed time.
     *
     * @private
     * @since 2.2.0
     */
    private val store: DeploymentStore = DeploymentStore(
        linksClient = DeploymentLinksClient(this.transport),
        credentialsVault = this.vault,
        appSettingsStorage = this.settings,
        currentTimeMillis = { 1_000L },
    )

    /**
     * Deployment Store Test - Add Worker Saves Selects And Loads.
     *
     * A valid Worker is saved, remembered, shown, and its links sorted.
     *
     * @since 2.2.0
     */
    @Test
    public fun addWorkerSavesSelectsAndLoads() = runTest {
        this@DeploymentStoreTest.store.addWorker("example.com", "Jane", "artist-cactus-forest-magnet-river")

        val state = this@DeploymentStoreTest.store.state.value

        assertEquals(1, state.workers.size)
        assertEquals("https://example.com", state.selectedWorkerId)
        assertEquals("jane", state.workers[0].username)
        assertEquals(state.workers, this@DeploymentStoreTest.vault.savedWorkers)
        assertEquals("https://example.com", this@DeploymentStoreTest.settings.selectedWorkerId)
        assertTrue(state.hasLoadedLinks)
        assertEquals(listOf("/docs", "/github"), state.links.map { link -> link.shortcode })
        assertEquals(1_000L, state.lastRefreshMillis)
        assertEquals("example.com", state.deploymentDisplayHost)
    }

    /**
     * Deployment Store Test - Add Worker Failure Saves Nothing.
     *
     * A rejected Worker leaves the store on the first-run screen.
     *
     * @since 2.2.0
     */
    @Test
    public fun addWorkerFailureSavesNothing() = runTest {
        this@DeploymentStoreTest.transport.handler = { _ -> TransportResponse(401, "") }

        val thrownIssue = try {
            this@DeploymentStoreTest.store.addWorker("example.com", "jane", "wrong-key")

            null
        } catch (exception: DeploymentException) {
            exception.issue
        }

        assertEquals(DeploymentIssue.InvalidCredentials, thrownIssue)
        assertTrue(this@DeploymentStoreTest.store.state.value.hasNoWorker)
        assertNull(this@DeploymentStoreTest.vault.savedWorkers)
    }

    /**
     * Deployment Store Test - Add Worker Validates Before Network.
     *
     * An insecure address fails without any request being sent.
     *
     * @since 2.2.0
     */
    @Test
    public fun addWorkerValidatesBeforeNetwork() = runTest {
        val thrownIssue = try {
            this@DeploymentStoreTest.store.addWorker("http://example.com", "jane", "key")

            null
        } catch (exception: DeploymentException) {
            exception.issue
        }

        assertEquals(DeploymentIssue.InsecureDeploymentAddress, thrownIssue)
        assertTrue(this@DeploymentStoreTest.transport.requests.isEmpty())
    }

    /**
     * Deployment Store Test - Re-Adding Replaces Entry.
     *
     * Adding the same address again updates it instead of duplicating it.
     *
     * @since 2.2.0
     */
    @Test
    public fun reAddingReplacesEntry() = runTest {
        this@DeploymentStoreTest.store.addWorker("example.com", "jane", "old-key")
        this@DeploymentStoreTest.store.addWorker("https://example.com/", "jane", "new-key")

        val workers = this@DeploymentStoreTest.store.state.value.workers

        assertEquals(1, workers.size)
        assertEquals("new-key", workers[0].accessKey)
    }

    /**
     * Deployment Store Test - Select Worker Switches And Clears Links.
     *
     * Switching shows the other Worker with no links until it refreshes.
     *
     * @since 2.2.0
     */
    @Test
    public fun selectWorkerSwitchesAndClearsLinks() = runTest {
        this@DeploymentStoreTest.store.addWorker("example.com", "jane", "key-one")
        this@DeploymentStoreTest.store.addWorker("links.example.org", "jane", "key-two")
        this@DeploymentStoreTest.store.selectWorker("https://example.com")

        val state = this@DeploymentStoreTest.store.state.value

        assertEquals("https://example.com", state.selectedWorkerId)
        assertEquals("https://example.com", this@DeploymentStoreTest.settings.selectedWorkerId)
        assertFalse(state.hasLoadedLinks)
        assertTrue(state.links.isEmpty())
        assertEquals("example.com", state.deploymentDisplayHost)

        this@DeploymentStoreTest.store.refreshIfNeeded()

        assertTrue(this@DeploymentStoreTest.store.state.value.hasLoadedLinks)
    }

    /**
     * Deployment Store Test - Failed Refresh Keeps Links.
     *
     * A failure after a successful load keeps the links and records why,
     * and the next success clears the reason.
     *
     * @since 2.2.0
     */
    @Test
    public fun failedRefreshKeepsLinks() = runTest {
        this@DeploymentStoreTest.store.addWorker("example.com", "jane", "key")
        this@DeploymentStoreTest.transport.handler = { _ ->
            throw DeploymentException(DeploymentIssue.ConnectionFailed(ConnectionFailure.TimedOut, "SocketTimeoutException"))
        }

        this@DeploymentStoreTest.store.refresh()

        val failedState = this@DeploymentStoreTest.store.state.value

        assertEquals(2, failedState.links.size)
        assertTrue(failedState.hasLoadedLinks)
        assertFalse(failedState.isRefreshing)
        assertEquals(DeploymentIssue.ConnectionFailed(ConnectionFailure.TimedOut, "SocketTimeoutException"), failedState.refreshIssue)

        this@DeploymentStoreTest.transport.handler = { _ -> TransportResponse(200, SAMPLE_BODY) }

        this@DeploymentStoreTest.store.refresh()

        assertNull(this@DeploymentStoreTest.store.state.value.refreshIssue)
    }

    /**
     * Deployment Store Test - Failed First Load Shows Issue.
     *
     * A Worker that cannot load yet records the reason without links.
     *
     * @since 2.2.0
     */
    @Test
    public fun failedFirstLoadShowsIssue() = runTest {
        this@DeploymentStoreTest.vault.storedWorkers = listOf(DeploymentCredentials.create("example.com", "jane", "key"))
        this@DeploymentStoreTest.transport.handler = { _ -> TransportResponse(404, "") }

        this@DeploymentStoreTest.store.restoreWorkers()
        this@DeploymentStoreTest.store.refreshIfNeeded()

        val state = this@DeploymentStoreTest.store.state.value

        assertFalse(state.hasLoadedLinks)
        assertEquals(DeploymentIssue.AppAccessUnavailable, state.refreshIssue)
    }

    /**
     * Deployment Store Test - Restore Picks Saved Selection.
     *
     * Launch reopens the Worker that was showing, or the first if it is gone.
     *
     * @since 2.2.0
     */
    @Test
    public fun restorePicksSavedSelection() = runTest {
        val firstWorker = DeploymentCredentials.create("example.com", "jane", "key-one")
        val secondWorker = DeploymentCredentials.create("links.example.org", "jane", "key-two")

        this@DeploymentStoreTest.vault.storedWorkers = listOf(firstWorker, secondWorker)
        this@DeploymentStoreTest.settings.selectedWorkerId = secondWorker.id

        assertFalse(this@DeploymentStoreTest.store.state.value.hasRestoredWorkers)

        this@DeploymentStoreTest.store.restoreWorkers()

        assertEquals(secondWorker.id, this@DeploymentStoreTest.store.state.value.selectedWorkerId)
        assertTrue(this@DeploymentStoreTest.store.state.value.hasRestoredWorkers)
    }

    /**
     * Deployment Store Test - Restore With Nothing Saved Finishes.
     *
     * An empty vault still marks restoring as done, so first run appears.
     *
     * @since 2.2.0
     */
    @Test
    public fun restoreWithNothingSavedFinishes() = runTest {
        this@DeploymentStoreTest.store.restoreWorkers()

        val state = this@DeploymentStoreTest.store.state.value

        assertTrue(state.hasRestoredWorkers)
        assertTrue(state.hasNoWorker)
    }

    /**
     * Deployment Store Test - Restore Falls Back To First.
     *
     * A stale saved selection falls back to the first Worker.
     *
     * @since 2.2.0
     */
    @Test
    public fun restoreFallsBackToFirst() = runTest {
        val firstWorker = DeploymentCredentials.create("example.com", "jane", "key-one")

        this@DeploymentStoreTest.vault.storedWorkers = listOf(firstWorker)
        this@DeploymentStoreTest.settings.selectedWorkerId = "https://gone.example.net"

        this@DeploymentStoreTest.store.restoreWorkers()

        assertEquals(firstWorker.id, this@DeploymentStoreTest.store.state.value.selectedWorkerId)
    }

    /**
     * Deployment Store Test - Remove Selected Shows Next.
     *
     * Removing the showing Worker moves to the remaining one and saves.
     *
     * @since 2.2.0
     */
    @Test
    public fun removeSelectedShowsNext() = runTest {
        this@DeploymentStoreTest.store.addWorker("example.com", "jane", "key-one")
        this@DeploymentStoreTest.store.addWorker("links.example.org", "jane", "key-two")
        this@DeploymentStoreTest.store.removeWorker("https://links.example.org")

        val state = this@DeploymentStoreTest.store.state.value

        assertEquals(listOf("https://example.com"), state.workers.map { worker -> worker.id })
        assertEquals("https://example.com", state.selectedWorkerId)
        assertEquals(state.workers, this@DeploymentStoreTest.vault.savedWorkers)
    }

    /**
     * Deployment Store Test - Remove Last Returns To First Run.
     *
     * Removing the last Worker deletes storage and clears the selection.
     *
     * @since 2.2.0
     */
    @Test
    public fun removeLastReturnsToFirstRun() = runTest {
        this@DeploymentStoreTest.store.addWorker("example.com", "jane", "key")
        this@DeploymentStoreTest.store.removeWorker("https://example.com")

        val state = this@DeploymentStoreTest.store.state.value

        assertTrue(state.hasNoWorker)
        assertTrue(state.workers.isEmpty())
        assertTrue(state.links.isEmpty())
        assertTrue(this@DeploymentStoreTest.vault.wasDeleted)
        assertNull(this@DeploymentStoreTest.settings.selectedWorkerId)
    }

    /**
     * Deployment Store Test - Demo Starts And Exits Offline.
     *
     * The demo loads eleven links with no request and exits to first run.
     *
     * @since 2.2.0
     */
    @Test
    public fun demoStartsAndExitsOffline() = runTest {
        this@DeploymentStoreTest.store.startDemo()

        val demoState = this@DeploymentStoreTest.store.state.value

        assertTrue(demoState.isDemo)
        assertEquals(11, demoState.links.size)
        assertEquals("example.com", demoState.deploymentDisplayHost)

        this@DeploymentStoreTest.store.refresh()

        assertTrue(this@DeploymentStoreTest.transport.requests.isEmpty())

        this@DeploymentStoreTest.store.exitDemo()

        assertTrue(this@DeploymentStoreTest.store.state.value.hasNoWorker)
    }

    /**
     * Deployment Store Test - Storage Failure Raises Alert.
     *
     * A vault failure still shows the Worker but raises the alert, which
     * can be dismissed.
     *
     * @since 2.2.0
     */
    @Test
    public fun storageFailureRaisesAlert() = runTest {
        this@DeploymentStoreTest.vault.shouldFailSave = true

        this@DeploymentStoreTest.store.addWorker("example.com", "jane", "key")

        assertTrue(this@DeploymentStoreTest.store.state.value.hasCredentialStorageIssue)
        assertEquals("https://example.com", this@DeploymentStoreTest.store.state.value.selectedWorkerId)

        this@DeploymentStoreTest.store.dismissCredentialStorageIssue()

        assertFalse(this@DeploymentStoreTest.store.state.value.hasCredentialStorageIssue)
    }
}

/**
 * Fake Credentials Vault.
 *
 * Keeps Workers in memory and can be told to fail saving, standing in for
 * the Keystore vault.
 *
 * @since 2.2.0
 */
internal class FakeCredentialsVault : CredentialsVault {
    /**
     * Fake Credentials Vault - Stored Workers.
     *
     * Workers returned by load, as if saved on an earlier launch.
     *
     * @since 2.2.0
     */
    public var storedWorkers: List<DeploymentCredentials> = emptyList()

    /**
     * Fake Credentials Vault - Saved Workers.
     *
     * The last list passed to save, or null when save never ran.
     *
     * @since 2.2.0
     */
    public var savedWorkers: List<DeploymentCredentials>? = null

    /**
     * Fake Credentials Vault - Was Deleted.
     *
     * Records whether delete ran.
     *
     * @since 2.2.0
     */
    public var wasDeleted: Boolean = false

    /**
     * Fake Credentials Vault - Should Fail Save.
     *
     * Makes save throw, to exercise the storage alert.
     *
     * @since 2.2.0
     */
    public var shouldFailSave: Boolean = false

    /**
     * Fake Credentials Vault - Load.
     *
     * Returns the stored Workers.
     *
     * @return List<DeploymentCredentials>
     *
     * @since 2.2.0
     */
    public override suspend fun load(): List<DeploymentCredentials> {
        return this.storedWorkers
    }

    /**
     * Fake Credentials Vault - Save.
     *
     * Records the Workers or throws when told to fail.
     *
     * @param workers - Workers.
     *
     * @since 2.2.0
     */
    public override suspend fun save(workers: List<DeploymentCredentials>) {
        if (this.shouldFailSave) {
            throw CredentialsVaultException(null)
        }

        this.savedWorkers = workers
    }

    /**
     * Fake Credentials Vault - Delete.
     *
     * Records the deletion and forgets every Worker.
     *
     * @since 2.2.0
     */
    public override suspend fun delete() {
        this.wasDeleted = true
        this.savedWorkers = null
        this.storedWorkers = emptyList()
    }
}

/**
 * Fake App Settings Storage.
 *
 * Keeps the plain settings in memory, standing in for SharedPreferences.
 *
 * @since 2.2.0
 */
internal class FakeAppSettingsStorage : AppSettingsStorage {
    /**
     * Fake App Settings Storage - Selected Worker ID.
     *
     * The remembered Worker, or null.
     *
     * @since 2.2.0
     */
    public var selectedWorkerId: String? = null

    /**
     * Fake App Settings Storage - Appearance.
     *
     * The remembered appearance.
     *
     * @since 2.2.0
     */
    public var appearance: AppAppearance = AppAppearance.System

    /**
     * Fake App Settings Storage - Is Edit In App Dismissed.
     *
     * @since UNRELEASED
     */
    public var isEditInAppDismissed: Boolean = false

    /**
     * Fake App Settings Storage - Is Config Mode Dismissed.
     *
     * @since UNRELEASED
     */
    public var isConfigModeDismissed: Boolean = false

    /**
     * Fake App Settings Storage - Load Selected Worker ID.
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
     * Fake App Settings Storage - Save Selected Worker ID.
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
     * Fake App Settings Storage - Load Appearance.
     *
     * Returns the remembered appearance.
     *
     * @return AppAppearance
     *
     * @since 2.2.0
     */
    public override fun loadAppearance(): AppAppearance {
        return this.appearance
    }

    /**
     * Fake App Settings Storage - Save Appearance.
     *
     * Remembers the appearance.
     *
     * @param appearance - Appearance.
     *
     * @since 2.2.0
     */
    public override fun saveAppearance(appearance: AppAppearance) {
        this.appearance = appearance
    }

    /**
     * Fake App Settings Storage - Load Edit In App Dismissed.
     *
     * @return Boolean
     *
     * @since UNRELEASED
     */
    public override fun loadEditInAppDismissed(): Boolean {
        return this.isEditInAppDismissed
    }

    /**
     * Fake App Settings Storage - Save Edit In App Dismissed.
     *
     * @param isDismissed - Is dismissed.
     *
     * @since UNRELEASED
     */
    public override fun saveEditInAppDismissed(isDismissed: Boolean) {
        this.isEditInAppDismissed = isDismissed
    }

    /**
     * Fake App Settings Storage - Load Config Mode Dismissed.
     *
     * @return Boolean
     *
     * @since UNRELEASED
     */
    public override fun loadConfigModeDismissed(): Boolean {
        return this.isConfigModeDismissed
    }

    /**
     * Fake App Settings Storage - Save Config Mode Dismissed.
     *
     * @param isDismissed - Is dismissed.
     *
     * @since UNRELEASED
     */
    public override fun saveConfigModeDismissed(isDismissed: Boolean) {
        this.isConfigModeDismissed = isDismissed
    }
}
