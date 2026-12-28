package io.cbnventures.brandedshortlinks.ui.links

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import io.cbnventures.brandedshortlinks.R
import io.cbnventures.brandedshortlinks.data.DeploymentLink
import io.cbnventures.brandedshortlinks.helpers.ExternalActions
import io.cbnventures.brandedshortlinks.ui.common.BrandPalette

/**
 * Link Row.
 *
 * Shows one short link by its path, such as "/github", with its status
 * badge over the destination and a trailing copy button; TalkBack still
 * reads the full short link. Tapping opens the detail, a long press actions.
 *
 * @param link - Link.
 * @param isDemo - Is demo.
 * @param isCopied - Is copied.
 * @param onCopy - On copy.
 * @param onOpen - On open.
 * @param modifier - Modifier.
 * @param onEdit - On edit, shown in the long-press and More Actions menu when set.
 * @param onDelete - On delete, shown in the long-press and More Actions menu when set.
 *
 * @since 2.2.0
 */
@OptIn(ExperimentalFoundationApi::class)
@Composable
public fun LinkRow(
    link: DeploymentLink,
    isDemo: Boolean,
    isCopied: Boolean,
    onCopy: () -> Unit,
    onOpen: () -> Unit,
    modifier: Modifier = Modifier,
    onEdit: (() -> Unit)? = null,
    onDelete: (() -> Unit)? = null,
) {
    val hapticFeedback = LocalHapticFeedback.current
    var isMenuExpanded by remember { mutableStateOf(false) }
    val rowTitle = link.displayTitle
    val hasMenuButton = onEdit != null || onDelete != null

    Box(
        modifier = modifier.fillMaxWidth(),
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .combinedClickable(
                    onClick = onOpen,
                    onClickLabel = stringResource(R.string.action_show_details),
                    onLongClick = {
                        hapticFeedback.performHapticFeedback(HapticFeedbackType.LongPress)

                        isMenuExpanded = true
                    },
                    onLongClickLabel = stringResource(R.string.action_more_actions),
                )
                .padding(
                    start = 16.dp,
                    end = if (hasMenuButton) 4.dp else 16.dp,
                    top = 12.dp,
                    bottom = 12.dp,
                ),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Column(
                modifier = Modifier.weight(1f),
                verticalArrangement = Arrangement.spacedBy(4.dp),
            ) {
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text(
                        modifier = Modifier
                            .weight(1f, fill = false)
                            .semantics { contentDescription = link.displayBrandedUrl },
                        text = rowTitle,
                        fontWeight = FontWeight.SemiBold,
                        maxLines = 2,
                        overflow = TextOverflow.Ellipsis,
                        style = MaterialTheme.typography.bodyLarge,
                    )

                    RedirectStatusBadge(httpResponse = link.httpResponse)
                }

                Text(
                    text = link.displayRedirectUrl,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis,
                    style = MaterialTheme.typography.bodyMedium,
                )
            }

            Row(verticalAlignment = Alignment.CenterVertically) {
                LinkCopyButton(isCopied = isCopied, onClick = onCopy)

                // Edit and Delete also sit behind a visible button, so they're
                // found without a long press and read out by TalkBack.
                if (hasMenuButton) {
                    IconButton(onClick = { isMenuExpanded = true }) {
                        Icon(painter = painterResource(R.drawable.ic_more_vert), contentDescription = stringResource(R.string.action_more_actions))
                    }
                }
            }
        }

        LinkActionsMenu(
            link = link,
            isDemo = isDemo,
            isExpanded = isMenuExpanded,
            onCopyShortLink = onCopy,
            onDismiss = { isMenuExpanded = false },
            onEdit = onEdit,
            onDelete = onDelete,
        )
    }
}

/**
 * Link Copy Button.
 *
 * Draws the 48dp tonal copy button that turns filled lime with an ink
 * check for a moment after copying, announced as "Copied".
 *
 * @param isCopied - Is copied.
 * @param onClick - On click.
 *
 * @since 2.2.0
 */
@Composable
public fun LinkCopyButton(isCopied: Boolean, onClick: () -> Unit) {
    val buttonShape = RoundedCornerShape(14.dp)
    val accent = BrandPalette.accent
    val targetFillColor = if (isCopied) BrandPalette.lime else BrandPalette.tonalFill
    val targetIconColor = if (isCopied) BrandPalette.ink else accent
    val fillColor by animateColorAsState(targetValue = targetFillColor, animationSpec = tween(durationMillis = 150), label = "copyFill")
    val iconColor by animateColorAsState(targetValue = targetIconColor, animationSpec = tween(durationMillis = 150), label = "copyIcon")
    val iconResource = if (isCopied) R.drawable.ic_check else R.drawable.ic_content_copy
    val copiedLabel = stringResource(R.string.action_copied)
    val copyLabel = stringResource(R.string.action_copy_short_link)
    val buttonLabel = if (isCopied) copiedLabel else copyLabel

    Box(
        modifier = Modifier
            .size(48.dp)
            .clip(buttonShape)
            .background(fillColor)
            .clickable(role = Role.Button, onClick = onClick)
            .semantics {
                contentDescription = buttonLabel
                liveRegion = LiveRegionMode.Polite
            },
        contentAlignment = Alignment.Center,
    ) {
        Icon(
            modifier = Modifier.size(20.dp),
            painter = painterResource(iconResource),
            contentDescription = null,
            tint = iconColor,
        )
    }
}

/**
 * Redirect Status Badge.
 *
 * Shows the status code in a small monospaced chip, lime for permanent
 * redirects and amber for temporary ones, announced as "301, permanent
 * redirect".
 *
 * @param httpResponse - HTTP response.
 *
 * @since 2.2.0
 */
@Composable
public fun RedirectStatusBadge(httpResponse: Int) {
    val isPermanent = DeploymentLink.isPermanentRedirect(httpResponse)
    val statusCodeLabel = httpResponse.toString()
    val textColor = if (isPermanent) BrandPalette.accent else BrandPalette.amber
    val fillColor = if (isPermanent) BrandPalette.tonalFill else BrandPalette.amberFill
    val permanenceTitle = redirectPermanenceTitle(httpResponse)
    val permanenceLabel = permanenceTitle.lowercase()
    val statusDescription = stringResource(R.string.status_badge_description, statusCodeLabel, permanenceLabel)

    Text(
        modifier = Modifier
            .background(color = fillColor, shape = RoundedCornerShape(6.dp))
            .padding(horizontal = 6.dp, vertical = 2.dp)
            .semantics { contentDescription = statusDescription },
        text = statusCodeLabel,
        color = textColor,
        fontFamily = FontFamily.Monospace,
        fontWeight = FontWeight.SemiBold,
        maxLines = 1,
        style = MaterialTheme.typography.labelSmall,
    )
}

/**
 * Redirect Permanence Title.
 *
 * Names a status code "Permanent" (301 and 308) or "Temporary" (every
 * other code).
 *
 * @param httpResponse - HTTP response.
 *
 * @return String
 *
 * @since 2.2.0
 */
@Composable
public fun redirectPermanenceTitle(httpResponse: Int): String {
    if (DeploymentLink.isPermanentRedirect(httpResponse)) {
        return stringResource(R.string.redirect_permanent)
    }

    return stringResource(R.string.redirect_temporary)
}

/**
 * Link Actions Menu.
 *
 * Offers the copy, share, and open actions for a link on long press;
 * opening the short link is hidden in demo mode because example.com never
 * redirects.
 *
 * @param link - Link.
 * @param isDemo - Is demo.
 * @param isExpanded - Is expanded.
 * @param onCopyShortLink - On copy short link.
 * @param onDismiss - On dismiss.
 * @param onEdit - On edit, or null when this link can't be edited.
 * @param onDelete - On delete, or null when this link can't be deleted.
 *
 * @private
 * @since 2.2.0
 */
@Composable
private fun LinkActionsMenu(
    link: DeploymentLink,
    isDemo: Boolean,
    isExpanded: Boolean,
    onCopyShortLink: () -> Unit,
    onDismiss: () -> Unit,
    onEdit: (() -> Unit)?,
    onDelete: (() -> Unit)?,
) {
    val context = LocalContext.current

    DropdownMenu(expanded = isExpanded, onDismissRequest = onDismiss) {
        DropdownMenuItem(
            text = {
                Text(text = stringResource(R.string.action_copy_short_link))
            },
            leadingIcon = {
                Icon(painter = painterResource(R.drawable.ic_content_copy), contentDescription = null)
            },
            onClick = {
                onDismiss()

                onCopyShortLink()
            },
        )

        DropdownMenuItem(
            text = {
                Text(text = stringResource(R.string.action_copy_destination))
            },
            leadingIcon = {
                Icon(painter = painterResource(R.drawable.ic_content_copy), contentDescription = null)
            },
            onClick = {
                onDismiss()

                ExternalActions.copyText(context, link.redirectUrl)
            },
        )

        DropdownMenuItem(
            text = {
                Text(text = stringResource(R.string.action_share_short_link))
            },
            leadingIcon = {
                Icon(painter = painterResource(R.drawable.ic_share), contentDescription = null)
            },
            onClick = {
                onDismiss()

                ExternalActions.shareText(context, link.brandedUrl)
            },
        )

        HorizontalDivider()

        if (!isDemo) {
            DropdownMenuItem(
                text = {
                    Text(text = stringResource(R.string.action_open_short_link))
                },
                leadingIcon = {
                    Icon(painter = painterResource(R.drawable.ic_public), contentDescription = null)
                },
                onClick = {
                    onDismiss()

                    ExternalActions.openUrl(context, link.brandedUrl)
                },
            )
        }

        DropdownMenuItem(
            text = {
                Text(text = stringResource(R.string.action_open_destination))
            },
            leadingIcon = {
                Icon(painter = painterResource(R.drawable.ic_open_in_new), contentDescription = null)
            },
            onClick = {
                onDismiss()

                ExternalActions.openUrl(context, link.redirectUrl)
            },
        )

        if (onEdit != null || onDelete != null) {
            HorizontalDivider()
        }

        if (onEdit != null) {
            DropdownMenuItem(
                text = {
                    Text(text = stringResource(R.string.action_edit_link))
                },
                leadingIcon = {
                    Icon(painter = painterResource(R.drawable.ic_edit), contentDescription = null)
                },
                onClick = {
                    onDismiss()

                    onEdit()
                },
            )
        }

        if (onDelete != null) {
            DropdownMenuItem(
                text = {
                    Text(text = stringResource(R.string.action_delete_link), color = MaterialTheme.colorScheme.error)
                },
                leadingIcon = {
                    Icon(painter = painterResource(R.drawable.ic_delete), contentDescription = null, tint = MaterialTheme.colorScheme.error)
                },
                onClick = {
                    onDismiss()

                    onDelete()
                },
            )
        }
    }
}
