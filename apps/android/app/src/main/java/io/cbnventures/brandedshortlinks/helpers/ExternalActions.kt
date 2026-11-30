package io.cbnventures.brandedshortlinks.helpers

import android.content.ActivityNotFoundException
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.widget.Toast
import io.cbnventures.brandedshortlinks.R

/**
 * External Actions.
 *
 * Wraps copying, sharing, and opening links with the platform clipboard,
 * share sheet, and browser, so every screen behaves the same way.
 *
 * @since 2.2.0
 */
public object ExternalActions {
    /**
     * External Actions - Copy Text.
     *
     * Puts the text on the clipboard; Android 13 and newer confirm it
     * themselves, older versions get a short toast with the confirmation
     * (or "Copied" when none is given).
     *
     * @param context - Context.
     * @param text - Text.
     * @param confirmation - Confirmation.
     *
     * @since 2.2.0
     */
    public fun copyText(context: Context, text: String, confirmation: String? = null) {
        val clipboardManager = context.getSystemService(ClipboardManager::class.java)

        if (clipboardManager == null) {
            return
        }

        val clipLabel = context.getString(R.string.app_name)
        val clipData = ClipData.newPlainText(clipLabel, text)

        clipboardManager.setPrimaryClip(clipData)

        if (!CopyFeedbackPolicy.showsOwnConfirmation(Build.VERSION.SDK_INT)) {
            return
        }

        val toastText = confirmation ?: context.getString(R.string.copied_toast)

        Toast.makeText(context, toastText, Toast.LENGTH_SHORT).show()
    }

    /**
     * External Actions - Share Text.
     *
     * Opens the system share sheet with the text as plain content, such as a
     * short link to send to someone.
     *
     * @param context - Context.
     * @param text - Text.
     *
     * @since 2.2.0
     */
    public fun shareText(context: Context, text: String) {
        val sendIntent = Intent(Intent.ACTION_SEND).apply {
            type = "text/plain"
            putExtra(Intent.EXTRA_TEXT, text)
        }
        val chooserIntent = Intent.createChooser(sendIntent, null)

        try {
            context.startActivity(chooserIntent)
        } catch (exception: ActivityNotFoundException) {
            Toast.makeText(context, R.string.open_link_failed, Toast.LENGTH_SHORT).show()
        }
    }

    /**
     * External Actions - Open URL.
     *
     * Opens the address in the default browser, showing a toast when no
     * installed app can handle it.
     *
     * @param context - Context.
     * @param url - URL.
     *
     * @since 2.2.0
     */
    public fun openUrl(context: Context, url: String) {
        val viewUri = Uri.parse(url)
        val viewIntent = Intent(Intent.ACTION_VIEW, viewUri).apply {
            addCategory(Intent.CATEGORY_BROWSABLE)
        }

        try {
            context.startActivity(viewIntent)
        } catch (exception: ActivityNotFoundException) {
            Toast.makeText(context, R.string.open_link_failed, Toast.LENGTH_SHORT).show()
        }
    }
}
