package io.cbnventures.brandedshortlinks.data

import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Assert.fail
import org.junit.Test

/**
 * Editing Session Test.
 *
 * Covers the store's editing rules: the session binding, the purchase and
 * role gates, kept drafts, offline and key-changed handling, re-scans, and
 * revoking this device's own token.
 *
 * @since UNRELEASED
 */
public class EditingSessionTest {
    /**
     * Editing Session Test - Transport.
     *
     * @private
     * @since UNRELEASED
     */
    private val transport: RouteTransport = RouteTransport()

    /**
     * Editing Session Test - Vault.
     *
     * @private
     * @since UNRELEASED
     */
    private val vault: FakeCredentialsVault = FakeCredentialsVault()

    /**
     * Editing Session Test - Store.
     *
     * @private
     * @since UNRELEASED
     */
    private val store: DeploymentStore = DeploymentStore(
        linksClient = DeploymentLinksClient(this.transport),
        credentialsVault = this.vault,
        appSettingsStorage = FakeAppSettingsStorage(),
        currentTimeMillis = { 1_000L },
    )

    /**
     * Editing Session Test - Sample Draft.
     *
     * @private
     * @since UNRELEASED
     */
    private val sampleDraft: LinkDraft = LinkDraft(shortcode = "/new", redirectUrl = "https://example.com/new-page", httpResponse = 302)

    /**
     * Editing Session Test - Admin Can Edit Only After Purchase.
     *
     * @since UNRELEASED
     */
    @Test
    public fun adminCanEditOnlyAfterPurchase() = runTest {
        this@EditingSessionTest.addDatabaseWorker("admin")

        val state = this@EditingSessionTest.store.state.value

        assertTrue(state.canEdit(EditingPermission.ManageWorker, isPurchased = true))
        assertFalse(state.canEdit(EditingPermission.EditLinks, isPurchased = false))
        assertEquals(EditingIssue.EditingLocked, state.editingBlock(state.sessionId, false, EditingPermission.EditLinks))
    }

    /**
     * Editing Session Test - Viewer Is Read Only.
     *
     * @since UNRELEASED
     */
    @Test
    public fun viewerIsReadOnly() = runTest {
        this@EditingSessionTest.addDatabaseWorker("viewer")

        val state = this@EditingSessionTest.store.state.value

        assertFalse(state.hasAdminRole)
        assertFalse(state.allowsEditing(state.sessionId, true, EditingPermission.EditLinks))
        assertEquals(EditingIssue.ForbiddenRole, state.editingBlock(state.sessionId, true, EditingPermission.EditLinks))
    }

    /**
     * Editing Session Test - Admin Keeps Panels When Links Fail.
     *
     * @since UNRELEASED
     */
    @Test
    public fun adminKeepsPanelsWhenLinksFail() = runTest {
        this@EditingSessionTest.transport.serveDatabaseWorker("admin")
        this@EditingSessionTest.transport.answer(LINKS_ROUTE, errorResponse(503, "schema_outdated"))

        this@EditingSessionTest.store.addWorker("example.com", "phone", "bsl_SampleKeyOne")

        val state = this@EditingSessionTest.store.state.value

        assertTrue(state.hasAdminRole)
        assertFalse(state.canEdit(EditingPermission.ManageWorker, isPurchased = true))
        assertTrue(state.allowsEditing(state.sessionId, true, EditingPermission.ManageWorker))
    }

    /**
     * Editing Session Test - Verified Config Mode Clears Access.
     *
     * @since UNRELEASED
     */
    @Test
    public fun verifiedConfigModeClearsAccess() = runTest {
        this@EditingSessionTest.addDatabaseWorker("admin")

        this@EditingSessionTest.transport.answer(V1_ROUTE, TransportResponse(200, v1Body(apiV2 = true, mode = "config")))
        this@EditingSessionTest.transport.answer(SESSION_ROUTE, TransportResponse(200, sessionBody(mode = "config", role = "viewer")))

        this@EditingSessionTest.store.refresh()

        val state = this@EditingSessionTest.store.state.value

        assertNull(state.access)
        assertFalse(state.allowsEditing(state.sessionId, true, EditingPermission.EditLinks))
    }

    /**
     * Editing Session Test - Unanswered Session Keeps Access And Blocks.
     *
     * @since UNRELEASED
     */
    @Test
    public fun unansweredSessionKeepsAccessAndBlocks() = runTest {
        this@EditingSessionTest.addDatabaseWorker("editor")

        this@EditingSessionTest.transport.answer(SESSION_ROUTE, TransportResponse(502, ""))

        this@EditingSessionTest.store.refresh()

        val state = this@EditingSessionTest.store.state.value

        assertEquals(DeploymentRole.Editor, state.role)
        assertTrue(state.allowsEditing(state.sessionId, true, EditingPermission.EditLinks))
        assertFalse(state.canEdit(EditingPermission.EditLinks, isPurchased = true))
    }

    /**
     * Editing Session Test - Offline Is Read Only.
     *
     * @since UNRELEASED
     */
    @Test
    public fun offlineIsReadOnly() = runTest {
        this@EditingSessionTest.addDatabaseWorker("admin")

        this@EditingSessionTest.transport.routes[V1_ROUTE] = { _ ->
            throw DeploymentException(DeploymentIssue.ConnectionFailed(ConnectionFailure.Offline, "offline"))
        }

        this@EditingSessionTest.store.refresh()

        val state = this@EditingSessionTest.store.state.value

        assertTrue(state.isOffline)
        assertTrue(state.editingUnreachableReason is EditingIssue.ConnectionFailed)
        assertTrue(state.allowsEditing(state.sessionId, true, EditingPermission.EditLinks))
        assertFalse(state.canEdit(EditingPermission.EditLinks, isPurchased = true))
        assertEquals(1, state.links.size)
    }

    /**
     * Editing Session Test - Result From Old Session Is Dropped.
     *
     * @since UNRELEASED
     */
    @Test
    public fun resultFromOldSessionIsDropped() = runTest {
        this@EditingSessionTest.addDatabaseWorker("admin")

        val sessionId = this@EditingSessionTest.store.state.value.sessionId

        this@EditingSessionTest.transport.routes["POST /__bsl/v2/links"] = { _ ->
            this@EditingSessionTest.store.showDemo()

            TransportResponse(201, """{"status": "ok", "link": ${V2_LINK_JSON.replace("/docs", "/new")}}""")
        }

        this@EditingSessionTest.store.saveLink(this@EditingSessionTest.sampleDraft, null, sessionId, isPurchased = true)

        val state = this@EditingSessionTest.store.state.value

        assertTrue(state.isDemo)
        assertTrue(state.links.none { link -> link.shortcode == "/new" && link.databaseId == "lnk_1" })

        try {
            this@EditingSessionTest.store.saveLink(this@EditingSessionTest.sampleDraft, null, sessionId, isPurchased = true)

            fail("Expected a changed session.")
        } catch (exception: EditingException) {
            assertEquals(EditingIssue.SessionChanged, exception.issue)
        }
    }

    /**
     * Editing Session Test - Conflict Reloads And Reports.
     *
     * @since UNRELEASED
     */
    @Test
    public fun conflictReloadsAndReports() = runTest {
        this@EditingSessionTest.addDatabaseWorker("admin")

        val state = this@EditingSessionTest.store.state.value
        val link = state.links.single()

        this@EditingSessionTest.transport.answer("PATCH /__bsl/v2/links/lnk_1", TransportResponse(412, ""))

        val requestsBefore = this@EditingSessionTest.transport.requests.size

        try {
            this@EditingSessionTest.store.saveLink(LinkDraft.fromLink(link), link, state.sessionId, isPurchased = true)

            fail("Expected a conflict.")
        } catch (exception: EditingException) {
            assertEquals(EditingIssue.Conflict(EditedItem.Link), exception.issue)
        }

        val reloadRequests = this@EditingSessionTest.transport.requests.drop(requestsBefore + 1)

        assertTrue(reloadRequests.any { request -> request.path == "/__bsl/links" })
    }

    /**
     * Editing Session Test - Link Save Keeps The Opened ETag.
     *
     * A form opened before a refresh that brought a newer ETag still sends
     * the ETag it opened with, so another device's change answers 412
     * instead of being overwritten. The newer ETag is taken only after the
     * conflict is shown.
     *
     * @since UNRELEASED
     */
    @Test
    public fun linkSaveKeepsTheOpenedEtag() = runTest {
        this@EditingSessionTest.addDatabaseWorker("admin")

        val openedState = this@EditingSessionTest.store.state.value
        val openedLink = openedState.links.single()
        val changedBody = V2_LINKS_BODY.replace("\"etag\": \"e1\"", "\"etag\": \"e2\"")

        this@EditingSessionTest.transport.answer(LINKS_ROUTE, TransportResponse(200, changedBody))

        this@EditingSessionTest.store.refresh()

        val latestLink = this@EditingSessionTest.store.state.value.link(openedLink.listKey)

        assertEquals("e2", if (latestLink == null) null else latestLink.etag)

        val editBase = LinkEditBase(link = openedLink)
        val saveTarget = editBase.saveTarget(latestLink)

        if (saveTarget !is LinkSaveTarget.Update) {
            fail("Expected an update.")

            return@runTest
        }

        var sentIfMatch: String? = null

        this@EditingSessionTest.transport.routes["PATCH /__bsl/v2/links/lnk_1"] = { request ->
            sentIfMatch = request.headers["If-Match"]

            if (sentIfMatch == "\"e2\"") TransportResponse(200, """{"status": "ok", "link": $V2_LINK_JSON}""") else TransportResponse(412, "")
        }

        try {
            this@EditingSessionTest.store.saveLink(this@EditingSessionTest.sampleDraft, saveTarget.link, openedState.sessionId, isPurchased = true)

            fail("Expected a conflict.")
        } catch (exception: EditingException) {
            assertEquals(EditingIssue.Conflict(EditedItem.Link), exception.issue)
        }

        assertEquals("\"e1\"", sentIfMatch)

        val adoptedLink = editBase.conflictShown().adoptLatest(this@EditingSessionTest.store.state.value.link(openedLink.listKey)).link

        assertEquals("e2", if (adoptedLink == null) null else adoptedLink.etag)
    }

    /**
     * Editing Session Test - Failed Delete Keeps The Link.
     *
     * A delete the Worker refuses reports false and keeps the link, so the
     * detail screen stays open behind the alert; a delete that lands
     * reports true.
     *
     * @since UNRELEASED
     */
    @Test
    public fun failedDeleteKeepsTheLink() = runTest {
        this@EditingSessionTest.addDatabaseWorker("admin")

        val state = this@EditingSessionTest.store.state.value
        val link = state.links.single()

        this@EditingSessionTest.transport.answer("DELETE /__bsl/v2/links/lnk_1", errorResponse(500, "internal_error"))

        assertFalse(this@EditingSessionTest.store.deleteLinkShowingIssues(link, state.sessionId, isPurchased = true))
        assertTrue(this@EditingSessionTest.store.state.value.link(link.listKey) != null)
        assertTrue(this@EditingSessionTest.store.state.value.editingIssue != null)

        this@EditingSessionTest.transport.answer("DELETE /__bsl/v2/links/lnk_1", TransportResponse(200, """{"status": "ok"}"""))

        assertTrue(this@EditingSessionTest.store.deleteLinkShowingIssues(link, state.sessionId, isPurchased = true))
        assertNull(this@EditingSessionTest.store.state.value.link(link.listKey))
    }

    /**
     * Editing Session Test - Key Changed On Edit Marks The Worker.
     *
     * @since UNRELEASED
     */
    @Test
    public fun keyChangedOnEditMarksTheWorker() = runTest {
        this@EditingSessionTest.addDatabaseWorker("admin")

        val sessionId = this@EditingSessionTest.store.state.value.sessionId

        this@EditingSessionTest.transport.answer("POST /__bsl/v2/links", errorResponse(401, "unauthorized", "key_changed"))

        try {
            this@EditingSessionTest.store.saveLink(this@EditingSessionTest.sampleDraft, null, sessionId, isPurchased = true)

            fail("Expected a changed key.")
        } catch (exception: EditingException) {
            assertEquals(EditingIssue.KeyChanged, exception.issue)
        }

        val state = this@EditingSessionTest.store.state.value

        assertTrue(state.isKeyChanged)
        assertEquals(DeploymentIssue.KeyChanged, state.refreshIssue)
        assertEquals(EditingIssue.KeyChanged, state.editingUnreachableReason)
    }

    /**
     * Editing Session Test - Re-Scan Of Another Worker Changes Nothing.
     *
     * @since UNRELEASED
     */
    @Test
    public fun rescanOfAnotherWorkerChangesNothing() = runTest {
        this@EditingSessionTest.addDatabaseWorker("admin")

        val workersBefore = this@EditingSessionTest.store.state.value.workers

        try {
            this@EditingSessionTest.store.replaceAccessKey(AppLink.AddWorker("other.example.com", "phone", "bsl_SampleKeyTwo"))

            fail("Expected a different Worker.")
        } catch (exception: AccessKeyReplacementException) {
            assertEquals("This QR code is for a different Worker.", exception.message)
        }

        assertEquals(workersBefore, this@EditingSessionTest.store.state.value.workers)
    }

    /**
     * Editing Session Test - Re-Scan Updates The Same Worker.
     *
     * @since UNRELEASED
     */
    @Test
    public fun rescanUpdatesTheSameWorker() = runTest {
        this@EditingSessionTest.addDatabaseWorker("admin")

        this@EditingSessionTest.store.replaceAccessKey(AppLink.AddWorker("example.com", "phone", "bsl_SampleKeyTwo"))

        val state = this@EditingSessionTest.store.state.value

        assertEquals(1, state.workers.size)
        assertEquals("bsl_SampleKeyTwo", state.workers.single().accessKey)
        assertEquals(state.workers, this@EditingSessionTest.vault.savedWorkers)
        assertEquals(DeploymentRole.Admin, state.role)
    }

    /**
     * Editing Session Test - Revoking Own Token Removes The Worker.
     *
     * @since UNRELEASED
     */
    @Test
    public fun revokingOwnTokenRemovesTheWorker() = runTest {
        this@EditingSessionTest.addDatabaseWorker("admin")

        val state = this@EditingSessionTest.store.state.value
        val ownToken = DeploymentAccessToken(id = "tok_1", name = "phone", rawRole = "admin")

        this@EditingSessionTest.transport.answer("DELETE /__bsl/v2/tokens/tok_1", TransportResponse(200, """{"status": "ok"}"""))

        assertTrue(state.isThisDevice(ownToken))

        val wasSignedOut = this@EditingSessionTest.store.revokeAccessToken(ownToken, state.sessionId, isPurchased = true)

        assertTrue(wasSignedOut)
        assertTrue(this@EditingSessionTest.store.state.value.workers.isEmpty())
    }

    /**
     * Editing Session Test - Revoking Own Token Keeps A Re-Keyed Worker.
     *
     * @since UNRELEASED
     */
    @Test
    public fun revokingOwnTokenKeepsReKeyedWorker() = runTest {
        this@EditingSessionTest.addDatabaseWorker("admin")

        val state = this@EditingSessionTest.store.state.value
        val ownToken = DeploymentAccessToken(id = "tok_1", name = "phone", rawRole = "admin")

        this@EditingSessionTest.transport.routes["DELETE /__bsl/v2/tokens/tok_1"] = { _ ->
            // A re-scan gives this Worker a new key while the revoke is in flight.
            this@EditingSessionTest.store.replaceAccessKey(AppLink.AddWorker("example.com", "phone", "bsl_SampleKeyTwo"))

            TransportResponse(200, """{"status": "ok"}""")
        }

        val wasSignedOut = this@EditingSessionTest.store.revokeAccessToken(ownToken, state.sessionId, isPurchased = true)
        val latestWorkers = this@EditingSessionTest.store.state.value.workers

        assertFalse(wasSignedOut)
        assertEquals("bsl_SampleKeyTwo", latestWorkers.single().accessKey)
    }

    /**
     * Editing Session Test - Demo Edits Without Purchase And Resets.
     *
     * @since UNRELEASED
     */
    @Test
    public fun demoEditsWithoutPurchaseAndResets() = runTest {
        this@EditingSessionTest.store.startDemo()

        val sessionId = this@EditingSessionTest.store.state.value.sessionId

        assertTrue(this@EditingSessionTest.store.state.value.canEdit(EditingPermission.ManageWorker, isPurchased = false))

        this@EditingSessionTest.store.saveLink(this@EditingSessionTest.sampleDraft, null, sessionId, isPurchased = false)
        this@EditingSessionTest.store.refresh()

        assertTrue(this@EditingSessionTest.store.state.value.links.any { link -> link.shortcode == "/new" })

        this@EditingSessionTest.store.exitDemo()
        this@EditingSessionTest.store.startDemo()

        assertTrue(this@EditingSessionTest.store.state.value.links.none { link -> link.shortcode == "/new" })
        assertTrue(this@EditingSessionTest.transport.requests.isEmpty())
    }

    /**
     * Editing Session Test - Add Database Worker.
     *
     * @param role - Role.
     *
     * @private
     * @since UNRELEASED
     */
    private suspend fun addDatabaseWorker(role: String) {
        this.transport.serveDatabaseWorker(role)

        this.store.addWorker("example.com", "phone", "bsl_SampleKeyOne")
    }
}
