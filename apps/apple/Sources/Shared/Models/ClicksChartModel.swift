import Foundation;

///
/// Clicks Chart Grouping.
///
/// How the Clicks card turns the Worker's daily buckets into bars. Only
/// daily bars exist today; a weekly grouping for long ranges would add a
/// case here with its own bars and label spacing.
///
/// - Since: 2.3.0
///
internal enum ClicksChartGrouping: Sendable {
    ///
    /// Clicks Chart Grouping - Daily.
    ///
    /// One bar per UTC day.
    ///
    /// - Since: 2.3.0
    ///
    case daily;

    ///
    /// Clicks Chart Grouping - Bars.
    ///
    /// The bars for the buckets, oldest first, however the Worker ordered
    /// them. Buckets whose day can't be read are skipped, a repeated day
    /// keeps its first count, and negative counts read as zero.
    ///
    /// - Parameter buckets: Buckets.
    ///
    /// - Returns: The bars.
    ///
    /// - Since: 2.3.0
    ///
    internal func bars(from buckets: [ClickBucket]) -> [ClicksChartBar] {
        switch self {
        case .daily:
            let calendar = DatabaseModeFormat.utcCalendar;
            var seenStarts = Set<Date>();
            let bars = buckets.compactMap { bucket -> ClicksChartBar? in
                guard let start = bucket.date, let end = calendar.date(byAdding: .day, value: 1, to: start), seenStarts.insert(start).inserted else {
                    return nil;
                }

                return ClicksChartBar(start: start, end: end, clicks: max(0, bucket.clicks));
            };

            return bars.sorted { left, right in left.start < right.start };
        }
    }

    ///
    /// Clicks Chart Grouping - Label stride.
    ///
    /// Bars between day labels: every other day up to 7 days, weekly up to
    /// a month, and every third week beyond, so a range shows 4 or 5 labels.
    ///
    /// - Parameter barCount: Bar count.
    ///
    /// - Returns: The stride.
    ///
    /// - Since: 2.3.0
    ///
    internal func labelStride(barCount: Int) -> Int {
        switch self {
        case .daily:
            if barCount <= 7 {
                return 2;
            }

            if barCount <= 31 {
                return 7;
            }

            return 21;
        }
    }

    ///
    /// Clicks Chart Grouping - Grid stride.
    ///
    /// Bars between vertical grid lines: one a week on long ranges, else
    /// one per label.
    ///
    /// - Parameter barCount: Bar count.
    ///
    /// - Returns: The stride.
    ///
    /// - Since: 2.3.0
    ///
    internal func gridStride(barCount: Int) -> Int {
        switch self {
        case .daily:
            return (barCount > 31) ? 7 : self.labelStride(barCount: barCount);
        }
    }
}

///
/// Clicks Chart Bar.
///
/// Clicks over one span of the chart, from the start of its first UTC day
/// up to the start of the next span.
///
/// - Since: 2.3.0
///
internal struct ClicksChartBar: Hashable, Identifiable, Sendable {
    ///
    /// Clicks Chart Bar - Start.
    ///
    /// Start of the span.
    ///
    /// - Since: 2.3.0
    ///
    internal let start: Date;

    ///
    /// Clicks Chart Bar - End.
    ///
    /// Start of the next span.
    ///
    /// - Since: 2.3.0
    ///
    internal let end: Date;

    ///
    /// Clicks Chart Bar - Clicks.
    ///
    /// Clicks counted in the span.
    ///
    /// - Since: 2.3.0
    ///
    internal let clicks: Int;

    ///
    /// Clicks Chart Bar - ID.
    ///
    /// The start, which is unique within a chart.
    ///
    /// - Since: 2.3.0
    ///
    internal var id: Date {
        return self.start;
    }

    ///
    /// Clicks Chart Bar - Middle.
    ///
    /// Middle of the span, where the bar, its grid line, and its label sit.
    ///
    /// - Since: 2.3.0
    ///
    internal var middle: Date {
        return self.start.addingTimeInterval(self.end.timeIntervalSince(self.start) / 2);
    }
}

///
/// Clicks Chart Selection.
///
/// The bar shown in the Clicks card's header instead of the total.
///
/// - Since: 2.3.0
///
internal struct ClicksChartSelection: Equatable, Sendable {
    ///
    /// Clicks Chart Selection - Separator.
    ///
    /// Between the date and the count, as elsewhere in the app.
    ///
    /// - Since: 2.3.0
    ///
    internal static let separator: String = " · ";

    ///
    /// Clicks Chart Selection - Day label.
    ///
    /// Short date, such as "Dec 7".
    ///
    /// - Since: 2.3.0
    ///
    internal let dayLabel: String;

    ///
    /// Clicks Chart Selection - Count label.
    ///
    /// Clicks that day, such as "3 clicks".
    ///
    /// - Since: 2.3.0
    ///
    internal let countLabel: String;

    ///
    /// Clicks Chart Selection - Text.
    ///
    /// Both together, such as "Dec 7 · 3 clicks".
    ///
    /// - Since: 2.3.0
    ///
    internal var text: String {
        return "\(self.dayLabel)\(ClicksChartSelection.separator)\(self.countLabel)";
    }
}

///
/// Clicks Chart Plan.
///
/// Everything the Clicks chart draws, worked out from the clicks: the bars,
/// which bars get a day label or a grid line, and a whole-number y scale.
/// Android's ClicksChartPlan follows the same rules.
///
/// - Since: 2.3.0
///
internal struct ClicksChartPlan: Sendable {
    ///
    /// Clicks Chart Plan - Bars.
    ///
    /// Bars, oldest first.
    ///
    /// - Since: 2.3.0
    ///
    internal let bars: [ClicksChartBar];

    ///
    /// Clicks Chart Plan - Label indices.
    ///
    /// Bars that get a day label, counted back from the newest so today
    /// always has one.
    ///
    /// - Since: 2.3.0
    ///
    internal let labelIndices: [Int];

    ///
    /// Clicks Chart Plan - Grid indices.
    ///
    /// Bars that get a vertical grid line.
    ///
    /// - Since: 2.3.0
    ///
    internal let gridIndices: [Int];

    ///
    /// Clicks Chart Plan - Y top.
    ///
    /// Top of the y scale.
    ///
    /// - Since: 2.3.0
    ///
    internal let yTop: Int;

    ///
    /// Clicks Chart Plan - Bar limit.
    ///
    /// Most bars drawn, newest kept, so an odd answer can't flood the chart.
    ///
    /// - Since: 2.3.0
    ///
    internal static let barLimit: Int = 366;

    ///
    /// Clicks Chart Plan - Init.
    ///
    /// Plans the chart for the clicks.
    ///
    /// - Parameters:
    ///   - clicks: Clicks.
    ///   - grouping: Grouping.
    ///
    /// - Since: 2.3.0
    ///
    internal init(clicks: LinkClicks, grouping: ClicksChartGrouping = .daily) {
        let bars = Array(grouping.bars(from: clicks.buckets).suffix(ClicksChartPlan.barLimit));

        self.bars = bars;
        self.labelIndices = ClicksChartPlan.newestFirstIndices(count: bars.count, stride: grouping.labelStride(barCount: bars.count));
        self.gridIndices = ClicksChartPlan.newestFirstIndices(count: bars.count, stride: grouping.gridStride(barCount: bars.count));
        self.yTop = ClicksChartPlan.axisTop(maxClicks: bars.map { bar in bar.clicks }.max() ?? 0);
    }

    ///
    /// Clicks Chart Plan - Y ticks.
    ///
    /// Zero, half the top, and the top.
    ///
    /// - Since: 2.3.0
    ///
    internal var yTicks: [Int] {
        return [0, self.yTop / 2, self.yTop];
    }

    ///
    /// Clicks Chart Plan - Label bars.
    ///
    /// Bars that get a day label.
    ///
    /// - Since: 2.3.0
    ///
    internal var labelBars: [ClicksChartBar] {
        return self.labelIndices.map { index in self.bars[index] };
    }

    ///
    /// Clicks Chart Plan - Grid bars.
    ///
    /// Bars that get a vertical grid line.
    ///
    /// - Since: 2.3.0
    ///
    internal var gridBars: [ClicksChartBar] {
        return self.gridIndices.map { index in self.bars[index] };
    }

    ///
    /// Clicks Chart Plan - Bar index.
    ///
    /// The bar whose span holds a moment, such as a tapped point.
    ///
    /// - Parameter date: Date.
    ///
    /// - Returns: The index, or nil outside the chart.
    ///
    /// - Since: 2.3.0
    ///
    internal func barIndex(at date: Date) -> Int? {
        return self.bars.firstIndex { bar in bar.start <= date && date < bar.end };
    }

    ///
    /// Clicks Chart Plan - Selection.
    ///
    /// A tapped bar for the card's header: its short date and its count.
    ///
    /// - Parameter index: Index.
    ///
    /// - Returns: The selection, or nil when there is no such bar.
    ///
    /// - Since: 2.3.0
    ///
    internal func selection(at index: Int) -> ClicksChartSelection? {
        guard self.bars.indices.contains(index) else {
            return nil;
        }

        let bar = self.bars[index];

        return ClicksChartSelection(dayLabel: DatabaseModeFormat.shortDay(bar.start), countLabel: LinkClicks.countLabel(bar.clicks));
    }

    ///
    /// Clicks Chart Plan - Axis top.
    ///
    /// The smallest of 4, 10, 20, 50, 100, 200, 500, 1000, and so on that
    /// holds the busiest bar, so the three ticks stay whole numbers in
    /// familiar steps and one click never fills the chart.
    ///
    /// - Parameter maxClicks: Clicks on the busiest bar.
    ///
    /// - Returns: The top.
    ///
    /// - Since: 2.3.0
    ///
    internal static func axisTop(maxClicks: Int) -> Int {
        if maxClicks <= 4 {
            return 4;
        }

        var magnitude = 10;

        while true {
            for step in [1, 2, 5] {
                let (candidate, overflow) = step.multipliedReportingOverflow(by: magnitude);

                if overflow {
                    return Int.max;
                }

                if candidate >= maxClicks {
                    return candidate;
                }
            }

            let (nextMagnitude, overflow) = magnitude.multipliedReportingOverflow(by: 10);

            if overflow {
                return Int.max;
            }

            magnitude = nextMagnitude;
        }
    }

    ///
    /// Clicks Chart Plan - Bar width.
    ///
    /// 70% of a bar's slot, at least 4 pt so one click on 90 days shows and
    /// at most 28 pt so 7 days doesn't look heavy. A bar never takes more
    /// than its slot minus a 1 pt gap (half the slot when slots are under
    /// 2 pt), so busy days on 90 days stay apart.
    ///
    /// - Parameter slotWidth: Width of one bar's slot.
    ///
    /// - Returns: The width.
    ///
    /// - Since: 2.3.0
    ///
    internal static func barWidth(slotWidth: Double) -> Double {
        let preferredWidth = min(28, max(4, slotWidth * 0.7));
        let widestWidth = max(slotWidth - 1, slotWidth * 0.5);

        return min(preferredWidth, widestWidth);
    }

    ///
    /// Clicks Chart Plan - Label center.
    ///
    /// Moves a measured label's center inward so the label stays between
    /// the bounds, or centers it when it is wider than the space.
    ///
    /// - Parameters:
    ///   - center: Center of the label's bar.
    ///   - labelWidth: Measured label width.
    ///   - lowerBound: Leading edge.
    ///   - upperBound: Trailing edge.
    ///
    /// - Returns: The center.
    ///
    /// - Since: 2.3.0
    ///
    internal static func labelCenter(_ center: Double, labelWidth: Double, lowerBound: Double, upperBound: Double) -> Double {
        let halfWidth = labelWidth / 2;

        guard upperBound - lowerBound >= labelWidth else {
            return (lowerBound + upperBound) / 2;
        }

        return min(max(center, lowerBound + halfWidth), upperBound - halfWidth);
    }

    ///
    /// Clicks Chart Plan - Visible label indices.
    ///
    /// Which measured labels to show. When neighbours would come closer
    /// than the gap, every other label is dropped, counting back from the
    /// newest, until they fit, so today always keeps its label.
    ///
    /// - Parameters:
    ///   - centers: Label centers, oldest first.
    ///   - widths: Label widths.
    ///   - gap: Smallest space between labels.
    ///
    /// - Returns: Indices into the labels, oldest first.
    ///
    /// - Since: 2.3.0
    ///
    internal static func visibleLabelIndices(centers: [Double], widths: [Double], gap: Double) -> [Int] {
        guard !centers.isEmpty, centers.count == widths.count else {
            return [];
        }

        var stride = 1;

        while true {
            let indices = ClicksChartPlan.newestFirstIndices(count: centers.count, stride: stride);
            let fits = zip(indices, indices.dropFirst()).allSatisfy { left, right in
                (centers[left] + widths[left] / 2) + gap <= centers[right] - widths[right] / 2
            };

            if fits || indices.count <= 1 {
                return indices;
            }

            stride *= 2;
        }
    }

    ///
    /// Clicks Chart Plan - Newest first indices.
    ///
    /// Every stride-th index counted back from the last, in ascending order.
    ///
    /// - Parameters:
    ///   - count: Count.
    ///   - stride: Stride.
    ///
    /// - Returns: The indices.
    ///
    /// - Since: 2.3.0
    ///
    private static func newestFirstIndices(count: Int, stride: Int) -> [Int] {
        guard count > 0 else {
            return [];
        }

        return Array(Swift.stride(from: count - 1, through: 0, by: -max(stride, 1)).reversed());
    }
}
