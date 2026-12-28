package io.cbnventures.brandedshortlinks.ui.links

import io.cbnventures.brandedshortlinks.data.DeploymentLink

/**
 * Tablet Link Selection.
 *
 * Resolves which link fills the detail pane in two-pane mode without pushing
 * synthetic back-stack entries that could trap the system Back button.
 *
 * @since 2.3.1
 */
public object TabletLinkSelection {
    /**
     * Tablet Link Selection - Resolve Selected Link Key.
     *
     * Returns the list key to show in the detail pane, or null when the
     * Worker has no links. Keeps the current selection while it remains
     * visible (or during a zero-match search), otherwise selects the first
     * visible link.
     *
     * @param visibleLinks - Visible links.
     * @param currentSelectedKey - Current selected key.
     * @param hasActiveSearch - Has active search.
     * @param allLinks - All links.
     *
     * @return String?
     *
     * @since 2.3.1
     */
    public fun resolveSelectedLinkKey(
        visibleLinks: List<DeploymentLink>,
        currentSelectedKey: String?,
        hasActiveSearch: Boolean,
        allLinks: List<DeploymentLink>,
    ): String? {
        if (allLinks.isEmpty()) {
            return null
        }

        if (visibleLinks.isEmpty()) {
            if (hasActiveSearch && currentSelectedKey != null) {
                val stillExists = allLinks.any { link -> link.listKey == currentSelectedKey }

                if (stillExists) {
                    return currentSelectedKey
                }
            }

            return null
        }

        if (currentSelectedKey != null) {
            val isStillVisible = visibleLinks.any { link -> link.listKey == currentSelectedKey }

            if (isStillVisible) {
                return currentSelectedKey
            }
        }

        return visibleLinks.first().listKey
    }

    /**
     * Tablet Link Selection - Reconcile Visible Links.
     *
     * Keeps the visible link list aligned with the live Worker links even while
     * the list pane is collapsed and out of composition (for example after a
     * link is deleted from the detail top bar).
     *
     * @param allLinks - All links.
     * @param cachedVisibleLinks - Cached visible links.
     * @param isListPaneCollapsed - Is list pane collapsed.
     * @param hasActiveSearch - Has active search.
     *
     * @return List<DeploymentLink>
     *
     * @since 2.3.1
     */
    public fun reconcileVisibleLinks(
        allLinks: List<DeploymentLink>,
        cachedVisibleLinks: List<DeploymentLink>,
        isListPaneCollapsed: Boolean,
        hasActiveSearch: Boolean,
    ): List<DeploymentLink> {
        if (!hasActiveSearch) {
            return allLinks
        }

        if (!isListPaneCollapsed) {
            return cachedVisibleLinks
        }

        val liveKeys = allLinks.map { link -> link.listKey }.toSet()

        return cachedVisibleLinks.filter { link -> liveKeys.contains(link.listKey) }
    }

    /**
     * Tablet Link Selection - Should Push Detail Key.
     *
     * Compact single-pane navigation pushes LinkDetailKey onto the back stack;
     * two-pane tablet layouts render the selected link beside the list so Back
     * exits cleanly.
     *
     * @param usesTwoPaneLinks - Uses two-pane Links.
     *
     * @return Boolean
     *
     * @since 2.3.1
     */
    public fun shouldPushDetailKey(usesTwoPaneLinks: Boolean): Boolean {
        return !usesTwoPaneLinks
    }
}
