package io.cbnventures.brandedshortlinks.helpers

import io.cbnventures.brandedshortlinks.R
import org.junit.Assert.assertEquals
import org.junit.Test

/**
 * App Version Info Test.
 *
 * Checks the Channel row in Settings.
 *
 * @since 2.3.0
 */
public class AppVersionInfoTest {
    /**
     * App Version Info Test - Channel label.
     *
     * Debug builds say "Debug", except in screenshot scenes, which say
     * "Release" like the Apple app so store screenshots never show "Debug".
     *
     * @since 2.3.0
     */
    @Test
    public fun channelLabel() {
        assertEquals(R.string.channel_debug, AppVersionInfo.channelLabelResource(isDebugBuild = true, isScreenshotScene = false))
        assertEquals(R.string.channel_release, AppVersionInfo.channelLabelResource(isDebugBuild = true, isScreenshotScene = true))
        assertEquals(R.string.channel_release, AppVersionInfo.channelLabelResource(isDebugBuild = false, isScreenshotScene = false))
    }
}
