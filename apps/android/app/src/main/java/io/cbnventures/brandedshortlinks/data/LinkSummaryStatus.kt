package io.cbnventures.brandedshortlinks.data

/**
 * Link Summary Status.
 *
 * Names what the stats line under the Worker title says after the link
 * count, such as "Updated just now" or "Sample data".
 *
 * @since 2.2.0
 */
public enum class LinkSummaryStatus {
    /**
     * Link Summary Status - Loading.
     *
     * The first load has not finished, so the line reads "Loading links…"
     * without a count.
     *
     * @since 2.2.0
     */
    Loading,

    /**
     * Link Summary Status - Updating.
     *
     * A refresh is in flight, shown as "· Updating…".
     *
     * @since 2.2.0
     */
    Updating,

    /**
     * Link Summary Status - Sample Data.
     *
     * The demo is showing, shown as "· Sample data".
     *
     * @since 2.2.0
     */
    SampleData,

    /**
     * Link Summary Status - Updated Just Now.
     *
     * The latest load finished less than a minute ago.
     *
     * @since 2.2.0
     */
    UpdatedJustNow,

    /**
     * Link Summary Status - Updated At.
     *
     * The latest load finished a minute or more ago, shown with its time.
     *
     * @since 2.2.0
     */
    UpdatedAt,

    /**
     * Link Summary Status - Count Only.
     *
     * Links are loaded but the refresh time is unknown, so only the count
     * shows.
     *
     * @since 2.2.0
     */
    CountOnly;

    /**
     * Link Summary Status - Companion.
     *
     * Holds the rule that picks a status, kept pure so it can be tested.
     *
     * @since 2.2.0
     */
    public companion object {
        /**
         * Link Summary Status - Just Now Milliseconds.
         *
         * Treats loads within the last minute as "just now", matching the
         * Apple app.
         *
         * @since 2.2.0
         */
        public const val JUST_NOW_MILLISECONDS: Long = 60_000

        /**
         * Link Summary Status - From.
         *
         * Picks the status in the Apple order: loading, then updating, then
         * sample data, then the refresh time.
         *
         * @param hasLoadedLinks - Has loaded links.
         * @param isRefreshing - Is refreshing.
         * @param isDemo - Is demo.
         * @param lastRefreshMillis - Last refresh millis.
         * @param nowMillis - Now millis.
         *
         * @return LinkSummaryStatus
         *
         * @since 2.2.0
         */
        public fun from(
            hasLoadedLinks: Boolean,
            isRefreshing: Boolean,
            isDemo: Boolean,
            lastRefreshMillis: Long?,
            nowMillis: Long,
        ): LinkSummaryStatus {
            if (!hasLoadedLinks) {
                return Loading
            }

            if (isRefreshing) {
                return Updating
            }

            if (isDemo) {
                return SampleData
            }

            if (lastRefreshMillis == null) {
                return CountOnly
            }

            if (nowMillis - lastRefreshMillis < JUST_NOW_MILLISECONDS) {
                return UpdatedJustNow
            }

            return UpdatedAt
        }
    }
}
