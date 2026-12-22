package io.cbnventures.brandedshortlinks.data

/**
 * Demo Editing Service.
 *
 * Edits the demo Worker on this device only. It keeps sample links,
 * trackers, access tokens and settings in memory, checks ETags, taken and
 * reserved shortcodes, and the last Admin the way a Worker does, and never
 * sends a request. None of its functions suspend, so calls from the main
 * thread run one after another.
 *
 * @since UNRELEASED
 */
public class DemoEditingService(
    /**
     * Demo Editing Service - Current Time Millis.
     *
     * Gives "today" for sample clicks and the demo token's last use.
     *
     * @private
     * @since UNRELEASED
     */
    private val currentTimeMillis: () -> Long = { System.currentTimeMillis() },
) : DeploymentEditing {
    /**
     * Demo Editing Service - Stored Links.
     *
     * @private
     * @since UNRELEASED
     */
    private val storedLinks: MutableList<DeploymentLink> = DemoDeployment.response.links.toMutableList()

    /**
     * Demo Editing Service - Stored Trackers.
     *
     * @private
     * @since UNRELEASED
     */
    private val storedTrackers: MutableList<DeploymentTracker> = sampleTrackers().toMutableList()

    /**
     * Demo Editing Service - Stored Tokens.
     *
     * @private
     * @since UNRELEASED
     */
    private val storedTokens: MutableList<DeploymentAccessToken> = sampleTokens(DatabaseModeFormat.utcDayString(currentTimeMillis())).toMutableList()

    /**
     * Demo Editing Service - Stored Settings.
     *
     * @private
     * @since UNRELEASED
     */
    private var storedSettings: WorkerSettings = WorkerSettings(fallbackUrl = DemoDeployment.BASE_URL, rootPage = true)

    /**
     * Demo Editing Service - Next Number.
     *
     * Numbers new IDs and ETags.
     *
     * @private
     * @since UNRELEASED
     */
    private var nextNumber: Int = 100

    /**
     * Demo Editing Service - Links.
     *
     * @return List<DeploymentLink>
     *
     * @since UNRELEASED
     */
    public override suspend fun links(): List<DeploymentLink> {
        return this.storedLinks.toList()
    }

    /**
     * Demo Editing Service - Create Link.
     *
     * @param draft - Draft.
     *
     * @return DeploymentLink
     *
     * @since UNRELEASED
     */
    public override suspend fun createLink(draft: LinkDraft): DeploymentLink {
        this.checkShortcode(draft, null)

        val linkId = "demo-link-${this.takeNumber()}"
        val link = makeLink(draft, linkId, "demo-etag-${this.takeNumber()}", 0)

        this.storedLinks.add(link)

        return link
    }

    /**
     * Demo Editing Service - Update Link.
     *
     * @param id - ID.
     * @param etag - ETag.
     * @param draft - Draft.
     *
     * @return DeploymentLink
     *
     * @since UNRELEASED
     */
    public override suspend fun updateLink(id: String, etag: String, draft: LinkDraft): DeploymentLink {
        val linkIndex = this.linkIndex(id, etag)

        this.checkShortcode(draft, id)

        val clicks7d = this.storedLinks[linkIndex].clicks7d ?: 0
        val link = makeLink(draft, id, "demo-etag-${this.takeNumber()}", clicks7d)

        this.storedLinks[linkIndex] = link

        return link
    }

    /**
     * Demo Editing Service - Delete Link.
     *
     * @param id - ID.
     * @param etag - ETag.
     *
     * @since UNRELEASED
     */
    public override suspend fun deleteLink(id: String, etag: String) {
        val linkIndex = this.linkIndex(id, etag)

        this.storedLinks.removeAt(linkIndex)
    }

    /**
     * Demo Editing Service - Clicks.
     *
     * @param linkId - Link ID.
     * @param range - Range.
     *
     * @return LinkClicks
     *
     * @since UNRELEASED
     */
    public override suspend fun clicks(linkId: String, range: ClickRange): LinkClicks {
        val link = this.storedLinks.firstOrNull { storedLink -> storedLink.databaseId == linkId }

        if (link == null) {
            throw EditingException(EditingIssue.Removed(EditedItem.Link))
        }

        val hasSampleClicks = (link.clicks7d ?: 0) > 0

        return sampleClicks(linkId, range.days, hasSampleClicks, this.currentTimeMillis())
    }

    /**
     * Demo Editing Service - Trackers.
     *
     * @return List<DeploymentTracker>
     *
     * @since UNRELEASED
     */
    public override suspend fun trackers(): List<DeploymentTracker> {
        return this.storedTrackers.toList()
    }

    /**
     * Demo Editing Service - Create Tracker.
     *
     * @param draft - Draft.
     *
     * @return DeploymentTracker
     *
     * @since UNRELEASED
     */
    public override suspend fun createTracker(draft: TrackerDraft): DeploymentTracker {
        this.checkTrackerName(draft, null)

        val trackerId = "demo-tracker-${this.takeNumber()}"
        val tracker = makeTracker(draft, trackerId, "demo-etag-${this.takeNumber()}")

        this.storedTrackers.add(tracker)

        return tracker
    }

    /**
     * Demo Editing Service - Update Tracker.
     *
     * @param id - ID.
     * @param etag - ETag.
     * @param draft - Draft.
     *
     * @return DeploymentTracker
     *
     * @since UNRELEASED
     */
    public override suspend fun updateTracker(id: String, etag: String, draft: TrackerDraft): DeploymentTracker {
        val trackerIndex = this.trackerIndex(id, etag)

        this.checkTrackerName(draft, id)

        val tracker = makeTracker(draft, id, "demo-etag-${this.takeNumber()}")

        this.storedTrackers[trackerIndex] = tracker

        return tracker
    }

    /**
     * Demo Editing Service - Delete Tracker.
     *
     * @param id - ID.
     * @param etag - ETag.
     *
     * @since UNRELEASED
     */
    public override suspend fun deleteTracker(id: String, etag: String) {
        val trackerIndex = this.trackerIndex(id, etag)

        this.storedTrackers.removeAt(trackerIndex)
    }

    /**
     * Demo Editing Service - Access Tokens.
     *
     * @return List<DeploymentAccessToken>
     *
     * @since UNRELEASED
     */
    public override suspend fun accessTokens(): List<DeploymentAccessToken> {
        return this.storedTokens.toList()
    }

    /**
     * Demo Editing Service - Create Access Token.
     *
     * Every demo token gets the same sample key, which no Worker accepts.
     *
     * @param draft - Draft.
     *
     * @return CreatedAccessToken
     *
     * @since UNRELEASED
     */
    public override suspend fun createAccessToken(draft: AccessTokenDraft): CreatedAccessToken {
        val tokenName = draft.normalizedName
        val isTaken = this.storedTokens.any { storedToken -> storedToken.name == tokenName }

        if (isTaken) {
            throw EditingException(EditingIssue.NameTaken(EditedItem.AccessToken, tokenName))
        }

        val token = DeploymentAccessToken(
            id = "demo-token-${this.takeNumber()}",
            name = tokenName,
            rawRole = draft.role.rawValue,
            lastUsedOn = null,
        )

        this.storedTokens.add(token)

        return CreatedAccessToken(token = token, key = SAMPLE_KEY)
    }

    /**
     * Demo Editing Service - Revoke Access Token.
     *
     * A token that is already gone counts as revoked; the last Admin can't
     * be revoked.
     *
     * @param id - ID.
     *
     * @since UNRELEASED
     */
    public override suspend fun revokeAccessToken(id: String) {
        val tokenIndex = this.storedTokens.indexOfFirst { storedToken -> storedToken.id == id }

        if (tokenIndex < 0) {
            return
        }

        val adminCount = this.storedTokens.count { storedToken -> storedToken.role == DeploymentRole.Admin }
        val isAdmin = this.storedTokens[tokenIndex].role == DeploymentRole.Admin

        if (isAdmin && adminCount <= 1) {
            throw EditingException(EditingIssue.LastAdmin)
        }

        this.storedTokens.removeAt(tokenIndex)
    }

    /**
     * Demo Editing Service - Settings.
     *
     * @return WorkerSettings
     *
     * @since UNRELEASED
     */
    public override suspend fun settings(): WorkerSettings {
        return this.storedSettings
    }

    /**
     * Demo Editing Service - Update Settings.
     *
     * @param change - Change.
     *
     * @return WorkerSettings
     *
     * @since UNRELEASED
     */
    public override suspend fun updateSettings(change: WorkerSettingsChange): WorkerSettings {
        this.storedSettings = change.appliedTo(this.storedSettings)

        return this.storedSettings
    }

    /**
     * Demo Editing Service - Companion.
     *
     * Holds the demo access and the sample data builders.
     *
     * @since UNRELEASED
     */
    public companion object {
        /**
         * Demo Editing Service - Token Name.
         *
         * The token the demo signs in with.
         *
         * @since UNRELEASED
         */
        public const val TOKEN_NAME: String = "demo-admin"

        /**
         * Demo Editing Service - Sample Key.
         *
         * Shown for every token made in the demo; no Worker accepts it.
         *
         * @since UNRELEASED
         */
        public const val SAMPLE_KEY: String = "bsl_Sample0nlyNotARealKey_DemoWorkerOnThisDevice0000"

        /**
         * Demo Editing Service - Access.
         *
         * The demo is always an Admin on a Database-mode Worker.
         *
         * @since UNRELEASED
         */
        public val access: DeploymentAccess = DeploymentAccess(
            mode = DeploymentMode.Database,
            role = DeploymentRole.Admin,
            tokenName = TOKEN_NAME,
        )

        /**
         * Demo Editing Service - Day Millis.
         *
         * @private
         * @since UNRELEASED
         */
        private const val DAY_MILLIS: Long = 86_400_000L

        /**
         * Demo Editing Service - Weekly Rhythm.
         *
         * Base clicks per weekday, so sample bars look like real traffic.
         *
         * @private
         * @since UNRELEASED
         */
        private val weeklyRhythm: List<Int> = listOf(3, 9, 12, 11, 10, 7, 4)

        /**
         * Demo Editing Service - Sample Clicks.
         *
         * Builds steady sample clicks for a link: the same link and day always
         * give the same count, oldest day first, ending today in UTC.
         *
         * @param linkId - Link ID.
         * @param days - Days.
         * @param hasClicks - Has clicks.
         * @param todayMillis - Today millis.
         *
         * @return LinkClicks
         *
         * @since UNRELEASED
         */
        public fun sampleClicks(linkId: String, days: Int, hasClicks: Boolean, todayMillis: Long): LinkClicks {
            val seed = linkId.sumOf { character -> character.code }
            val todayNumber = Math.floorDiv(todayMillis, DAY_MILLIS)
            val buckets = mutableListOf<ClickBucket>()

            for (dayOffset in (days - 1) downTo 0) {
                val dayNumber = todayNumber - dayOffset
                val clickCount = if (hasClicks) sampleCount(seed, dayNumber) else 0
                val bucketDay = DatabaseModeFormat.utcDayString(dayNumber * DAY_MILLIS)

                buckets.add(ClickBucket(day = bucketDay, clicks = clickCount))
            }

            val total = buckets.sumOf { bucket -> bucket.clicks }

            return LinkClicks(days = days, total = total, buckets = buckets)
        }

        /**
         * Demo Editing Service - Sample Count.
         *
         * @param seed - Seed.
         * @param dayNumber - Day number.
         *
         * @return Int
         *
         * @private
         * @since UNRELEASED
         */
        private fun sampleCount(seed: Int, dayNumber: Long): Int {
            val weekday = Math.floorMod(dayNumber, 7L).toInt()
            val base = weeklyRhythm[weekday]
            val wobble = Math.floorMod((seed.toLong() * 31L) + (dayNumber * 17L), 9L).toInt()
            val scale = (seed % 4) + 1

            return (base + wobble) * scale
        }

        /**
         * Demo Editing Service - Sample Trackers.
         *
         * @return List<DeploymentTracker>
         *
         * @private
         * @since UNRELEASED
         */
        private fun sampleTrackers(): List<DeploymentTracker> {
            return listOf(
                DeploymentTracker(
                    id = "demo-tracker-1",
                    etag = "demo-etag-tracker-1",
                    name = "website-analytics",
                    rawType = TrackerType.Ga4.rawValue,
                    plainValues = mapOf("measurement_id" to "G-SAMPLE0000"),
                    storedValues = mapOf("api_secret" to TrackerStoredValue(isSet = true, hint = "…1a2b")),
                ),
                DeploymentTracker(
                    id = "demo-tracker-2",
                    etag = "demo-etag-tracker-2",
                    name = "phone-alerts",
                    rawType = TrackerType.Ntfy.rawValue,
                    plainValues = mapOf("topic" to "sample-clicks"),
                    storedValues = mapOf(
                        "server" to TrackerStoredValue(isSet = true),
                        "token" to TrackerStoredValue(isSet = true, hint = "…9f3c"),
                    ),
                ),
            )
        }

        /**
         * Demo Editing Service - Sample Tokens.
         *
         * @param today - Today.
         *
         * @return List<DeploymentAccessToken>
         *
         * @private
         * @since UNRELEASED
         */
        private fun sampleTokens(today: String): List<DeploymentAccessToken> {
            return listOf(
                DeploymentAccessToken(id = "demo-token-1", name = TOKEN_NAME, rawRole = DeploymentRole.Admin.rawValue, lastUsedOn = today),
                DeploymentAccessToken(id = "demo-token-2", name = "sample-editor", rawRole = DeploymentRole.Editor.rawValue, lastUsedOn = "2026-11-30"),
                DeploymentAccessToken(id = "demo-token-3", name = "sample-viewer", rawRole = DeploymentRole.Viewer.rawValue, lastUsedOn = null),
            )
        }

        /**
         * Demo Editing Service - Make Link.
         *
         * @param draft - Draft.
         * @param id - ID.
         * @param etag - ETag.
         * @param clicks7d - Clicks in the last 7 days.
         *
         * @return DeploymentLink
         *
         * @private
         * @since UNRELEASED
         */
        private fun makeLink(draft: LinkDraft, id: String, etag: String, clicks7d: Int): DeploymentLink {
            return DeploymentLink(
                shortcode = draft.normalizedShortcode,
                httpResponse = draft.httpResponse,
                redirectUrl = draft.normalizedRedirectUrl,
                brandedUrl = "${DemoDeployment.BASE_URL}${draft.normalizedShortcode}",
                databaseId = id,
                etag = etag,
                clicks7d = clicks7d,
            )
        }

        /**
         * Demo Editing Service - Make Tracker.
         *
         * Stores plain fields as typed, and masked fields only as "set", with
         * the last 4 characters of a long secret as a hint.
         *
         * @param draft - Draft.
         * @param id - ID.
         * @param etag - ETag.
         *
         * @return DeploymentTracker
         *
         * @private
         * @since UNRELEASED
         */
        private fun makeTracker(draft: TrackerDraft, id: String, etag: String): DeploymentTracker {
            val plainValues = mutableMapOf<String, String>()
            val storedValues = mutableMapOf<String, TrackerStoredValue>()

            for (trackerField in draft.type.fields) {
                val keptValue = draft.storedValue(trackerField)

                if (keptValue != null) {
                    storedValues[trackerField.key] = keptValue

                    continue
                }

                val fieldValue = draft.values[trackerField.key] ?: ""
                val trimmedValue = fieldValue.trim()

                if (trimmedValue.isEmpty()) {
                    continue
                }

                if (trackerField.isMasked) {
                    val hasHint = trackerField.kind == TrackerFieldKind.Secret && trimmedValue.length >= 12
                    val hint = if (hasHint) "…${trimmedValue.takeLast(4)}" else null

                    storedValues[trackerField.key] = TrackerStoredValue(isSet = true, hint = hint)
                } else {
                    plainValues[trackerField.key] = trimmedValue
                }
            }

            return DeploymentTracker(
                id = id,
                etag = etag,
                name = draft.name.trim(),
                rawType = draft.type.rawValue,
                plainValues = plainValues.toMap(),
                storedValues = storedValues.toMap(),
            )
        }
    }

    /**
     * Demo Editing Service - Take Number.
     *
     * @return Int
     *
     * @private
     * @since UNRELEASED
     */
    private fun takeNumber(): Int {
        this.nextNumber += 1

        return this.nextNumber
    }

    /**
     * Demo Editing Service - Link Index.
     *
     * @param id - ID.
     * @param etag - ETag.
     *
     * @return Int
     *
     * @private
     * @since UNRELEASED
     */
    private fun linkIndex(id: String, etag: String): Int {
        val linkIndex = this.storedLinks.indexOfFirst { storedLink -> storedLink.databaseId == id }

        if (linkIndex < 0) {
            throw EditingException(EditingIssue.Removed(EditedItem.Link))
        }

        if (this.storedLinks[linkIndex].etag != etag) {
            throw EditingException(EditingIssue.Conflict(EditedItem.Link))
        }

        return linkIndex
    }

    /**
     * Demo Editing Service - Tracker Index.
     *
     * @param id - ID.
     * @param etag - ETag.
     *
     * @return Int
     *
     * @private
     * @since UNRELEASED
     */
    private fun trackerIndex(id: String, etag: String): Int {
        val trackerIndex = this.storedTrackers.indexOfFirst { storedTracker -> storedTracker.id == id }

        if (trackerIndex < 0) {
            throw EditingException(EditingIssue.Removed(EditedItem.Tracker))
        }

        if (this.storedTrackers[trackerIndex].etag != etag) {
            throw EditingException(EditingIssue.Conflict(EditedItem.Tracker))
        }

        return trackerIndex
    }

    /**
     * Demo Editing Service - Check Shortcode.
     *
     * @param draft - Draft.
     * @param excludingId - Excluding ID.
     *
     * @private
     * @since UNRELEASED
     */
    private fun checkShortcode(draft: LinkDraft, excludingId: String?) {
        val shortcode = draft.normalizedShortcode.lowercase()

        if (LinkDraft.isReserved(shortcode)) {
            throw EditingException(EditingIssue.ReservedShortcode)
        }

        val isTaken = this.storedLinks.any { storedLink ->
            storedLink.databaseId != excludingId && storedLink.shortcode.lowercase() == shortcode
        }

        if (isTaken) {
            throw EditingException(EditingIssue.ShortcodeTaken)
        }
    }

    /**
     * Demo Editing Service - Check Tracker Name.
     *
     * @param draft - Draft.
     * @param excludingId - Excluding ID.
     *
     * @private
     * @since UNRELEASED
     */
    private fun checkTrackerName(draft: TrackerDraft, excludingId: String?) {
        val trackerName = draft.name.trim()
        val isTaken = this.storedTrackers.any { storedTracker ->
            storedTracker.id != excludingId && storedTracker.name == trackerName
        }

        if (isTaken) {
            throw EditingException(EditingIssue.NameTaken(EditedItem.Tracker, trackerName))
        }
    }
}
