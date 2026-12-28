package io.cbnventures.brandedshortlinks.ui.links

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.calculateEndPadding
import androidx.compose.foundation.layout.calculateStartPadding
import androidx.compose.foundation.layout.consumeWindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ExtendedFloatingActionButton
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.pulltorefresh.PullToRefreshBox
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.CompositingStrategy
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import io.cbnventures.brandedshortlinks.R
import io.cbnventures.brandedshortlinks.data.DeploymentLink
import io.cbnventures.brandedshortlinks.data.DeploymentState
import io.cbnventures.brandedshortlinks.ui.common.BrandPalette
import io.cbnventures.brandedshortlinks.ui.common.BrandSurfaces
import io.cbnventures.brandedshortlinks.ui.common.brandFabColors
import io.cbnventures.brandedshortlinks.ui.common.deploymentIssueMessage
import io.cbnventures.brandedshortlinks.ui.common.rememberCopyFeedbackState

/**
 * Links Screen.
 *
 * The app's home: a Worker identity button that opens the Worker switcher,
 * a Settings button, the stats line, the search field, and one card of
 * links with pull-to-refresh, the demo and refresh notices, and the empty
 * placeholders.
 *
 * @param deploymentState - Deployment state.
 * @param onRefresh - On refresh.
 * @param onRefreshIfNeeded - On refresh if needed.
 * @param onSelectWorker - On select worker.
 * @param onAddWorker - On add worker.
 * @param onRemoveWorker - On remove worker.
 * @param onExitDemo - On exit demo.
 * @param onOpenSettings - On open settings.
 * @param onOpenLink - On open link.
 * @param initialSearchText - Initial search text.
 * @param isShowingWorkerSwitcherInitially - Is showing worker switcher initially.
 * @param onAddLink - On add link; shows the "Add Link" button when set.
 * @param onEditLink - On edit link, offered in the long-press menu when set.
 * @param onDeleteLink - On delete link, offered in the long-press menu when set.
 * @param notices - Database-mode notices shown above the list.
 * @param selectedLinkKey - List key of the link open in the detail pane beside this list, or null.
 *
 * @since 2.2.0
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LinksScreen(
    deploymentState: DeploymentState,
    onRefresh: () -> Unit,
    onRefreshIfNeeded: () -> Unit,
    onSelectWorker: (String) -> Unit,
    onAddWorker: () -> Unit,
    onRemoveWorker: (String) -> Unit,
    onExitDemo: () -> Unit,
    onOpenSettings: () -> Unit,
    onOpenLink: (DeploymentLink) -> Unit,
    initialSearchText: String = "",
    isShowingWorkerSwitcherInitially: Boolean = false,
    onAddLink: (() -> Unit)? = null,
    onEditLink: ((DeploymentLink) -> Unit)? = null,
    onDeleteLink: ((DeploymentLink) -> Unit)? = null,
    notices: @Composable () -> Unit = {},
    selectedLinkKey: String? = null,
    showFloatingActionButton: Boolean = true,
    usesAnchoredWorkerMenu: Boolean = false,
    onVisibleLinksChanged: ((List<DeploymentLink>, Boolean) -> Unit)? = null,
) {
    val context = LocalContext.current
    val view = LocalView.current
    val layoutDirection = LocalLayoutDirection.current
    val copyFeedbackState = rememberCopyFeedbackState()
    val sessionKey = searchSessionKey(deploymentState)
    var searchText by rememberSaveable { mutableStateOf(initialSearchText) }
    var searchSessionKey by rememberSaveable { mutableStateOf(sessionKey) }
    var isShowingWorkerSwitcher by rememberSaveable { mutableStateOf(isShowingWorkerSwitcherInitially) }
    val listState = rememberLazyListState()
    val visibleLinks = remember(deploymentState.links, searchText) {
        DeploymentLink.filtered(deploymentState.links, searchText)
    }
    val currentWorkerTitle = workerTitle(deploymentState)

    LaunchedEffect(deploymentState.session) {
        onRefreshIfNeeded()
    }

    LaunchedEffect(visibleLinks, searchText) {
        if (onVisibleLinksChanged != null) {
            onVisibleLinksChanged(visibleLinks, searchText.isNotBlank())
        }
    }

    LaunchedEffect(sessionKey) {
        if (searchSessionKey != sessionKey) {
            searchSessionKey = sessionKey
            searchText = ""

            // Start a new Worker or the demo at the top, so the demo banner isn't left above the first row.
            listState.scrollToItem(0)
        }
    }

    val fabColors = brandFabColors()

    Scaffold(
        containerColor = BrandSurfaces.pageBackground,
        floatingActionButton = {
            if (showFloatingActionButton && onAddLink != null) {
                ExtendedFloatingActionButton(
                    text = {
                        Text(text = stringResource(R.string.action_add_link))
                    },
                    icon = {
                        Icon(painter = painterResource(R.drawable.ic_add), contentDescription = null)
                    },
                    containerColor = fabColors.containerColor,
                    contentColor = fabColors.contentColor,
                    onClick = onAddLink,
                )
            }
        },
    ) { innerPadding ->
        val topPadding = innerPadding.calculateTopPadding()
        val startPadding = innerPadding.calculateStartPadding(layoutDirection)
        val endPadding = innerPadding.calculateEndPadding(layoutDirection)
        val bottomPadding = innerPadding.calculateBottomPadding()

        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(top = topPadding, start = startPadding, end = endPadding)
                .consumeWindowInsets(innerPadding)
                .imePadding(),
            contentAlignment = Alignment.TopCenter,
        ) {
            Column(
                modifier = Modifier
                    .widthIn(max = MAX_CONTENT_WIDTH)
                    .fillMaxSize(),
            ) {
                LinksHeader(
                    title = currentWorkerTitle,
                    onOpenWorkerSwitcher = { isShowingWorkerSwitcher = true },
                    onOpenSettings = onOpenSettings,
                    workerSwitcherMenu = {
                        if (usesAnchoredWorkerMenu) {
                            WorkerSwitcherDropdownMenu(
                                expanded = isShowingWorkerSwitcher,
                                deploymentState = deploymentState,
                                onSelectWorker = onSelectWorker,
                                onAddWorker = onAddWorker,
                                onDismiss = { isShowingWorkerSwitcher = false },
                            )
                        }
                    },
                )

                LinksStatsLine(
                    modifier = Modifier.padding(start = 20.dp, end = 20.dp, top = 6.dp),
                    deploymentState = deploymentState,
                )

                LinkSearchField(
                    modifier = Modifier.padding(start = 16.dp, end = 16.dp, top = 16.dp),
                    searchText = searchText,
                    onSearchTextChange = { value -> searchText = value },
                )

                PullToRefreshBox(
                    modifier = Modifier.fillMaxSize(),
                    isRefreshing = deploymentState.isRefreshing && deploymentState.hasLoadedLinks,
                    onRefresh = onRefresh,
                ) {
                    LazyColumn(
                        state = listState,
                        modifier = Modifier
                            .fillMaxSize()
                            .topFade(TOP_FADE_HEIGHT)
                            .bottomFade(BOTTOM_FADE_HEIGHT),
                        contentPadding = PaddingValues(
                            start = 16.dp,
                            end = 16.dp,
                            top = TOP_FADE_HEIGHT,
                            bottom = bottomPadding + if (showFloatingActionButton && onAddLink != null) 96.dp else 24.dp,
                        ),
                    ) {
                        if (deploymentState.isDemo) {
                            item(key = "demo-banner") {
                                DemoModeBanner(
                                    modifier = Modifier.padding(bottom = 12.dp),
                                    onExit = onExitDemo,
                                )
                            }
                        }

                        item(key = "database-notices") {
                            notices()
                        }

                        val refreshIssue = deploymentState.refreshIssue

                        // A changed key shows its own notice with "Scan QR Code" instead.
                        if (deploymentState.hasLoadedLinks && refreshIssue != null && !deploymentState.isKeyChanged) {
                            item(key = "refresh-issue") {
                                RefreshIssueBanner(
                                    modifier = Modifier.padding(bottom = 12.dp),
                                    message = deploymentIssueMessage(refreshIssue),
                                    onRetry = onRefresh,
                                )
                            }
                        }

                        if (visibleLinks.isEmpty()) {
                            item(key = "placeholder") {
                                val placeholderModifier = if (deploymentState.hasLoadedLinks) {
                                    Modifier
                                        .fillMaxWidth()
                                        .padding(top = 32.dp)
                                } else {
                                    Modifier.fillParentMaxSize()
                                }

                                LinksPlaceholder(
                                    modifier = placeholderModifier,
                                    deploymentState = deploymentState,
                                    searchText = searchText,
                                    visibleLinkCount = visibleLinks.size,
                                    onRetry = onRefresh,
                                    onRemoveWorker = onRemoveWorker,
                                    onClearSearch = { searchText = "" },
                                )
                            }
                        } else {
                            val lastLinkIndex = visibleLinks.lastIndex

                            itemsIndexed(items = visibleLinks, key = { _, link -> link.listKey }) { linkIndex, link ->
                                val isFirstLink = linkIndex == 0
                                val isLastLink = linkIndex == lastLinkIndex
                                val topCorner = if (isFirstLink) CARD_CORNER else 0.dp
                                val bottomCorner = if (isLastLink) CARD_CORNER else 0.dp
                                val segmentShape = RoundedCornerShape(
                                    topStart = topCorner,
                                    topEnd = topCorner,
                                    bottomStart = bottomCorner,
                                    bottomEnd = bottomCorner,
                                )
                                val copiedConfirmation = stringResource(R.string.copied_value_toast, link.displayBrandedUrl)
                                val isSelected = link.listKey == selectedLinkKey
                                val rowBackground = if (isSelected) BrandPalette.selectedRowFill else BrandSurfaces.cardBackground
                                val rowModifier = Modifier
                                    .fillMaxWidth()
                                    .clip(segmentShape)
                                    .background(rowBackground)
                                val selectedModifier = if (isSelected) rowModifier.semantics { selected = true } else rowModifier

                                Column(modifier = selectedModifier) {
                                    LinkRow(
                                        link = link,
                                        isDemo = deploymentState.isDemo,
                                        isCopied = copyFeedbackState.copiedValue == link.brandedUrl,
                                        onCopy = {
                                            copyFeedbackState.copy(
                                                context = context,
                                                view = view,
                                                value = link.brandedUrl,
                                                confirmation = copiedConfirmation,
                                            )
                                        },
                                        onOpen = { onOpenLink(link) },
                                        onEdit = if (onEditLink != null && link.isEditable) ({ onEditLink(link) }) else null,
                                        onDelete = if (onDeleteLink != null && link.isEditable) ({ onDeleteLink(link) }) else null,
                                    )

                                    if (!isLastLink) {
                                        HorizontalDivider(
                                            modifier = Modifier.padding(horizontal = 16.dp),
                                            thickness = Dp.Hairline,
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    if (isShowingWorkerSwitcher && !usesAnchoredWorkerMenu) {
        WorkerSwitcherSheet(
            deploymentState = deploymentState,
            onSelectWorker = onSelectWorker,
            onAddWorker = onAddWorker,
            onDismiss = { isShowingWorkerSwitcher = false },
        )
    }
}

/**
 * Links Header.
 *
 * Lays out the Worker identity button on the leading side and the round
 * Settings button on the trailing side.
 *
 * @param title - Title.
 * @param onOpenWorkerSwitcher - On open worker switcher.
 * @param onOpenSettings - On open settings.
 * @param workerSwitcherMenu - Optional anchored Workers dropdown menu.
 *
 * @private
 * @since 2.2.0
 */
@Composable
private fun LinksHeader(
    title: String,
    onOpenWorkerSwitcher: () -> Unit,
    onOpenSettings: () -> Unit,
    workerSwitcherMenu: @Composable () -> Unit = {},
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(start = 12.dp, end = 8.dp, top = 8.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(
            modifier = Modifier
                .weight(1f)
                .padding(end = 4.dp),
            contentAlignment = Alignment.CenterStart,
        ) {
            WorkerIdentityLabel(
                modifier = Modifier
                    .heightIn(min = 48.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .clickable(
                        role = Role.Button,
                        onClickLabel = stringResource(R.string.action_switch_workers),
                        onClick = onOpenWorkerSwitcher,
                    )
                    .padding(horizontal = 6.dp, vertical = 6.dp),
                title = title,
            )

            workerSwitcherMenu()
        }

        IconButton(onClick = onOpenSettings) {
            Box(
                modifier = Modifier
                    .size(40.dp)
                    .background(color = BrandSurfaces.cardBackground, shape = CircleShape),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    painter = painterResource(R.drawable.ic_settings),
                    contentDescription = stringResource(R.string.settings_title),
                    tint = MaterialTheme.colorScheme.onSurface,
                )
            }
        }
    }
}

/**
 * Search Session Key.
 *
 * Identifies what the list shows (a Worker, the demo, or nothing), so the
 * search clears when the person switches Workers.
 *
 * @param deploymentState - Deployment state.
 *
 * @return String
 *
 * @private
 * @since 2.2.0
 */
private fun searchSessionKey(deploymentState: DeploymentState): String {
    val selectedWorkerId = deploymentState.selectedWorkerId

    if (selectedWorkerId != null) {
        return selectedWorkerId
    }

    if (deploymentState.isDemo) {
        return "demo"
    }

    return ""
}

/**
 * Max Content Width.
 *
 * Keeps the list readable on tablets and foldables by capping its width.
 *
 * @private
 * @since 2.2.0
 */
private val MAX_CONTENT_WIDTH: Dp = 600.dp

/**
 * Top Fade Height.
 *
 * Height of the fade at the top of the links list, so rows soften out
 * under the search field instead of meeting a hard edge. The list starts
 * its content just below it.
 *
 * @private
 * @since 2.2.0
 */
private val TOP_FADE_HEIGHT: Dp = 12.dp

/**
 * Bottom Fade Height.
 *
 * Height of the fade at the bottom of the links list, which runs under the
 * navigation bar so rows soften out at the screen edge instead of stopping.
 *
 * @private
 * @since 2.2.0
 */
private val BOTTOM_FADE_HEIGHT: Dp = 28.dp

/**
 * Top Fade.
 *
 * Fades content from transparent at the top edge to fully shown at the
 * given height, drawn offscreen so only this layer's pixels are faded.
 *
 * @param height - Height.
 *
 * @returns The modifier with the fade applied.
 *
 * @private
 * @since 2.2.0
 */
private fun Modifier.topFade(height: Dp): Modifier {
    return this
        .graphicsLayer { compositingStrategy = CompositingStrategy.Offscreen }
        .drawWithContent {
            drawContent()

            drawRect(
                brush = Brush.verticalGradient(
                    colors = listOf(Color.Transparent, Color.Black),
                    startY = 0f,
                    endY = height.toPx(),
                ),
                blendMode = BlendMode.DstIn,
            )
        }
}

/**
 * Bottom Fade.
 *
 * Fades content from fully shown to transparent over the given height at
 * the bottom edge, drawn offscreen so only this layer's pixels are faded.
 *
 * @param height - Height.
 *
 * @returns The modifier with the fade applied.
 *
 * @private
 * @since 2.2.0
 */
private fun Modifier.bottomFade(height: Dp): Modifier {
    return this
        .graphicsLayer { compositingStrategy = CompositingStrategy.Offscreen }
        .drawWithContent {
            drawContent()

            val fadeStartY = this.size.height - height.toPx()

            drawRect(
                brush = Brush.verticalGradient(
                    colors = listOf(Color.Black, Color.Transparent),
                    startY = fadeStartY,
                    endY = this.size.height,
                ),
                blendMode = BlendMode.DstIn,
            )
        }
}

/**
 * Card Corner.
 *
 * Rounds the top of the first link and the bottom of the last link, so the
 * rows read as one card.
 *
 * @private
 * @since 2.2.0
 */
private val CARD_CORNER: Dp = 20.dp
