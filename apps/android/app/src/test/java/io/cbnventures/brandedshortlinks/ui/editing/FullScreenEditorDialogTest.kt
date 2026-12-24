package io.cbnventures.brandedshortlinks.ui.editing

import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Full Screen Editor Dialog Test.
 *
 * Checks the window settings of the full-screen forms.
 *
 * @since 2.3.0
 */
public class FullScreenEditorDialogTest {
    /**
     * Full Screen Editor Dialog Test - Draws behind the bars.
     *
     * The window covers the whole screen, so the screen behind never shows
     * through at the status bar or the gesture bar.
     *
     * @since 2.3.0
     */
    @Test
    public fun drawsBehindTheBars() {
        val properties = fullScreenEditorDialogProperties(dismissOnBackPress = true)

        assertFalse(properties.decorFitsSystemWindows)
    }

    /**
     * Full Screen Editor Dialog Test - Keeps the form's dismiss rules.
     *
     * The form fills the screen width, a tap outside never closes it, and
     * Back closes it only when allowed.
     *
     * @since 2.3.0
     */
    @Test
    public fun keepsTheFormDismissRules() {
        val backAllowedProperties = fullScreenEditorDialogProperties(dismissOnBackPress = true)
        val backBlockedProperties = fullScreenEditorDialogProperties(dismissOnBackPress = false)

        assertFalse(backAllowedProperties.usePlatformDefaultWidth)
        assertFalse(backAllowedProperties.dismissOnClickOutside)
        assertTrue(backAllowedProperties.dismissOnBackPress)
        assertFalse(backBlockedProperties.dismissOnBackPress)
    }

    /**
     * Full Screen Editor Dialog Test - Shades the navigation bar before Android 8.
     *
     * Android 7 only draws white navigation buttons, so the form puts the
     * same dark shade behind them as the main screen.
     *
     * @since 2.3.0
     */
    @Test
    public fun shadesTheNavigationBarBeforeAndroid8() {
        val apiLevels = listOf(24, 25)

        for (apiLevel in apiLevels) {
            assertTrue(usesNavigationBarScrim(apiLevel))
        }
    }

    /**
     * Full Screen Editor Dialog Test - Leaves the navigation bar clear from Android 8.
     *
     * From Android 8 the navigation buttons follow the page, so no shade is
     * needed.
     *
     * @since 2.3.0
     */
    @Test
    public fun leavesTheNavigationBarClearFromAndroid8() {
        val apiLevels = listOf(26, 30, 36)

        for (apiLevel in apiLevels) {
            assertFalse(usesNavigationBarScrim(apiLevel))
        }
    }

    /**
     * Full Screen Editor Dialog Test - Reaches into the notch on Android 9 and 10.
     *
     * Android 9 and 10 don't know the dialog's "always" mode, so the form asks
     * for short-edges mode there, like the main screen does.
     *
     * @since 2.3.0
     */
    @Test
    public fun reachesIntoTheNotchOnAndroid9And10() {
        val apiLevels = listOf(28, 29)

        for (apiLevel in apiLevels) {
            assertTrue(usesShortEdgesCutoutMode(apiLevel))
        }
    }

    /**
     * Full Screen Editor Dialog Test - Keeps the dialog notch setting elsewhere.
     *
     * Android 8 and older have no notch setting, and from Android 11 the dialog's
     * own setting already reaches into the notch.
     *
     * @since 2.3.0
     */
    @Test
    public fun keepsTheDialogNotchSettingElsewhere() {
        val apiLevels = listOf(24, 27, 30, 36)

        for (apiLevel in apiLevels) {
            assertFalse(usesShortEdgesCutoutMode(apiLevel))
        }
    }
}
