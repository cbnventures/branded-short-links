package io.cbnventures.brandedshortlinks.ui.settings

import androidx.annotation.DrawableRes
import androidx.annotation.StringRes
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.ListItem
import androidx.compose.material3.ListItemDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp
import io.cbnventures.brandedshortlinks.R
import io.cbnventures.brandedshortlinks.data.AppAppearance
import io.cbnventures.brandedshortlinks.ui.common.BrandPalette
import io.cbnventures.brandedshortlinks.ui.common.SectionGroup

/**
 * Appearance Screen.
 *
 * Lets the person pick System, Light, or Dark; the choice is saved and the
 * whole app re-themes as soon as a row is tapped.
 *
 * @param selectedAppearance - Selected appearance.
 * @param onSelectAppearance - On select appearance.
 * @param onBack - On back.
 *
 * @since 2.2.0
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun AppearanceScreen(
    selectedAppearance: AppAppearance,
    onSelectAppearance: (AppAppearance) -> Unit,
    onBack: () -> Unit,
    showBackButton: Boolean = true,
) {
    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Text(text = stringResource(R.string.appearance_title))
                },
                navigationIcon = {
                    if (showBackButton) {
                        IconButton(onClick = onBack) {
                            Icon(
                                painter = painterResource(R.drawable.ic_arrow_back),
                                contentDescription = stringResource(R.string.action_back),
                            )
                        }
                    }
                },
            )
        },
    ) { innerPadding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(innerPadding),
            contentAlignment = Alignment.TopCenter,
        ) {
            Column(
                modifier = Modifier
                    .widthIn(max = 640.dp)
                    .fillMaxWidth()
                    .padding(vertical = 8.dp),
            ) {
                SectionGroup {
                    for (appearance in AppAppearance.entries) {
                        AppearanceRow(
                            appearance = appearance,
                            isSelected = appearance == selectedAppearance,
                            onSelect = { onSelectAppearance(appearance) },
                        )
                    }
                }
            }
        }
    }
}

/**
 * Appearance Row.
 *
 * Shows one appearance with its tinted icon tile and a check mark when it
 * is the current choice, announced as a radio option.
 *
 * @param appearance - Appearance.
 * @param isSelected - Is selected.
 * @param onSelect - On select.
 *
 * @private
 * @since 2.2.0
 */
@Composable
private fun AppearanceRow(
    appearance: AppAppearance,
    isSelected: Boolean,
    onSelect: () -> Unit,
) {
    val iconTint = appearanceTint(appearance)

    ListItem(
        modifier = Modifier.selectable(
            selected = isSelected,
            onClick = onSelect,
            role = Role.RadioButton,
        ),
        headlineContent = {
            Text(text = stringResource(appearanceTitle(appearance)))
        },
        leadingContent = {
            Box(
                modifier = Modifier
                    .size(34.dp)
                    .background(color = iconTint.copy(alpha = 0.14f), shape = RoundedCornerShape(10.dp)),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    modifier = Modifier.size(20.dp),
                    painter = painterResource(appearanceIcon(appearance)),
                    contentDescription = null,
                    tint = iconTint,
                )
            }
        },
        trailingContent = {
            if (isSelected) {
                Icon(
                    painter = painterResource(R.drawable.ic_check_circle),
                    contentDescription = null,
                    tint = BrandPalette.accent,
                )
            }
        },
        colors = ListItemDefaults.colors(containerColor = Color.Transparent),
    )
}

/**
 * Appearance Title.
 *
 * Returns the row label for an appearance, used here and anywhere else the
 * choice is named.
 *
 * @param appearance - Appearance.
 *
 * @return Int
 *
 * @since 2.2.0
 */
@StringRes
public fun appearanceTitle(appearance: AppAppearance): Int {
    return when (appearance) {
        AppAppearance.Light -> {
            R.string.appearance_light
        }

        AppAppearance.Dark -> {
            R.string.appearance_dark
        }

        else -> {
            R.string.appearance_system
        }
    }
}

/**
 * Appearance Icon.
 *
 * Picks the half-filled circle, sun, or moon icon, matching the symbols the
 * Apple app uses.
 *
 * @param appearance - Appearance.
 *
 * @return Int
 *
 * @private
 * @since 2.2.0
 */
@DrawableRes
private fun appearanceIcon(appearance: AppAppearance): Int {
    return when (appearance) {
        AppAppearance.Light -> {
            R.drawable.ic_light_mode
        }

        AppAppearance.Dark -> {
            R.drawable.ic_dark_mode
        }

        else -> {
            R.drawable.ic_contrast
        }
    }
}

/**
 * Appearance Tint.
 *
 * Picks purple, orange, or indigo for the icon tile, matching the tints
 * the Apple app uses.
 *
 * @param appearance - Appearance.
 *
 * @return Color
 *
 * @private
 * @since 2.2.0
 */
private fun appearanceTint(appearance: AppAppearance): Color {
    return when (appearance) {
        AppAppearance.Light -> {
            Color(0xFFF97316)
        }

        AppAppearance.Dark -> {
            Color(0xFF6366F1)
        }

        else -> {
            Color(0xFFA855F7)
        }
    }
}
