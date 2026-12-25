package io.cbnventures.brandedshortlinks.data

import org.junit.Assert.assertEquals
import org.junit.Test

/**
 * Tracker Type Title Test.
 *
 * Covers the type names on the Trackers screen and in the editor: they read
 * like the services' own names, without the CLI's type code in brackets.
 *
 * @since 2.3.0
 */
public class TrackerTypeTitleTest {
    /**
     * Tracker Type Title Test - Names Without Codes.
     *
     * Every type's name leaves out its code, such as "Google Analytics 4"
     * instead of "Google Analytics 4 (ga4)".
     *
     * @since 2.3.0
     */
    @Test
    public fun namesWithoutCodes() {
        assertEquals(
            listOf("Google Analytics 4", "Facebook Pixel", "ntfy", "Reverse Proxy for ntfy", "Plain Text", "PostHog"),
            TrackerType.entries.map { trackerType -> trackerType.title },
        )
    }

    /**
     * Tracker Type Title Test - Stored Trackers Use The Same Names.
     *
     * A stored tracker's type shows the same name, and a type this build
     * doesn't know shows its code.
     *
     * @since 2.3.0
     */
    @Test
    public fun storedTrackersUseTheSameNames() {
        assertEquals("Google Analytics 4", TrackerType.titleForRawType("ga4"))
        assertEquals("Reverse Proxy for ntfy", TrackerType.titleForRawType("ntfy-reverse-proxy"))
        assertEquals("matomo", TrackerType.titleForRawType("matomo"))
    }
}
