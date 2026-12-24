package io.cbnventures.brandedshortlinks.ui.editing

import java.util.Locale
import java.util.TimeZone
import org.junit.Assert.assertEquals
import org.junit.Test

/**
 * Access Token Usage Test.
 *
 * Checks the line under each access token.
 *
 * @since 2.3.0
 */
public class AccessTokenUsageTest {
    /**
     * Access Token Usage Test - This device keeps last used.
     *
     * The token in use is marked "This device" and still shows when it was
     * last used, like every other token.
     *
     * @since 2.3.0
     */
    @Test
    public fun thisDeviceKeepsLastUsed() {
        assertEquals(
            "Admin · This device · Last used Dec 24",
            accessTokenSupportingText(roleLabel = "Admin", thisDeviceLabel = "This device", usageLabel = "Last used Dec 24"),
        )
        assertEquals(
            "Editor · Never used",
            accessTokenSupportingText(roleLabel = "Editor", thisDeviceLabel = null, usageLabel = "Never used"),
        )
    }

    /**
     * Access Token Usage Test - Short day.
     *
     * The last-used day reads like the Apple app ("Dec 24", no year) and
     * stays on the Worker's UTC day in any time zone.
     *
     * @since 2.3.0
     */
    @Test
    public fun shortDay() {
        val originalTimeZone = TimeZone.getDefault()

        try {
            TimeZone.setDefault(TimeZone.getTimeZone("America/Los_Angeles"))

            assertEquals("Dec 24", accessTokenLastUsedDay("2026-12-24", Locale.US, "MMM d"))
            assertEquals(null, accessTokenLastUsedDay(null, Locale.US, "MMM d"))
            assertEquals(null, accessTokenLastUsedDay("not-a-day", Locale.US, "MMM d"))
        } finally {
            TimeZone.setDefault(originalTimeZone)
        }
    }
}
