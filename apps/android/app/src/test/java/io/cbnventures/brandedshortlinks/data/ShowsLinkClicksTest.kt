package io.cbnventures.brandedshortlinks.data

import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Shows Link Clicks Test.
 *
 * Checks when the link detail page shows the Clicks card, matching the
 * Apple app: Database mode, a database link, and no editing notice.
 *
 * @since 2.3.0
 */
public class ShowsLinkClicksTest {
    /**
     * Shows Link Clicks Test - Worker session.
     *
     * @since 2.3.0
     */
    private val workerSession: DeploymentSession = DeploymentSession.Worker(DeploymentCredentials.create("example.com", "jane", "key"))

    /**
     * Shows Link Clicks Test - Database access.
     *
     * @since 2.3.0
     */
    private val databaseAccess: DeploymentAccess = DeploymentAccess(DeploymentMode.Database, DeploymentRole.Admin, "jane")

    /**
     * Shows Link Clicks Test - Database link.
     *
     * @since 2.3.0
     */
    private val databaseLink: DeploymentLink = DeploymentLink(
        shortcode = "/docs",
        httpResponse = 302,
        redirectUrl = "https://bsl.cbnventures.io/",
        brandedUrl = "https://go.example.com/docs",
        databaseId = "link-1",
    )

    /**
     * Shows Link Clicks Test - Database Link.
     *
     * @since 2.3.0
     */
    @Test
    public fun databaseLink() {
        val deploymentState = DeploymentState(session = this.workerSession, access = this.databaseAccess)

        assertTrue(deploymentState.showsLinkClicks(this.databaseLink))
    }

    /**
     * Shows Link Clicks Test - Editing Notice Hides Clicks.
     *
     * @since 2.3.0
     */
    @Test
    public fun editingNoticeHidesClicks() {
        val deploymentState = DeploymentState(session = this.workerSession, access = this.databaseAccess, editingNotice = EditingIssue.BlockedBySecurityRules)

        assertFalse(deploymentState.showsLinkClicks(this.databaseLink))
    }

    /**
     * Shows Link Clicks Test - Config Link Has No Clicks.
     *
     * @since 2.3.0
     */
    @Test
    public fun configLinkHasNoClicks() {
        val deploymentState = DeploymentState(session = this.workerSession, access = this.databaseAccess)

        assertFalse(deploymentState.showsLinkClicks(this.databaseLink.copy(databaseId = null)))
    }

    /**
     * Shows Link Clicks Test - No Verified Session.
     *
     * @since 2.3.0
     */
    @Test
    public fun noVerifiedSession() {
        val deploymentState = DeploymentState(session = this.workerSession)

        assertFalse(deploymentState.showsLinkClicks(this.databaseLink))
    }
}
