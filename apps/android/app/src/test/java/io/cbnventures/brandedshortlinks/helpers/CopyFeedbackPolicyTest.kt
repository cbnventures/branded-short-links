package io.cbnventures.brandedshortlinks.helpers

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Copy Feedback Policy Test.
 *
 * Checks when the app confirms a copy itself and how long the "Copied"
 * state lasts.
 *
 * @since 2.2.0
 */
public class CopyFeedbackPolicyTest {
    /**
     * Copy Feedback Policy Test - Own Confirmation Below Android 13.
     *
     * Android 12L and older get a toast; Android 13 and newer rely on the
     * system clipboard preview.
     *
     * @since 2.2.0
     */
    @Test
    public fun ownConfirmationBelowAndroid13() {
        assertTrue(CopyFeedbackPolicy.showsOwnConfirmation(24))
        assertTrue(CopyFeedbackPolicy.showsOwnConfirmation(32))
        assertFalse(CopyFeedbackPolicy.showsOwnConfirmation(33))
        assertFalse(CopyFeedbackPolicy.showsOwnConfirmation(36))
    }

    /**
     * Copy Feedback Policy Test - Copied State Lasts One And A Half Seconds.
     *
     * Matches the Apple copy feedback timing.
     *
     * @since 2.2.0
     */
    @Test
    public fun copiedStateLastsOneAndAHalfSeconds() {
        assertEquals(1_500L, CopyFeedbackPolicy.COPIED_DURATION_MILLISECONDS)
    }
}
