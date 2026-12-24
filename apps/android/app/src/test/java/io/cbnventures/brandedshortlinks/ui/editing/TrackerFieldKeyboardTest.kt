package io.cbnventures.brandedshortlinks.ui.editing

import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import io.cbnventures.brandedshortlinks.data.TrackerFieldKind
import io.cbnventures.brandedshortlinks.data.TrackerType
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Test

/**
 * Tracker Field Keyboard Test.
 *
 * Checks which keyboard each tracker field asks for, so keyboard apps don't
 * learn or suggest what was typed in a secret field.
 *
 * @since 2.3.0
 */
public class TrackerFieldKeyboardTest {
    /**
     * Tracker Field Keyboard Test - Secret Fields Ask For A Password Keyboard.
     *
     * Every secret field, such as an API secret or a token, tells the
     * keyboard it holds a password with autocorrect off, like the Access Key field,
     * so keyboard apps don't learn or suggest what was typed.
     *
     * @since 2.3.0
     */
    @Test
    public fun secretFieldsAskForAPasswordKeyboard() {
        val trackerFields = TrackerType.entries.flatMap { trackerType -> trackerType.fields }
        val secretFields = trackerFields.filter { trackerField -> trackerField.kind == TrackerFieldKind.Secret }

        assertFalse(secretFields.isEmpty())

        for (secretField in secretFields) {
            val keyboardOptions = trackerFieldKeyboardOptions(secretField)

            assertEquals(KeyboardType.Password, keyboardOptions.keyboardType)
            assertEquals(false, keyboardOptions.autoCorrectEnabled)
            assertEquals(KeyboardCapitalization.None, keyboardOptions.capitalization)
        }
    }

    /**
     * Tracker Field Keyboard Test - Other Fields Keep The Default Keyboard.
     *
     * Plain and URL fields, such as a Measurement ID or a Server URL, keep the
     * default keyboard, so only secret fields turn autocorrect off.
     *
     * @since 2.3.0
     */
    @Test
    public fun otherFieldsKeepTheDefaultKeyboard() {
        val trackerFields = TrackerType.entries.flatMap { trackerType -> trackerType.fields }
        val otherFields = trackerFields.filter { trackerField -> trackerField.kind != TrackerFieldKind.Secret }

        assertFalse(otherFields.isEmpty())

        for (otherField in otherFields) {
            assertEquals(KeyboardOptions.Default, trackerFieldKeyboardOptions(otherField))
        }
    }
}
