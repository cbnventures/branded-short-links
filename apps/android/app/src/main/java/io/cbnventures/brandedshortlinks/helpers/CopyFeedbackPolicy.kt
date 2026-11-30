package io.cbnventures.brandedshortlinks.helpers

/**
 * Copy Feedback Policy.
 *
 * Holds the copy feedback rules shared by the list and detail screens: how
 * long the "Copied" state lasts and when the app shows its own toast.
 *
 * @since 2.2.0
 */
public object CopyFeedbackPolicy {
    /**
     * Copy Feedback Policy - Copied Duration Milliseconds.
     *
     * Keeps the copy button in its "Copied" state for one and a half
     * seconds, matching the Apple app.
     *
     * @since 2.2.0
     */
    public const val COPIED_DURATION_MILLISECONDS: Long = 1_500

    /**
     * Copy Feedback Policy - System Preview SDK.
     *
     * Android 13 (API 33) is the first version that shows its own clipboard
     * preview after an app copies text.
     *
     * @since 2.2.0
     */
    public const val SYSTEM_PREVIEW_SDK: Int = 33

    /**
     * Copy Feedback Policy - Shows Own Confirmation.
     *
     * Reports whether the app must confirm a copy itself; on Android 13 and
     * newer the system preview already does, so a toast would double up.
     *
     * @param sdkInt - SDK int.
     *
     * @return Boolean
     *
     * @since 2.2.0
     */
    public fun showsOwnConfirmation(sdkInt: Int): Boolean {
        return sdkInt < SYSTEM_PREVIEW_SDK
    }
}
