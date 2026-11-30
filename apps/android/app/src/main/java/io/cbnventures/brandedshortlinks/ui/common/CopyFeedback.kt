package io.cbnventures.brandedshortlinks.ui.common

import android.content.Context
import android.os.Build
import android.view.HapticFeedbackConstants
import android.view.View
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import io.cbnventures.brandedshortlinks.helpers.CopyFeedbackPolicy
import io.cbnventures.brandedshortlinks.helpers.ExternalActions
import kotlinx.coroutines.delay

/**
 * Copy Feedback State.
 *
 * Remembers which value was copied last so its copy button can show the
 * "Copied" check for a moment, the Android port of the Apple copy feedback
 * store.
 *
 * @since 2.2.0
 */
@Stable
public class CopyFeedbackState {
    /**
     * Copy Feedback State - Copied Value.
     *
     * Holds the value copied in the last moment, or null once the "Copied"
     * state has worn off.
     *
     * @since 2.2.0
     */
    public var copiedValue: String? by mutableStateOf(null)
        private set

    /**
     * Copy Feedback State - Copy Count.
     *
     * Counts copies so a second copy restarts the timer.
     *
     * @since 2.2.0
     */
    public var copyCount: Int by mutableIntStateOf(0)
        private set

    /**
     * Copy Feedback State - Copy.
     *
     * Puts the value on the clipboard, plays the confirm haptic, and starts
     * the "Copied" state; below Android 13 a toast shows the confirmation.
     *
     * @param context - Context.
     * @param view - View.
     * @param value - Value.
     * @param confirmation - Confirmation.
     *
     * @since 2.2.0
     */
    public fun copy(context: Context, view: View, value: String, confirmation: String? = null) {
        ExternalActions.copyText(context, value, confirmation)

        val hapticConstant = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) HapticFeedbackConstants.CONFIRM else HapticFeedbackConstants.LONG_PRESS

        view.performHapticFeedback(hapticConstant)

        this.copiedValue = value
        this.copyCount += 1
    }

    /**
     * Copy Feedback State - Clear.
     *
     * Ends the "Copied" state once the timer runs out.
     *
     * @since 2.2.0
     */
    public fun clear() {
        this.copiedValue = null
    }
}

/**
 * Remember Copy Feedback State.
 *
 * Creates the copy feedback state for a screen and clears it one and a
 * half seconds after the latest copy.
 *
 * @return CopyFeedbackState
 *
 * @since 2.2.0
 */
@Composable
public fun rememberCopyFeedbackState(): CopyFeedbackState {
    val copyFeedbackState = remember { CopyFeedbackState() }
    val copyCount = copyFeedbackState.copyCount

    LaunchedEffect(copyCount) {
        if (copyCount > 0) {
            delay(CopyFeedbackPolicy.COPIED_DURATION_MILLISECONDS)

            copyFeedbackState.clear()
        }
    }

    return copyFeedbackState
}
