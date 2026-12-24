package io.cbnventures.brandedshortlinks.ui.editing

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Open Editor Test.
 *
 * Checks that an open form, its unsaved draft and whether Save was tapped
 * stay in memory until the form closes.
 *
 * @since 2.3.0
 */
public class OpenEditorTest {
    /**
     * Open Editor Test - Keeps The Draft While Open.
     *
     * What the person typed and whether they tapped Save stay with the open
     * form, so a configuration change brings both back.
     *
     * @since 2.3.0
     */
    @Test
    public fun keepsTheDraftWhileOpen() {
        val editor = OpenEditor<String, String>()

        editor.open("Edit Link")
        editor.keep(draft = "/github", hasTriedSaving = true)

        assertEquals("Edit Link", editor.target.value)
        assertEquals("/github", editor.keptDraft)
        assertTrue(editor.hasTriedSaving)
    }

    /**
     * Open Editor Test - Closing Drops The Form And Its Draft.
     *
     * Once the form closes, nothing typed in it is kept, so the next form
     * starts clean.
     *
     * @since 2.3.0
     */
    @Test
    public fun closingDropsTheFormAndItsDraft() {
        val editor = OpenEditor<String, String>()

        editor.open("Edit Link")
        editor.keep(draft = "/github", hasTriedSaving = true)
        editor.close()

        assertNull(editor.target.value)
        assertNull(editor.keptDraft)
        assertFalse(editor.hasTriedSaving)
    }

    /**
     * Open Editor Test - Opening Another Form Starts Fresh.
     *
     * A draft or a tapped Save from one form never carries over into the
     * next form that opens.
     *
     * @since 2.3.0
     */
    @Test
    public fun openingAnotherFormStartsFresh() {
        val editor = OpenEditor<String, String>()

        editor.open("Edit Link")
        editor.keep(draft = "/github", hasTriedSaving = true)
        editor.open("New Link")

        assertEquals("New Link", editor.target.value)
        assertNull(editor.keptDraft)
        assertFalse(editor.hasTriedSaving)
    }

    /**
     * Open Editor Test - Opening The Open Form Again Keeps Its Draft.
     *
     * Opening the form that is already open changes nothing, so what was
     * typed in it stays.
     *
     * @since 2.3.0
     */
    @Test
    public fun openingTheOpenFormAgainKeepsItsDraft() {
        val editor = OpenEditor<String, String>()

        editor.open("Edit Link")
        editor.keep(draft = "/github", hasTriedSaving = true)
        editor.open("Edit Link")

        assertEquals("Edit Link", editor.target.value)
        assertEquals("/github", editor.keptDraft)
        assertTrue(editor.hasTriedSaving)
    }

    /**
     * Open Editor Test - Ignores A Draft While Closed.
     *
     * A draft only exists for an open form, so nothing is kept when no form
     * is open.
     *
     * @since 2.3.0
     */
    @Test
    public fun ignoresADraftWhileClosed() {
        val editor = OpenEditor<String, String>()

        editor.keep(draft = "/github", hasTriedSaving = true)

        assertNull(editor.target.value)
        assertNull(editor.keptDraft)
        assertFalse(editor.hasTriedSaving)
    }

    /**
     * Open Editor Test - Leaving For A Configuration Change Keeps The Form.
     *
     * A configuration change rebuilds the screen, so the form and its draft
     * stay for the rebuilt screen to show again.
     *
     * @since 2.3.0
     */
    @Test
    public fun leavingForAConfigurationChangeKeepsTheForm() {
        val editor = OpenEditor<String, String>()

        editor.open("Edit Tracker")
        editor.keep(draft = "website-analytics", hasTriedSaving = true)
        editor.leave(isChangingConfigurations = true)

        assertEquals("Edit Tracker", editor.target.value)
        assertEquals("website-analytics", editor.keptDraft)
        assertTrue(editor.hasTriedSaving)
    }

    /**
     * Open Editor Test - Leaving For Good Closes The Form.
     *
     * When the form goes away for good, such as when its screen closes
     * behind it, nothing typed in it stays in memory or opens again later.
     *
     * @since 2.3.0
     */
    @Test
    public fun leavingForGoodClosesTheForm() {
        val editor = OpenEditor<String, String>()

        editor.open("Edit Tracker")
        editor.keep(draft = "website-analytics", hasTriedSaving = true)
        editor.leave(isChangingConfigurations = false)

        assertNull(editor.target.value)
        assertNull(editor.keptDraft)
        assertFalse(editor.hasTriedSaving)
    }
}
