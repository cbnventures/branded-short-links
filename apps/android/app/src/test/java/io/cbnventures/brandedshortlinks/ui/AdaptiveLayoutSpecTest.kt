package io.cbnventures.brandedshortlinks.ui

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Adaptive Layout Spec Test.
 *
 * Verifies the window-width breakpoints and pane rules across Compact phones,
 * Medium portrait tablets, Expanded landscape tablets, and Large displays.
 *
 * @since 2.3.1
 */
public class AdaptiveLayoutSpecTest {
    /**
     * Adaptive Layout Spec Test - Compact phones stay single-pane.
     *
     * Widths below 600dp keep phone single-pane navigation, full-screen editor
     * dialogs, and bottom-sheet Worker switching.
     *
     * @since 2.3.1
     */
    @Test
    public fun compactPhonesStaySinglePane() {
        val spec = AdaptiveLayoutSpec.fromWidthDp(599)

        assertEquals(AdaptiveWidthClass.Compact, spec.widthClass)
        assertFalse(spec.usesTwoPaneLinks)
        assertFalse(spec.supportsCollapsibleListPane)
        assertFalse(spec.usesTwoPaneSettings)
        assertFalse(spec.usesModalEditorDialog)
        assertFalse(spec.usesAnchoredWorkerMenu)
        assertEquals(0, spec.linksListPaneWidthDp)
        assertEquals(0, spec.settingsListPaneWidthDp)
        assertEquals(640, spec.detailMaxContentWidthDp)
    }

    /**
     * Adaptive Layout Spec Test - Medium portrait tablets use collapsible two-pane Links.
     *
     * Widths from 600dp to 839dp show two-pane Links and Detail with a collapsible
     * list pane (320dp below 720dp, widening to 360dp on 720dp–839dp portrait
     * tablets so domains, search prompts, and links breathe cleanly), centered
     * 560dp modal editor dialogs, anchored Worker switching, and single-pane Settings.
     *
     * @since 2.3.1
     */
    @Test
    public fun mediumPortraitTabletsUseCollapsibleTwoPaneLinks() {
        val narrowMediumSpecs = listOf(
            AdaptiveLayoutSpec.fromWidthDp(600),
            AdaptiveLayoutSpec.fromWidthDp(719),
        )
        val portraitTabletSpecs = listOf(
            AdaptiveLayoutSpec.fromWidthDp(720),
            AdaptiveLayoutSpec.fromWidthDp(800),
            AdaptiveLayoutSpec.fromWidthDp(839),
        )

        for (spec in narrowMediumSpecs + portraitTabletSpecs) {
            assertEquals(AdaptiveWidthClass.Medium, spec.widthClass)
            assertTrue(spec.usesTwoPaneLinks)
            assertTrue(spec.supportsCollapsibleListPane)
            assertFalse(spec.usesTwoPaneSettings)
            assertTrue(spec.usesModalEditorDialog)
            assertTrue(spec.usesAnchoredWorkerMenu)
            assertEquals(0, spec.settingsListPaneWidthDp)
            assertEquals(560, spec.editorDialogMaxWidthDp)
            assertEquals(640, spec.settingsContentMaxWidthDp)
        }

        for (spec in narrowMediumSpecs) {
            assertEquals(320, spec.linksListPaneWidthDp)
        }

        for (spec in portraitTabletSpecs) {
            assertEquals(360, spec.linksListPaneWidthDp)
        }
    }

    /**
     * Adaptive Layout Spec Test - Expanded landscape tablets use two-pane Links and Settings.
     *
     * Widths from 840dp to 1199dp enable both collapsible two-pane Links and
     * two-pane Android System Settings with a 380dp list pane.
     *
     * @since 2.3.1
     */
    @Test
    public fun expandedLandscapeTabletsUseTwoPaneLinksAndSettings() {
        val minExpanded = AdaptiveLayoutSpec.fromWidthDp(840)
        val maxExpanded = AdaptiveLayoutSpec.fromWidthDp(1199)

        for (spec in listOf(minExpanded, maxExpanded)) {
            assertEquals(AdaptiveWidthClass.Expanded, spec.widthClass)
            assertTrue(spec.usesTwoPaneLinks)
            assertTrue(spec.supportsCollapsibleListPane)
            assertTrue(spec.usesTwoPaneSettings)
            assertTrue(spec.usesModalEditorDialog)
            assertTrue(spec.usesAnchoredWorkerMenu)
            assertEquals(380, spec.linksListPaneWidthDp)
            assertEquals(380, spec.settingsListPaneWidthDp)
            assertEquals(560, spec.detailMaxContentWidthDp)
            assertEquals(640, spec.settingsContentMaxWidthDp)
        }
    }

    /**
     * Adaptive Layout Spec Test - Large landscape tablets use a 400dp list pane.
     *
     * Widths from 1200dp upward (such as 1280x800dp 10-inch landscape tablets)
     * widen the list pane to 400dp for both Links and Settings.
     *
     * @since 2.3.1
     */
    @Test
    public fun largeLandscapeTabletsUse400DpListPane() {
        val spec = AdaptiveLayoutSpec.fromWidthDp(1280)

        assertEquals(AdaptiveWidthClass.Large, spec.widthClass)
        assertTrue(spec.usesTwoPaneLinks)
        assertTrue(spec.supportsCollapsibleListPane)
        assertTrue(spec.usesTwoPaneSettings)
        assertTrue(spec.usesModalEditorDialog)
        assertTrue(spec.usesAnchoredWorkerMenu)
        assertEquals(400, spec.linksListPaneWidthDp)
        assertEquals(400, spec.settingsListPaneWidthDp)
        assertEquals(560, spec.detailMaxContentWidthDp)
        assertEquals(640, spec.settingsContentMaxWidthDp)
    }
}
