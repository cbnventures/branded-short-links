package io.cbnventures.brandedshortlinks.data

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Link Edit Base Test.
 *
 * Covers which version a link form saves against: the one it opened
 * with, moved forward once per conflict that has been shown.
 *
 * @since UNRELEASED
 */
public class LinkEditBaseTest {
    /**
     * Link Edit Base Test - Adopts The Latest Once Per Conflict.
     *
     * After a 412 the form moves to the version the refresh brought, then
     * holds it: a second remote change while the conflict text still shows
     * must answer another 412, not be overwritten.
     *
     * @since UNRELEASED
     */
    @Test
    public fun adoptsTheLatestOncePerConflict() {
        val opened = LinkEditBase(link = sampleLink("e1"))

        assertEquals(opened, opened.adoptLatest(sampleLink("e2")))

        val adopted = opened.conflictShown().adoptLatest(sampleLink("e2"))

        assertEquals("e2", baseEtag(adopted))
        assertFalse(adopted.isAdoptingLatest)

        val afterLaterRefresh = adopted.adoptLatest(sampleLink("e3"))

        assertEquals("e2", baseEtag(afterLaterRefresh))
        assertEquals(LinkSaveTarget.Update(sampleLink("e2")), afterLaterRefresh.saveTarget(sampleLink("e3")))

        val secondConflict = afterLaterRefresh.conflictShown().adoptLatest(sampleLink("e3"))

        assertEquals("e3", baseEtag(secondConflict))
    }

    /**
     * Link Edit Base Test - Waits While The Link Is Missing.
     *
     * A conflict whose refresh no longer has the link keeps the base and
     * keeps waiting, and saving reports the link as deleted.
     *
     * @since UNRELEASED
     */
    @Test
    public fun waitsWhileTheLinkIsMissing() {
        val waiting = LinkEditBase(link = sampleLink("e1")).conflictShown().adoptLatest(null)

        assertEquals("e1", baseEtag(waiting))
        assertTrue(waiting.isAdoptingLatest)
        assertEquals(LinkSaveTarget.Removed, waiting.saveTarget(null))
        assertEquals(LinkSaveTarget.Add, LinkEditBase(link = null).saveTarget(null))
    }

    /**
     * Link Edit Base Test - Base ETag.
     *
     * @param editBase - Edit base.
     *
     * @return String?
     *
     * @private
     * @since UNRELEASED
     */
    private fun baseEtag(editBase: LinkEditBase): String? {
        val link = editBase.link

        return if (link == null) null else link.etag
    }

    /**
     * Link Edit Base Test - Sample Link.
     *
     * @param etag - ETag.
     *
     * @return DeploymentLink
     *
     * @private
     * @since UNRELEASED
     */
    private fun sampleLink(etag: String): DeploymentLink {
        return DeploymentLink(
            shortcode = "/docs",
            httpResponse = 302,
            redirectUrl = "https://example.com/docs-home",
            brandedUrl = "https://example.com/docs",
            databaseId = "lnk_1",
            etag = etag,
        )
    }
}
