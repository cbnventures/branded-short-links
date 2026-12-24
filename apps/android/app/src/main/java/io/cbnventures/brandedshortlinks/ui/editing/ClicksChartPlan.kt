package io.cbnventures.brandedshortlinks.ui.editing

import io.cbnventures.brandedshortlinks.data.ClickBucket
import io.cbnventures.brandedshortlinks.data.DatabaseModeFormat
import io.cbnventures.brandedshortlinks.data.LinkClicks
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone

/**
 * Clicks Chart Grouping.
 *
 * How the Clicks card turns the Worker's daily buckets into bars. Only
 * daily bars exist today; a weekly grouping for long ranges would add an
 * entry here with its own bars and label spacing.
 *
 * @since 2.3.0
 */
public enum class ClicksChartGrouping {
    /**
     * Clicks Chart Grouping - Daily.
     *
     * One bar per UTC day.
     *
     * @since 2.3.0
     */
    Daily;

    /**
     * Clicks Chart Grouping - Bars.
     *
     * The bars for the buckets, oldest first, however they were ordered.
     * Buckets whose day can't be read are skipped, a repeated day keeps its
     * first count, and negative counts read as zero.
     *
     * @param buckets - Buckets, oldest first.
     *
     * @return List<ClicksChartBar>
     *
     * @since 2.3.0
     */
    public fun bars(buckets: List<ClickBucket>): List<ClicksChartBar> = when (this) {
        Daily -> buckets
            .mapNotNull { bucket ->
                val startMillis = DatabaseModeFormat.utcDayMillis(bucket.day)

                if (startMillis == null) null else ClicksChartBar(day = bucket.day, startMillis = startMillis, clicks = bucket.clicks.coerceAtLeast(0))
            }
            .distinctBy { bar -> bar.startMillis }
            .sortedBy { bar -> bar.startMillis }
    }

    /**
     * Clicks Chart Grouping - Label Stride.
     *
     * Bars between day labels: every other day up to 7 days, weekly up to a
     * month, and every third week beyond, so a range shows 4 or 5 labels.
     *
     * @param barCount - Bar count.
     *
     * @return Int
     *
     * @since 2.3.0
     */
    public fun labelStride(barCount: Int): Int = when (this) {
        Daily -> when {
            barCount <= 7 -> 2
            barCount <= 31 -> 7
            else -> 21
        }
    }

    /**
     * Clicks Chart Grouping - Grid Stride.
     *
     * Bars between vertical grid lines: one a week on long ranges, else one
     * per label.
     *
     * @param barCount - Bar count.
     *
     * @return Int
     *
     * @since 2.3.0
     */
    public fun gridStride(barCount: Int): Int = when (this) {
        Daily -> if (barCount > 31) 7 else this.labelStride(barCount)
    }
}

/**
 * Clicks Chart Bar.
 *
 * Clicks over one span of the chart, starting on a UTC day.
 *
 * @since 2.3.0
 */
public data class ClicksChartBar(
    /**
     * Clicks Chart Bar - Day.
     *
     * The first UTC day, such as "2026-12-07".
     *
     * @since 2.3.0
     */
    public val day: String,

    /**
     * Clicks Chart Bar - Start Millis.
     *
     * The start of that day in UTC.
     *
     * @since 2.3.0
     */
    public val startMillis: Long,

    /**
     * Clicks Chart Bar - Clicks.
     *
     * The clicks counted in the span.
     *
     * @since 2.3.0
     */
    public val clicks: Int,
)

/**
 * Clicks Chart Plan.
 *
 * Everything the Clicks chart draws, worked out from the clicks: the bars,
 * which bars get a day label or a grid line, and a whole-number y scale.
 * The Apple app's ClicksChartPlan follows the same rules.
 *
 * @param clicks - Clicks.
 * @param grouping - Grouping.
 *
 * @since 2.3.0
 */
public class ClicksChartPlan(clicks: LinkClicks, grouping: ClicksChartGrouping = ClicksChartGrouping.Daily) {
    /**
     * Clicks Chart Plan - Bars.
     *
     * The bars, oldest first, keeping at most the newest [BAR_LIMIT].
     *
     * @since 2.3.0
     */
    public val bars: List<ClicksChartBar> = grouping.bars(clicks.buckets).takeLast(BAR_LIMIT)

    /**
     * Clicks Chart Plan - Label Indices.
     *
     * Bars that get a day label, counted back from the newest so today
     * always has one.
     *
     * @since 2.3.0
     */
    public val labelIndices: List<Int> = newestFirstIndices(this.bars.size, grouping.labelStride(this.bars.size))

    /**
     * Clicks Chart Plan - Grid Indices.
     *
     * Bars that get a vertical grid line.
     *
     * @since 2.3.0
     */
    public val gridIndices: List<Int> = newestFirstIndices(this.bars.size, grouping.gridStride(this.bars.size))

    /**
     * Clicks Chart Plan - Y Top.
     *
     * The top of the y scale.
     *
     * @since 2.3.0
     */
    public val yTop: Long = axisTop(this.bars.maxOfOrNull { bar -> bar.clicks } ?: 0)

    /**
     * Clicks Chart Plan - Y Ticks.
     *
     * Zero, half the top, and the top.
     *
     * @since 2.3.0
     */
    public val yTicks: List<Long> = listOf(0L, this.yTop / 2, this.yTop)

    /**
     * Clicks Chart Plan - Index At.
     *
     * The bar under an x position, clamped to the first and last bar, or
     * null when there are no bars.
     *
     * @param x - X position in the plot.
     * @param plotWidth - Plot width.
     *
     * @return Int?
     *
     * @since 2.3.0
     */
    public fun indexAt(x: Float, plotWidth: Float): Int? {
        if (this.bars.isEmpty()) {
            return null
        }

        val slotWidth = plotWidth / this.bars.size

        return (x / slotWidth).toInt().coerceIn(0, this.bars.size - 1)
    }

    /**
     * Clicks Chart Plan - Tap Index At.
     *
     * The bar under a tap, or null when the tap is outside the plot, such as
     * on the tick labels.
     *
     * @param x - X position in the plot.
     * @param plotWidth - Plot width.
     *
     * @return Int?
     *
     * @since 2.3.0
     */
    public fun tapIndexAt(x: Float, plotWidth: Float): Int? {
        if (this.bars.isEmpty() || x < 0f || x >= plotWidth) {
            return null
        }

        return this.indexAt(x, plotWidth)
    }

    /**
     * Clicks Chart Plan - Companion.
     *
     * The chart rules that need no plan.
     *
     * @since 2.3.0
     */
    public companion object {
        /**
         * Clicks Chart Plan - Bar Limit.
         *
         * Most bars drawn, newest kept, so an odd answer can't flood the chart.
         *
         * @since 2.3.0
         */
        public const val BAR_LIMIT: Int = 366

        /**
         * Clicks Chart Plan - Selection Separator.
         *
         * Between a tapped day's date and its count, as elsewhere in the app.
         *
         * @since 2.3.0
         */
        public const val SELECTION_SEPARATOR: String = " · "

        /**
         * Clicks Chart Plan - Axis Top.
         *
         * The smallest of 4, 10, 20, 50, 100, 200, 500, 1000, and so on that
         * holds the busiest bar, so the three ticks stay whole numbers in
         * familiar steps and one click never fills the chart.
         *
         * @param maxClicks - Clicks on the busiest bar.
         *
         * @return Long
         *
         * @since 2.3.0
         */
        public fun axisTop(maxClicks: Int): Long {
            if (maxClicks <= 4) {
                return 4L
            }

            var magnitude = 10L

            while (true) {
                for (step in listOf(1L, 2L, 5L)) {
                    if (step * magnitude >= maxClicks) {
                        return step * magnitude
                    }
                }

                magnitude *= 10L
            }
        }

        /**
         * Clicks Chart Plan - Bar Width.
         *
         * 70% of a bar's slot, kept between the minimum (so one click on 90
         * days shows) and the maximum (so 7 days doesn't look heavy). A bar
         * never takes more than its slot minus the gap (half the slot when
         * slots are narrower than twice the gap), so busy days on 90 days
         * stay apart.
         *
         * @param slotWidth - Width of one bar's slot.
         * @param minWidth - Minimum width.
         * @param maxWidth - Maximum width.
         * @param gap - Smallest space between bars.
         *
         * @return Float
         *
         * @since 2.3.0
         */
        public fun barWidth(slotWidth: Float, minWidth: Float, maxWidth: Float, gap: Float): Float {
            val preferredWidth = (slotWidth * 0.7f).coerceIn(minWidth, maxWidth)
            val widestWidth = maxOf(slotWidth - gap, slotWidth * 0.5f)

            return minOf(preferredWidth, widestWidth)
        }

        /**
         * Clicks Chart Plan - Label Left.
         *
         * Left edge for a measured label centered on its bar, moved inward
         * so it stays inside the plot, or centered when wider than the plot.
         *
         * @param center - Center of the label's bar.
         * @param labelWidth - Measured label width.
         * @param plotWidth - Plot width.
         *
         * @return Float
         *
         * @since 2.3.0
         */
        public fun labelLeft(center: Float, labelWidth: Float, plotWidth: Float): Float {
            if (labelWidth >= plotWidth) {
                return (plotWidth - labelWidth) / 2f
            }

            return center.coerceIn(labelWidth / 2f, plotWidth - labelWidth / 2f) - labelWidth / 2f
        }

        /**
         * Clicks Chart Plan - Day Label.
         *
         * A UTC day as a short label, such as "Dec 7", or the day as sent
         * when it can't be read.
         *
         * @param day - Day, such as "2026-12-07".
         * @param locale - Locale.
         * @param pattern - Date pattern, such as the locale's best "MMMd".
         *
         * @return String
         *
         * @since 2.3.0
         */
        public fun dayLabel(day: String, locale: Locale, pattern: String = "MMM d"): String {
            val millis = DatabaseModeFormat.utcDayMillis(day) ?: return day
            val format = SimpleDateFormat(pattern, locale)

            format.timeZone = TimeZone.getTimeZone("UTC")

            return format.format(Date(millis))
        }

        /**
         * Clicks Chart Plan - Visible Label Indices.
         *
         * Which measured labels to show. When neighbours would come closer
         * than the gap, every other label is dropped, counting back from the
         * newest, until they fit, so today always keeps its label.
         *
         * @param lefts - Label left edges, oldest first.
         * @param widths - Label widths.
         * @param gap - Smallest space between labels.
         *
         * @return List<Int>
         *
         * @since 2.3.0
         */
        public fun visibleLabelIndices(lefts: List<Float>, widths: List<Float>, gap: Float): List<Int> {
            if (lefts.isEmpty() || lefts.size != widths.size) {
                return emptyList()
            }

            var stride = 1

            while (true) {
                val indices = newestFirstIndices(lefts.size, stride)
                val fits = indices.zipWithNext().all { (left, right) -> lefts[left] + widths[left] + gap <= lefts[right] }

                if (fits || indices.size <= 1) {
                    return indices
                }

                stride *= 2
            }
        }

        /**
         * Clicks Chart Plan - Newest First Indices.
         *
         * Every stride-th index counted back from the last, in ascending order.
         *
         * @param count - Count.
         * @param stride - Stride.
         *
         * @return List<Int>
         *
         * @private
         * @since 2.3.0
         */
        private fun newestFirstIndices(count: Int, stride: Int): List<Int> =
            if (count == 0) emptyList() else (count - 1 downTo 0 step stride.coerceAtLeast(1)).toList().reversed()
    }
}
