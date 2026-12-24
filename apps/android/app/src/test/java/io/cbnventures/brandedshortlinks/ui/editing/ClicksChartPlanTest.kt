package io.cbnventures.brandedshortlinks.ui.editing

import io.cbnventures.brandedshortlinks.data.ClickBucket
import io.cbnventures.brandedshortlinks.data.DatabaseModeFormat
import io.cbnventures.brandedshortlinks.data.LinkClicks
import java.time.LocalDate
import java.util.Locale
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

/**
 * Clicks Chart Plan Test.
 *
 * Covers the Clicks card's axis top and ticks, the day labels counted back
 * from today, bar widths, label clamping, and the tapped-day text.
 *
 * @since 2.3.0
 */
public class ClicksChartPlanTest {
    /**
     * Clicks Chart Plan Test - Clicks.
     *
     * A range ending 2026-12-23 with the given clicks by "days ago".
     *
     * @param days - Days.
     * @param hits - Clicks keyed by days ago, where 0 is today.
     *
     * @return LinkClicks
     *
     * @since 2.3.0
     */
    private fun clicks(days: Int, hits: Map<Int, Int>): LinkClicks {
        val today = LocalDate.of(2026, 12, 23)
        val buckets = (0 until days).map { index ->
            val daysAgo = days - 1 - index

            ClickBucket(day = today.minusDays(daysAgo.toLong()).toString(), clicks = hits[daysAgo] ?: 0)
        }

        return LinkClicks(days = days, total = buckets.sumOf { bucket -> bucket.clicks }, buckets = buckets)
    }

    /**
     * Clicks Chart Plan Test - Axis Top.
     *
     * @since 2.3.0
     */
    @Test
    public fun axisTop() {
        val expected = listOf(0 to 4, 1 to 4, 4 to 4, 5 to 10, 10 to 10, 11 to 20, 20 to 20, 21 to 50, 50 to 50, 51 to 100, 100 to 100, 101 to 200, 201 to 500, 501 to 1000, 1001 to 2000, 4999 to 5000)

        for ((maxClicks, top) in expected) {
            assertEquals("max $maxClicks", top.toLong(), ClicksChartPlan.axisTop(maxClicks))
        }

        assertEquals(5_000_000_000L, ClicksChartPlan.axisTop(Int.MAX_VALUE))
    }

    /**
     * Clicks Chart Plan Test - Ticks.
     *
     * @since 2.3.0
     */
    @Test
    public fun ticks() {
        assertEquals(listOf(0L, 2L, 4L), ClicksChartPlan(this.clicks(7, mapOf(0 to 1))).yTicks)
        assertEquals(listOf(0L, 5L, 10L), ClicksChartPlan(this.clicks(7, mapOf(0 to 7))).yTicks)
        assertEquals(listOf(0L, 25L, 50L), ClicksChartPlan(this.clicks(30, mapOf(3 to 30))).yTicks)
    }

    /**
     * Clicks Chart Plan Test - Daily Bars.
     *
     * @since 2.3.0
     */
    @Test
    public fun dailyBars() {
        val plan = ClicksChartPlan(this.clicks(7, mapOf(0 to 1, 2 to 3)))

        assertEquals(listOf(0, 0, 0, 0, 3, 0, 1), plan.bars.map { bar -> bar.clicks })
        assertEquals("2026-12-23", plan.bars.last().day)
        assertEquals(DatabaseModeFormat.utcDayMillis("2026-12-23"), plan.bars.last().startMillis)
    }

    /**
     * Clicks Chart Plan Test - Unreadable Days.
     *
     * A bucket whose day can't be read is skipped, like on Apple.
     *
     * @since 2.3.0
     */
    @Test
    public fun unreadableDays() {
        val clicks = LinkClicks(days = 2, total = 3, buckets = listOf(ClickBucket(day = "bad", clicks = 1), ClickBucket(day = "2026-12-23", clicks = 2)))

        assertEquals(listOf(2), ClicksChartPlan(clicks).bars.map { bar -> bar.clicks })
    }

    /**
     * Clicks Chart Plan Test - Label Indices.
     *
     * @since 2.3.0
     */
    @Test
    public fun labelIndices() {
        assertEquals(listOf(0, 2, 4, 6), ClicksChartPlan(this.clicks(7, emptyMap())).labelIndices)
        assertEquals(listOf(1, 8, 15, 22, 29), ClicksChartPlan(this.clicks(30, emptyMap())).labelIndices)
        assertEquals(listOf(5, 26, 47, 68, 89), ClicksChartPlan(this.clicks(90, emptyMap())).labelIndices)
    }

    /**
     * Clicks Chart Plan Test - Grid Indices.
     *
     * @since 2.3.0
     */
    @Test
    public fun gridIndices() {
        assertEquals(listOf(1, 8, 15, 22, 29), ClicksChartPlan(this.clicks(30, emptyMap())).gridIndices)
        assertEquals((5..89 step 7).toList(), ClicksChartPlan(this.clicks(90, emptyMap())).gridIndices)
    }

    /**
     * Clicks Chart Plan Test - Bar Width.
     *
     * @since 2.3.0
     */
    @Test
    public fun barWidth() {
        assertEquals(14f, ClicksChartPlan.barWidth(slotWidth = 20f, minWidth = 4f, maxWidth = 28f, gap = 1f), 0.001f)
        assertEquals(28f, ClicksChartPlan.barWidth(slotWidth = 60f, minWidth = 4f, maxWidth = 28f, gap = 1f), 0.001f)
    }

    /**
     * Clicks Chart Plan Test - Bar Width Keeps Gap.
     *
     * On 90 days each bar fills its slot minus the 1 dp gap, so busy days
     * stay apart; 7 and 30 days keep their 70% bars.
     *
     * @since 2.3.0
     */
    @Test
    public fun barWidthKeepsGap() {
        assertEquals(2.2f, ClicksChartPlan.barWidth(slotWidth = 3.2f, minWidth = 4f, maxWidth = 28f, gap = 1f), 0.001f)
        assertEquals(3.5f, ClicksChartPlan.barWidth(slotWidth = 4.5f, minWidth = 4f, maxWidth = 28f, gap = 1f), 0.001f)
        assertEquals(0.8f, ClicksChartPlan.barWidth(slotWidth = 1.6f, minWidth = 4f, maxWidth = 28f, gap = 1f), 0.001f)
        assertEquals(7.28f, ClicksChartPlan.barWidth(slotWidth = 10.4f, minWidth = 4f, maxWidth = 28f, gap = 1f), 0.001f)
        assertEquals(16.8f, ClicksChartPlan.barWidth(slotWidth = 24f, minWidth = 12f, maxWidth = 84f, gap = 3f), 0.001f)
        assertEquals(7.5f, ClicksChartPlan.barWidth(slotWidth = 10.5f, minWidth = 12f, maxWidth = 84f, gap = 3f), 0.001f)
        assertEquals(84f, ClicksChartPlan.barWidth(slotWidth = 140f, minWidth = 12f, maxWidth = 84f, gap = 3f), 0.001f)
    }

    /**
     * Clicks Chart Plan Test - Label Left.
     *
     * @since 2.3.0
     */
    @Test
    public fun labelLeft() {
        assertEquals(0f, ClicksChartPlan.labelLeft(center = 5f, labelWidth = 40f, plotWidth = 300f), 0.001f)
        assertEquals(260f, ClicksChartPlan.labelLeft(center = 298f, labelWidth = 40f, plotWidth = 300f), 0.001f)
        assertEquals(130f, ClicksChartPlan.labelLeft(center = 150f, labelWidth = 40f, plotWidth = 300f), 0.001f)
        assertEquals(-50f, ClicksChartPlan.labelLeft(center = 10f, labelWidth = 400f, plotWidth = 300f), 0.001f)
    }

    /**
     * Clicks Chart Plan Test - Index At.
     *
     * @since 2.3.0
     */
    @Test
    public fun indexAt() {
        val plan = ClicksChartPlan(this.clicks(7, emptyMap()))

        assertEquals(0, plan.indexAt(x = -5f, plotWidth = 70f))
        assertEquals(3, plan.indexAt(x = 35f, plotWidth = 70f))
        assertEquals(6, plan.indexAt(x = 200f, plotWidth = 70f))
        assertEquals(3, plan.tapIndexAt(x = 35f, plotWidth = 70f))
        assertNull(plan.tapIndexAt(x = -1f, plotWidth = 70f))
        assertNull(plan.tapIndexAt(x = 70f, plotWidth = 70f))
    }

    /**
     * Clicks Chart Plan Test - Visible Labels.
     *
     * When labels would touch, every other one is dropped, counting back from
     * today, until they fit, so today keeps its label.
     *
     * @since 2.3.0
     */
    @Test
    public fun visibleLabels() {
        assertEquals(listOf(0, 1, 2), ClicksChartPlan.visibleLabelIndices(lefts = listOf(0f, 60f, 120f), widths = listOf(40f, 40f, 40f), gap = 8f))
        assertEquals(listOf(0, 2), ClicksChartPlan.visibleLabelIndices(lefts = listOf(0f, 40f, 80f), widths = listOf(40f, 40f, 40f), gap = 8f))
        assertEquals(listOf(0, 4), ClicksChartPlan.visibleLabelIndices(lefts = listOf(0f, 20f, 40f, 60f, 80f), widths = listOf(40f, 40f, 40f, 40f, 40f), gap = 8f))
        assertEquals(listOf(1, 3), ClicksChartPlan.visibleLabelIndices(lefts = listOf(0f, 30f, 60f, 90f), widths = listOf(40f, 40f, 40f, 40f), gap = 8f))
        assertEquals(listOf(3), ClicksChartPlan.visibleLabelIndices(lefts = listOf(0f, 20f, 40f, 60f), widths = listOf(40f, 40f, 40f, 40f), gap = 8f))
        assertEquals(emptyList<Int>(), ClicksChartPlan.visibleLabelIndices(lefts = emptyList(), widths = emptyList(), gap = 8f))
    }

    /**
     * Clicks Chart Plan Test - Day Label.
     *
     * @since 2.3.0
     */
    @Test
    public fun dayLabel() {
        assertEquals("Dec 21", ClicksChartPlan.dayLabel("2026-12-21", Locale.US))
        assertEquals("2026-13-45", ClicksChartPlan.dayLabel("2026-13-45", Locale.US))
    }

    /**
     * Clicks Chart Plan Test - Out Of Order Days.
     *
     * Days sent out of order are sorted, a repeated day keeps its first
     * count, and negative counts read as zero.
     *
     * @since 2.3.0
     */
    @Test
    public fun outOfOrderDays() {
        val buckets = listOf(
            ClickBucket(day = "2026-12-23", clicks = 1),
            ClickBucket(day = "2026-12-21", clicks = 2),
            ClickBucket(day = "2026-12-23", clicks = 5),
            ClickBucket(day = "2026-12-22", clicks = -3),
        )
        val plan = ClicksChartPlan(LinkClicks(days = 3, total = 3, buckets = buckets))

        assertEquals(listOf("2026-12-21", "2026-12-22", "2026-12-23"), plan.bars.map { bar -> bar.day })
        assertEquals(listOf(2, 0, 1), plan.bars.map { bar -> bar.clicks })
    }

    /**
     * Clicks Chart Plan Test - Bar Limit.
     *
     * Only the newest 366 days are drawn, however many are sent.
     *
     * @since 2.3.0
     */
    @Test
    public fun barLimit() {
        val plan = ClicksChartPlan(this.clicks(400, mapOf(0 to 1)))

        assertEquals(366, plan.bars.size)
        assertEquals("2026-12-23", plan.bars.last().day)
    }

    /**
     * Clicks Chart Plan Test - Edge Ranges.
     *
     * One day gets one label and grid line; no readable days (including
     * impossible dates like Feb 30) get none, the smallest scale, and no bar
     * under a tap or drag.
     *
     * @since 2.3.0
     */
    @Test
    public fun edgeRanges() {
        val oneDay = ClicksChartPlan(this.clicks(1, mapOf(0 to 2)))
        val unreadable = ClicksChartPlan(LinkClicks(days = 3, total = 3, buckets = listOf(ClickBucket(day = "bad", clicks = 1), ClickBucket(day = "2026-02-30", clicks = 1), ClickBucket(day = "2026-12-32", clicks = 1))))

        assertEquals(listOf(0), oneDay.labelIndices)
        assertEquals(listOf(0), oneDay.gridIndices)
        assertEquals(emptyList<ClicksChartBar>(), unreadable.bars)
        assertEquals(emptyList<Int>(), unreadable.labelIndices)
        assertEquals(4L, unreadable.yTop)
        assertNull(unreadable.indexAt(x = 10f, plotWidth = 70f))
        assertNull(unreadable.tapIndexAt(x = 10f, plotWidth = 70f))
    }
}
