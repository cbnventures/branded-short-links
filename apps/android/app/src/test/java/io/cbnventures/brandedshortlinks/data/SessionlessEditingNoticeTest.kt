package io.cbnventures.brandedshortlinks.data

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

/**
 * Sessionless Editing Notice Test.
 *
 * Checks the warning shown when the Worker answered with an editing notice
 * before any session was verified, such as a Cloudflare security rule
 * blocking the session check.
 *
 * @since 2.3.0
 */
public class SessionlessEditingNoticeTest {
    /**
     * Sessionless Editing Notice Test - Worker session.
     *
     * @since 2.3.0
     */
    private val workerSession: DeploymentSession = DeploymentSession.Worker(DeploymentCredentials.create("example.com", "jane", "key"))

    /**
     * Sessionless Editing Notice Test - Blocked Without Session.
     *
     * A blocked session check with no verified access shows the notice.
     *
     * @since 2.3.0
     */
    @Test
    public fun blockedWithoutSession() {
        val deploymentState = DeploymentState(session = this.workerSession, editingNotice = EditingIssue.BlockedBySecurityRules)

        assertEquals(EditingIssue.BlockedBySecurityRules, deploymentState.sessionlessEditingNotice)
    }

    /**
     * Sessionless Editing Notice Test - Verified Session Uses Existing Card.
     *
     * A verified Database-mode session keeps the existing unreachable card.
     *
     * @since 2.3.0
     */
    @Test
    public fun verifiedSessionUsesExistingCard() {
        val deploymentState = DeploymentState(
            session = this.workerSession,
            access = DeploymentAccess(DeploymentMode.Database, DeploymentRole.Admin, "jane"),
            editingNotice = EditingIssue.BlockedBySecurityRules,
        )

        assertNull(deploymentState.sessionlessEditingNotice)
    }

    /**
     * Sessionless Editing Notice Test - Key Changed Wins.
     *
     * The key-changed card comes first, as on Apple.
     *
     * @since 2.3.0
     */
    @Test
    public fun keyChangedWins() {
        val deploymentState = DeploymentState(session = this.workerSession, editingNotice = EditingIssue.BlockedBySecurityRules, isKeyChanged = true)

        assertNull(deploymentState.sessionlessEditingNotice)
    }

    /**
     * Sessionless Editing Notice Test - Refresh Banner Wins.
     *
     * A failed refresh already shows its own banner, so a stale notice stays
     * hidden.
     *
     * @since 2.3.0
     */
    @Test
    public fun refreshBannerWins() {
        val deploymentState = DeploymentState(
            session = this.workerSession,
            refreshIssue = DeploymentIssue.MissingDeploymentAddress,
            editingNotice = EditingIssue.BlockedBySecurityRules,
        )

        assertNull(deploymentState.sessionlessEditingNotice)
    }

    /**
     * Sessionless Editing Notice Test - Demo Never Warns.
     *
     * @since 2.3.0
     */
    @Test
    public fun demoNeverWarns() {
        val deploymentState = DeploymentState(session = DeploymentSession.Demo, editingNotice = EditingIssue.BlockedBySecurityRules)

        assertNull(deploymentState.sessionlessEditingNotice)
    }

    /**
     * Sessionless Editing Notice Test - No Notice.
     *
     * @since 2.3.0
     */
    @Test
    public fun noNotice() {
        val deploymentState = DeploymentState(session = this.workerSession)

        assertNull(deploymentState.sessionlessEditingNotice)
    }
}
