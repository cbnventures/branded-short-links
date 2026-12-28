package io.cbnventures.brandedshortlinks.ui.settings

import androidx.navigation3.runtime.NavKey
import io.cbnventures.brandedshortlinks.AppearanceKey
import io.cbnventures.brandedshortlinks.SettingsKey
import io.cbnventures.brandedshortlinks.WorkerDetailsKey
import io.cbnventures.brandedshortlinks.WorkerKey
import io.cbnventures.brandedshortlinks.data.DeploymentState

/**
 * Settings Pane Navigation.
 *
 * Coordinates the right-hand detail pane for two-pane landscape Settings:
 * default destination selection, replacing top-level detail entries, showing
 * the Back arrow only for nested drill-downs, and exiting Settings cleanly.
 *
 * @since 2.3.1
 */
public object SettingsPaneNavigation {
    /**
     * Settings Pane Navigation - Default Detail Key.
     *
     * Picks the sub-screen shown beside Settings when Settings opens on an
     * Expanded tablet.
     *
     * @param deploymentState - Deployment state.
     *
     * @return NavKey
     *
     * @since 2.3.1
     */
    public fun defaultDetailKey(deploymentState: DeploymentState): NavKey {
        if (deploymentState.isDemo || deploymentState.isDatabaseMode) {
            return WorkerDetailsKey
        }

        val selectedWorkerId = deploymentState.selectedWorkerId

        if (selectedWorkerId != null) {
            return WorkerKey(selectedWorkerId)
        }

        return AppearanceKey
    }

    /**
     * Settings Pane Navigation - Replace Detail Entries.
     *
     * Keeps everything up to and including SettingsKey, then places the newly
     * chosen Settings sub-screen directly above it.
     *
     * @param backStack - Back stack.
     * @param destination - Destination.
     *
     * @return List<NavKey>
     *
     * @since 2.3.1
     */
    public fun replaceDetailEntries(backStack: List<NavKey>, destination: NavKey): List<NavKey> {
        val settingsIndex = backStack.indexOfLast { key -> key == SettingsKey }

        if (settingsIndex < 0) {
            return backStack + destination
        }

        return backStack.subList(0, settingsIndex + 1) + destination
    }

    /**
     * Settings Pane Navigation - Open Nested From Placeholder.
     *
     * Pushes the placeholder's parent key and the nested child key above
     * SettingsKey so the right-pane TopAppBar shows its Back arrow and stepping
     * back returns to the parent screen.
     *
     * @param backStack - Back stack.
     * @param parent - Parent.
     * @param child - Child.
     *
     * @return List<NavKey>
     *
     * @since 2.3.1
     */
    public fun openNestedFromPlaceholder(
        backStack: List<NavKey>,
        parent: NavKey,
        child: NavKey,
    ): List<NavKey> {
        val settingsIndex = backStack.indexOfLast { key -> key == SettingsKey }

        if (settingsIndex < 0) {
            return backStack + parent + child
        }

        return backStack.subList(0, settingsIndex + 1) + parent + child
    }

    /**
     * Settings Pane Navigation - Shows Detail Back Button.
     *
     * Single-pane Settings always shows the Back arrow. Two-pane Settings shows
     * the right pane's Back arrow only when there is another Settings detail
     * screen beneath the top entry.
     *
     * @param backStack - Back stack.
     * @param usesTwoPaneSettings - Uses two-pane Settings.
     *
     * @return Boolean
     *
     * @since 2.3.1
     */
    public fun showsDetailBackButton(backStack: List<NavKey>, usesTwoPaneSettings: Boolean): Boolean {
        if (!usesTwoPaneSettings) {
            return true
        }

        val settingsIndex = backStack.indexOfLast { key -> key == SettingsKey }

        if (settingsIndex < 0) {
            return true
        }

        val detailDepth = backStack.lastIndex - settingsIndex

        return detailDepth > 1
    }

    /**
     * Settings Pane Navigation - Exit Settings Back Stack.
     *
     * Drops SettingsKey and every Settings sub-screen above it so exiting
     * Settings returns directly to Links.
     *
     * @param backStack - Back stack.
     *
     * @return List<NavKey>
     *
     * @since 2.3.1
     */
    public fun exitSettingsBackStack(backStack: List<NavKey>): List<NavKey> {
        val settingsIndex = backStack.indexOfLast { key -> key == SettingsKey }

        if (settingsIndex < 0) {
            return backStack
        }

        return backStack.subList(0, settingsIndex)
    }
}
