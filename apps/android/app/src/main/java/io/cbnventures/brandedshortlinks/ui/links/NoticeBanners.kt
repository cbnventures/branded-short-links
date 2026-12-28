package io.cbnventures.brandedshortlinks.ui.links

import androidx.annotation.DrawableRes
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import io.cbnventures.brandedshortlinks.R
import io.cbnventures.brandedshortlinks.ui.common.BrandPalette
import io.cbnventures.brandedshortlinks.ui.common.BrandSurfaces

/**
 * Demo Mode Banner.
 *
 * Reminds the person the list is sample data and offers a quick way out of
 * the demo, shown above the links card.
 *
 * @param onExit - On exit.
 * @param modifier - Modifier.
 *
 * @since 2.2.0
 */
@Composable
public fun DemoModeBanner(onExit: () -> Unit, modifier: Modifier = Modifier) {
    NoticeCard(
        modifier = modifier,
        iconResource = R.drawable.ic_play_circle,
        tint = BrandPalette.accent,
        tintFill = BrandPalette.tonalFill,
        title = stringResource(R.string.demo_banner_title),
        message = stringResource(R.string.demo_banner_message),
        actionLabel = stringResource(R.string.action_exit_demo),
        onAction = onExit,
    )
}

/**
 * Refresh Issue Banner.
 *
 * Explains in amber why the latest refresh failed while the earlier links
 * stay on screen, with a Try Again button.
 *
 * @param message - Message.
 * @param onRetry - On retry.
 * @param modifier - Modifier.
 *
 * @since 2.2.0
 */
@Composable
public fun RefreshIssueBanner(message: String, onRetry: () -> Unit, modifier: Modifier = Modifier) {
    NoticeCard(
        modifier = modifier,
        iconResource = R.drawable.ic_warning,
        tint = BrandPalette.amber,
        tintFill = BrandPalette.amberFill,
        title = stringResource(R.string.refresh_issue_title),
        message = message,
        actionLabel = stringResource(R.string.action_try_again),
        onAction = onRetry,
    )
}

/**
 * Notice Card.
 *
 * Lays out the shared notice shape: a tinted icon tile, a title with a
 * short message, and one tinted capsule action.
 *
 * @param modifier - Modifier.
 * @param iconResource - Icon resource.
 * @param tint - Tint.
 * @param tintFill - Tint fill.
 * @param title - Title.
 * @param message - Message.
 * @param actionLabel - Action label.
 * @param onAction - On action.
 *
 * @private
 * @since 2.2.0
 */
@Composable
private fun NoticeCard(
    modifier: Modifier,
    @DrawableRes iconResource: Int,
    tint: Color,
    tintFill: Color,
    title: String,
    message: String,
    actionLabel: String,
    onAction: () -> Unit,
) {
    BoxWithConstraints(
        modifier = modifier
            .fillMaxWidth()
            .background(color = BrandSurfaces.cardBackground, shape = RoundedCornerShape(18.dp))
            .padding(12.dp),
    ) {
        val isCompactPane = maxWidth < 324.dp

        if (isCompactPane) {
            Column(
                modifier = Modifier.fillMaxWidth(),
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Row(
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                    verticalAlignment = Alignment.Top,
                ) {
                    Box(
                        modifier = Modifier
                            .size(34.dp)
                            .background(color = tintFill, shape = RoundedCornerShape(10.dp)),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            modifier = Modifier.size(20.dp),
                            painter = painterResource(iconResource),
                            contentDescription = null,
                            tint = tint,
                        )
                    }

                    Column(
                        modifier = Modifier.weight(1f),
                        verticalArrangement = Arrangement.spacedBy(2.dp),
                    ) {
                        Text(
                            text = title,
                            fontWeight = FontWeight.SemiBold,
                            style = MaterialTheme.typography.bodyMedium,
                        )

                        Text(
                            text = message,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            style = MaterialTheme.typography.bodySmall,
                        )
                    }
                }

                Button(
                    modifier = Modifier
                        .align(Alignment.End)
                        .heightIn(min = 40.dp),
                    onClick = onAction,
                    colors = ButtonDefaults.buttonColors(
                        containerColor = tintFill,
                        contentColor = tint,
                    ),
                    elevation = null,
                    contentPadding = PaddingValues(horizontal = 14.dp, vertical = 6.dp),
                ) {
                    Text(
                        text = actionLabel,
                        fontWeight = FontWeight.SemiBold,
                        style = MaterialTheme.typography.labelLarge,
                    )
                }
            }
        } else {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Box(
                    modifier = Modifier
                        .size(34.dp)
                        .background(color = tintFill, shape = RoundedCornerShape(10.dp)),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        modifier = Modifier.size(20.dp),
                        painter = painterResource(iconResource),
                        contentDescription = null,
                        tint = tint,
                    )
                }

                Column(
                    modifier = Modifier.weight(1f),
                    verticalArrangement = Arrangement.spacedBy(2.dp),
                ) {
                    Text(
                        text = title,
                        fontWeight = FontWeight.SemiBold,
                        style = MaterialTheme.typography.bodyMedium,
                    )

                    Text(
                        text = message,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        style = MaterialTheme.typography.bodySmall,
                    )
                }

                Button(
                    modifier = Modifier.heightIn(min = 40.dp),
                    onClick = onAction,
                    colors = ButtonDefaults.buttonColors(
                        containerColor = tintFill,
                        contentColor = tint,
                    ),
                    elevation = null,
                    contentPadding = PaddingValues(horizontal = 14.dp, vertical = 6.dp),
                ) {
                    Text(
                        text = actionLabel,
                        fontWeight = FontWeight.SemiBold,
                        style = MaterialTheme.typography.labelLarge,
                    )
                }
            }
        }
    }
}
