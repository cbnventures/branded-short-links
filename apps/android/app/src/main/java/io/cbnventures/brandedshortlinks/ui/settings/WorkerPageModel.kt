package io.cbnventures.brandedshortlinks.ui.settings

import androidx.annotation.StringRes
import io.cbnventures.brandedshortlinks.R
import io.cbnventures.brandedshortlinks.data.DeploymentCredentials
import io.cbnventures.brandedshortlinks.data.DeploymentState

/**
 * Worker Page.
 *
 * What a Worker's page in Settings lists. Every Worker has its domain and
 * username; the link count, last update, and Worker Details row are only
 * known for the Worker that is open, so other Workers leave them out.
 *
 * @param worker - Worker.
 * @param isOpen - Whether the Worker is the one open on the links screen.
 * @param linkCount - Link count of the open Worker, or null.
 * @param lastRefreshMillis - When the open Worker's links last loaded, or null.
 * @param showsWorkerDetails - Whether the open Database-mode Worker gets the Worker Details row.
 *
 * @since 2.3.0
 */
public data class WorkerPage(
    val worker: DeploymentCredentials,
    val isOpen: Boolean,
    val linkCount: Int?,
    val lastRefreshMillis: Long?,
    val showsWorkerDetails: Boolean,
) {
    public companion object {
        /**
         * Worker Page - From.
         *
         * Builds the page for an added Worker, or null when it is no longer
         * added or the demo is on, so the screen can close.
         *
         * @param state - Deployment state.
         * @param workerId - Worker ID.
         *
         * @returns The page, or null.
         *
         * @since 2.3.0
         */
        public fun from(state: DeploymentState, workerId: String): WorkerPage? {
            val worker = state.workers.firstOrNull { candidate -> candidate.id == workerId }

            if (worker == null || state.isDemo) {
                return null
            }

            val isOpen = worker.id == state.selectedWorkerId

            if (!isOpen) {
                return WorkerPage(worker = worker, isOpen = false, linkCount = null, lastRefreshMillis = null, showsWorkerDetails = false)
            }

            return WorkerPage(
                worker = worker,
                isOpen = true,
                linkCount = if (state.hasLoadedLinks) state.links.size else null,
                lastRefreshMillis = state.lastRefreshMillis,
                showsWorkerDetails = state.isDatabaseMode,
            )
        }

        /**
         * Worker Page - Settings shows worker details.
         *
         * Settings keeps its own Worker Details row only for the demo; a
         * real Worker's row is on its page.
         *
         * @param state - Deployment state.
         *
         * @returns Whether Settings lists Worker Details.
         *
         * @since 2.3.0
         */
        public fun settingsShowsWorkerDetails(state: DeploymentState): Boolean {
            return state.isDemo
        }

        /**
         * Worker Page - Details mode resource.
         *
         * The Mode value on Worker Details: "Demo" in the demo, matching
         * Settings, otherwise "Database" (the only mode that has details).
         *
         * @param state - Deployment state.
         *
         * @returns The mode's string resource.
         *
         * @since 2.3.0
         */
        @StringRes
        public fun detailsModeResource(state: DeploymentState): Int {
            if (state.isDemo) {
                return R.string.settings_mode_demo
            }

            return R.string.mode_database
        }
    }
}
