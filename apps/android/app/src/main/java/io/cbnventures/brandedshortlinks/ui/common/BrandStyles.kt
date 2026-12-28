package io.cbnventures.brandedshortlinks.ui.common

import androidx.annotation.DrawableRes
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.requiredSize
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SwitchColors
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.ReadOnlyComposable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import io.cbnventures.brandedshortlinks.R

/**
 * Brand Palette.
 *
 * Holds the Branded Short Links colors shared with the Apple app: the lime
 * brand, the dark ink on lime, and the adaptive dark-lime accent.
 *
 * @since 2.2.0
 */
public object BrandPalette {
    /**
     * Brand Palette - Lime.
     *
     * The brand lime (#84CC16) used for the mark tile, glow, and primary
     * button.
     *
     * @since 2.2.0
     */
    public val lime: Color = Color(0xFF84CC16)

    /**
     * Brand Palette - Ink.
     *
     * The near-black green (#0F1A04) drawn on lime so primary buttons stay
     * readable.
     *
     * @since 2.2.0
     */
    public val ink: Color = Color(0xFF0F1A04)

    /**
     * Brand Palette - Tonal Fill.
     *
     * Lime at 16 percent opacity, behind pills, tonal buttons, and status
     * chips.
     *
     * @since 2.2.0
     */
    public val tonalFill: Color = Color(0xFF84CC16).copy(alpha = 0.16f)

    /**
     * Brand Palette - Accent Light.
     *
     * The dark lime (#4D7C0F) used for accent text and icons in light mode.
     *
     * @private
     * @since 2.2.0
     */
    private val accentLight: Color = Color(0xFF4D7C0F)

    /**
     * Brand Palette - Accent Dark.
     *
     * The bright lime (#B5E86A) used for accent text and icons in dark mode.
     *
     * @private
     * @since 2.2.0
     */
    private val accentDark: Color = Color(0xFFB5E86A)

    /**
     * Brand Palette - Accent.
     *
     * Picks the accent for the theme in use, judged from the page color so
     * it follows the in-app appearance setting.
     *
     * @since 2.2.0
     */
    public val accent: Color
        @Composable
        @ReadOnlyComposable
        get() {
            val isDarkPage = MaterialTheme.colorScheme.background.luminance() < 0.5f

            return if (isDarkPage) this.accentDark else this.accentLight
        }

    /**
     * Brand Palette - Amber Fill.
     *
     * Amber (#F59E0B) at 14 percent opacity, behind temporary redirect
     * badges and the refresh issue card.
     *
     * @since 2.2.0
     */
    public val amberFill: Color = Color(0xFFF59E0B).copy(alpha = 0.14f)

    /**
     * Brand Palette - Amber Light.
     *
     * The deep amber (#B45309) used for warning text and icons in light
     * mode.
     *
     * @private
     * @since 2.2.0
     */
    private val amberLight: Color = Color(0xFFB45309)

    /**
     * Brand Palette - Amber Dark.
     *
     * The soft amber (#F5C26B) used for warning text and icons in dark mode.
     *
     * @private
     * @since 2.2.0
     */
    private val amberDark: Color = Color(0xFFF5C26B)

    /**
     * Brand Palette - Amber.
     *
     * Picks the amber for the theme in use, marking temporary redirects and
     * refresh failures.
     *
     * @since 2.2.0
     */
    public val amber: Color
        @Composable
        @ReadOnlyComposable
        get() {
            val isDarkPage = MaterialTheme.colorScheme.background.luminance() < 0.5f

            return if (isDarkPage) this.amberDark else this.amberLight
        }

    /**
     * Brand Palette - Selected Row Fill Light.
     *
     * Soft brand-lime highlight for the active row in two-pane tablet lists.
     *
     * @private
     * @since 2.3.1
     */
    private val selectedRowFillLight: Color = Color(0xFFE4F4C8)

    /**
     * Brand Palette - Selected Row Fill Dark.
     *
     * Deep olive highlight for the active row in dark-mode two-pane lists.
     *
     * @private
     * @since 2.3.1
     */
    private val selectedRowFillDark: Color = Color(0xFF2B400E)

    /**
     * Brand Palette - Selected Row Fill.
     *
     * Picks the soft brand-lime selection fill for the current theme.
     *
     * @since 2.3.1
     */
    public val selectedRowFill: Color
        @Composable
        @ReadOnlyComposable
        get() {
            val isDarkPage = MaterialTheme.colorScheme.background.luminance() < 0.5f

            return if (isDarkPage) this.selectedRowFillDark else this.selectedRowFillLight
        }

    /**
     * Brand Palette - FAB Colors.
     *
     * Returns the soft brand-lime container and content colors for Extended
     * FABs so primary creation actions match the brand instead of wallpaper
     * dynamic colors.
     *
     * @param isDarkTheme - Is dark theme.
     *
     * @return BrandFabColors
     *
     * @since 2.3.1
     */
    public fun fabColors(isDarkTheme: Boolean): BrandFabColors {
        if (isDarkTheme) {
            return BrandFabColors(
                containerColor = Color(0xFF2F4510),
                contentColor = Color(0xFFD9F3A8),
            )
        }

        return BrandFabColors(
            containerColor = Color(0xFFD9F3A8),
            contentColor = Color(0xFF1D2E08),
        )
    }
}

/**
 * Brand FAB Colors.
 *
 * Pairs the container and content colors for a brand-lime Extended FAB.
 *
 * @param containerColor - Container color.
 * @param contentColor - Content color.
 *
 * @since 2.3.1
 */
public data class BrandFabColors(
    public val containerColor: Color,
    public val contentColor: Color,
)

/**
 * Brand Surfaces.
 *
 * Maps the Apple grouped page and card backgrounds to Material roles that
 * keep cards visible in both light and dark mode.
 *
 * @since 2.2.0
 */
public object BrandSurfaces {
    /**
     * Brand Surfaces - Page Background.
     *
     * The screen background behind the flow, matching the activity window.
     *
     * @since 2.2.0
     */
    public val pageBackground: Color
        @Composable
        @ReadOnlyComposable
        get() = MaterialTheme.colorScheme.background

    /**
     * Brand Surfaces - Card Background.
     *
     * The raised fill for fields, summary rows, and preview rows.
     *
     * @since 2.2.0
     */
    public val cardBackground: Color
        @Composable
        @ReadOnlyComposable
        get() = MaterialTheme.colorScheme.surfaceContainerHigh
}

/**
 * Brand Mark.
 *
 * Draws the link mark on a lime rounded tile with a soft lime shadow,
 * hidden from TalkBack because it is decorative.
 *
 * @param size - Size.
 * @param modifier - Modifier.
 *
 * @since 2.2.0
 */
@Composable
public fun BrandMark(size: Dp, modifier: Modifier = Modifier) {
    val tileShape = RoundedCornerShape(size / 4)

    Box(
        modifier = modifier
            .size(size)
            .shadow(
                elevation = 16.dp,
                shape = tileShape,
                ambientColor = BrandPalette.lime.copy(alpha = 0.35f),
                spotColor = BrandPalette.lime.copy(alpha = 0.35f),
            )
            .clip(tileShape)
            .background(BrandPalette.lime)
            .clearAndSetSemantics {},
        contentAlignment = Alignment.Center,
    ) {
        Image(
            modifier = Modifier.requiredSize(size * MARK_ARTWORK_SCALE),
            painter = painterResource(R.drawable.ic_launcher_foreground),
            contentDescription = null,
        )
    }
}

/**
 * Brand Glow Background.
 *
 * Fills the page and paints a soft lime radial glow across the top, behind
 * the welcome screen's mark.
 *
 * @param modifier - Modifier.
 * @param content - Content.
 *
 * @since 2.2.0
 */
@Composable
public fun BrandGlowBackground(modifier: Modifier = Modifier, content: @Composable BoxScope.() -> Unit) {
    val pageBackground = BrandSurfaces.pageBackground

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(pageBackground)
            .drawBehind {
                val glowRadius = maxOf(this.size.width, 320.dp.toPx()) * 0.55f
                val glowCenter = Offset(this.size.width / 2f, 180.dp.toPx() - 40.dp.toPx())
                val glowBrush = Brush.radialGradient(
                    colors = listOf(
                        BrandPalette.lime.copy(alpha = 0.2f),
                        BrandPalette.lime.copy(alpha = 0f),
                    ),
                    center = glowCenter,
                    radius = glowRadius,
                )

                drawRect(brush = glowBrush)
            },
        content = content,
    )
}

/**
 * Brand Primary Button.
 *
 * Draws the full-width lime capsule with dark ink text, dimmed to 40
 * percent when disabled like the Apple style.
 *
 * @param onClick - On click.
 * @param modifier - Modifier.
 * @param enabled - Enabled.
 * @param content - Content.
 *
 * @since 2.2.0
 */
@Composable
public fun BrandPrimaryButton(
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    content: @Composable RowScope.() -> Unit,
) {
    Button(
        modifier = modifier
            .fillMaxWidth()
            .heightIn(min = 52.dp),
        onClick = onClick,
        enabled = enabled,
        colors = ButtonDefaults.buttonColors(
            containerColor = BrandPalette.lime,
            contentColor = BrandPalette.ink,
            disabledContainerColor = BrandPalette.lime.copy(alpha = 0.4f),
            disabledContentColor = BrandPalette.ink.copy(alpha = 0.4f),
        ),
        content = content,
    )
}

/**
 * Brand Tonal Button.
 *
 * Draws the full-width lime-tinted capsule with accent text, used for the
 * secondary Try the Demo action.
 *
 * @param onClick - On click.
 * @param modifier - Modifier.
 * @param enabled - Enabled.
 * @param content - Content.
 *
 * @since 2.2.0
 */
@Composable
public fun BrandTonalButton(
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    content: @Composable RowScope.() -> Unit,
) {
    val accent = BrandPalette.accent

    Button(
        modifier = modifier
            .fillMaxWidth()
            .heightIn(min = 48.dp),
        onClick = onClick,
        enabled = enabled,
        colors = ButtonDefaults.buttonColors(
            containerColor = BrandPalette.tonalFill,
            contentColor = accent,
            disabledContainerColor = BrandPalette.tonalFill,
            disabledContentColor = accent.copy(alpha = 0.4f),
        ),
        elevation = null,
        content = content,
    )
}

/**
 * Brand Button Label.
 *
 * Sets button text in the semibold headline weight both brand buttons
 * use.
 *
 * @param text - Text.
 *
 * @since 2.2.0
 */
@Composable
public fun BrandButtonLabel(text: String) {
    Text(
        text = text,
        fontWeight = FontWeight.SemiBold,
        style = MaterialTheme.typography.titleMedium,
    )
}

/**
 * Brand Pill.
 *
 * Draws a small lime-tinted capsule with accent text, such as "Step 1 of
 * 2" or the "https://" prefix.
 *
 * @param text - Text.
 * @param modifier - Modifier.
 *
 * @since 2.2.0
 */
@Composable
public fun BrandPill(text: String, modifier: Modifier = Modifier) {
    Text(
        modifier = modifier
            .background(color = BrandPalette.tonalFill, shape = RoundedCornerShape(50))
            .padding(horizontal = 10.dp, vertical = 4.dp),
        text = text,
        color = BrandPalette.accent,
        fontWeight = FontWeight.SemiBold,
        style = MaterialTheme.typography.labelMedium,
    )
}

/**
 * Brand Card.
 *
 * Groups field rows on a rounded raised card with the Apple card's inner
 * padding.
 *
 * @param modifier - Modifier.
 * @param content - Content.
 *
 * @since 2.2.0
 */
@Composable
public fun BrandCard(modifier: Modifier = Modifier, content: @Composable ColumnScope.() -> Unit) {
    Column(
        modifier = modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(20.dp))
            .background(BrandSurfaces.cardBackground)
            .padding(horizontal = 16.dp, vertical = 4.dp),
        content = content,
    )
}

/**
 * Brand Field Row.
 *
 * Labels a field with a small icon and title above it, with an optional
 * accessory such as the show or hide access key button.
 *
 * @param title - Title.
 * @param iconResource - Icon resource.
 * @param field - Field.
 * @param accessory - Accessory.
 *
 * @since 2.2.0
 */
@Composable
public fun BrandFieldRow(
    title: String,
    @DrawableRes iconResource: Int,
    field: @Composable RowScope.() -> Unit,
    accessory: @Composable RowScope.() -> Unit = {},
) {
    Column(
        modifier = Modifier.padding(vertical = 12.dp),
        verticalArrangement = Arrangement.spacedBy(6.dp),
    ) {
        Row(
            horizontalArrangement = Arrangement.spacedBy(6.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Icon(
                modifier = Modifier.size(16.dp),
                painter = painterResource(iconResource),
                contentDescription = null,
                tint = MaterialTheme.colorScheme.onSurfaceVariant,
            )

            Text(
                text = title,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                fontWeight = FontWeight.Medium,
                style = MaterialTheme.typography.labelLarge,
            )
        }

        Row(
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            field()

            accessory()
        }
    }
}

/**
 * Mark Artwork Scale.
 *
 * Sizes the 108dp launcher foreground so its link artwork fills about the
 * same share of the tile as the Apple mark.
 *
 * @private
 * @since 2.2.0
 */
/**
 * Brand Switch Colors.
 *
 * A switch that is lime with a dark thumb when on, so "on" reads clearly
 * in the brand colour whatever the wallpaper colours are.
 *
 * @return SwitchColors
 *
 * @since 2.3.0
 */
@Composable
public fun brandSwitchColors(): SwitchColors {
    return SwitchDefaults.colors(
        checkedTrackColor = BrandPalette.lime,
        checkedThumbColor = BrandPalette.ink,
        checkedIconColor = BrandPalette.lime,
        checkedBorderColor = Color.Transparent,
        disabledCheckedTrackColor = BrandPalette.lime.copy(alpha = 0.38f),
        disabledCheckedThumbColor = BrandPalette.ink.copy(alpha = 0.6f),
    )
}

/**
 * Brand FAB Colors Helper.
 *
 * Resolves the soft brand-lime Extended FAB colors for the current theme.
 *
 * @return BrandFabColors
 *
 * @since 2.3.1
 */
@Composable
@ReadOnlyComposable
public fun brandFabColors(): BrandFabColors {
    val isDarkPage = MaterialTheme.colorScheme.background.luminance() < 0.5f

    return BrandPalette.fabColors(isDarkTheme = isDarkPage)
}

private const val MARK_ARTWORK_SCALE: Float = 1.15f
