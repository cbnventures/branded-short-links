package io.cbnventures.brandedshortlinks.data

/**
 * Editing Session ID.
 *
 * Binds an editing form to the Worker and session it opened in, so a result
 * from an older session is dropped instead of reaching another Worker.
 *
 * @since UNRELEASED
 */
public data class EditingSessionId(
    /**
     * Editing Session ID - Generation.
     *
     * @since UNRELEASED
     */
    public val generation: Int,

    /**
     * Editing Session ID - Worker ID.
     *
     * @since UNRELEASED
     */
    public val workerId: String?,

    /**
     * Editing Session ID - Is Demo.
     *
     * @since UNRELEASED
     */
    public val isDemo: Boolean,
)

/**
 * Editing Permission.
 *
 * Names what a change needs from the signed-in role.
 *
 * @since UNRELEASED
 */
public enum class EditingPermission {
    /**
     * Editing Permission - Edit Links.
     *
     * Editors and Admins.
     *
     * @since UNRELEASED
     */
    EditLinks,

    /**
     * Editing Permission - Manage Worker.
     *
     * Admins only: trackers, access tokens and Worker settings.
     *
     * @since UNRELEASED
     */
    ManageWorker;

    /**
     * Editing Permission - Is Allowed.
     *
     * @param role - Role.
     *
     * @return Boolean
     *
     * @since UNRELEASED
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
 * @since UNRELEASED
 */
public sealed interface TrackerReload {
    /**
     * Tracker Reload - Latest.
     *
     * @since UNRELEASED
     */
    public data class Latest(
        /**
         * Tracker Reload - Latest - Tracker.
         *
         * @since UNRELEASED
         */
        public val tracker: DeploymentTracker,
    ) : TrackerReload

    /**
     * Tracker Reload - Gone.
     *
     * The tracker was deleted elsewhere.
     *
     * @since UNRELEASED
     */
    public data object Gone : TrackerReload

    /**
     * Tracker Reload - Unavailable.
     *
     * The session changed or the Worker didn't answer.
     *
     * @since UNRELEASED
     */
    public data object Unavailable : TrackerReload
}

/**
 * Access Key Replacement Exception.
 *
 * Thrown when a re-scanned QR code belongs to another Worker; nothing is
 * changed.
 *
 * @since UNRELEASED
 */
public class AccessKeyReplacementException : Exception("This QR code is for a different Worker.")
