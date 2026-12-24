package io.cbnventures.brandedshortlinks.theme

import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * System Bars Test.
 *
 * Checks that the status and navigation bar icons stay readable over the
 * page in light and dark mode.
 *
 * @since 2.3.0
 */
public class SystemBarsTest {
    /**
     * System Bars Test - Light page gets light system bars.
     *
     * Light system bars draw dark icons, so they show on the light grey page.
     *
     * @since 2.3.0
     */
    @Test
    public fun lightPageGetsLightSystemBars() {
        val base = lightColorScheme()
        val scheme = withBrandSurfaces(base, darkTheme = false)
        val hasLightSystemBars = usesLightSystemBars(scheme.background)

        assertTrue(hasLightSystemBars)
    }

    /**
     * System Bars Test - Dark page gets dark system bars.
     *
     * Dark system bars draw light icons, so they show on the dark page.
     *
     * @since 2.3.0
     */
    @Test
    public fun darkPageGetsDarkSystemBars() {
        val base = darkColorScheme()
        val scheme = withBrandSurfaces(base, darkTheme = true)
        val hasLightSystemBars = usesLightSystemBars(scheme.background)

        assertFalse(hasLightSystemBars)
    }
}
