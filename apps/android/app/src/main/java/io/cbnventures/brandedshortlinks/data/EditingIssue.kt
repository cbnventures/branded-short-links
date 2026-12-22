package io.cbnventures.brandedshortlinks.data

/**
 * Edited Item.
 *
 * What a change was about, which picks the wording of a conflict or a taken
 * name.
 *
 * @since UNRELEASED
 */
public enum class EditedItem {
    /**
     * Edited Item - Link.
     *
     * A short link.
     *
     * @since UNRELEASED
     */
    Link,

    /**
     * Edited Item - Tracker.
     *
     * A tracker.
     *
     * @since UNRELEASED
     */
    Tracker,

    /**
     * Edited Item - Access Token.
     *
     * An access token.
     *
     * @since UNRELEASED
     */
    AccessToken,

    /**
     * Edited Item - Settings.
     *
     * The Worker settings, or the session.
     *
     * @since UNRELEASED
     */
    Settings,
}

/**
 * Editing Issue.
 *
 * Every reason a change, or a Database-mode read, can fail, matching the
 * Apple app's editing errors so both apps say the same thing.
 *
 * @since UNRELEASED
 */
public sealed interface EditingIssue {
    /**
     * Editing Issue - Conflict.
     *
     * HTTP 412: the item changed since it was opened (another device saved,
     * or a restore ran).
     *
     * @since UNRELEASED
     */
    public data class Conflict(
        /**
         * Editing Issue - Conflict - Item.
         *
         * What changed.
         *
         * @since UNRELEASED
         */
        public val item: EditedItem,
    ) : EditingIssue

    /**
     * Editing Issue - Removed.
     *
     * HTTP 404 "not_found": the item is gone.
     *
     * @since UNRELEASED
     */
    public data class Removed(
        /**
         * Editing Issue - Removed - Item.
         *
         * What is gone.
         *
         * @since UNRELEASED
         */
        public val item: EditedItem,
    ) : EditingIssue

    /**
     * Editing Issue - Writes Paused.
     *
     * HTTP 409 "content_writes_paused": a restore or a switch to Config mode
     * is running.
     *
     * @since UNRELEASED
     */
    public data class WritesPaused(
        /**
         * Editing Issue - Writes Paused - Reason.
         *
         * "restore" or "disable".
         *
         * @since UNRELEASED
         */
        public val reason: String,
    ) : EditingIssue

    /**
     * Editing Issue - Daily Limit.
     *
     * HTTP 503 "daily_limit": Cloudflare's free daily database limit was
     * reached.
     *
     * @since UNRELEASED
     */
    public data class DailyLimit(
        /**
         * Editing Issue - Daily Limit - Resets At Millis.
         *
         * When changes can be saved again, shown in the device's time zone.
         *
         * @since UNRELEASED
         */
        public val resetsAtMillis: Long,
    ) : EditingIssue

    /**
     * Editing Issue - Forbidden Role.
     *
     * HTTP 403 "forbidden_role", or a role check in the app: the token can
     * view the Worker but not make this change.
     *
     * @since UNRELEASED
     */
    public data object ForbiddenRole : EditingIssue

    /**
     * Editing Issue - Locked.
     *
     * HTTP 409 "locked": the CLI is changing the Worker.
     *
     * @since UNRELEASED
     */
    public data object Locked : EditingIssue

    /**
     * Editing Issue - Last Admin.
     *
     * HTTP 409 "last_admin": the last Admin token can't be revoked.
     *
     * @since UNRELEASED
     */
    public data object LastAdmin : EditingIssue

    /**
     * Editing Issue - Shortcode Taken.
     *
     * HTTP 409 "shortcode_taken".
     *
     * @since UNRELEASED
     */
    public data object ShortcodeTaken : EditingIssue

    /**
     * Editing Issue - Name Taken.
     *
     * HTTP 409 "name_taken" for a tracker or an access token.
     *
     * @since UNRELEASED
     */
    public data class NameTaken(
        /**
         * Editing Issue - Name Taken - Item.
         *
         * A tracker or an access token.
         *
         * @since UNRELEASED
         */
        public val item: EditedItem,

        /**
         * Editing Issue - Name Taken - Name.
         *
         * The name that is taken.
         *
         * @since UNRELEASED
         */
        public val name: String,
    ) : EditingIssue

    /**
     * Editing Issue - Reserved Shortcode.
     *
     * HTTP 400 "reserved_shortcode".
     *
     * @since UNRELEASED
     */
    public data object ReservedShortcode : EditingIssue

    /**
     * Editing Issue - Invalid Request.
     *
     * Any other HTTP 400.
     *
     * @since UNRELEASED
     */
    public data object InvalidRequest : EditingIssue

    /**
     * Editing Issue - Config Mode.
     *
     * HTTP 409 "config_mode", or a change attempted where only Config mode
     * is known.
     *
     * @since UNRELEASED
     */
    public data object ConfigMode : EditingIssue

    /**
     * Editing Issue - Outdated Worker.
     *
     * The Worker is too old for editing, or answered 503 "schema_outdated".
     *
     * @since UNRELEASED
     */
    public data object OutdatedWorker : EditingIssue

    /**
     * Editing Issue - Invalid Credentials.
     *
     * HTTP 401: the username or access key is wrong or was revoked.
     *
     * @since UNRELEASED
     */
    public data object InvalidCredentials : EditingIssue

    /**
     * Editing Issue - Key Changed.
     *
     * HTTP 401 "key_changed": a deploy replaced this access key.
     *
     * @since UNRELEASED
     */
    public data object KeyChanged : EditingIssue

    /**
     * Editing Issue - Blocked By Security Rules.
     *
     * HTTP 403 from a Cloudflare block or challenge page, not the Worker.
     *
     * @since UNRELEASED
     */
    public data object BlockedBySecurityRules : EditingIssue

    /**
     * Editing Issue - Connection Failed.
     *
     * No HTTP answer arrived.
     *
     * @since UNRELEASED
     */
    public data class ConnectionFailed(
        /**
         * Editing Issue - Connection Failed - Failure.
         *
         * The kind of network failure.
         *
         * @since UNRELEASED
         */
        public val failure: ConnectionFailure,

        /**
         * Editing Issue - Connection Failed - Detail.
         *
         * The exception name, for the catch-all message.
         *
         * @since UNRELEASED
         */
        public val detail: String,
    ) : EditingIssue

    /**
     * Editing Issue - Unexpected Status.
     *
     * Any status the v2 API doesn't define.
     *
     * @since UNRELEASED
     */
    public data class UnexpectedStatus(
        /**
         * Editing Issue - Unexpected Status - Status Code.
         *
         * The status the Worker answered with.
         *
         * @since UNRELEASED
         */
        public val statusCode: Int,
    ) : EditingIssue

    /**
     * Editing Issue - Unreadable Response.
     *
     * A successful answer that isn't the JSON the v2 API promises.
     *
     * @since UNRELEASED
     */
    public data object UnreadableResponse : EditingIssue

    /**
     * Editing Issue - Session Changed.
     *
     * The form was opened for another Worker or the demo, so nothing was
     * sent.
     *
     * @since UNRELEASED
     */
    public data object SessionChanged : EditingIssue

    /**
     * Editing Issue - Editing Locked.
     *
     * Full App Access isn't active (any more), so nothing was sent.
     *
     * @since UNRELEASED
     */
    public data object EditingLocked : EditingIssue

    /**
     * Editing Issue - Is Offline.
     *
     * Reports whether the change failed because the device has no
     * connection.
     *
     * @since UNRELEASED
     */
    public val isOffline: Boolean
        get() = this is ConnectionFailed && this.failure == ConnectionFailure.Offline

    /**
     * Editing Issue - Needs Refresh.
     *
     * Reports whether the list on screen is out of date after this issue (a
     * conflict, a removed item, or a changed role or key), so the app reloads
     * it.
     *
     * @since UNRELEASED
     */
    public val needsRefresh: Boolean
        get() {
            return when (this) {
                is Conflict -> {
                    true
                }

                is Removed -> {
                    true
                }

                ForbiddenRole -> {
                    true
                }

                ConfigMode -> {
                    true
                }

                KeyChanged -> {
                    true
                }

                InvalidCredentials -> {
                    true
                }

                else -> {
                    false
                }
            }
        }

    /**
     * Editing Issue - Companion.
     *
     * Carries v1 and transport issues over into editing issues.
     *
     * @since UNRELEASED
     */
    public companion object {
        /**
         * Editing Issue - From Deployment Issue.
         *
         * Maps a transport or v1 issue to the editing issue the forms show.
         *
         * @param issue - Issue.
         *
         * @return EditingIssue
         *
         * @since UNRELEASED
         */
        public fun fromDeploymentIssue(issue: DeploymentIssue): EditingIssue {
            return when (issue) {
                DeploymentIssue.InvalidCredentials -> {
                    InvalidCredentials
                }

                DeploymentIssue.KeyChanged -> {
                    KeyChanged
                }

                is DeploymentIssue.ConnectionFailed -> {
                    ConnectionFailed(issue.failure, issue.detail)
                }

                is DeploymentIssue.UnexpectedStatus -> {
                    UnexpectedStatus(issue.statusCode)
                }

                is DeploymentIssue.Redirected -> {
                    UnexpectedStatus(issue.statusCode)
                }

                DeploymentIssue.AppAccessUnavailable -> {
                    OutdatedWorker
                }

                is DeploymentIssue.UnsupportedApiVersion -> {
                    OutdatedWorker
                }

                else -> {
                    UnreadableResponse
                }
            }
        }
    }
}

/**
 * Editing Exception.
 *
 * Carries an editing issue through code that throws.
 *
 * @since UNRELEASED
 */
public class EditingException(
    /**
     * Editing Exception - Issue.
     *
     * Why the change or read failed.
     *
     * @since UNRELEASED
     */
    public val issue: EditingIssue,
) : Exception(issue.toString())
