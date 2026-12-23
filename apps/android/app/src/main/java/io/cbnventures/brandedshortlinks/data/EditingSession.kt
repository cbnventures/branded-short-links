package io.cbnventures.brandedshortlinks.data

/**
 * Editing Session ID.
 *
 * Binds an editing form to the Worker and session it opened in, so a result
 * from an older session is dropped instead of reaching another Worker.
 *
 * @since 2.3.0
 */
public data class EditingSessionId(
    /**
     * Editing Session ID - Generation.
     *
     * @since 2.3.0
     */
    public val generation: Int,

    /**
     * Editing Session ID - Worker ID.
     *
     * @since 2.3.0
     */
    public val workerId: String?,

    /**
     * Editing Session ID - Is Demo.
     *
     * @since 2.3.0
     */
    public val isDemo: Boolean,
)

/**
 * Editing Permission.
 *
 * Names what a change needs from the signed-in role.
 *
 * @since 2.3.0
 */
public enum class EditingPermission {
    /**
     * Editing Permission - Edit Links.
     *
     * Editors and Admins.
     *
     * @since 2.3.0
     */
    EditLinks,

    /**
     * Editing Permission - Manage Worker.
     *
     * Admins only: trackers, access tokens and Worker settings.
     *
     * @since 2.3.0
     */
    ManageWorker;

    /**
     * Editing Permission - Is Allowed.
     *
     * @param role - Role.
     *
     * @return Boolean
     *
     * @since 2.3.0
     */
    public fun isAllowed(role: DeploymentRole): Boolean {
        return when (this) {
            EditLinks -> {
                role.canEditLinks
            }

            ManageWorker -> {
                role.canManageWorker
            }

            else -> {
                false
            }
        }
    }
}

/**
 * Tracker Reload.
 *
 * Says what reloading a tracker after a conflict found.
 *
 * @since 2.3.0
 */
public sealed interface TrackerReload {
    /**
     * Tracker Reload - Latest.
     *
     * @since 2.3.0
     */
    public data class Latest(
        /**
         * Tracker Reload - Latest - Tracker.
         *
         * @since 2.3.0
         */
        public val tracker: DeploymentTracker,
    ) : TrackerReload

    /**
     * Tracker Reload - Gone.
     *
     * The tracker was deleted elsewhere.
     *
     * @since 2.3.0
     */
    public data object Gone : TrackerReload

    /**
     * Tracker Reload - Unavailable.
     *
     * The session changed or the Worker didn't answer.
     *
     * @since 2.3.0
     */
    public data object Unavailable : TrackerReload
}

/**
 * Access Key Replacement Exception.
 *
 * Thrown when a re-scanned QR code belongs to another Worker; nothing is
 * changed.
 *
 * @since 2.3.0
 */
public class AccessKeyReplacementException : Exception("This QR code is for a different Worker.")
