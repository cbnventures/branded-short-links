package io.cbnventures.brandedshortlinks.ui.links

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.expandHorizontally
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkHorizontally
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.VerticalDivider
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.navigation3.runtime.NavEntry
import androidx.navigation3.runtime.NavKey
import androidx.navigation3.scene.Scene
import androidx.navigation3.scene.SceneStrategy
import androidx.navigation3.scene.SceneStrategyScope
import io.cbnventures.brandedshortlinks.ui.AdaptiveLayoutSpec

/**
 * Collapsible List Detail Scene Strategy.
 *
 * Displays the Links list and Link Detail side by side on Medium and Expanded
 * tablets (`>= 600dp`), lets the user collapse the left list pane to give the
 * detail pane full width, and anchors the primary Extended FAB to the overall
 * window so it never overlaps list rows. Returns null on Compact phones so
 * single-pane navigation stays unchanged.
 *
 * @param adaptiveLayoutSpec - Adaptive layout spec.
 * @param collapsibleState - Collapsible list pane state.
 * @param detailPlaceholder - Detail content shown beside the list when no detail entry is stacked.
 * @param floatingActionButton - Window-level Extended FAB shown at the bottom-end.
 *
 * @since 2.3.1
 */
public class CollapsibleListDetailSceneStrategy(
    private val adaptiveLayoutSpec: AdaptiveLayoutSpec,
    private val collapsibleState: CollapsibleListPaneState,
    private val detailPlaceholder: @Composable () -> Unit,
    private val floatingActionButton: @Composable () -> Unit,
) : SceneStrategy<NavKey> {
    /**
     * Collapsible List Detail Scene Strategy - Calculate Scene.
     *
     * @param entries - Entries.
     *
     * @return Scene<NavKey>?
     *
     * @since 2.3.1
     */
    public override fun SceneStrategyScope<NavKey>.calculateScene(entries: List<NavEntry<NavKey>>): Scene<NavKey>? {
        if (!adaptiveLayoutSpec.usesTwoPaneLinks) {
            return null
        }

        val lastEntry = entries.lastOrNull()

        if (lastEntry == null) {
            return null
        }

        val isLastList = lastEntry.metadata.containsKey(LIST_PANE_KEY)
        val isLastDetail = lastEntry.metadata.containsKey(DETAIL_PANE_KEY)

        if (!isLastList && !isLastDetail) {
            return null
        }

        val listEntry = entries.lastOrNull { entry -> entry.metadata.containsKey(LIST_PANE_KEY) }

        if (listEntry == null) {
            return null
        }

        val detailEntry = if (isLastDetail) lastEntry else null
        val sceneEntries = if (detailEntry != null) listOf(listEntry, detailEntry) else listOf(listEntry)

        return CollapsibleListDetailScene(
            key = listEntry.contentKey,
            entries = sceneEntries,
            previousEntries = emptyList(),
            listEntry = listEntry,
            detailEntry = detailEntry,
            adaptiveLayoutSpec = adaptiveLayoutSpec,
            collapsibleState = collapsibleState,
            detailPlaceholder = detailPlaceholder,
            floatingActionButton = floatingActionButton,
        )
    }

    public companion object {
        /**
         * Collapsible List Detail Scene Strategy - List Pane Key.
         *
         * @private
         * @since 2.3.1
         */
        private const val LIST_PANE_KEY: String = "bsl.collapsible.listPane"

        /**
         * Collapsible List Detail Scene Strategy - Detail Pane Key.
         *
         * @private
         * @since 2.3.1
         */
        private const val DETAIL_PANE_KEY: String = "bsl.collapsible.detailPane"

        /**
         * Collapsible List Detail Scene Strategy - List Pane Metadata.
         *
         * @return Map<String, Any>
         *
         * @since 2.3.1
         */
        public fun listPane(): Map<String, Any> {
            return mapOf(LIST_PANE_KEY to true)
        }

        /**
         * Collapsible List Detail Scene Strategy - Detail Pane Metadata.
         *
         * @return Map<String, Any>
         *
         * @since 2.3.1
         */
        public fun detailPane(): Map<String, Any> {
            return mapOf(DETAIL_PANE_KEY to true)
        }
    }
}

/**
 * Collapsible List Detail Scene.
 *
 * @param key - Scene key.
 * @param entries - Active entries rendered by this scene.
 * @param previousEntries - Previous entries for predictive back.
 * @param listEntry - List pane entry.
 * @param detailEntry - Optional stacked detail pane entry.
 * @param adaptiveLayoutSpec - Adaptive layout spec.
 * @param collapsibleState - Collapsible list pane state.
 * @param detailPlaceholder - Fallback detail content when no detail entry is stacked.
 * @param floatingActionButton - Overall-window bottom-end FAB.
 *
 * @private
 * @since 2.3.1
 */
private class CollapsibleListDetailScene(
    public override val key: Any,
    public override val entries: List<NavEntry<NavKey>>,
    public override val previousEntries: List<NavEntry<NavKey>>,
    private val listEntry: NavEntry<NavKey>,
    private val detailEntry: NavEntry<NavKey>?,
    private val adaptiveLayoutSpec: AdaptiveLayoutSpec,
    private val collapsibleState: CollapsibleListPaneState,
    private val detailPlaceholder: @Composable () -> Unit,
    private val floatingActionButton: @Composable () -> Unit,
) : Scene<NavKey> {
    public override val content: @Composable () -> Unit = {
        val isShowingList = collapsibleState.isShowingListPane(adaptiveLayoutSpec.supportsCollapsibleListPane)

        Box(modifier = Modifier.fillMaxSize()) {
            Row(modifier = Modifier.fillMaxSize()) {
                AnimatedVisibility(
                    visible = isShowingList,
                    enter = expandHorizontally() + fadeIn(),
                    exit = shrinkHorizontally() + fadeOut(),
                ) {
                    Row(modifier = Modifier.fillMaxHeight()) {
                        Box(
                            modifier = Modifier
                                .width(adaptiveLayoutSpec.linksListPaneWidthDp.dp)
                                .fillMaxHeight(),
                        ) {
                            listEntry.Content()
                        }

                        VerticalDivider(
                            thickness = 1.dp,
                            color = MaterialTheme.colorScheme.outlineVariant,
                        )
                    }
                }

                Box(
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxHeight(),
                ) {
                    val currentDetailEntry = detailEntry

                    if (currentDetailEntry != null) {
                        currentDetailEntry.Content()
                    } else {
                        detailPlaceholder()
                    }
                }
            }

            Box(
                modifier = Modifier
                    .align(Alignment.BottomEnd)
                    .navigationBarsPadding()
                    .padding(16.dp),
            ) {
                floatingActionButton()
            }
        }
    }
}
