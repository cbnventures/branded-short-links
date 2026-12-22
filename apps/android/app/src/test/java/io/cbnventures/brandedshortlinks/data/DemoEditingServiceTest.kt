package io.cbnventures.brandedshortlinks.data

import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Assert.fail
import org.junit.Test

/**
 * Demo Editing Service Test.
 *
 * Covers the on-device demo editor's Worker-like checks.
 *
 * @since UNRELEASED
 */
public class DemoEditingServiceTest {
    /**
     * Demo Editing Service Test - Today Millis.
     *
     * 2026-12-08T12:00:00Z.
     *
     * @private
     * @since UNRELEASED
     */
    private val todayMillis: Long = 1_796_731_200_000L

    /**
     * Demo Editing Service Test - Service.
     *
     * @private
     * @since UNRELEASED
     */
    private val service: DemoEditingService = DemoEditingService { this.todayMillis }

    /**
     * Demo Editing Service Test - Creates And Updates With ETags.
     *
     * @since UNRELEASED
     */
    @Test
    public fun createsAndUpdatesWithEtags() = runTest {
        val draft = LinkDraft(shortcode = "/new", redirectUrl = "https://example.com/new-page", httpResponse = 301)
        val createdLink = this@DemoEditingServiceTest.service.createLink(draft)
        val linkId = createdLink.databaseId ?: ""
        val createdEtag = createdLink.etag ?: ""
        val updatedLink = this@DemoEditingServiceTest.service.updateLink(linkId, createdEtag, draft.copy(httpResponse = 302))

        assertEquals("https://example.com/new", createdLink.brandedUrl)
        assertEquals(302, updatedLink.httpResponse)
        assertTrue(updatedLink.etag != createdEtag)

        this@DemoEditingServiceTest.expectIssue(EditingIssue.Conflict(EditedItem.Link)) {
            this@DemoEditingServiceTest.service.updateLink(linkId, createdEtag, draft)
        }
    }

    /**
     * Demo Editing Service Test - Rejects Taken And Reserved Shortcodes.
     *
     * @since UNRELEASED
     */
    @Test
    public fun rejectsTakenAndReservedShortcodes() = runTest {
        this@DemoEditingServiceTest.expectIssue(EditingIssue.ShortcodeTaken) {
            this@DemoEditingServiceTest.service.createLink(LinkDraft(shortcode = "/DOCS", redirectUrl = "https://example.com/a"))
        }

        this@DemoEditingServiceTest.expectIssue(EditingIssue.ReservedShortcode) {
            this@DemoEditingServiceTest.service.createLink(LinkDraft(shortcode = "/__BSL/app", redirectUrl = "https://example.com/a"))
        }
    }

    /**
     * Demo Editing Service Test - Keeps The Last Admin.
     *
     * @since UNRELEASED
     */
    @Test
    public fun keepsTheLastAdmin() = runTest {
        this@DemoEditingServiceTest.expectIssue(EditingIssue.LastAdmin) {
            this@DemoEditingServiceTest.service.revokeAccessToken("demo-token-1")
        }

        this@DemoEditingServiceTest.service.revokeAccessToken("demo-token-3")
        this@DemoEditingServiceTest.service.revokeAccessToken("missing-token")

        assertEquals(2, this@DemoEditingServiceTest.service.accessTokens().size)
    }

    /**
     * Demo Editing Service Test - Creates Token With Sample Key.
     *
     * @since UNRELEASED
     */
    @Test
    public fun createsTokenWithSampleKey() = runTest {
        val createdToken = this@DemoEditingServiceTest.service.createAccessToken(AccessTokenDraft(name = "Tablet", role = DeploymentRole.Editor))

        assertEquals("tablet", createdToken.token.name)
        assertEquals(DemoEditingService.SAMPLE_KEY, createdToken.key)
        assertNull(createdToken.token.lastUsedOn)

        this@DemoEditingServiceTest.expectIssue(EditingIssue.NameTaken(EditedItem.AccessToken, "tablet")) {
            this@DemoEditingServiceTest.service.createAccessToken(AccessTokenDraft(name = "tablet"))
        }
    }

    /**
     * Demo Editing Service Test - Tracker Secrets Are Masked.
     *
     * @since UNRELEASED
     */
    @Test
    public fun trackerSecretsAreMasked() = runTest {
        val draft = TrackerDraft(
            type = TrackerType.Ga4,
            name = "sample-analytics",
            values = mapOf("measurement_id" to "G-SAMPLE1111", "api_secret" to "sample-secret-9876"),
        )
        val tracker = this@DemoEditingServiceTest.service.createTracker(draft)

        assertEquals("G-SAMPLE1111", tracker.plainValues["measurement_id"])
        assertEquals(TrackerStoredValue(isSet = true, hint = "…9876"), tracker.storedValues["api_secret"])

        this@DemoEditingServiceTest.expectIssue(EditingIssue.NameTaken(EditedItem.Tracker, "sample-analytics")) {
            this@DemoEditingServiceTest.service.createTracker(draft)
        }
    }

    /**
     * Demo Editing Service Test - Sample Clicks Are Steady.
     *
     * @since UNRELEASED
     */
    @Test
    public fun sampleClicksAreSteady() = runTest {
        val clicks = this@DemoEditingServiceTest.service.clicks("/docs", ClickRange.ThirtyDays)
        val repeatClicks = this@DemoEditingServiceTest.service.clicks("/docs", ClickRange.ThirtyDays)

        assertEquals(30, clicks.buckets.size)
        assertEquals("2026-12-08", clicks.buckets.last().day)
        assertEquals(clicks, repeatClicks)
        assertEquals(clicks.buckets.sumOf { bucket -> bucket.clicks }, clicks.total)

        val emptyClicks = DemoEditingService.sampleClicks("/new", 7, hasClicks = false, todayMillis = this@DemoEditingServiceTest.todayMillis)

        assertEquals(0, emptyClicks.total)
    }

    /**
     * Demo Editing Service Test - Expect Issue.
     *
     * @param issue - Issue.
     * @param block - Block.
     *
     * @private
     * @since UNRELEASED
     */
    private suspend fun expectIssue(issue: EditingIssue, block: suspend () -> Unit) {
        try {
            block()

            fail("Expected $issue.")
        } catch (exception: EditingException) {
            assertEquals(issue, exception.issue)
        }
    }
}
