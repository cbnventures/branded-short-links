import Charts;
import SwiftUI;

///
/// Link Clicks Card.
///
/// The Clicks card on a Database-mode link: the total for the range, one bar
/// per UTC day, and a 7, 30, or 90 day picker. Viewing it is free.
///
/// - Since: UNRELEASED
///
internal struct LinkClicksCard: View {
    ///
    /// Link Clicks Card - Link.
    ///
    /// Link whose clicks show.
    ///
    /// - Since: UNRELEASED
    ///
    internal let link: DeploymentLink;

    ///
    /// Link Clicks Card - Deployment store.
    ///
    /// Shared store whose editor reads the clicks.
    ///
    /// - Since: UNRELEASED
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// Link Clicks Card - Range.
    ///
    /// Days shown.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var range: ClickRange = .sevenDays;

    ///
    /// Link Clicks Card - Clicks.
    ///
    /// Clicks for the range, or nil while loading.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var clicks: LinkClicks? = nil;

    ///
    /// Link Clicks Card - Issue.
    ///
    /// Why the clicks couldn't load.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var issue: String? = nil;

    ///
    /// Link Clicks Card - Load key.
    ///
    /// Reloads when the link, its version, or the range changes.
    ///
    /// - Since: UNRELEASED
    ///
    private var loadKey: String {
        return "\(self.link.id)|\(self.link.etag ?? "")|\(self.range.rawValue)|\(self.deploymentStore.lastRefreshDate?.timeIntervalSince1970 ?? 0)";
    }

    ///
    /// Link Clicks Card - Body.
    ///
    /// The header, the range picker, and the chart or its empty state.
    ///
    /// - Since: UNRELEASED
    ///
    internal var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            HStack(alignment: .firstTextBaseline) {
                Label("Clicks", systemImage: "chart.bar")
                    .font(.headline);

                Spacer(minLength: 8);

                if let clicks = self.clicks, clicks.total > 0 {
                    Text(verbatim: clicks.totalLabel)
                        .font(.subheadline.weight(.medium))
                        .foregroundStyle(.secondary)
                        .monospacedDigit();
                }
            }

            Picker("Clicks", selection: self.$range) {
                ForEach(ClickRange.allCases) { clickRange in
                    Text(verbatim: clickRange.title)
                        .tag(clickRange);
                };
            }
            .pickerStyle(.segmented)
            .labelsHidden();

            self.content
                .frame(height: 150);
        }
        .padding(16)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(
            RoundedRectangle(cornerRadius: 20, style: .continuous)
                .fill(BrandSurfaces.cardBackground)
        )
        .task(id: self.loadKey) {
            await self.load();
        };
    }

    ///
    /// Link Clicks Card - Content.
    ///
    /// A spinner, the problem, "No clicks yet", or the bars.
    ///
    /// - Since: UNRELEASED
    ///
    @ViewBuilder
    private var content: some View {
        if let issue = self.issue {
            Text(verbatim: issue)
                .font(.footnote)
                .foregroundStyle(.secondary)
                .multilineTextAlignment(.center)
                .frame(maxWidth: .infinity, maxHeight: .infinity);
        } else if let clicks = self.clicks {
            if clicks.total == 0 {
                Text("No clicks yet")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                    .frame(maxWidth: .infinity, maxHeight: .infinity);
            } else {
                ClicksChart(clicks: clicks);
            }
        } else {
            ProgressView()
                .frame(maxWidth: .infinity, maxHeight: .infinity);
        }
    }

    ///
    /// Link Clicks Card - Load.
    ///
    /// Reads the clicks for the range.
    ///
    /// - Since: UNRELEASED
    ///
    private func load() async {
        guard let editor = self.deploymentStore.editor, let linkID = self.link.databaseID else {
            self.clicks = nil;
            self.issue = DeploymentEditingError.outdatedWorker.errorDescription;

            return;
        }

        let requestedRange = self.range;

        do {
            let loadedClicks = try await editor.clicks(linkID: linkID, range: requestedRange);

            guard !Task.isCancelled, requestedRange == self.range else {
                return;
            }

            self.clicks = loadedClicks;
            self.issue = nil;
        } catch {
            guard !Task.isCancelled else {
                return;
            }

            self.clicks = nil;
            self.issue = DeploymentEditingError.from(error).errorDescription;
        }
    }
}

///
/// Clicks Chart.
///
/// One bar per UTC day, labeled with the first and last day.
///
/// - Since: UNRELEASED
///
private struct ClicksChart: View {
    ///
    /// Clicks Chart - Clicks.
    ///
    /// The days to draw.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate let clicks: LinkClicks;

    ///
    /// Clicks Chart - Edge days.
    ///
    /// The first and last day, the only x-axis labels.
    ///
    /// - Since: UNRELEASED
    ///
    private var edgeDays: [String] {
        guard let firstBucket = self.clicks.buckets.first, let lastBucket = self.clicks.buckets.last else {
            return [];
        }

        return [firstBucket.day, lastBucket.day];
    }

    ///
    /// Clicks Chart - Body.
    ///
    /// The bars in the brand color, with spoken labels per day.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate var body: some View {
        Chart(self.clicks.buckets) { bucket in
            BarMark(
                x: .value("Day", bucket.day),
                y: .value("Clicks", bucket.clicks)
            )
            .foregroundStyle(BrandPalette.lime)
            .cornerRadius(3)
            .accessibilityLabel(Text(verbatim: ClicksChart.dayLabel(bucket.day)))
            .accessibilityValue(Text(verbatim: "\(bucket.clicks)"));
        }
        .chartXAxis {
            AxisMarks(values: self.edgeDays) { axisValue in
                AxisValueLabel {
                    if let day = axisValue.as(String.self) {
                        Text(verbatim: ClicksChart.dayLabel(day));
                    }
                };
            };
        }
        .chartYAxis {
            AxisMarks(position: .leading, values: .automatic(desiredCount: 3));
        };
    }

    ///
    /// Clicks Chart - Day label.
    ///
    /// A UTC day as "Dec 7".
    ///
    /// - Parameter day: Day.
    ///
    /// - Returns: The label.
    ///
    /// - Since: UNRELEASED
    ///
    private static func dayLabel(_ day: String) -> String {
        guard let date = DatabaseModeFormat.utcDay(day) else {
            return day;
        }

        return DatabaseModeFormat.shortDay(date);
    }
}
