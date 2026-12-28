package io.cbnventures.brandedshortlinks.ui.common

import androidx.compose.ui.graphics.Color
import org.junit.Assert.assertEquals
import org.junit.Test

/**
 * Brand FAB Colors Test.
 *
 * Verifies the approved soft brand-lime Extended FAB color tokens for light
 * and dark mode.
 *
 * @since 2.3.1
 */
public class BrandFabColorsTest {
    /**
     * Brand FAB Colors Test - Light mode uses soft brand-lime container and dark green ink.
     *
     * @since 2.3.1
     */
    @Test
    public fun lightModeUsesSoftBrandLimeContainerAndDarkGreenInk() {
        val colors = BrandPalette.fabColors(isDarkTheme = false)

        assertEquals(Color(0xFFD9F3A8), colors.containerColor)
        assertEquals(Color(0xFF1D2E08), colors.contentColor)
    }

    /**
     * Brand FAB Colors Test - Dark mode uses deep olive container and soft brand-lime ink.
     *
     * @since 2.3.1
     */
    @Test
    public fun darkModeUsesDeepOliveContainerAndSoftBrandLimeInk() {
        val colors = BrandPalette.fabColors(isDarkTheme = true)

        assertEquals(Color(0xFF2F4510), colors.containerColor)
        assertEquals(Color(0xFFD9F3A8), colors.contentColor)
    }
}
