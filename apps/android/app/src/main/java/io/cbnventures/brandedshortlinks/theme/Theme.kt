package io.cbnventures.brandedshortlinks.theme

import android.os.Build
import androidx.compose.material3.ColorScheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.material3.dynamicLightColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.platform.LocalContext

/**
 * Dark Color Scheme.
 *
 * Supplies the lime brand palette in dark mode on devices without dynamic
 * color, before Android 12.
 *
 * @private
 * @since 2.2.0
 */
private val DarkColorScheme: ColorScheme = darkColorScheme(
    primary = Lime80,
    secondary = LimeGrey80,
    tertiary = Teal80,
)

/**
 * Light Color Scheme.
 *
 * Supplies the lime brand palette in light mode on devices without dynamic
 * color, before Android 12.
 *
 * @private
 * @since 2.2.0
 */
private val LightColorScheme: ColorScheme = lightColorScheme(
    primary = Lime40,
    secondary = LimeGrey40,
    tertiary = Teal40,
)

/**
 * Branded Short Links Theme.
 *
 * Applies Material 3 with dynamic color where available, in light or dark
 * as decided by the saved appearance rather than the system alone.
 *
 * @param darkTheme - Dark theme.
 * @param dynamicColor - Dynamic color.
 * @param content - Content.
 *
 * @since 2.2.0
 */
@Composable
public fun BrandedShortLinksTheme(
    darkTheme: Boolean,
    dynamicColor: Boolean = true,
    content: @Composable () -> Unit,
) {
    val context = LocalContext.current
    val colorScheme = if (dynamicColor && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
        if (darkTheme) dynamicDarkColorScheme(context) else dynamicLightColorScheme(context)
    } else {
        if (darkTheme) DarkColorScheme else LightColorScheme
    }

    MaterialTheme(colorScheme = withBrandSurfaces(colorScheme, darkTheme), typography = Typography, content = content)
}

/**
 * With Brand Surfaces.
 *
 * In light mode, puts white cards on a light grey page (the page, top bars
 * and sheets take the scheme's container grey; the card containers take
 * its lowest, white), so cards stand out like the Apple app. Dark mode
 * already has cards lighter than the page and stays as it is.
 *
 * @param colorScheme - Color scheme.
 * @param darkTheme - Dark theme.
 *
 * @return ColorScheme
 *
 * @since 2.3.0
 */
public fun withBrandSurfaces(colorScheme: ColorScheme, darkTheme: Boolean): ColorScheme {
    if (darkTheme) {
        return colorScheme
    }

    return colorScheme.copy(
        background = colorScheme.surfaceContainer,
        surface = colorScheme.surfaceContainer,
        surfaceContainerLow = colorScheme.surfaceContainerLowest,
        surfaceContainerHigh = colorScheme.surfaceContainerLowest,
    )
}

/**
 * Uses Light System Bars.
 *
 * Tells whether the status and navigation bars over a page of this color
 * should be light, which draws their icons dark, so the icons stay readable.
 *
 * @param pageColor - Page color.
 *
 * @return Boolean
 *
 * @since 2.3.0
 */
public fun usesLightSystemBars(pageColor: Color): Boolean = pageColor.luminance() > 0.5f
