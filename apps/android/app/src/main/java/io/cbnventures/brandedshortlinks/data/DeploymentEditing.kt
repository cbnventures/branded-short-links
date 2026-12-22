package io.cbnventures.brandedshortlinks.data

/**
 * Deployment Editing.
 *
 * Everything the editing screens read and change on a Database-mode
 * Worker. The Worker's v2 API and the on-device demo both provide it. Every
 * function throws an editing exception when it fails.
 *
 * @since UNRELEASED
 */
public interface DeploymentEditing {
    /**
     * Deployment Editing - Links.
     *
     * Every link with its ID, ETag, and seven-day clicks.
     *
     * @return List<DeploymentLink>
     *
     * @since UNRELEASED
     */
    public suspend fun links(): List<DeploymentLink>

    /**
     * Deployment Editing - Create Link.
     *
     * Adds a link.
     *
     * @param draft - Draft.
     *
     * @return DeploymentLink
     *
     * @since UNRELEASED
     */
    public suspend fun createLink(draft: LinkDraft): DeploymentLink

    /**
     * Deployment Editing - Update Link.
     *
     * Changes a link at the version given.
     *
     * @param id - ID.
     * @param etag - ETag.
     * @param draft - Draft.
     *
     * @return DeploymentLink
     *
     * @since UNRELEASED
     */
    public suspend fun updateLink(id: String, etag: String, draft: LinkDraft): DeploymentLink

    /**
     * Deployment Editing - Delete Link.
     *
     * Deletes a link at the version given.
     *
     * @param id - ID.
     * @param etag - ETag.
     *
     * @since UNRELEASED
     */
    public suspend fun deleteLink(id: String, etag: String)

    /**
     * Deployment Editing - Clicks.
     *
     * Reads a link's clicks per UTC day for a range.
     *
     * @param linkId - Link ID.
     * @param range - Range.
     *
     * @return LinkClicks
     *
     * @since UNRELEASED
     */
    public suspend fun clicks(linkId: String, range: ClickRange): LinkClicks

    /**
     * Deployment Editing - Trackers.
     *
     * Every tracker; Admin only.
     *
     * @return List<DeploymentTracker>
     *
     * @since UNRELEASED
     */
    public suspend fun trackers(): List<DeploymentTracker>

    /**
     * Deployment Editing - Create Tracker.
     *
     * Adds a tracker.
     *
     * @param draft - Draft.
     *
     * @return DeploymentTracker
     *
     * @since UNRELEASED
     */
    public suspend fun createTracker(draft: TrackerDraft): DeploymentTracker

    /**
     * Deployment Editing - Update Tracker.
     *
     * Changes a tracker at the version given, keeping stored fields the
     * draft leaves out.
     *
     * @param id - ID.
     * @param etag - ETag.
     * @param draft - Draft.
     *
     * @return DeploymentTracker
     *
     * @since UNRELEASED
     */
    public suspend fun updateTracker(id: String, etag: String, draft: TrackerDraft): DeploymentTracker

    /**
     * Deployment Editing - Delete Tracker.
     *
     * Deletes a tracker at the version given.
     *
     * @param id - ID.
     * @param etag - ETag.
     *
     * @since UNRELEASED
     */
    public suspend fun deleteTracker(id: String, etag: String)

    /**
     * Deployment Editing - Access Tokens.
     *
     * Every access token; Admin only.
     *
     * @return List<DeploymentAccessToken>
     *
     * @since UNRELEASED
     */
    public suspend fun accessTokens(): List<DeploymentAccessToken>

    /**
     * Deployment Editing - Create Access Token.
     *
     * Creates a token and returns its key, shown once.
     *
     * @param draft - Draft.
     *
     * @return CreatedAccessToken
     *
     * @since UNRELEASED
     */
    public suspend fun createAccessToken(draft: AccessTokenDraft): CreatedAccessToken

    /**
     * Deployment Editing - Revoke Access Token.
     *
     * Revokes a token; one that is already gone counts as revoked.
     *
     * @param id - ID.
     *
     * @since UNRELEASED
     */
    public suspend fun revokeAccessToken(id: String)

    /**
     * Deployment Editing - Settings.
     *
     * Reads the fallback URL and the root page setting.
     *
     * @return WorkerSettings
     *
     * @since UNRELEASED
     */
    public suspend fun settings(): WorkerSettings

    /**
     * Deployment Editing - Update Settings.
     *
     * Changes one setting; Admin only.
     *
     * @param change - Change.
     *
     * @return WorkerSettings
     *
     * @since UNRELEASED
     */
    public suspend fun updateSettings(change: WorkerSettingsChange): WorkerSettings
}

/**
 * Deployment Worker Load.
 *
 * What one refresh of a Worker found: its links, its mode and the role of
 * the token in use, and, when editing is off, why.
 *
 * @since UNRELEASED
 */
public data class DeploymentWorkerLoad(
    /**
     * Deployment Worker Load - Response.
     *
     * The links to show. In Database mode they come from v2, with IDs,
     * ETags, and seven-day clicks.
     *
     * @since UNRELEASED
     */
    public val response: DeploymentLinksResponse,

    /**
     * Deployment Worker Load - Access.
     *
     * The mode and role from the v2 session, or null when the Worker doesn't
     * answer v2 (or only v1 verified Config mode).
     *
     * @since UNRELEASED
     */
    public val access: DeploymentAccess?,

    /**
     * Deployment Worker Load - Editing Notice.
     *
     * Why a Database-mode Worker can't be edited from the app, such as an
     * older Worker, or null.
     *
     * @since UNRELEASED
     */
    public val editingNotice: EditingIssue? = null,

    /**
     * Deployment Worker Load - Unavailable Reason.
     *
     * Set when the v1 links loaded but the v2 session failed (such as
     * "schema_outdated" during an update, or a 5xx). The role is then
     * unknown, not verified as none, so the app keeps what it knew and only
     * blocks changes until the Worker answers again. Null when the access
     * above is a verified answer.
     *
     * @since UNRELEASED
     */
    public val unavailableReason: EditingIssue? = null,

    /**
     * Deployment Worker Load - Links Unavailable Reason.
     *
     * Set when the v2 session answered (so the access above is verified) but
     * the v2 links read after it failed. The links shown are the v1 ones,
     * without IDs or versions, so changes are blocked until the links load
     * again. Null when the links loaded.
     *
     * @since UNRELEASED
     */
    public val linksUnavailableReason: EditingIssue? = null,
) {
    /**
     * Deployment Worker Load - Is Access Verified.
     *
     * Reports whether the access above is the Worker's own answer (including
     * a verified Config mode or no v2 at all), rather than unknown.
     *
     * @since UNRELEASED
     */
    public val isAccessVerified: Boolean
        get() = this.unavailableReason == null
}
