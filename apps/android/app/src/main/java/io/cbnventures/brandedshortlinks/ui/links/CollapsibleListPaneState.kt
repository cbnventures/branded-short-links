package io.cbnventures.brandedshortlinks.ui.links

/**
 * Collapsible Pane Back Result.
 *
 * Reports whether a Back press expanded a collapsed sidebar or should pass
 * through to the normal navigation stack.
 *
 * @since 2.3.1
 */
public enum class CollapsiblePaneBackResult {
    ExpandListPane,
    PassThrough,
}

/**
 * Collapsible List Pane State.
 *
 * Tracks whether the tablet Links sidebar is collapsed to give Link Detail
 * full window width, with clean transitions across width changes and Back.
 *
 * @param isListPaneCollapsed - Is list pane collapsed.
 *
 * @since 2.3.1
 */
public data class CollapsibleListPaneState(
    public val isListPaneCollapsed: Boolean = false,
) {
    /**
     * Collapsible List Pane State - Is Showing List Pane.
     *
     * @param supportsCollapsibleListPane - Supports collapsible list pane.
     *
     * @return Boolean
     *
     * @since 2.3.1
     */
    public fun isShowingListPane(supportsCollapsibleListPane: Boolean): Boolean {
        if (!supportsCollapsibleListPane) {
            return false
        }

        return !this.isListPaneCollapsed
    }

    /**
     * Collapsible List Pane State - Is Detail Full Width.
     *
     * @param supportsCollapsibleListPane - Supports collapsible list pane.
     *
     * @return Boolean
     *
     * @since 2.3.1
     */
    public fun isDetailFullWidth(supportsCollapsibleListPane: Boolean): Boolean {
        if (!supportsCollapsibleListPane) {
            return true
        }

        return this.isListPaneCollapsed
    }

    /**
     * Collapsible List Pane State - Toggle.
     *
     * @param supportsCollapsibleListPane - Supports collapsible list pane.
     *
     * @return CollapsibleListPaneState
     *
     * @since 2.3.1
     */
    public fun toggle(supportsCollapsibleListPane: Boolean): CollapsibleListPaneState {
        if (!supportsCollapsibleListPane) {
            return CollapsibleListPaneState(isListPaneCollapsed = false)
        }

        return CollapsibleListPaneState(isListPaneCollapsed = !this.isListPaneCollapsed)
    }

    /**
     * Collapsible List Pane State - On Width Class Changed.
     *
     * Resets collapsed state whenever the window drops to Compact width.
     *
     * @param supportsCollapsibleListPane - Supports collapsible list pane.
     *
     * @return CollapsibleListPaneState
     *
     * @since 2.3.1
     */
    public fun onWidthClassChanged(supportsCollapsibleListPane: Boolean): CollapsibleListPaneState {
        if (!supportsCollapsibleListPane) {
            return CollapsibleListPaneState(isListPaneCollapsed = false)
        }

        return this
    }

    /**
     * Collapsible List Pane State - On Select Link.
     *
     * Keeps the current collapsed state when the selected link updates.
     *
     * @param selectedLinkKey - Selected link key.
     *
     * @return CollapsibleListPaneState
     *
     * @since 2.3.1
     */
    @Suppress("UNUSED_PARAMETER")
    public fun onSelectLink(selectedLinkKey: String): CollapsibleListPaneState {
        return this
    }

    /**
     * Collapsible List Pane State - On Back Pressed.
     *
     * Expands the list pane once if collapsed on a tablet; otherwise passes
     * Back through so the app exits cleanly with zero Back-button trap.
     *
     * @param supportsCollapsibleListPane - Supports collapsible list pane.
     *
     * @return Pair<CollapsibleListPaneState, CollapsiblePaneBackResult>
     *
     * @since 2.3.1
     */
    public fun onBackPressed(supportsCollapsibleListPane: Boolean): Pair<CollapsibleListPaneState, CollapsiblePaneBackResult> {
        if (supportsCollapsibleListPane && this.isListPaneCollapsed) {
            return CollapsibleListPaneState(isListPaneCollapsed = false) to CollapsiblePaneBackResult.ExpandListPane
        }

        return this to CollapsiblePaneBackResult.PassThrough
    }
}
