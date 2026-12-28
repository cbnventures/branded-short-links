package io.cbnventures.brandedshortlinks.ui.detail

import androidx.annotation.DrawableRes
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.selection.SelectionContainer
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import io.cbnventures.brandedshortlinks.R
import io.cbnventures.brandedshortlinks.data.DeploymentLink
import io.cbnventures.brandedshortlinks.data.RedirectType
import io.cbnventures.brandedshortlinks.helpers.ExternalActions
import io.cbnventures.brandedshortlinks.ui.common.BrandButtonLabel
import io.cbnventures.brandedshortlinks.ui.common.BrandCard
import io.cbnventures.brandedshortlinks.ui.common.BrandPalette
import io.cbnventures.brandedshortlinks.ui.common.BrandPrimaryButton
import io.cbnventures.brandedshortlinks.ui.common.BrandSurfaces
import io.cbnventures.brandedshortlinks.ui.common.BrandTonalButton
import io.cbnventures.brandedshortlinks.ui.common.CopyFeedbackState
import io.cbnventures.brandedshortlinks.ui.common.rememberCopyFeedbackState
import io.cbnventures.brandedshortlinks.ui.links.RedirectStatusBadge
import io.cbnventures.brandedshortlinks.ui.links.redirectPermanenceTitle

/**
 * Link Detail Screen.
 *
 * Shows one short link as a hero card (shortcode, badge, full URL, Copy
 * Short Link, Share, Open), then the Clicks card when there is one, then a
 * labeled card with the destination, the redirect, and the Worker,
 * mirroring the Apple link detail sections. A notice, such as the
 * key-changed card, goes above the hero card.
 *
 * @param link - Link.
 * @param isDemo - Is demo.
 * @param workerHost - Worker host.
 * @param onBack - On back.
 * @param topBarActions - Top bar actions, such as Edit and Delete.
 * @param noticeContent - Notice above the hero card, such as the key-changed card.
 * @param clicksContent - Clicks card between the hero card and the details.
 *
 * @since 2.2.0
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LinkDetailScreen(
    link: DeploymentLink,
    isDemo: Boolean,
    workerHost: String,
    onBack: () -> Unit,
    showBackButton: Boolean = true,
    leadingTopBarAction: (@Composable () -> Unit)? = null,
    maxContentWidth: Dp = 640.dp,
    extraBottomPadding: Dp = 0.dp,
    topBarActions: @Composable RowScope.() -> Unit = {},
    noticeContent: @Composable () -> Unit = {},
    clicksContent: @Composable () -> Unit = {},
) {
    val copyFeedbackState = rememberCopyFeedbackState()
    val pageBackground = BrandSurfaces.pageBackground

    Scaffold(
        containerColor = pageBackground,
        topBar = {
            TopAppBar(
                title = {},
                navigationIcon = {
                    if (leadingTopBarAction != null) {
                        leadingTopBarAction()
                    } else if (showBackButton) {
                        IconButton(onClick = onBack) {
                            Icon(
                                painter = painterResource(R.drawable.ic_arrow_back),
                                contentDescription = stringResource(R.string.action_back),
                            )
                        }
                    }
                },
                actions = topBarActions,
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = pageBackground,
                    scrolledContainerColor = pageBackground,
                ),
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
                    .widthIn(max = maxContentWidth)
                    .fillMaxWidth()
                    .padding(start = 16.dp, end = 16.dp, top = 8.dp, bottom = 24.dp + extraBottomPadding),
                verticalArrangement = Arrangement.spacedBy(14.dp),
            ) {
                noticeContent()

                LinkHeroCard(link = link, isDemo = isDemo, copyFeedbackState = copyFeedbackState)

                clicksContent()

                LinkInfoCard(link = link, workerHost = workerHost, copyFeedbackState = copyFeedbackState)
            }
        }
    }
}

/**
 * Redirect Type Title.
 *
 * Names the redirect type the way the Apple app does, such as "Moved
 * Permanently" for HTTP 301.
 *
 * @param redirectType - Redirect type.
 *
 * @return String
 *
 * @since 2.2.0
 */
@Composable
public fun redirectTypeTitle(redirectType: RedirectType): String {
    return when (redirectType) {
        RedirectType.MovedPermanently -> {
            stringResource(R.string.redirect_title_301)
        }

        RedirectType.Found -> {
            stringResource(R.string.redirect_title_302)
        }

        RedirectType.SeeOther -> {
            stringResource(R.string.redirect_title_303)
        }

        RedirectType.TemporaryRedirect -> {
            stringResource(R.string.redirect_title_307)
        }

        RedirectType.PermanentRedirect -> {
            stringResource(R.string.redirect_title_308)
        }

        else -> {
            stringResource(R.string.redirect_title_other)
        }
    }
}

/**
 * Link Hero Card.
 *
 * Draws the glowing card with the shortcode and badge, the full short link,
 * the lime Copy Short Link button, and the tonal Share and Open buttons.
 *
 * @param link - Link.
 * @param isDemo - Is demo.
 * @param copyFeedbackState - Copy feedback state.
 *
 * @private
 * @since 2.2.0
 */
@Composable
private fun LinkHeroCard(link: DeploymentLink, isDemo: Boolean, copyFeedbackState: CopyFeedbackState) {
    val context = LocalContext.current
    val view = LocalView.current
    val cardShape = RoundedCornerShape(22.dp)
    val outlineColor = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.06f)
    val isShortLinkCopied = copyFeedbackState.copiedValue == link.brandedUrl
    val copyIconResource = if (isShortLinkCopied) R.drawable.ic_check else R.drawable.ic_content_copy
    val copiedLabel = stringResource(R.string.action_copied)
    val copyShortLinkLabel = stringResource(R.string.action_copy_short_link)
    val copyTitle = if (isShortLinkCopied) copiedLabel else copyShortLinkLabel
    val copiedConfirmation = stringResource(R.string.copied_value_toast, link.displayBrandedUrl)

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clip(cardShape)
            .background(BrandSurfaces.cardBackground)
            .drawBehind {
                val glowBrush = Brush.radialGradient(
                    colors = listOf(
                        BrandPalette.lime.copy(alpha = 0.18f),
                        BrandPalette.lime.copy(alpha = 0f),
                    ),
                    center = Offset(this.size.width / 2f, 0f),
                    radius = 260.dp.toPx(),
                )

                drawRect(brush = glowBrush)
            }
            .border(width = 1.dp, color = outlineColor, shape = cardShape)
            .padding(20.dp),
    ) {
        Row(
            horizontalArrangement = Arrangement.spacedBy(10.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            SelectionContainer(modifier = Modifier.weight(1f, fill = false)) {
                Text(
                    modifier = Modifier.semantics { heading() },
                    text = link.shortcode,
                    fontWeight = FontWeight.Bold,
                    style = MaterialTheme.typography.headlineMedium,
                )
            }

            RedirectStatusBadge(httpResponse = link.httpResponse)
        }

        SelectionContainer {
            Text(
                modifier = Modifier.padding(top = 6.dp),
                text = link.brandedUrl,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                fontWeight = FontWeight.Medium,
                style = MaterialTheme.typography.bodyLarge,
            )
        }

        BrandPrimaryButton(
            modifier = Modifier
                .padding(top = 18.dp)
                .shadow(
                    elevation = 14.dp,
                    shape = CircleShape,
                    ambientColor = BrandPalette.lime.copy(alpha = 0.3f),
                    spotColor = BrandPalette.lime.copy(alpha = 0.3f),
                )
                .semantics { liveRegion = LiveRegionMode.Polite },
            onClick = {
                copyFeedbackState.copy(
                    context = context,
                    view = view,
                    value = link.brandedUrl,
                    confirmation = copiedConfirmation,
                )
            },
        ) {
            Icon(
                modifier = Modifier.size(20.dp),
                painter = painterResource(copyIconResource),
                contentDescription = null,
            )

            Box(modifier = Modifier.padding(start = 8.dp)) {
                BrandButtonLabel(text = copyTitle)
            }
        }

        Row(
            modifier = Modifier.padding(top = 10.dp),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            HeroTonalButton(
                modifier = Modifier.weight(1f),
                iconResource = R.drawable.ic_share,
                label = stringResource(R.string.action_share),
                onClick = { ExternalActions.shareText(context, link.brandedUrl) },
            )

            HeroTonalButton(
                modifier = Modifier.weight(1f),
                iconResource = R.drawable.ic_open_in_new,
                label = stringResource(R.string.action_open),
                enabled = !isDemo,
                onClick = { ExternalActions.openUrl(context, link.brandedUrl) },
            )
        }

        if (isDemo) {
            Text(
                modifier = Modifier.padding(top = 12.dp),
                text = stringResource(R.string.detail_demo_footer),
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                style = MaterialTheme.typography.bodySmall,
            )
        }
    }
}

/**
 * Link Info Card.
 *
 * Lists the destination (with copy and open buttons), the redirect line
 * and its explanation, and the Worker host under small uppercase labels.
 *
 * @param link - Link.
 * @param workerHost - Worker host.
 * @param copyFeedbackState - Copy feedback state.
 *
 * @private
 * @since 2.2.0
 */
@Composable
private fun LinkInfoCard(link: DeploymentLink, workerHost: String, copyFeedbackState: CopyFeedbackState) {
    val context = LocalContext.current
    val view = LocalView.current
    val accent = BrandPalette.accent
    val isDestinationCopied = copyFeedbackState.copiedValue == link.redirectUrl
    val destinationCopyIcon = if (isDestinationCopied) R.drawable.ic_check else R.drawable.ic_content_copy
    val copiedLabel = stringResource(R.string.action_copied)
    val copyDestinationLabel = stringResource(R.string.action_copy_destination)
    val destinationCopyTitle = if (isDestinationCopied) copiedLabel else copyDestinationLabel
    val statusTitle = redirectTypeTitle(link.redirectType)
    val permanenceTitle = redirectPermanenceTitle(link.httpResponse)
    val redirectStatusLine = DeploymentLink.redirectStatusLine(link.httpResponse, statusTitle, permanenceTitle)

    BrandCard {
        DetailLabeledRow(title = stringResource(R.string.detail_destination_header)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                SelectionContainer(modifier = Modifier.weight(1f)) {
                    Text(
                        text = link.redirectUrl,
                        style = MaterialTheme.typography.bodyLarge,
                    )
                }

                IconButton(
                    modifier = Modifier.semantics { liveRegion = LiveRegionMode.Polite },
                    onClick = {
                        copyFeedbackState.copy(context = context, view = view, value = link.redirectUrl)
                    },
                ) {
                    Icon(
                        painter = painterResource(destinationCopyIcon),
                        contentDescription = destinationCopyTitle,
                        tint = accent,
                    )
                }

                IconButton(onClick = { ExternalActions.openUrl(context, link.redirectUrl) }) {
                    Icon(
                        painter = painterResource(R.drawable.ic_open_in_new),
                        contentDescription = stringResource(R.string.action_open_destination),
                        tint = accent,
                    )
                }
            }
        }

        HorizontalDivider()

        DetailLabeledRow(title = stringResource(R.string.detail_redirect_header)) {
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(
                    text = redirectStatusLine,
                    style = MaterialTheme.typography.bodyLarge,
                )

                Text(
                    text = redirectTypeSummary(link.redirectType),
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    style = MaterialTheme.typography.bodySmall,
                )
            }
        }

        HorizontalDivider()

        DetailLabeledRow(title = stringResource(R.string.detail_worker_header)) {
            SelectionContainer {
                Text(
                    text = workerHost,
                    style = MaterialTheme.typography.bodyLarge,
                )
            }
        }
    }
}

/**
 * Detail Labeled Row.
 *
 * Puts a small uppercase label, such as "DESTINATION", above its value.
 *
 * @param title - Title.
 * @param value - Value.
 *
 * @private
 * @since 2.2.0
 */
@Composable
private fun DetailLabeledRow(title: String, value: @Composable () -> Unit) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 12.dp),
        verticalArrangement = Arrangement.spacedBy(5.dp),
    ) {
        Text(
            modifier = Modifier.semantics { heading() },
            text = title.uppercase(),
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            fontWeight = FontWeight.SemiBold,
            letterSpacing = 0.6.sp,
            style = MaterialTheme.typography.labelMedium,
        )

        value()
    }
}

/**
 * Hero Tonal Button.
 *
 * Draws one tonal Share or Open button with an icon and a short label,
 * sharing the row's width with its neighbour.
 *
 * @param modifier - Modifier.
 * @param iconResource - Icon resource.
 * @param label - Label.
 * @param onClick - On click.
 * @param enabled - Enabled.
 *
 * @private
 * @since 2.2.0
 */
@Composable
private fun HeroTonalButton(
    modifier: Modifier,
    @DrawableRes iconResource: Int,
    label: String,
    onClick: () -> Unit,
    enabled: Boolean = true,
) {
    BrandTonalButton(
        modifier = modifier,
        onClick = onClick,
        enabled = enabled,
    ) {
        Icon(
            modifier = Modifier.size(18.dp),
            painter = painterResource(iconResource),
            contentDescription = null,
        )

        Text(
            modifier = Modifier.padding(start = 8.dp),
            text = label,
            fontWeight = FontWeight.SemiBold,
            maxLines = 2,
            overflow = TextOverflow.Ellipsis,
        )
    }
}

/**
 * Redirect Type Summary.
 *
 * Explains what the redirect type means for visitors and search engines,
 * shown under the redirect line and under each code in Edit Link.
 *
 * @param redirectType - Redirect type.
 *
 * @return String
 *
 * @since 2.2.0
 */
@Composable
public fun redirectTypeSummary(redirectType: RedirectType): String {
    return when (redirectType) {
        RedirectType.MovedPermanently -> {
            stringResource(R.string.redirect_summary_301)
        }

        RedirectType.Found -> {
            stringResource(R.string.redirect_summary_302)
        }

        RedirectType.SeeOther -> {
            stringResource(R.string.redirect_summary_303)
        }

        RedirectType.TemporaryRedirect -> {
            stringResource(R.string.redirect_summary_307)
        }

        RedirectType.PermanentRedirect -> {
            stringResource(R.string.redirect_summary_308)
        }

        else -> {
            stringResource(R.string.redirect_summary_other)
        }
    }
}
