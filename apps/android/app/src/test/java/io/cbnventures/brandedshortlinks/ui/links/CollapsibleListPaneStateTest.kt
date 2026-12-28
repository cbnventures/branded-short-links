package io.cbnventures.brandedshortlinks.ui.links

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Collapsible List Pane State Test.
 *
 * Verifies collapse/expand transitions for the tablet Links sidebar across
 * portrait Medium and landscape Expanded layouts, width-class resets, link
 * selection while collapsed, and Back-button handling without traps.
 *
 * @since 2.3.1
 */
public class CollapsibleListPaneStateTest {
    /**
     * Collapsible List Pane State Test - Defaults to expanded two-pane view.
     *
     * @since 2.3.1
     */
    @Test
    public fun defaultsToExpandedTwoPaneView() {
        val state = CollapsibleListPaneState()

        assertFalse(state.isListPaneCollapsed)
        assertTrue(state.isShowingListPane(supportsCollapsibleListPane = true))
        assertFalse(state.isDetailFullWidth(supportsCollapsibleListPane = true))
    }

    /**
     * Collapsible List Pane State Test - Toggles collapse and expand cleanly.
     *
     * Collapsing gives the detail pane full width; toggling again restores
     * both panes.
     *
     * @since 2.3.1
     */
    @Test
    public fun togglesCollapseAndExpandCleanly() {
        val initial = CollapsibleListPaneState()
        val collapsed = initial.toggle(supportsCollapsibleListPane = true)
        val restored = collapsed.toggle(supportsCollapsibleListPane = true)

        assertTrue(collapsed.isListPaneCollapsed)
        assertFalse(collapsed.isShowingListPane(supportsCollapsibleListPane = true))
        assertTrue(collapsed.isDetailFullWidth(supportsCollapsibleListPane = true))

        assertFalse(restored.isListPaneCollapsed)
        assertTrue(restored.isShowingListPane(supportsCollapsibleListPane = true))
        assertFalse(restored.isDetailFullWidth(supportsCollapsibleListPane = true))
    }

    /**
     * Collapsible List Pane State Test - Ignores toggle and resets on Compact width.
     *
     * Compact phones never enter collapsed sidebar state, and shrinking from a
     * collapsed tablet window to Compact resets the state to expanded.
     *
     * @since 2.3.1
     */
    @Test
    public fun ignoresToggleAndResetsOnCompactWidth() {
        val compactToggle = CollapsibleListPaneState().toggle(supportsCollapsibleListPane = false)
        val collapsedOnTablet = CollapsibleListPaneState().toggle(supportsCollapsibleListPane = true)
        val resizedToCompact = collapsedOnTablet.onWidthClassChanged(supportsCollapsibleListPane = false)

        assertFalse(compactToggle.isListPaneCollapsed)
        assertFalse(resizedToCompact.isListPaneCollapsed)
    }

    /**
     * Collapsible List Pane State Test - Preserves collapsed state on link selection.
     *
     * Updating the selected link while collapsed keeps full-width detail active
     * until the user expands the list pane.
     *
     * @since 2.3.1
     */
    @Test
    public fun preservesCollapsedStateOnLinkSelection() {
        val collapsed = CollapsibleListPaneState(isListPaneCollapsed = true)
        val afterSelection = collapsed.onSelectLink(selectedLinkKey = "lnk_2")

        assertTrue(afterSelection.isListPaneCollapsed)
        assertTrue(afterSelection.isDetailFullWidth(supportsCollapsibleListPane = true))
    }

    /**
     * Collapsible List Pane State Test - Back expands once then passes through.
     *
     * Pressing Back while collapsed restores the sidebar; pressing Back again
     * passes through so the user is never trapped in a loop.
     *
     * @since 2.3.1
     */
    @Test
    public fun backExpandsOnceThenPassesThrough() {
        val collapsed = CollapsibleListPaneState(isListPaneCollapsed = true)
        val firstBack = collapsed.onBackPressed(supportsCollapsibleListPane = true)
        val secondBack = firstBack.first.onBackPressed(supportsCollapsibleListPane = true)

        assertFalse(firstBack.first.isListPaneCollapsed)
        assertEquals(CollapsiblePaneBackResult.ExpandListPane, firstBack.second)

        assertFalse(secondBack.first.isListPaneCollapsed)
        assertEquals(CollapsiblePaneBackResult.PassThrough, secondBack.second)
    }
}
