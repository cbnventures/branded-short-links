package io.cbnventures.brandedshortlinks.ui.upgrade

import io.cbnventures.brandedshortlinks.data.DeploymentAccess
import io.cbnventures.brandedshortlinks.data.DeploymentCredentials
import io.cbnventures.brandedshortlinks.data.DeploymentMode
import io.cbnventures.brandedshortlinks.data.DeploymentRole
import io.cbnventures.brandedshortlinks.data.DeploymentSession
import io.cbnventures.brandedshortlinks.data.DeploymentState
import io.cbnventures.brandedshortlinks.data.DeploymentSummary
import io.cbnventures.brandedshortlinks.helpers.ProductLinks
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Database Mode Hint Test.
 *
 * Checks when the "Editing Needs Database Mode" note shows: only for the
 * open Worker when it's known to be in Config mode, never in the demo or
 * before the mode is known, and with the right message before and after the
 * purchase.
 *
 * @since UNRELEASED
 */
public class DatabaseModeHintTest {
    /**
     * Database Mode Hint Test - Worker Session.
     *
     * @private
     * @since UNRELEASED
     */
    private val workerSession: DeploymentSession = DeploymentSession.Worker(DeploymentCredentials.create("example.com", "jane", "key"))

    /**
     * Database Mode Hint Test - Verified Config Mode.
     *
     * A v2 session that says Config mode counts as Config mode.
     *
     * @since UNRELEASED
     */
    @Test
    public fun verifiedConfigMode() {
        val state = this.state(access = DeploymentAccess(DeploymentMode.Config, DeploymentRole.Viewer, "jane"), reportedMode = "config")

        assertTrue(state.isConfigMode)
    }

    /**
     * Database Mode Hint Test - Verified Database Mode.
     *
     * A v2 session in Database mode never shows the note.
     *
     * @since UNRELEASED
     */
    @Test
    public fun verifiedDatabaseMode() {
        val state = this.state(access = DeploymentAccess(DeploymentMode.Database, DeploymentRole.Admin, "jane"), reportedMode = "database")

        assertFalse(state.isConfigMode)
    }

    /**
     * Database Mode Hint Test - Older Config Worker.
     *
     * A Worker without the v2 session reports Config mode, or no mode at all
     * when it's older than Database mode; both count as Config mode.
     *
     * @since UNRELEASED
     */
    @Test
    public fun olderConfigWorker() {
        assertTrue(this.state(access = null, reportedMode = "config").isConfigMode)
        assertTrue(this.state(access = null, reportedMode = null, apiV2 = null).isConfigMode)
    }

    /**
     * Database Mode Hint Test - Missing Mode On V2 Worker.
     *
     * A Worker that answers v2 always reports its mode, so a missing one
     * means the mode is unknown, not Config mode.
     *
     * @since UNRELEASED
     */
    @Test
    public fun missingModeOnV2Worker() {
        assertFalse(this.state(access = null, reportedMode = null, apiV2 = true).isConfigMode)
    }

    /**
     * Database Mode Hint Test - Outdated Database Worker.
     *
     * A Worker that reports Database mode without the v2 session is in
     * Database mode already; its own "update this Worker" notice applies.
     *
     * @since UNRELEASED
     */
    @Test
    public fun outdatedDatabaseWorker() {
        assertFalse(this.state(access = null, reportedMode = "database").isConfigMode)
    }

    /**
     * Database Mode Hint Test - Unknown Mode.
     *
     * Before the Worker answers, the mode is unknown, so nothing shows.
     *
     * @since UNRELEASED
     */
    @Test
    public fun unknownMode() {
        assertFalse(DeploymentState(session = this.workerSession).isConfigMode)
    }

    /**
     * Database Mode Hint Test - Demo.
     *
     * The demo never shows the note.
     *
     * @since UNRELEASED
     */
    @Test
    public fun demo() {
        val state = DeploymentState(
            session = DeploymentSession.Demo,
            deployment = DeploymentSummary(name = "Demo", baseUrl = "https://demo.example.com", mode = "config"),
        )

        assertFalse(state.isConfigMode)
    }

    /**
     * Database Mode Hint Test - Hint Before And After Purchase.
     *
     * A Config-mode Worker gets the before-purchase message until editing is
     * unlocked, then the after-purchase one. Database mode gets none.
     *
     * @since UNRELEASED
     */
    @Test
    public fun hintBeforeAndAfterPurchase() {
        assertEquals(DatabaseModeHint.BeforePurchase, DatabaseModeHint.current(isConfigMode = true, isUnlocked = false))
        assertEquals(DatabaseModeHint.AfterPurchase, DatabaseModeHint.current(isConfigMode = true, isUnlocked = true))
        assertNull(DatabaseModeHint.current(isConfigMode = false, isUnlocked = false))
        assertNull(DatabaseModeHint.current(isConfigMode = false, isUnlocked = true))
    }

    /**
     * Database Mode Hint Test - Links Card After Purchase.
     *
     * Once unlocked, a Config-mode Worker shows the card above its links
     * until it's dismissed.
     *
     * @since UNRELEASED
     */
    @Test
    public fun linksCardAfterPurchase() {
        assertTrue(DatabaseModeHint.showsLinksCard(isConfigMode = true, isUnlocked = true, isKeyChanged = false, hasEditingNotice = false, isDismissed = false))
        assertFalse(DatabaseModeHint.showsLinksCard(isConfigMode = true, isUnlocked = true, isKeyChanged = false, hasEditingNotice = false, isDismissed = true))
    }

    /**
     * Database Mode Hint Test - No Links Card Before Purchase.
     *
     * Before the purchase, the note lives on the Full App Access screen, not
     * above the links. Database mode never shows the card.
     *
     * @since UNRELEASED
     */
    @Test
    public fun noLinksCardBeforePurchase() {
        assertFalse(DatabaseModeHint.showsLinksCard(isConfigMode = true, isUnlocked = false, isKeyChanged = false, hasEditingNotice = false, isDismissed = false))
        assertFalse(DatabaseModeHint.showsLinksCard(isConfigMode = false, isUnlocked = true, isKeyChanged = false, hasEditingNotice = false, isDismissed = false))
    }

    /**
     * Database Mode Hint Test - Other Notices Win.
     *
     * A changed access key or a reason editing is off shows instead.
     *
     * @since UNRELEASED
     */
    @Test
    public fun otherNoticesWin() {
        assertFalse(DatabaseModeHint.showsLinksCard(isConfigMode = true, isUnlocked = true, isKeyChanged = true, hasEditingNotice = false, isDismissed = false))
        assertFalse(DatabaseModeHint.showsLinksCard(isConfigMode = true, isUnlocked = true, isKeyChanged = false, hasEditingNotice = true, isDismissed = false))
    }

    /**
     * Database Mode Hint Test - Docs Link.
     *
     * The note links to the Database mode page on the docs site.
     *
     * @since UNRELEASED
     */
    @Test
    public fun docsLink() {
        assertEquals("https://bsl.cbnventures.io/docs/deployment/database-mode/", ProductLinks.DATABASE_MODE_GUIDE_URL)
    }

    /**
     * Database Mode Hint Test - State.
     *
     * Builds a loaded Worker state with the given access, reported mode, and
     * v2 support.
     *
     * @param access - Access.
     * @param reportedMode - Reported mode.
     * @param apiV2 - Whether the Worker answers v2.
     *
     * @return DeploymentState
     *
     * @private
     * @since UNRELEASED
     */
    private fun state(access: DeploymentAccess?, reportedMode: String?, apiV2: Boolean? = true): DeploymentState {
        return DeploymentState(
            session = this.workerSession,
            deployment = DeploymentSummary(name = "Example", baseUrl = "https://example.com", apiV2 = apiV2, mode = reportedMode),
            access = access,
        )
    }
}
