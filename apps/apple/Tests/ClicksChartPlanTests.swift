import Foundation;
import Testing;

@testable import BSL;

///
/// Clicks Chart Plan Tests.
///
/// Covers the Clicks card's axis top and ticks, the day labels counted back
/// from today, bar widths, label clamping, and the tapped-day text.
///
/// - Since: 2.3.0
///
internal struct ClicksChartPlanTests {
    ///
    /// Clicks Chart Plan Tests - Clicks.
    ///
    /// A range ending 2026-12-23 with the given clicks by "days ago".
    ///
    /// - Parameters:
    ///   - days: Days.
    ///   - hits: Clicks keyed by days ago, where 0 is today.
    ///
    /// - Returns: The clicks.
    ///
    /// - Since: 2.3.0
    ///
    private static func clicks(days: Int, hits: [Int: Int]) -> LinkClicks {
        let today = DatabaseModeFormat.utcDay("2026-12-23")!;
        let buckets = (0..<days).map { index -> ClickBucket in
            let daysAgo = days - 1 - index;
            let date = DatabaseModeFormat.utcCalendar.date(byAdding: .day, value: -daysAgo, to: today)!;
            let components = DatabaseModeFormat.utcCalendar.dateComponents([.year, .month, .day], from: date);
            let day = String(format: "%04d-%02d-%02d", components.year!, components.month!, components.day!);

            return ClickBucket(day: day, clicks: hits[daysAgo] ?? 0);
        };

        return LinkClicks(days: days, total: buckets.reduce(0) { sum, bucket in sum + bucket.clicks }, buckets: buckets);
    }

    ///
    /// Clicks Chart Plan Tests - Axis top.
    ///
    /// The top is 4, 10, 20, 50, or 100, then 200, 500, 1000, and so on.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func axisTop() {
        let expected: [(Int, Int)] = [(0, 4), (1, 4), (4, 4), (5, 10), (10, 10), (11, 20), (20, 20), (21, 50), (50, 50), (51, 100), (100, 100), (101, 200), (201, 500), (501, 1000), (1001, 2000), (4999, 5000)];

        for (maxClicks, top) in expected {
            #expect(ClicksChartPlan.axisTop(maxClicks: maxClicks) == top, "max \(maxClicks)");
        }
    }

    ///
    /// Clicks Chart Plan Tests - Ticks.
    ///
    /// Three whole-number ticks: zero, half the top, and the top.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func ticks() {
        #expect(ClicksChartPlan(clicks: ClicksChartPlanTests.clicks(days: 7, hits: [0: 1])).yTicks == [0, 2, 4]);
        #expect(ClicksChartPlan(clicks: ClicksChartPlanTests.clicks(days: 7, hits: [0: 7])).yTicks == [0, 5, 10]);
        #expect(ClicksChartPlan(clicks: ClicksChartPlanTests.clicks(days: 30, hits: [3: 30])).yTicks == [0, 25, 50]);
    }

    ///
    /// Clicks Chart Plan Tests - Daily bars.
    ///
    /// One bar per day, zero days included, each spanning its UTC day.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func dailyBars() {
        let plan = ClicksChartPlan(clicks: ClicksChartPlanTests.clicks(days: 7, hits: [0: 1, 2: 3]));

        #expect(plan.bars.count == 7);
        #expect(plan.bars.map { bar in bar.clicks } == [0, 0, 0, 0, 3, 0, 1]);
        #expect(plan.bars.last?.start == DatabaseModeFormat.utcDay("2026-12-23"));
        #expect(plan.bars.last?.end == DatabaseModeFormat.utcDay("2026-12-24"));
    }

    ///
    /// Clicks Chart Plan Tests - Label bars.
    ///
    /// 7 days labels every other day, 30 days every week, and 90 days every
    /// third week, always counting back from today.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func labelBars() {
        let sevenDays = ClicksChartPlan(clicks: ClicksChartPlanTests.clicks(days: 7, hits: [:]));
        let thirtyDays = ClicksChartPlan(clicks: ClicksChartPlanTests.clicks(days: 30, hits: [:]));
        let ninetyDays = ClicksChartPlan(clicks: ClicksChartPlanTests.clicks(days: 90, hits: [:]));

        #expect(sevenDays.labelIndices == [0, 2, 4, 6]);
        #expect(thirtyDays.labelIndices == [1, 8, 15, 22, 29]);
        #expect(ninetyDays.labelIndices == [5, 26, 47, 68, 89]);
        #expect(ninetyDays.labelBars.last?.start == DatabaseModeFormat.utcDay("2026-12-23"));
    }

    ///
    /// Clicks Chart Plan Tests - Grid bars.
    ///
    /// Grid lines follow the labels, except 90 days, which gets one a week.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func gridBars() {
        #expect(ClicksChartPlan(clicks: ClicksChartPlanTests.clicks(days: 30, hits: [:])).gridIndices == [1, 8, 15, 22, 29]);
        #expect(ClicksChartPlan(clicks: ClicksChartPlanTests.clicks(days: 90, hits: [:])).gridIndices == Array(stride(from: 5, through: 89, by: 7)));
    }

    ///
    /// Clicks Chart Plan Tests - Bar width.
    ///
    /// 70% of the slot, but never under 4 pt or over 28 pt.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func barWidth() {
        #expect(ClicksChartPlan.barWidth(slotWidth: 20) == 14);
        #expect(ClicksChartPlan.barWidth(slotWidth: 60) == 28);
    }

    ///
    /// Clicks Chart Plan Tests - Bar width keeps a gap.
    ///
    /// On 90 days a slot is only a few points wide. Each bar fills its slot
    /// minus a 1 pt gap, so busy days stay apart, while 7 and 30 days keep
    /// their 70% bars.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func barWidthKeepsGap() {
        #expect(abs(ClicksChartPlan.barWidth(slotWidth: 3.2) - 2.2) < 0.0001);
        #expect(abs(ClicksChartPlan.barWidth(slotWidth: 4.5) - 3.5) < 0.0001);
        #expect(abs(ClicksChartPlan.barWidth(slotWidth: 1.6) - 0.8) < 0.0001);
        #expect(abs(ClicksChartPlan.barWidth(slotWidth: 10.4) - 7.28) < 0.0001);
        #expect(ClicksChartPlan.barWidth(slotWidth: 46) == 28);
    }

    ///
    /// Clicks Chart Plan Tests - Label center.
    ///
    /// A measured label stays inside the plot at both edges.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func labelCenter() {
        #expect(ClicksChartPlan.labelCenter(5, labelWidth: 40, lowerBound: 0, upperBound: 300) == 20);
        #expect(ClicksChartPlan.labelCenter(298, labelWidth: 40, lowerBound: 0, upperBound: 300) == 280);
        #expect(ClicksChartPlan.labelCenter(150, labelWidth: 40, lowerBound: 0, upperBound: 300) == 150);
        #expect(ClicksChartPlan.labelCenter(10, labelWidth: 400, lowerBound: 0, upperBound: 300) == 150);
    }

    ///
    /// Clicks Chart Plan Tests - Bar at date.
    ///
    /// Any moment in a bar's day finds that bar; outside the range finds none.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func barAtDate() {
        let plan = ClicksChartPlan(clicks: ClicksChartPlanTests.clicks(days: 7, hits: [2: 3]));
        let afternoon = DatabaseModeFormat.utcDay("2026-12-21")!.addingTimeInterval(15 * 60 * 60);

        #expect(plan.barIndex(at: afternoon) == 4);
        #expect(plan.barIndex(at: DatabaseModeFormat.utcDay("2026-12-01")!) == nil);
        #expect(plan.barIndex(at: DatabaseModeFormat.utcDay("2026-12-24")!) == nil);
    }

    ///
    /// Clicks Chart Plan Tests - Selection.
    ///
    /// The tapped day splits into its short date and its count, joined as
    /// "Dec 21 · 3 clicks", with "1 click" and "0 clicks".
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func selection() {
        let plan = ClicksChartPlan(clicks: ClicksChartPlanTests.clicks(days: 7, hits: [0: 1, 2: 3]));
        let shortDay = DatabaseModeFormat.shortDay(DatabaseModeFormat.utcDay("2026-12-21")!);

        #expect(plan.selection(at: 4)?.dayLabel == shortDay);
        #expect(plan.selection(at: 4)?.countLabel == "3 clicks");
        #expect(plan.selection(at: 4)?.text == "\(shortDay) · 3 clicks");
        #expect(plan.selection(at: 6)?.countLabel == "1 click");
        #expect(plan.selection(at: 0)?.countLabel == "0 clicks");
        #expect(plan.selection(at: 7) == nil);
        #expect(plan.selection(at: -1) == nil);
    }

    ///
    /// Clicks Chart Plan Tests - Count label.
    ///
    /// Counts use the locale's digit grouping, such as "1,085 clicks".
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func countLabel() {
        #expect(LinkClicks.countLabel(1) == "1 click");
        #expect(LinkClicks.countLabel(3) == "3 clicks");
        #expect(LinkClicks.countLabel(1085, locale: Locale(identifier: "en_US")) == "1,085 clicks");
    }

    ///
    /// Clicks Chart Plan Tests - Huge axis top.
    ///
    /// Absurd counts still finish instead of overflowing.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func hugeAxisTop() {
        #expect(ClicksChartPlan.axisTop(maxClicks: Int.max) == Int.max);
        #expect(ClicksChartPlan.axisTop(maxClicks: 3_000_000_000) == 5_000_000_000);
    }

    ///
    /// Clicks Chart Plan Tests - Unreadable days.
    ///
    /// A bucket whose day can't be read is skipped.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func unreadableDays() {
        let clicks = LinkClicks(days: 2, total: 3, buckets: [ClickBucket(day: "bad", clicks: 1), ClickBucket(day: "2026-12-23", clicks: 2)]);

        #expect(ClicksChartPlan(clicks: clicks).bars.map { bar in bar.clicks } == [2]);
    }

    ///
    /// Clicks Chart Plan Tests - Visible labels.
    ///
    /// When labels would touch, every other one is dropped, counting back from
    /// today, until they fit, so today keeps its label.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func visibleLabels() {
        #expect(ClicksChartPlan.visibleLabelIndices(centers: [20, 80, 140], widths: [40, 40, 40], gap: 8) == [0, 1, 2]);
        #expect(ClicksChartPlan.visibleLabelIndices(centers: [20, 60, 100], widths: [40, 40, 40], gap: 8) == [0, 2]);
        #expect(ClicksChartPlan.visibleLabelIndices(centers: [20, 40, 60, 80, 100], widths: [40, 40, 40, 40, 40], gap: 8) == [0, 4]);
        #expect(ClicksChartPlan.visibleLabelIndices(centers: [20, 50, 80, 110], widths: [40, 40, 40, 40], gap: 8) == [1, 3]);
        #expect(ClicksChartPlan.visibleLabelIndices(centers: [20, 40, 60, 80], widths: [40, 40, 40, 40], gap: 8) == [3]);
        #expect(ClicksChartPlan.visibleLabelIndices(centers: [], widths: [], gap: 8) == []);
    }

    ///
    /// Clicks Chart Plan Tests - Out of order days.
    ///
    /// Days the Worker sends out of order are sorted, a repeated day keeps
    /// its first count, and negative counts read as zero.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func outOfOrderDays() {
        let buckets = [
            ClickBucket(day: "2026-12-23", clicks: 1),
            ClickBucket(day: "2026-12-21", clicks: 2),
            ClickBucket(day: "2026-12-23", clicks: 5),
            ClickBucket(day: "2026-12-22", clicks: -3),
        ];
        let plan = ClicksChartPlan(clicks: LinkClicks(days: 3, total: 3, buckets: buckets));

        #expect(plan.bars.map { bar in bar.start } == ["2026-12-21", "2026-12-22", "2026-12-23"].compactMap { day in DatabaseModeFormat.utcDay(day) });
        #expect(plan.bars.map { bar in bar.clicks } == [2, 0, 1]);
    }

    ///
    /// Clicks Chart Plan Tests - Bar limit.
    ///
    /// Only the newest 366 days are drawn, however many the Worker sends.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func barLimit() {
        let plan = ClicksChartPlan(clicks: ClicksChartPlanTests.clicks(days: 400, hits: [0: 1]));

        #expect(plan.bars.count == 366);
        #expect(plan.bars.last?.start == DatabaseModeFormat.utcDay("2026-12-23"));
    }

    ///
    /// Clicks Chart Plan Tests - Edge ranges.
    ///
    /// One day gets one label and grid line; no readable days (including
    /// impossible dates like Feb 30) get none and the smallest scale.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func edgeRanges() {
        let oneDay = ClicksChartPlan(clicks: ClicksChartPlanTests.clicks(days: 1, hits: [0: 2]));
        let unreadable = ClicksChartPlan(clicks: LinkClicks(days: 3, total: 3, buckets: [ClickBucket(day: "bad", clicks: 1), ClickBucket(day: "2026-02-30", clicks: 1), ClickBucket(day: "2026-12-32", clicks: 1)]));

        #expect(oneDay.labelIndices == [0]);
        #expect(oneDay.gridIndices == [0]);
        #expect(unreadable.bars.isEmpty);
        #expect(unreadable.labelIndices.isEmpty);
        #expect(unreadable.yTop == 4);
    }
}
