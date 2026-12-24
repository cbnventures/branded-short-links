package io.cbnventures.brandedshortlinks.ui.settings

import io.cbnventures.brandedshortlinks.R
import io.cbnventures.brandedshortlinks.data.DeploymentAccess
import io.cbnventures.brandedshortlinks.data.DeploymentCredentials
import io.cbnventures.brandedshortlinks.data.DeploymentMode
import io.cbnventures.brandedshortlinks.data.DeploymentRole
import io.cbnventures.brandedshortlinks.data.DeploymentSession
import io.cbnventures.brandedshortlinks.data.DeploymentState
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Worker Page Test.
 *
 * Covers what a Worker's page in Settings lists: every Worker shows its
 * domain and username, and only the Worker that is open adds its link
 * count, last update, and, in Database mode, the Worker Details row.
 *
 * @since 2.3.0
 */
public class WorkerPageTest {
    /**
     * Worker Page Test - Open Worker.
     *
     * @private
     * @since 2.3.0
     */
    private val openWorker: DeploymentCredentials = DeploymentCredentials.create("links.example.com", "jane", "key")

    /**
     * Worker Page Test - Other Worker.
     *
     * @private
     * @since 2.3.0
     */
    private val otherWorker: DeploymentCredentials = DeploymentCredentials.create("other.example.com", "sam", "key")

    /**
     * Worker Page Test - State.
     *
     * Two added Workers with the first one open and its links loaded.
     *
     * @param access - Access.
     *
     * @returns The state.
     *
     * @private
     * @since 2.3.0
     */
    private fun state(access: DeploymentAccess? = null): DeploymentState {
        return DeploymentState(
            workers = listOf(this.openWorker, this.otherWorker),
            session = DeploymentSession.Worker(this.openWorker),
            hasLoadedLinks = true,
            lastRefreshMillis = 1_000L,
            access = access,
        )
    }

    /**
     * Worker Page Test - Other Worker Shows Saved Details Only.
     *
     * A Worker that isn't open shows only what is saved for it.
     *
     * @since 2.3.0
     */
    @Test
    public fun otherWorkerShowsSavedDetailsOnly() {
        val page = WorkerPage.from(this.state(access = DeploymentAccess(DeploymentMode.Database, DeploymentRole.Admin, "jane")), this.otherWorker.id)

        assertEquals("other.example.com", page?.worker?.deploymentHost)
        assertEquals("sam", page?.worker?.username)
        assertFalse(page?.isOpen ?: true)
        assertNull(page?.linkCount)
        assertNull(page?.lastRefreshMillis)
        assertFalse(page?.showsWorkerDetails ?: true)
    }

    /**
     * Worker Page Test - Open Worker Adds Loaded Details.
     *
     * The open Worker adds its link count and last update, and the Worker
     * Details row in Database mode.
     *
     * @since 2.3.0
     */
    @Test
    public fun openWorkerAddsLoadedDetails() {
        val page = WorkerPage.from(this.state(access = DeploymentAccess(DeploymentMode.Database, DeploymentRole.Admin, "jane")), this.openWorker.id)

        assertTrue(page?.isOpen ?: false)
        assertEquals(0, page?.linkCount)
        assertEquals(1_000L, page?.lastRefreshMillis)
        assertTrue(page?.showsWorkerDetails ?: false)
    }

    /**
     * Worker Page Test - Config Mode Has No Worker Details.
     *
     * The open Worker in Config mode, or before its mode is known, has no
     * Worker Details row.
     *
     * @since 2.3.0
     */
    @Test
    public fun configModeHasNoWorkerDetails() {
        val configPage = WorkerPage.from(this.state(access = DeploymentAccess(DeploymentMode.Config, DeploymentRole.Viewer, "jane")), this.openWorker.id)
        val unknownPage = WorkerPage.from(this.state(), this.openWorker.id)

        assertFalse(configPage?.showsWorkerDetails ?: true)
        assertFalse(unknownPage?.showsWorkerDetails ?: true)
    }

    /**
     * Worker Page Test - Open Worker Before Loading.
     *
     * Before the open Worker's links load, the page leaves out the link
     * count.
     *
     * @since 2.3.0
     */
    @Test
    public fun openWorkerBeforeLoadingSkipsLinkCount() {
        val page = WorkerPage.from(this.state().copy(hasLoadedLinks = false, lastRefreshMillis = null), this.openWorker.id)

        assertNull(page?.linkCount)
        assertNull(page?.lastRefreshMillis)
    }

    /**
     * Worker Page Test - Removed Worker.
     *
     * A Worker that is no longer added has no page, so the screen closes.
     *
     * @since 2.3.0
     */
    @Test
    public fun removedWorkerHasNoPage() {
        assertNull(WorkerPage.from(this.state(), "missing"))
    }

    /**
     * Worker Page Test - Demo Hides Worker Pages.
     *
     * While the demo is on, Settings lists no Workers, so an open Worker's
     * page closes too.
     *
     * @since 2.3.0
     */
    @Test
    public fun demoHidesWorkerPages() {
        val demoState = DeploymentState(workers = listOf(this.openWorker, this.otherWorker), session = DeploymentSession.Demo)

        assertNull(WorkerPage.from(demoState, this.otherWorker.id))
    }

    /**
     * Worker Page Test - Settings Worker Details Row.
     *
     * Settings keeps its own Worker Details row only for the demo; a real
     * Worker's row lives on its page.
     *
     * @since 2.3.0
     */
    @Test
    public fun settingsKeepsWorkerDetailsOnlyForTheDemo() {
        val databaseState = this.state(access = DeploymentAccess(DeploymentMode.Database, DeploymentRole.Admin, "jane"))
        val demoState = DeploymentState(session = DeploymentSession.Demo)

        assertFalse(WorkerPage.settingsShowsWorkerDetails(databaseState))
        assertTrue(WorkerPage.settingsShowsWorkerDetails(demoState))
    }

    /**
     * Worker Page Test - Worker details mode matches settings.
     *
     * Worker Details says "Demo" in the demo, the same as Settings, and
     * "Database" for a Database-mode Worker.
     *
     * @since 2.3.0
     */
    @Test
    public fun workerDetailsModeMatchesSettings() {
        val databaseState = this.state(access = DeploymentAccess(DeploymentMode.Database, DeploymentRole.Admin, "jane"))
        val demoState = DeploymentState(session = DeploymentSession.Demo)

        assertEquals(R.string.mode_database, WorkerPage.detailsModeResource(databaseState))
        assertEquals(R.string.settings_mode_demo, WorkerPage.detailsModeResource(demoState))
    }
}
