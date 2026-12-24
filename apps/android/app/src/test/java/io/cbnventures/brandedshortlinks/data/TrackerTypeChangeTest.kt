package io.cbnventures.brandedshortlinks.data

import kotlinx.coroutines.test.runTest
import kotlinx.serialization.json.JsonPrimitive
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Tracker Type Change Test.
 *
 * Covers changing an existing tracker's type in the editor, as the Apple
 * app and the CLI allow: the name stays, every field of the new type is
 * asked for and checked, and nothing changes until a valid Save.
 *
 * @since 2.3.0
 */
public class TrackerTypeChangeTest {
    /**
     * Tracker Type Change Test - Service.
     *
     * @private
     * @since 2.3.0
     */
    private val service: DemoEditingService = DemoEditingService { 1_796_731_200_000L }

    /**
     * Tracker Type Change Test - Keeps Name And Asks For Every New Field.
     *
     * Moving a GA4 tracker to ntfy keeps its name and asks for the ntfy
     * fields, including the token; the GA4 secret stored on the Worker
     * doesn't count for it.
     *
     * @since 2.3.0
     */
    @Test
    public fun keepsNameAndAsksForEveryNewField() = runTest {
        val original = this@TrackerTypeChangeTest.analyticsTracker()
        val draft = TrackerDraft.fromTracker(original).withType(TrackerType.Ntfy)

        assertEquals(TrackerType.Ntfy, draft.type)
        assertEquals("sample-analytics", draft.name)
        assertEquals(original, draft.original)
        assertTrue(draft.values.isEmpty())
        assertEquals(TrackerFieldIssue.Required("Server URL"), draft.issue)

        val filledDraft = draft.copy(values = mapOf("server" to "https://ntfy.example.com", "topic" to "sample-clicks"))

        assertEquals(TrackerFieldIssue.Required("Token"), filledDraft.issue)
    }

    /**
     * Tracker Type Change Test - Checks New Fields.
     *
     * The new type's own rules apply, such as ntfy's tk_ token prefix.
     *
     * @since 2.3.0
     */
    @Test
    public fun checksNewFields() = runTest {
        val draft = TrackerDraft.fromTracker(this@TrackerTypeChangeTest.analyticsTracker())
            .withType(TrackerType.Ntfy)
            .copy(values = mapOf("server" to "https://ntfy.example.com", "topic" to "sample-clicks", "token" to "sample-token"))

        assertEquals(TrackerFieldIssue.NeedsPrefix("Token", "tk_"), draft.issue)
    }

    /**
     * Tracker Type Change Test - Saves The New Type.
     *
     * A valid draft sends the new type with all its fields and replaces the
     * tracker under the same name.
     *
     * @since 2.3.0
     */
    @Test
    public fun savesTheNewType() = runTest {
        val original = this@TrackerTypeChangeTest.analyticsTracker()
        val draft = TrackerDraft.fromTracker(original)
            .withType(TrackerType.Ntfy)
            .copy(values = mapOf("server" to "https://ntfy.example.com", "topic" to "sample-clicks", "token" to "tk_sampletoken1234"))

        assertNull(draft.issue)
        assertEquals(JsonPrimitive("ntfy"), draft.requestBody["type"])
        assertEquals(JsonPrimitive("sample-analytics"), draft.requestBody["name"])
        assertEquals(JsonPrimitive("tk_sampletoken1234"), draft.requestBody["token"])
        assertFalse(draft.requestBody.containsKey("measurement_id"))

        val saved = this@TrackerTypeChangeTest.service.updateTracker(original.id, original.etag, draft)

        assertEquals("ntfy", saved.rawType)
        assertEquals("sample-analytics", saved.name)
        assertEquals("sample-clicks", saved.plainValues["topic"])
        assertEquals(listOf(saved), this@TrackerTypeChangeTest.service.trackers().filter { tracker -> tracker.id == original.id })
    }

    /**
     * Tracker Type Change Test - Cancel Keeps Original.
     *
     * Changing the type in the editor sends nothing: the stored tracker is
     * unchanged until Save. Switching back to the original type restores
     * its fields and stored secret, so the form has no changes.
     *
     * @since 2.3.0
     */
    @Test
    public fun cancelKeepsOriginal() = runTest {
        val original = this@TrackerTypeChangeTest.analyticsTracker()
        val startingDraft = TrackerDraft.fromTracker(original)
        val changedDraft = startingDraft.withType(TrackerType.Ntfy)

        assertTrue(changedDraft != startingDraft)
        assertEquals(listOf(original), this@TrackerTypeChangeTest.service.trackers().filter { tracker -> tracker.id == original.id })

        val restoredDraft = changedDraft.withType(TrackerType.Ga4)

        assertEquals(startingDraft, restoredDraft)
        assertTrue(restoredDraft.keepsStoredValue(TrackerType.Ga4.fields.first { field -> field.key == "api_secret" }))
    }

    /**
     * Tracker Type Change Test - Shared Key Secret Isn't Kept.
     *
     * Two types can share a field key, such as token. A token stored for
     * the old type must still be typed again for the new one.
     *
     * @since 2.3.0
     */
    @Test
    public fun sharedKeySecretIsNotKept() = runTest {
        val original = this@TrackerTypeChangeTest.service.createTracker(
            TrackerDraft(
                type = TrackerType.NtfyReverseProxy,
                name = "sample-proxy",
                values = mapOf("url" to "https://proxy.example.com", "token" to "sample-token-5678"),
            ),
        )
        val draft = TrackerDraft.fromTracker(original)
            .copy(replacing = setOf("token"))
            .withType(TrackerType.PlainText)
        val tokenField = TrackerType.PlainText.fields.first { field -> field.key == "token" }

        assertTrue(draft.replacing.isEmpty())
        assertFalse(draft.keepsStoredValue(tokenField))
        assertNull(draft.storedValue(tokenField))
        assertFalse(draft.copy(values = mapOf("url" to "https://hooks.example.com")).requestBody.containsKey("token"))
    }

    /**
     * Tracker Type Change Test - Analytics Tracker.
     *
     * Creates a GA4 tracker with a stored secret in the demo.
     *
     * @return DeploymentTracker
     *
     * @private
     * @since 2.3.0
     */
    private suspend fun analyticsTracker(): DeploymentTracker {
        return this.service.createTracker(
            TrackerDraft(
                type = TrackerType.Ga4,
                name = "sample-analytics",
                values = mapOf("measurement_id" to "G-SAMPLE1111", "api_secret" to "sample-secret-9876"),
            ),
        )
    }
}
