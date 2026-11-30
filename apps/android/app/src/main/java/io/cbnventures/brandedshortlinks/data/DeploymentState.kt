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
