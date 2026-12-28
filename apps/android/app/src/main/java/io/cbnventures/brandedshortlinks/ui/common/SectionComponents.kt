package io.cbnventures.brandedshortlinks.ui.common

import androidx.annotation.DrawableRes
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.ListItem
import androidx.compose.material3.ListItemDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp

/**
 * Section Group.
 *
 * Draws a titled, rounded group of rows with an optional footer, the Android
 * counterpart of an inset grouped list section on Apple platforms.
 *
 * @param modifier - Modifier.
 * @param header - Header.
 * @param footer - Footer.
 * @param content - Content.
 *
 * @since 2.2.0
 */
@Composable
public fun SectionGroup(
    modifier: Modifier = Modifier,
    header: String? = null,
    footer: String? = null,
    content: @Composable ColumnScope.() -> Unit,
) {
    Column(
        modifier = modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 8.dp),
    ) {
        if (header != null) {
            Text(
                modifier = Modifier
                    .padding(start = 16.dp, bottom = 8.dp)
                    .semantics { heading() },
                text = header,
                color = MaterialTheme.colorScheme.primary,
                style = MaterialTheme.typography.labelLarge,
            )
        }

        Surface(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(20.dp),
            color = MaterialTheme.colorScheme.surfaceContainerLow,
        ) {
            Column(content = content)
        }

        if (footer != null) {
            Text(
                modifier = Modifier.padding(start = 16.dp, end = 16.dp, top = 8.dp),
                text = footer,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                style = MaterialTheme.typography.bodySmall,
            )
        }
    }
}

/**
 * Section Row.
 *
 * Draws one list row inside a section group with an optional icon, second
 * line, trailing content, and tap action.
 *
 * @param headline - Headline.
 * @param modifier - Modifier.
 * @param supporting - Supporting.
 * @param leadingIcon - Leading icon.
 * @param headlineColor - Headline color.
 * @param leadingIconTint - Leading icon tint, such as the brand accent; defaults to the headline color.
 * @param trailing - Trailing.
 * @param onClickLabel - Action TalkBack reads for the tap, such as "Copy".
 * @param onClick - On click.
 *
 * @since 2.2.0
 */
@Composable
public fun SectionRow(
    headline: String,
    modifier: Modifier = Modifier,
    supporting: String? = null,
    @DrawableRes leadingIcon: Int? = null,
    headlineColor: Color = Color.Unspecified,
    leadingIconTint: Color = Color.Unspecified,
    trailing: (@Composable () -> Unit)? = null,
    onClickLabel: String? = null,
    onClick: (() -> Unit)? = null,
    isSelected: Boolean = false,
) {
    val backgroundModifier = if (isSelected) {
        modifier
            .background(BrandPalette.selectedRowFill)
            .semantics { selected = true }
    } else {
        modifier
    }
    val rowModifier = if (onClick != null) backgroundModifier.clickable(onClickLabel = onClickLabel, onClick = onClick) else backgroundModifier
    val leadingContent: (@Composable () -> Unit)? = if (leadingIcon != null) {
        {
            val iconTint = when {
                leadingIconTint != Color.Unspecified -> {
                    leadingIconTint
                }

                headlineColor != Color.Unspecified -> {
                    headlineColor
                }

                else -> {
                    MaterialTheme.colorScheme.onSurfaceVariant
                }
            }

            Icon(
                painter = painterResource(leadingIcon),
                contentDescription = null,
                tint = iconTint,
            )
        }
    } else {
        null
    }
    val supportingContent: (@Composable () -> Unit)? = if (supporting != null) {
        {
            Text(text = supporting)
        }
    } else {
        null
    }

    ListItem(
        modifier = rowModifier,
        headlineContent = {
            Text(text = headline, color = headlineColor)
        },
        supportingContent = supportingContent,
        leadingContent = leadingContent,
        trailingContent = trailing,
        colors = ListItemDefaults.colors(containerColor = Color.Transparent),
    )
}
