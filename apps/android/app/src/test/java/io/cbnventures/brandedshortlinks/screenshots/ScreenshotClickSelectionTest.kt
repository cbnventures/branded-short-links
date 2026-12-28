package io.cbnventures.brandedshortlinks.screenshots

import io.cbnventures.brandedshortlinks.data.ClickBucket
import io.cbnventures.brandedshortlinks.data.LinkClicks
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

/**
 * Screenshot Click Selection Test.
 *
 * Checks the day a screenshot scene's Clicks card starts with picked.
 *
 * @since 2.3.0
 */
public class ScreenshotClickSelectionTest {
    /**
     * Screenshot Click Selection Test - Picks the busiest earlier day.
     *
     * The busiest day before today is picked, even when today is busier,
     * and nothing is picked before the clicks load or with only today.
     *
     * @since 2.3.0
     */
    @Test
    public fun picksBusiestEarlierDay() {
        val clickSelection = ScreenshotClickSelection(rangeDays = 30)
        val clicks = LinkClicks(
            days = 4,
            total = 33,
            buckets = listOf(
                ClickBucket(day = "2026-12-21", clicks = 5),
                ClickBucket(day = "2026-12-22", clicks = 9),
                ClickBucket(day = "2026-12-23", clicks = 2),
                ClickBucket(day = "2026-12-24", clicks = 17),
            ),
        )
        val todayOnly = LinkClicks(days = 1, total = 3, buckets = listOf(ClickBucket(day = "2026-12-24", clicks = 3)))

        assertEquals(1, clickSelection.initialDayIndex(clicks))
        assertNull(clickSelection.initialDayIndex(null))
        assertNull(clickSelection.initialDayIndex(todayOnly))
    }
}
