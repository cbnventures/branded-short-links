package io.cbnventures.brandedshortlinks.ui.upgrade

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.selection.SelectionContainer
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.unit.dp
import io.cbnventures.brandedshortlinks.R
import io.cbnventures.brandedshortlinks.helpers.ExternalActions
import io.cbnventures.brandedshortlinks.helpers.ProductLinks
import io.cbnventures.brandedshortlinks.ui.common.BrandPalette
import io.cbnventures.brandedshortlinks.ui.common.BrandSurfaces
import io.cbnventures.brandedshortlinks.ui.common.rememberCopyFeedbackState

/**
 * Database Mode Hint Card.
 *
 * The "Editing Needs Database Mode" note for a Worker in Config mode: why
 * editing can't work, the CLI command that turns on Database mode with a
 * copy button, and a link to the Database mode docs.
 *
 * @param hint - Hint.
 * @param modifier - Modifier.
 * @param onDismiss - Hides the card for good, or null when it can't be dismissed.
 *
 * @since UNRELEASED
 */
@Composable
public fun DatabaseModeHintCard(hint: DatabaseModeHint, modifier: Modifier = Modifier, onDismiss: (() -> Unit)? = null) {
    val context = LocalContext.current
    val view = LocalView.current
    val copyFeedbackState = rememberCopyFeedbackState()
    val command = stringResource(R.string.database_mode_hint_command)
    val isCopied = copyFeedbackState.copiedValue == command

    Column(
        modifier = modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(16.dp))
            .background(BrandSurfaces.cardBackground)
            .padding(start = 16.dp, top = 16.dp, end = 8.dp, bottom = 8.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Row(
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            verticalAlignment = Alignment.Top,
        ) {
            Box(
                modifier = Modifier
                    .size(36.dp)
                    .background(color = BrandPalette.amberFill, shape = RoundedCornerShape(10.dp)),
                contentAlignment = Alignment.Center,
            ) {
                Icon(painter = painterResource(R.drawable.ic_database), contentDescription = null, tint = BrandPalette.amber)
            }

            Column(
                modifier = Modifier
                    .weight(1f)
                    .padding(end = if (onDismiss == null) 8.dp else 0.dp),
                verticalArrangement = Arrangement.spacedBy(4.dp),
            ) {
                Text(
                    modifier = Modifier.semantics { heading() },
                    text = stringResource(R.string.database_mode_hint_title),
                    style = MaterialTheme.typography.titleSmall,
                )

                Text(
                    text = stringResource(hint.messageResource),
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }

            if (onDismiss != null) {
                IconButton(onClick = onDismiss) {
                    Icon(painter = painterResource(R.drawable.ic_close), contentDescription = stringResource(R.string.action_dismiss))
                }
            }
        }

        Row(
            modifier = Modifier
                .padding(end = 8.dp)
                .fillMaxWidth()
                .clip(RoundedCornerShape(12.dp))
                .background(MaterialTheme.colorScheme.surfaceContainerHighest)
                .padding(start = 12.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            SelectionContainer(modifier = Modifier.weight(1f)) {
                Text(
                    text = command,
                    style = MaterialTheme.typography.bodyMedium,
                    fontFamily = FontFamily.Monospace,
                )
            }

            IconButton(
                modifier = Modifier.semantics { liveRegion = LiveRegionMode.Polite },
                onClick = { copyFeedbackState.copy(context = context, view = view, value = command) },
            ) {
                Icon(
                    painter = painterResource(if (isCopied) R.drawable.ic_check else R.drawable.ic_content_copy),
                    contentDescription = stringResource(if (isCopied) R.string.action_copied else R.string.database_mode_hint_copy_command),
                    tint = BrandPalette.accent,
                )
            }
        }

        TextButton(
            onClick = { ExternalActions.openUrl(context, ProductLinks.DATABASE_MODE_GUIDE_URL) },
            colors = ButtonDefaults.textButtonColors(contentColor = BrandPalette.accent),
        ) {
            Icon(
                modifier = Modifier.size(18.dp),
                painter = painterResource(R.drawable.ic_menu_book),
                contentDescription = null,
            )

            Text(
                modifier = Modifier.padding(start = 8.dp),
                text = stringResource(R.string.database_mode_hint_docs_link),
            )
        }
    }
}
