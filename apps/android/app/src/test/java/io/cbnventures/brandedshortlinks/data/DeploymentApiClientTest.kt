package io.cbnventures.brandedshortlinks.data

import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Assert.fail
import org.junit.Test

/**
 * Deployment API Client Test.
 *
 * Covers the v2 requests, the answer mapping, and mode detection against a
 * fake transport.
 *
 * @since UNRELEASED
 */
public class DeploymentApiClientTest {
    /**
     * Deployment API Client Test - Transport.
     *
     * @private
     * @since UNRELEASED
     */
    private val transport: RouteTransport = RouteTransport()

    /**
     * Deployment API Client Test - Client.
     *
     * @private
     * @since UNRELEASED
     */
    private val client: DeploymentApiClient = DeploymentApiClient(sampleCredentials(), DeploymentLinksClient(this.transport))

    /**
     * Deployment API Client Test - Update Sends If-Match.
     *
     * @since UNRELEASED
     */
    @Test
    public fun updateSendsQuotedIfMatchAndBody() = runTest {
        this@DeploymentApiClientTest.transport.answer("PATCH /__bsl/v2/links/lnk_1", TransportResponse(200, """{"status": "ok", "link": $V2_LINK_JSON}"""))

        val draft = LinkDraft(shortcode = "/docs", redirectUrl = "https://example.com/docs-home", httpResponse = 302)
        val savedLink = this@DeploymentApiClientTest.client.updateLink("lnk_1", "e1", draft)
        val request = this@DeploymentApiClientTest.transport.requests.single()

        assertEquals("lnk_1", savedLink.databaseId)
        assertEquals("PATCH", request.method)
        assertEquals("https://example.com/__bsl/v2/links/lnk_1", request.url)
        assertEquals("\"e1\"", request.headers["If-Match"])
        assertEquals("application/json", request.headers["Content-Type"])
        assertTrue(request.headers.getValue("Authorization").startsWith("Basic "))
        assertTrue((request.body ?: "").contains("\"redirect_url\""))
    }

    /**
     * Deployment API Client Test - Path IDs Are Encoded.
     *
     * @since UNRELEASED
     */
    @Test
    public fun pathIdsAreEncoded() {
        val request = this.client.makeRequest(method = "DELETE", path = listOf("links", "a/b c"), etag = "e1")

        assertEquals("https://example.com/__bsl/v2/links/a%2Fb%20c", request.url)
    }

    /**
     * Deployment API Client Test - Maps Answers.
     *
     * @since UNRELEASED
     */
    @Test
    public fun mapsAnswersToIssues() {
        val link = EditedItem.Link

        assertEquals(EditingIssue.UnexpectedStatus(302), DeploymentApiClient.issue(TransportResponse(302, ""), link))
        assertEquals(EditingIssue.ReservedShortcode, DeploymentApiClient.issue(errorResponse(400, "reserved_shortcode"), link))
        assertEquals(EditingIssue.InvalidRequest, DeploymentApiClient.issue(errorResponse(400, "invalid_request"), link))
        assertEquals(EditingIssue.KeyChanged, DeploymentApiClient.issue(errorResponse(401, "unauthorized", "key_changed"), link))
        assertEquals(EditingIssue.InvalidCredentials, DeploymentApiClient.issue(errorResponse(401, "unauthorized"), link))
        assertEquals(EditingIssue.ForbiddenRole, DeploymentApiClient.issue(errorResponse(403, "forbidden"), link))
        assertEquals(
            EditingIssue.BlockedBySecurityRules,
            DeploymentApiClient.issue(TransportResponse(403, "<html></html>", mapOf("content-type" to "Text/HTML; charset=utf-8")), link),
        )
        assertEquals(
            EditingIssue.BlockedBySecurityRules,
            DeploymentApiClient.issue(TransportResponse(403, "", mapOf("cf-mitigated" to "challenge")), link),
        )
        assertEquals(EditingIssue.Removed(link), DeploymentApiClient.issue(errorResponse(404, "not_found"), link))
        assertEquals(EditingIssue.OutdatedWorker, DeploymentApiClient.issue(TransportResponse(404, "Not Found"), link))
        assertEquals(EditingIssue.OutdatedWorker, DeploymentApiClient.issue(TransportResponse(405, ""), link))
        assertEquals(EditingIssue.WritesPaused("restore"), DeploymentApiClient.issue(errorResponse(409, "content_writes_paused"), link))
        assertEquals(EditingIssue.WritesPaused("config_mode"), DeploymentApiClient.issue(errorResponse(409, "content_writes_paused", "config_mode"), link))
        assertEquals(EditingIssue.ShortcodeTaken, DeploymentApiClient.issue(errorResponse(409, "shortcode_taken"), link))
        assertEquals(
            EditingIssue.NameTaken(EditedItem.Tracker, "alerts"),
            DeploymentApiClient.issue(errorResponse(409, "name_taken"), EditedItem.Tracker, "alerts"),
        )
        assertEquals(EditingIssue.LastAdmin, DeploymentApiClient.issue(errorResponse(409, "last_admin"), link))
        assertEquals(EditingIssue.Locked, DeploymentApiClient.issue(errorResponse(409, "locked"), link))
        assertEquals(EditingIssue.ConfigMode, DeploymentApiClient.issue(errorResponse(409, "config_mode"), link))
        assertEquals(EditingIssue.UnexpectedStatus(409), DeploymentApiClient.issue(errorResponse(409, "something_new"), link))
        assertEquals(EditingIssue.Conflict(link), DeploymentApiClient.issue(TransportResponse(412, ""), link))
        assertEquals(EditingIssue.OutdatedWorker, DeploymentApiClient.issue(errorResponse(503, "schema_outdated"), link))
        assertEquals(EditingIssue.UnexpectedStatus(500), DeploymentApiClient.issue(TransportResponse(500, ""), link))
    }

    /**
     * Deployment API Client Test - Daily Limit Carries Reset Time.
     *
     * @since UNRELEASED
     */
    @Test
    public fun dailyLimitCarriesResetTime() {
        val response = TransportResponse(503, """{"status": "error", "error": "daily_limit", "resets_at": "2026-12-09T00:00:00Z"}""")
        val issue = DeploymentApiClient.issue(response, EditedItem.Link)

        assertEquals(EditingIssue.DailyLimit(1_796_774_400_000L), issue)
    }

    /**
     * Deployment API Client Test - Revoke Treats Removed As Success.
     *
     * @since UNRELEASED
     */
    @Test
    public fun revokeTreatsRemovedAsSuccess() = runTest {
        this@DeploymentApiClientTest.transport.answer("DELETE /__bsl/v2/tokens/tok_1", errorResponse(404, "not_found"))

        this@DeploymentApiClientTest.client.revokeAccessToken("tok_1")

        assertNull(this@DeploymentApiClientTest.transport.requests.single().headers["If-Match"])
    }

    /**
     * Deployment API Client Test - Session Needs Version 2.
     *
     * @since UNRELEASED
     */
    @Test
    public fun sessionNeedsVersionTwo() = runTest {
        this@DeploymentApiClientTest.transport.answer(SESSION_ROUTE, TransportResponse(200, sessionBody(apiVersion = 3)))

        try {
            this@DeploymentApiClientTest.client.session()

            fail("Expected an outdated Worker.")
        } catch (exception: EditingException) {
            assertEquals(EditingIssue.OutdatedWorker, exception.issue)
        }
    }

    /**
     * Deployment API Client Test - Old Worker Never Sees V2.
     *
     * @since UNRELEASED
     */
    @Test
    public fun oldWorkerNeverSeesV2() = runTest {
        this@DeploymentApiClientTest.transport.answer(V1_ROUTE, TransportResponse(200, v1Body(apiV2 = null, mode = null)))

        val load = this@DeploymentApiClientTest.client.loadWorker()

        assertNull(load.access)
        assertNull(load.editingNotice)
        assertEquals(1, this@DeploymentApiClientTest.transport.requests.size)
    }

    /**
     * Deployment API Client Test - Database Without V2 Is Outdated.
     *
     * @since UNRELEASED
     */
    @Test
    public fun databaseWithoutV2IsOutdated() = runTest {
        this@DeploymentApiClientTest.transport.answer(V1_ROUTE, TransportResponse(200, v1Body(apiV2 = false, mode = "database")))

        val load = this@DeploymentApiClientTest.client.loadWorker()

        assertEquals(EditingIssue.OutdatedWorker, load.editingNotice)
        assertEquals(1, this@DeploymentApiClientTest.transport.requests.size)
    }

    /**
     * Deployment API Client Test - Database Worker Loads V2 Links.
     *
     * @since UNRELEASED
     */
    @Test
    public fun databaseWorkerLoadsV2Links() = runTest {
        this@DeploymentApiClientTest.transport.serveDatabaseWorker(role = "editor")

        val load = this@DeploymentApiClientTest.client.loadWorker()

        assertEquals(DeploymentAccess(DeploymentMode.Database, DeploymentRole.Editor, "phone"), load.access)
        assertEquals("e1", load.response.links.single().etag)
        assertTrue(load.isAccessVerified)
    }

    /**
     * Deployment API Client Test - Verified Session Survives Links Failure.
     *
     * @since UNRELEASED
     */
    @Test
    public fun verifiedSessionSurvivesLinksFailure() = runTest {
        this@DeploymentApiClientTest.transport.serveDatabaseWorker(role = "viewer")
        this@DeploymentApiClientTest.transport.answer(LINKS_ROUTE, errorResponse(503, "schema_outdated"))

        val load = this@DeploymentApiClientTest.client.loadWorker()

        assertEquals(DeploymentRole.Viewer, (load.access ?: error("Missing access.")).role)
        assertEquals(EditingIssue.OutdatedWorker, load.linksUnavailableReason)
        assertNull(load.response.links.single().etag)
        assertTrue(load.isAccessVerified)
    }

    /**
     * Deployment API Client Test - Unanswered Session Leaves Access Unknown.
     *
     * @since UNRELEASED
     */
    @Test
    public fun unansweredSessionLeavesAccessUnknown() = runTest {
        this@DeploymentApiClientTest.transport.serveDatabaseWorker()
        this@DeploymentApiClientTest.transport.answer(SESSION_ROUTE, TransportResponse(502, ""))

        val load = this@DeploymentApiClientTest.client.loadWorker()

        assertNull(load.access)
        assertEquals(EditingIssue.UnexpectedStatus(502), load.unavailableReason)
        assertTrue(!load.isAccessVerified)
    }

    /**
     * Deployment API Client Test - Session Connection Failure Keeps V1 Links.
     *
     * The v1 links already loaded, so a dropped connection on the v2 session
     * keeps them and marks editing unreachable instead of failing the load.
     *
     * @since UNRELEASED
     */
    @Test
    public fun sessionConnectionFailureKeepsV1Links() = runTest {
        this@DeploymentApiClientTest.transport.serveDatabaseWorker()
        this@DeploymentApiClientTest.transport.routes[SESSION_ROUTE] = { _ ->
            throw DeploymentException(DeploymentIssue.ConnectionFailed(ConnectionFailure.TimedOut, "SocketTimeoutException"))
        }

        val load = this@DeploymentApiClientTest.client.loadWorker()

        assertNull(load.access)
        assertEquals(1, load.response.links.size)
        assertTrue(load.unavailableReason is EditingIssue.ConnectionFailed)
        assertTrue(!load.isAccessVerified)
    }

    /**
     * Deployment API Client Test - Verified Config Mode Stays Verified.
     *
     * @since UNRELEASED
     */
    @Test
    public fun verifiedConfigModeStaysVerified() = runTest {
        this@DeploymentApiClientTest.transport.answer(V1_ROUTE, TransportResponse(200, v1Body(apiV2 = true, mode = "config")))

        val load = this@DeploymentApiClientTest.client.loadWorker()

        assertNull(load.access)
        assertNull(load.unavailableReason)
        assertTrue(load.isAccessVerified)
    }

    /**
     * Deployment API Client Test - Key Changed On V2 Fails The Load.
     *
     * @since UNRELEASED
     */
    @Test
    public fun keyChangedOnV2FailsTheLoad() = runTest {
        this@DeploymentApiClientTest.transport.serveDatabaseWorker()
        this@DeploymentApiClientTest.transport.answer(SESSION_ROUTE, errorResponse(401, "unauthorized", "key_changed"))

        try {
            this@DeploymentApiClientTest.client.loadWorker()

            fail("Expected a changed key.")
        } catch (exception: DeploymentException) {
            assertEquals(DeploymentIssue.KeyChanged, exception.issue)
        }
    }
}
