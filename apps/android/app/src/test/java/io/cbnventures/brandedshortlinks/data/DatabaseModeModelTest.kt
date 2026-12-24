package io.cbnventures.brandedshortlinks.data

import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonNull
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Database Mode Model Test.
 *
 * Covers drafts, roles and tracker parsing.
 *
 * @since 2.3.0
 */
public class DatabaseModeModelTest {
    /**
     * Database Mode Model Test - Link Draft Validation.
     *
     * @since 2.3.0
     */
    @Test
    public fun linkDraftValidation() {
        assertEquals("/docs", LinkDraft(shortcode = " docs ").normalizedShortcode)
        assertEquals(LinkFieldIssue.ShortcodeRequired, LinkDraft(shortcode = "  ").shortcodeIssue)
        assertEquals(LinkFieldIssue.ShortcodeReserved, LinkDraft(shortcode = "/__bsl/x").shortcodeIssue)
        assertEquals(LinkFieldIssue.ShortcodeInvalid, LinkDraft(shortcode = "/a b").shortcodeIssue)
        assertEquals(LinkFieldIssue.RedirectUrlInvalid, LinkDraft(shortcode = "/a", redirectUrl = "example.com").redirectUrlIssue)
        assertTrue(LinkDraft(shortcode = "/a", redirectUrl = "https://example.com", httpResponse = 308).isValid)
        assertFalse(LinkDraft(shortcode = "/a", redirectUrl = "https://example.com", httpResponse = 200).isValid)
    }

    /**
     * Database Mode Model Test - Roles.
     *
     * @since 2.3.0
     */
    @Test
    public fun roles() {
        assertFalse(DeploymentRole.Viewer.canEditLinks)
        assertTrue(DeploymentRole.Editor.canEditLinks)
        assertFalse(DeploymentRole.Editor.canManageWorker)
        assertTrue(DeploymentRole.Admin.canManageWorker)
        assertNull(DeploymentRole.fromRawValue("owner"))
        assertTrue(EditingPermission.EditLinks.isAllowed(DeploymentRole.Editor))
        assertFalse(EditingPermission.ManageWorker.isAllowed(DeploymentRole.Editor))
    }

    /**
     * Database Mode Model Test - Unknown Session Role Has No Access.
     *
     * @since 2.3.0
     */
    @Test
    public fun unknownSessionRoleHasNoAccess() {
        val json = Json { ignoreUnknownKeys = true }
        val session = json.decodeFromString(DeploymentSessionResponse.serializer(), sessionBody(role = "owner"))

        assertNull(session.access)
    }

    /**
     * Database Mode Model Test - Access Token Draft.
     *
     * @since 2.3.0
     */
    @Test
    public fun accessTokenDraft() {
        assertTrue(AccessTokenDraft(name = " Tablet.2 ").isNameValid)
        assertFalse(AccessTokenDraft(name = "-tablet").isNameValid)
        assertFalse(AccessTokenDraft(name = "").isNameValid)
    }

    /**
     * Database Mode Model Test - Clearing The Fallback Sends Null.
     *
     * @since 2.3.0
     */
    @Test
    public fun clearingTheFallbackSendsNull() {
        val change = WorkerSettingsChange.FallbackUrl(null)

        assertEquals(JsonNull, change.requestBody["fallback_url"])
        assertNull(change.appliedTo(WorkerSettings(fallbackUrl = "https://example.com", rootPage = true)).fallbackUrl)
    }

    /**
     * Database Mode Model Test - Tracker Parsing Masks Secrets.
     *
     * @since 2.3.0
     */
    @Test
    public fun trackerParsingMasksSecrets() {
        val trackerJson = """{"id": "trk_1", "etag": "e1", "name": "phone-alerts", "type": "ntfy", "topic": "sample-clicks", "token": {"set": true, "hint": "…9f3c"}}"""
        val tracker = DeploymentTracker.fromJson(Json.parseToJsonElement(trackerJson))
        val draft = TrackerDraft.fromTracker(tracker)

        assertEquals("sample-clicks", tracker.plainValues["topic"])
        assertEquals(TrackerStoredValue(isSet = true, hint = "…9f3c"), tracker.storedValues["token"])
        assertFalse(draft.requestBody.containsKey("token"))
    }

    /**
     * Database Mode Model Test - Tracker Draft Hides Typed Values In Text Form.
     *
     * The text form of a tracker draft never includes what was typed, such as
     * a token, because an open form's draft stays on the view model.
     *
     * @since 2.3.0
     */
    @Test
    public fun trackerDraftHidesTypedValuesInTextForm() {
        val draft = TrackerDraft(
            type = TrackerType.Ntfy,
            name = "phone-alerts",
            values = mapOf("topic" to "sample-clicks", "token" to "tk_SampleTokenValue"),
        )

        assertFalse(draft.toString().contains("tk_SampleTokenValue"))
        assertFalse(draft.toString().contains("sample-clicks"))
    }
}
