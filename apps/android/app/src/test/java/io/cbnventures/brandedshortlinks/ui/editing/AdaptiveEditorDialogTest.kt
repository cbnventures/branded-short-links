package io.cbnventures.brandedshortlinks.ui.editing

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Adaptive Editor Dialog Test.
 *
 * Verifies that editor forms remain full-screen on Compact phones and switch to
 * centered 560dp Material 3 modal cards on Medium and Expanded tablets while
 * preserving unsaved-change protection.
 *
 * @since 2.3.1
 */
public class AdaptiveEditorDialogTest {
    /**
     * Adaptive Editor Dialog Test - Compact phones use full-screen editor mode.
     *
     * @since 2.3.1
     */
    @Test
    public fun compactPhonesUseFullScreenEditorMode() {
        val spec = adaptiveEditorDialogSpec(widthDp = 599, hasChanges = false, isSaving = false)

        assertEquals(EditorDialogMode.FullScreen, spec.mode)
        assertNull(spec.maxWidthDp)
        assertEquals(0, spec.cornerRadiusDp)
        assertFalse(spec.dismissOnClickOutside)
        assertTrue(spec.dismissOnBackPress)
    }

    /**
     * Adaptive Editor Dialog Test - Tablets use centered 560dp modal card.
     *
     * @since 2.3.1
     */
    @Test
    public fun tabletsUseCentered560DpModalCard() {
        val mediumSpec = adaptiveEditorDialogSpec(widthDp = 600, hasChanges = false, isSaving = false)
        val expandedSpec = adaptiveEditorDialogSpec(widthDp = 1280, hasChanges = false, isSaving = false)

        for (spec in listOf(mediumSpec, expandedSpec)) {
            assertEquals(EditorDialogMode.ModalCard, spec.mode)
            assertEquals(560, spec.maxWidthDp)
            assertEquals(28, spec.cornerRadiusDp)
            assertFalse(spec.dismissOnClickOutside)
            assertTrue(spec.dismissOnBackPress)
        }
    }

    /**
     * Adaptive Editor Dialog Test - Blocks Back dismissal while dirty or saving.
     *
     * @since 2.3.1
     */
    @Test
    public fun blocksBackDismissalWhileDirtyOrSaving() {
        val dirtySpec = adaptiveEditorDialogSpec(widthDp = 800, hasChanges = true, isSaving = false)
        val savingSpec = adaptiveEditorDialogSpec(widthDp = 800, hasChanges = false, isSaving = true)

        assertFalse(dirtySpec.dismissOnBackPress)
        assertFalse(dirtySpec.dismissOnClickOutside)
        assertFalse(savingSpec.dismissOnBackPress)
        assertFalse(savingSpec.dismissOnClickOutside)
    }
}
