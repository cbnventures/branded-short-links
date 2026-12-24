package io.cbnventures.brandedshortlinks.theme

import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.ui.graphics.luminance
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Theme Surfaces Test.
 *
 * Checks the page and card colours.
 *
 * @since 2.3.0
 */
public class ThemeSurfacesTest {
    /**
     * Theme Surfaces Test - Light cards are lighter than the page.
     *
     * In light mode, cards are white on a light grey page, like the Apple
     * app, instead of grey cards on a white page.
     *
     * @since 2.3.0
     */
    @Test
    public fun lightCardsAreLighterThanThePage() {
        val base = lightColorScheme()
        val scheme = withBrandSurfaces(base, darkTheme = false)

        assertEquals(base.surfaceContainer, scheme.background)
        assertEquals(base.surfaceContainer, scheme.surface)
        assertEquals(base.surfaceContainerLowest, scheme.surfaceContainerLow)
        assertEquals(base.surfaceContainerLowest, scheme.surfaceContainerHigh)
        assertTrue(scheme.surfaceContainerHigh.luminance() > scheme.background.luminance())
    }

    /**
     * Theme Surfaces Test - Dark scheme is unchanged.
     *
     * Dark cards are already lighter than the page.
     *
     * @since 2.3.0
     */
    @Test
    public fun darkSchemeIsUnchanged() {
        val base = darkColorScheme()

        assertEquals(base, withBrandSurfaces(base, darkTheme = true))
    }
}
