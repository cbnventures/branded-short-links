package io.cbnventures.brandedshortlinks.data

import org.junit.Assert.assertEquals
import org.junit.Test

/**
 * Link Summary Status Test.
 *
 * Checks the order of the stats line states: loading, updating, sample
 * data, then the refresh time.
 *
 * @since 2.2.0
 */
public class LinkSummaryStatusTest {
    /**
     * Link Summary Status Test - Loading Before First Load.
     *
     * Nothing loaded yet reads "Loading links…" even while refreshing.
     *
     * @since 2.2.0
     */
    @Test
    public fun loadingBeforeFirstLoad() {
        val summaryStatus = LinkSummaryStatus.from(
            hasLoadedLinks = false,
            isRefreshing = true,
            isDemo = true,
            lastRefreshMillis = NOW_MILLIS,
            nowMillis = NOW_MILLIS,
        )

        assertEquals(LinkSummaryStatus.Loading, summaryStatus)
    }

    /**
     * Link Summary Status Test - Updating Wins Over Demo.
     *
     * A refresh in flight reads "Updating…" before "Sample data".
     *
     * @since 2.2.0
     */
    @Test
    public fun updatingWinsOverDemo() {
        val summaryStatus = LinkSummaryStatus.from(
            hasLoadedLinks = true,
            isRefreshing = true,
            isDemo = true,
            lastRefreshMillis = null,
            nowMillis = NOW_MILLIS,
        )

        assertEquals(LinkSummaryStatus.Updating, summaryStatus)
    }

    /**
     * Link Summary Status Test - Demo Reads Sample Data.
     *
     * The demo never shows a refresh time.
     *
     * @since 2.2.0
     */
    @Test
    public fun demoReadsSampleData() {
        val summaryStatus = LinkSummaryStatus.from(
            hasLoadedLinks = true,
            isRefreshing = false,
            isDemo = true,
            lastRefreshMillis = NOW_MILLIS,
            nowMillis = NOW_MILLIS,
        )

        assertEquals(LinkSummaryStatus.SampleData, summaryStatus)
    }

    /**
     * Link Summary Status Test - Just Now Within A Minute.
     *
     * Loads under 60 seconds old read "Updated just now"; at 60 seconds the
     * time shows instead.
     *
     * @since 2.2.0
     */
    @Test
    public fun justNowWithinAMinute() {
        val justNowStatus = LinkSummaryStatus.from(
            hasLoadedLinks = true,
            isRefreshing = false,
            isDemo = false,
            lastRefreshMillis = NOW_MILLIS - 59_999,
            nowMillis = NOW_MILLIS,
        )
        val updatedAtStatus = LinkSummaryStatus.from(
            hasLoadedLinks = true,
            isRefreshing = false,
            isDemo = false,
            lastRefreshMillis = NOW_MILLIS - LinkSummaryStatus.JUST_NOW_MILLISECONDS,
            nowMillis = NOW_MILLIS,
        )

        assertEquals(LinkSummaryStatus.UpdatedJustNow, justNowStatus)
        assertEquals(LinkSummaryStatus.UpdatedAt, updatedAtStatus)
    }

    /**
     * Link Summary Status Test - Count Only Without Refresh Time.
     *
     * Loaded links with no recorded refresh time show only the count.
     *
     * @since 2.2.0
     */
    @Test
    public fun countOnlyWithoutRefreshTime() {
        val summaryStatus = LinkSummaryStatus.from(
            hasLoadedLinks = true,
            isRefreshing = false,
            isDemo = false,
            lastRefreshMillis = null,
            nowMillis = NOW_MILLIS,
        )

        assertEquals(LinkSummaryStatus.CountOnly, summaryStatus)
    }

    /**
     * Link Summary Status Test - Deployment State Delegates.
     *
     * The state's helper passes its own fields through.
     *
     * @since 2.2.0
     */
    @Test
    public fun deploymentStateDelegates() {
        val deploymentState = DeploymentState(
            session = DeploymentSession.Demo,
            hasLoadedLinks = true,
        )

        assertEquals(LinkSummaryStatus.SampleData, deploymentState.linkSummaryStatus(NOW_MILLIS))
    }

    /**
     * Link Summary Status Test - Companion.
     *
     * Holds the fixed clock the tests share.
     *
     * @since 2.2.0
     */
    private companion object {
        /**
         * Link Summary Status Test - Now Millis.
         *
         * A fixed point in time so the tests never depend on the clock.
         *
         * @private
         * @since 2.2.0
         */
        private const val NOW_MILLIS: Long = 1_800_000_000_000
    }
}
