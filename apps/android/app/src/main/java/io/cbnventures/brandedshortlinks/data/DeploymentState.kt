package io.cbnventures.brandedshortlinks.data

/**
 * Deployment State.
 *
 * Snapshots everything the screens show about Workers and links, published
 * by the store as one immutable value per change.
 *
 * @since 2.2.0
 */
public data class DeploymentState(
    /**
     * Deployment State - Workers.
     *
     * Lists every added Worker in the order they were added, shown in
     * Settings and the Workers menu.
     *
     * @since 2.2.0
     */
    public val workers: List<DeploymentCredentials> = emptyList(),

    /**
     * Deployment State - Session.
     *
     * Says whether nothing, the demo, or a Worker is showing, which decides
     * the first screen.
     *
     * @since 2.2.0
     */
    public val session: DeploymentSession = DeploymentSession.NoWorker,

    /**
     * Deployment State - Deployment.
     *
     * Holds the summary from the latest successful load, or null before the
     * first load finishes.
     *
     * @since 2.2.0
     */
    public val deployment: DeploymentSummary? = null,

    /**
     * Deployment State - Links.
     *
     * Holds the loaded links sorted by shortcode; they live in memory only
     * and are never written to disk.
     *
     * @since 2.2.0
     */
    public val links: List<DeploymentLink> = emptyList(),

    /**
     * Deployment State - Is Refreshing.
     *
     * Marks a request in flight, so pull-to-refresh shows its indicator and
     * a second refresh is skipped.
     *
     * @since 2.2.0
     */
    public val isRefreshing: Boolean = false,

    /**
     * Deployment State - Has Loaded Links.
     *
     * Records that at least one load succeeded for this session, so later
     * failures keep the list and show a banner.
     *
     * @since 2.2.0
     */
    public val hasLoadedLinks: Boolean = false,

    /**
     * Deployment State - Last Refresh Millis.
     *
     * Holds when the latest load succeeded, shown as the "Updated" time under
     * the list.
     *
     * @since 2.2.0
     */
    public val lastRefreshMillis: Long? = null,

    /**
     * Deployment State - Refresh Issue.
     *
     * Holds why the latest refresh failed, cleared by the next success or a
     * change of session.
     *
     * @since 2.2.0
     */
    public val refreshIssue: DeploymentIssue? = null,

    /**
     * Deployment State - Has Credential Storage Issue.
     *
     * Raises the "Workers Not Saved" alert when encrypted storage failed
     * after a Worker was added.
     *
     * @since 2.2.0
     */
    public val hasCredentialStorageIssue: Boolean = false,

    /**
     * Deployment State - Has Restored Workers.
     *
     * Stays false while saved Workers are decrypted in the background at
     * launch, so the app shows a loading page instead of first run.
     *
     * @since 2.2.0
     */
    public val hasRestoredWorkers: Boolean = false,

    /**
     * Deployment State - Session Generation.
     *
     * Counts session changes; editing forms keep the session they opened in
     * and close when it changes.
     *
     * @since 2.3.0
     */
    public val sessionGeneration: Int = 0,

    /**
     * Deployment State - Access.
     *
     * Holds the verified mode and role, or null when the Worker is in Config
     * mode or never answered the v2 session.
     *
     * @since 2.3.0
     */
    public val access: DeploymentAccess? = null,

    /**
     * Deployment State - Editing Notice.
     *
     * Holds why editing isn't reachable on this Worker, such as an outdated
     * Worker, while the links still show.
     *
     * @since 2.3.0
     */
    public val editingNotice: EditingIssue? = null,

    /**
     * Deployment State - Worker Unavailable Reason.
     *
     * Holds why the v2 session didn't answer this time; drafts stay open and
     * changes are blocked.
     *
     * @since 2.3.0
     */
    public val workerUnavailableReason: EditingIssue? = null,

    /**
     * Deployment State - Links Unavailable Reason.
     *
     * Holds why the v2 links didn't load after a verified session; the v1
     * links show instead and changes are blocked.
     *
     * @since 2.3.0
     */
    public val linksUnavailableReason: EditingIssue? = null,

    /**
     * Deployment State - Is Offline.
     *
     * Marks that the latest request failed for lack of a connection, which
     * makes editing read-only.
     *
     * @since 2.3.0
     */
    public val isOffline: Boolean = false,

    /**
     * Deployment State - Is Key Changed.
     *
     * Marks that the Worker's key was replaced; a re-scan of the new QR code
     * fixes it.
     *
     * @since 2.3.0
     */
    public val isKeyChanged: Boolean = false,

    /**
     * Deployment State - Editing Issue.
     *
     * Holds a failed change made outside a form, such as a delete from the
     * list, until the person dismisses it.
     *
     * @since 2.3.0
     */
    public val editingIssue: EditingIssue? = null,
) {
    /**
     * Deployment State - Has No Worker.
     *
     * Reports whether the app should open on the first-run Add Worker
     * screen.
     *
     * @since 2.2.0
     */
    public val hasNoWorker: Boolean
        get() = this.session is DeploymentSession.NoWorker

    /**
     * Deployment State - Is Demo.
     *
     * Reports whether the sample links are showing, which hides network-only
     * actions such as opening short links.
     *
     * @since 2.2.0
     */
    public val isDemo: Boolean
        get() = this.session is DeploymentSession.Demo

    /**
     * Deployment State - Selected Worker.
     *
     * Returns the Worker being shown, or null when the demo or nothing is
     * showing.
     *
     * @since 2.2.0
     */
    public val selectedWorker: DeploymentCredentials?
        get() {
            val currentSession = this.session

            if (currentSession is DeploymentSession.Worker) {
                return currentSession.credentials
            }

            return null
        }

    /**
     * Deployment State - Selected Worker ID.
     *
     * Returns the ID of the Worker being shown, used for check marks and to
     * trigger the first load.
     *
     * @since 2.2.0
     */
    public val selectedWorkerId: String?
        get() {
            val currentSelectedWorker = this.selectedWorker

            if (currentSelectedWorker == null) {
                return null
            }

            return currentSelectedWorker.id
        }

    /**
     * Deployment State - Deployment Display Host.
     *
     * Prefers the base domain the Worker reported, falling back to the
     * entered host before the first load.
     *
     * @since 2.2.0
     */
    public val deploymentDisplayHost: String?
        get() {
            val currentDeployment = this.deployment

            if (currentDeployment != null) {
                return currentDeployment.displayHost
            }

            val currentSelectedWorker = this.selectedWorker

            if (currentSelectedWorker == null) {
                return null
            }

            return currentSelectedWorker.deploymentHost
        }

    /**
     * Deployment State - Is Database Mode.
     *
     * Reports a verified Database-mode Worker or the demo.
     *
     * @since 2.3.0
     */
    public val isDatabaseMode: Boolean
        get() {
            val currentAccess = this.access

            if (currentAccess == null) {
                return false
            }

            return currentAccess.mode == DeploymentMode.Database
        }

    /**
     * Deployment State - Role.
     *
     * Returns the verified role on a Database-mode Worker, or null.
     *
     * @since 2.3.0
     */
    public val role: DeploymentRole?
        get() {
            val currentAccess = this.access

            if (!this.isDatabaseMode || currentAccess == null) {
                return null
            }

            return currentAccess.role
        }

    /**
     * Deployment State - Has Admin Role.
     *
     * Reports a verified Admin, whether or not the Worker is reachable right
     * now, so Admin panels stay visible while changes are blocked.
     *
     * @since 2.3.0
     */
    public val hasAdminRole: Boolean
        get() {
            val currentRole = this.role

            if (currentRole == null) {
                return false
            }

            return currentRole.canManageWorker
        }

    /**
     * Deployment State - Can Reach Editing.
     *
     * Reports a Database-mode Worker that is online, signed in with the
     * current key, and answers v2.
     *
     * @since 2.3.0
     */
    public val canReachEditing: Boolean
        get() = this.isDatabaseMode && !this.isOffline && !this.isKeyChanged && this.editingNotice == null

    /**
     * Deployment State - Sessionless Editing Notice.
     *
     * Returns the editing notice when no session could be verified, such as a
     * Cloudflare security rule blocking the session check, so the links list
     * can warn like the Apple app. The key-changed card and the demo come
     * first, and a failed refresh already shows its own banner.
     *
     * @since 2.3.0
     */
    public val sessionlessEditingNotice: EditingIssue?
        get() {
            if (this.isDemo || this.isKeyChanged || this.isDatabaseMode || this.refreshIssue != null) {
                return null
            }

            return this.editingNotice
        }

    /**
     * Deployment State - Shows Link Clicks.
     *
     * Reports whether the link detail page shows the Clicks card, matching
     * the Apple app: Database mode, a database link, and no editing notice.
     *
     * @param link - Link.
     *
     * @return Boolean
     *
     * @since 2.3.0
     */
    public fun showsLinkClicks(link: DeploymentLink): Boolean {
        return this.isDatabaseMode && link.databaseId != null && this.editingNotice == null
    }

    /**
     * Deployment State - Is Config Mode.
     *
     * Reports whether the open Worker is known to be in Config mode, where
     * editing in the app can't work even after the purchase. A verified v2
     * session decides; without one, the mode the Worker reports decides. A
     * Worker that reports no mode and no v2 support is older than Database
     * mode, so it's in Config mode too; a v2 Worker always reports its mode,
     * so a missing one stays unknown. Nothing counts before the Worker
     * answers, and the demo never counts.
     *
     * @since 2.3.0
     */
    public val isConfigMode: Boolean
        get() {
            val currentDeployment = this.deployment

            if (this.isDemo || currentDeployment == null) {
                return false
            }

            val currentAccess = this.access

            if (currentAccess != null) {
                return currentAccess.mode == DeploymentMode.Config
            }

            val reportedMode = currentDeployment.mode

            if (reportedMode != null) {
                return reportedMode == DeploymentMode.Config.rawValue
            }

            return currentDeployment.apiV2 != true
        }

    /**
     * Deployment State - Session ID.
     *
     * Identifies the session an editing form belongs to.
     *
     * @since 2.3.0
     */
    public val sessionId: EditingSessionId
        get() = EditingSessionId(
            generation = this.sessionGeneration,
            workerId = this.selectedWorkerId,
            isDemo = this.isDemo,
        )

    /**
     * Deployment State - Editing Unreachable Reason.
     *
     * Returns why changes can't reach the Worker right now, checked in the
     * same order as the Apple app; the demo is always reachable.
     *
     * @since 2.3.0
     */
    public val editingUnreachableReason: EditingIssue?
        get() {
            if (this.isDemo) {
                return null
            }

            if (this.isKeyChanged) {
                return EditingIssue.KeyChanged
            }

            if (this.isOffline) {
                return EditingIssue.ConnectionFailed(ConnectionFailure.Offline, "")
            }

            val currentWorkerUnavailableReason = this.workerUnavailableReason

            if (currentWorkerUnavailableReason != null) {
                return currentWorkerUnavailableReason
            }

            val currentLinksUnavailableReason = this.linksUnavailableReason

            if (currentLinksUnavailableReason != null) {
                return currentLinksUnavailableReason
            }

            if (this.editingNotice != null) {
                return EditingIssue.OutdatedWorker
            }

            return null
        }

    /**
     * Deployment State - Editing Block.
     *
     * Returns why a change with the given permission can't start in the given
     * session, or null when it can. The order matches the Apple app: session,
     * purchase, mode, role, then reachability.
     *
     * @param sessionId - Session ID.
     * @param isPurchased - Is purchased.
     * @param permission - Permission.
     *
     * @return EditingIssue?
     *
     * @since 2.3.0
     */
    public fun editingBlock(sessionId: EditingSessionId, isPurchased: Boolean, permission: EditingPermission): EditingIssue? {
        if (sessionId != this.sessionId) {
            return EditingIssue.SessionChanged
        }

        if (!isPurchased && !this.isDemo) {
            return EditingIssue.EditingLocked
        }

        val currentRole = this.role

        if (currentRole == null || this.hasNoWorker) {
            return EditingIssue.ConfigMode
        }

        if (!permission.isAllowed(currentRole)) {
            return EditingIssue.ForbiddenRole
        }

        return this.editingUnreachableReason
    }

    /**
     * Deployment State - Allows Editing.
     *
     * Reports whether a form may stay open: every check passes, or only
     * reachability is missing, so the draft is kept while changes wait.
     *
     * @param sessionId - Session ID.
     * @param isPurchased - Is purchased.
     * @param permission - Permission.
     *
     * @return Boolean
     *
     * @since 2.3.0
     */
    public fun allowsEditing(sessionId: EditingSessionId, isPurchased: Boolean, permission: EditingPermission): Boolean {
        val editingBlock = this.editingBlock(sessionId, isPurchased, permission)

        return editingBlock == null || editingBlock == this.editingUnreachableReason
    }

    /**
     * Deployment State - Can Edit.
     *
     * Reports whether a change with the given permission can be sent now in
     * the current session.
     *
     * @param permission - Permission.
     * @param isPurchased - Is purchased.
     *
     * @return Boolean
     *
     * @since 2.3.0
     */
    public fun canEdit(permission: EditingPermission, isPurchased: Boolean): Boolean {
        return this.editingBlock(this.sessionId, isPurchased, permission) == null
    }

    /**
     * Deployment State - Is This Device.
     *
     * Reports whether a token is the one this app is signed in with.
     *
     * @param token - Token.
     *
     * @return Boolean
     *
     * @since 2.3.0
     */
    public fun isThisDevice(token: DeploymentAccessToken): Boolean {
        val currentAccess = this.access

        if (currentAccess == null) {
            return false
        }

        return currentAccess.tokenName == token.name
    }

    /**
     * Deployment State - Link.
     *
     * Finds a loaded link by its list key.
     *
     * @param listKey - List key.
     *
     * @return DeploymentLink?
     *
     * @since 2.3.0
     */
    public fun link(listKey: String): DeploymentLink? {
        return this.links.firstOrNull { link -> link.listKey == listKey }
    }

    /**
     * Deployment State - Link Summary Status.
     *
     * Picks what the stats line says after the link count at the given
     * time.
     *
     * @param nowMillis - Now millis.
     *
     * @return LinkSummaryStatus
     *
     * @since 2.2.0
     */
    public fun linkSummaryStatus(nowMillis: Long): LinkSummaryStatus {
        return LinkSummaryStatus.from(
            hasLoadedLinks = this.hasLoadedLinks,
            isRefreshing = this.isRefreshing,
            isDemo = this.isDemo,
            lastRefreshMillis = this.lastRefreshMillis,
            nowMillis = nowMillis,
        )
    }
}
