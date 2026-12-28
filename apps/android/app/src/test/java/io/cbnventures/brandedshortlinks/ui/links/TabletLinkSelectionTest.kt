package io.cbnventures.brandedshortlinks.ui.links

import io.cbnventures.brandedshortlinks.data.DeploymentLink
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Tablet Link Selection Test.
 *
 * Verifies initial auto-selection, selection preservation, deletion fallback,
 * search behavior, empty-list placeholder handling, and Back-button safety in
 * two-pane Links mode.
 *
 * @since 2.3.1
 */
public class TabletLinkSelectionTest {
    /**
     * Tablet Link Selection Test - Sample Links.
     *
     * @private
     * @since 2.3.1
     */
    private val sampleLinks: List<DeploymentLink> = listOf(
        DeploymentLink(
            shortcode = "/blog",
            httpResponse = 302,
            redirectUrl = "https://blog.example.org/",
            brandedUrl = "https://example.com/blog",
            databaseId = "lnk_1",
            etag = "e1",
        ),
        DeploymentLink(
            shortcode = "/github",
            httpResponse = 301,
            redirectUrl = "https://code.example.net/sample-studio",
            brandedUrl = "https://example.com/github",
            databaseId = "lnk_2",
            etag = "e2",
        ),
        DeploymentLink(
            shortcode = "/press",
            httpResponse = 303,
            redirectUrl = "https://press.example.org/kit",
            brandedUrl = "https://example.com/press",
            databaseId = "lnk_3",
            etag = "e3",
        ),
    )

    /**
     * Tablet Link Selection Test - Empty list shows placeholder.
     *
     * @since 2.3.1
     */
    @Test
    public fun emptyListShowsPlaceholder() {
        val selectedKey = TabletLinkSelection.resolveSelectedLinkKey(
            visibleLinks = emptyList(),
            currentSelectedKey = null,
            hasActiveSearch = false,
            allLinks = emptyList(),
        )

        assertNull(selectedKey)
    }

    /**
     * Tablet Link Selection Test - Non-empty list auto-selects first link.
     *
     * @since 2.3.1
     */
    @Test
    public fun nonEmptyListAutoSelectsFirstLink() {
        val selectedKey = TabletLinkSelection.resolveSelectedLinkKey(
            visibleLinks = this.sampleLinks,
            currentSelectedKey = null,
            hasActiveSearch = false,
            allLinks = this.sampleLinks,
        )

        assertEquals("lnk_1", selectedKey)
    }

    /**
     * Tablet Link Selection Test - Preserves existing selection when still visible.
     *
     * @since 2.3.1
     */
    @Test
    public fun preservesExistingSelectionWhenStillVisible() {
        val selectedKey = TabletLinkSelection.resolveSelectedLinkKey(
            visibleLinks = this.sampleLinks,
            currentSelectedKey = "lnk_2",
            hasActiveSearch = false,
            allLinks = this.sampleLinks,
        )

        assertEquals("lnk_2", selectedKey)
    }

    /**
     * Tablet Link Selection Test - Deleted selected link falls back to first visible link.
     *
     * @since 2.3.1
     */
    @Test
    public fun deletedSelectedLinkFallsBackToFirstVisibleLink() {
        val remainingLinks = this.sampleLinks.filter { link -> link.listKey != "lnk_2" }
        val selectedKey = TabletLinkSelection.resolveSelectedLinkKey(
            visibleLinks = remainingLinks,
            currentSelectedKey = "lnk_2",
            hasActiveSearch = false,
            allLinks = remainingLinks,
        )

        assertEquals("lnk_1", selectedKey)
    }

    /**
     * Tablet Link Selection Test - Zero-match search keeps previous selection.
     *
     * Matches iPad behavior so typing a query with zero hits does not flash an
     * empty detail pane while the user is still typing.
     *
     * @since 2.3.1
     */
    @Test
    public fun zeroMatchSearchKeepsPreviousSelection() {
        val selectedKey = TabletLinkSelection.resolveSelectedLinkKey(
            visibleLinks = emptyList(),
            currentSelectedKey = "lnk_2",
            hasActiveSearch = true,
            allLinks = this.sampleLinks,
        )

        assertEquals("lnk_2", selectedKey)
    }

    /**
     * Tablet Link Selection Test - Auto-selection does not push a synthetic detail key in two-pane mode.
     *
     * Keeping the back stack at LinksKey avoids trapping the hardware Back
     * button on launch, while Compact phones still push LinkDetailKey.
     *
     * @since 2.3.1
     */
    @Test
    public fun autoSelectionDoesNotPushSyntheticDetailKeyInTwoPaneMode() {
        assertFalse(TabletLinkSelection.shouldPushDetailKey(usesTwoPaneLinks = true))
        assertTrue(TabletLinkSelection.shouldPushDetailKey(usesTwoPaneLinks = false))
    }

    /**
     * Tablet Link Selection Test - Deleting selected link while collapsed reconciles visible links.
     *
     * When the list pane is collapsed and out of composition, deleting the
     * selected link drops it from the reconciled visible list and falls back
     * to the next surviving link cleanly.
     *
     * @since 2.3.1
     */
    @Test
    public fun deletingSelectedLinkWhileCollapsedReconcilesVisibleLinks() {
        val remainingLinks = this.sampleLinks.filter { link -> link.listKey != "lnk_2" }
        val reconciledWithSearch = TabletLinkSelection.reconcileVisibleLinks(
            allLinks = remainingLinks,
            cachedVisibleLinks = listOf(this.sampleLinks[1], this.sampleLinks[2]),
            isListPaneCollapsed = true,
            hasActiveSearch = true,
        )
        val fallbackKey = TabletLinkSelection.resolveSelectedLinkKey(
            visibleLinks = reconciledWithSearch,
            currentSelectedKey = "lnk_2",
            hasActiveSearch = true,
            allLinks = remainingLinks,
        )

        assertEquals(listOf(this.sampleLinks[2]), reconciledWithSearch)
        assertEquals("lnk_3", fallbackKey)
    }

    /**
     * Tablet Link Selection Test - Reconciling without search always uses live links.
     *
     * @since 2.3.1
     */
    @Test
    public fun reconcilingWithoutSearchAlwaysUsesLiveLinks() {
        val remainingLinks = this.sampleLinks.take(1)
        val reconciled = TabletLinkSelection.reconcileVisibleLinks(
            allLinks = remainingLinks,
            cachedVisibleLinks = this.sampleLinks,
            isListPaneCollapsed = true,
            hasActiveSearch = false,
        )

        assertEquals(remainingLinks, reconciled)
    }
}
