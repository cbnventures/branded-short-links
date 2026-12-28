import Charts;
import SwiftUI;

///
/// Link Clicks Card.
///
/// The Clicks card on a Database-mode link: the total for the range, one bar
/// per UTC day, and a 7, 30, or 90 day picker. Viewing it is free.
///
/// - Since: 2.3.0
///
internal struct LinkClicksCard: View {
    ///
    /// Link Clicks Card - Link.
    ///
    /// Link whose clicks show.
    ///
    /// - Since: 2.3.0
    ///
    internal let link: DeploymentLink;

    ///
    /// Link Clicks Card - Deployment store.
    ///
    /// Shared store whose editor reads the clicks.
    ///
    /// - Since: 2.3.0
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// Link Clicks Card - Dynamic type size.
    ///
    /// The text size, which moves the day and count under the title at
    /// accessibility sizes.
    ///
    /// - Since: 2.3.0
    ///
    @Environment(\.dynamicTypeSize) private var dynamicTypeSize;

    ///
    /// Link Clicks Card - Range.
    ///
    /// Days shown.
    ///
    /// - Since: 2.3.0
    ///
    @State private var range: ClickRange = .sevenDays;

    ///
    /// Link Clicks Card - Clicks.
    ///
    /// Clicks for the range, or nil while loading.
    ///
    /// - Since: 2.3.0
    ///
    @State private var clicks: LinkClicks? = nil;

    ///
    /// Link Clicks Card - Issue.
    ///
    /// Why the clicks couldn't load.
    ///
    /// - Since: 2.3.0
    ///
    @State private var issue: String? = nil;

    ///
    /// Link Clicks Card - Plan.
    ///
    /// What the chart draws for the clicks, worked out once per load.
    ///
    /// - Since: 2.3.0
    ///
    @State private var plan: ClicksChartPlan? = nil;

    ///
    /// Link Clicks Card - Pinned index.
    ///
    /// The tapped or dragged bar, kept until it is tapped again.
    ///
    /// - Since: 2.3.0
    ///
    @State private var pinnedIndex: Int? = nil;

    ///
    /// Link Clicks Card - Hover index.
    ///
    /// The bar under the pointer on Mac and iPad, which wins over the
    /// pinned bar while the pointer is over the chart.
    ///
    /// - Since: 2.3.0
    ///
    @State private var hoverIndex: Int? = nil;

    ///
    /// Link Clicks Card - Constructor.
    ///
    /// Starts on the last 7 days. A Debug screenshot scene can start on
    /// another range.
    ///
    /// - Parameter link: Link.
    ///
    /// - Since: 2.3.0
    ///
    internal init(link: DeploymentLink) {
        self.link = link;

        #if DEBUG
        if let initialClickRange = ScreenshotScene.active?.initialClickRange {
            self._range = State(initialValue: initialClickRange);
        }
        #endif
    }

    ///
    /// Link Clicks Card - Content height.
    ///
    /// Height of the chart with its day labels, and the least height of the
    /// spinner, empty, and error states, so the card keeps its size; longer
    /// messages at large text sizes can grow it.
    ///
    /// - Since: 2.3.0
    ///
    private static let contentHeight: Double = 170;

    ///
    /// Link Clicks Card - Load key.
    ///
    /// Reloads when the link, its version, or the range changes.
    ///
    /// - Since: 2.3.0
    ///
    private var loadKey: String {
        return "\(self.link.id)|\(self.link.etag ?? "")|\(self.range.rawValue)|\(self.deploymentStore.lastRefreshDate?.timeIntervalSince1970 ?? 0)";
    }

    ///
    /// Link Clicks Card - Body.
    ///
    /// The header, the range picker, and the chart or its empty state.
    ///
    /// - Since: 2.3.0
    ///
    internal var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            // At accessibility text sizes the day and count move under the title,
            // where they can wrap, rather than being cut off. The switch follows the
            // text size, not the text, so scrubbing never flips the layout.
            if self.dynamicTypeSize.isAccessibilitySize {
                VStack(alignment: .leading, spacing: 4) {
                    self.titleLabel;

                    self.headerLabel(lineLimit: 2);
                }
            } else {
                HStack(alignment: .firstTextBaseline) {
                    self.titleLabel;

                    Spacer(minLength: 8);

                    self.headerLabel(lineLimit: 1);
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

            self.content;
        }
        .padding(20)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(
            RoundedRectangle(cornerRadius: 22, style: .continuous)
                .fill(BrandSurfaces.cardBackground)
        )
        .task(id: self.loadKey) {
            await self.load();
        }
        .onChange(of: self.range) {
            self.clearSelection();
        }
        .onChange(of: self.clicks) {
            self.clearSelection();

            #if DEBUG
            if let clicks = self.clicks, let initialClickDay = ScreenshotScene.active?.initialClickDay(in: clicks) {
                self.pinnedIndex = initialClickDay;
            }
            #endif
        };
    }

    ///
    /// Link Clicks Card - Title label.
    ///
    /// "Clicks" with its chart icon.
    ///
    /// - Since: 2.3.0
    ///
    private var titleLabel: some View {
        Label("Clicks", systemImage: "chart.bar")
            .font(.headline);
    }

    ///
    /// Link Clicks Card - Header label.
    ///
    /// The header text in the card's type, read as one phrase by VoiceOver.
    ///
    /// - Parameter lineLimit: Most lines the text may take.
    ///
    /// - Returns: The label.
    ///
    /// - Since: 2.3.0
    ///
    @ViewBuilder
    private func headerLabel(lineLimit: Int) -> some View {
        if let header = self.header {
            header
                .font(.subheadline.weight(.semibold))
                .monospacedDigit()
                .lineLimit(lineLimit)
                .accessibilityLabel(Text(verbatim: self.headerAccessibilityText ?? ""));
        }
    }

    ///
    /// Link Clicks Card - Header accessibility text.
    ///
    /// The header as plain text, such as "Dec 7 · 3 clicks".
    ///
    /// - Since: 2.3.0
    ///
    private var headerAccessibilityText: String? {
        guard let clicks = self.clicks, clicks.total > 0 else {
            return nil;
        }

        if let index = self.hoverIndex ?? self.pinnedIndex, let selection = self.plan?.selection(at: index) {
            return selection.text;
        }

        return clicks.totalLabel;
    }

    ///
    /// Link Clicks Card - Header.
    ///
    /// The hovered or pinned day ("Dec 7 · 3 clicks", the date in the
    /// secondary color), else the range total once there are clicks.
    ///
    /// - Since: 2.3.0
    ///
    private var header: Text? {
        guard let clicks = self.clicks, clicks.total > 0 else {
            return nil;
        }

        if let index = self.hoverIndex ?? self.pinnedIndex, let selection = self.plan?.selection(at: index) {
            let dayText = Text(verbatim: "\(selection.dayLabel)\(ClicksChartSelection.separator)")
                .fontWeight(.regular)
                .foregroundStyle(.secondary);

            return dayText + Text(verbatim: selection.countLabel);
        }

        return Text(verbatim: clicks.totalLabel);
    }

    ///
    /// Link Clicks Card - Clear selection.
    ///
    /// Back to the total, such as after a new range loads.
    ///
    /// - Since: 2.3.0
    ///
    private func clearSelection() {
        self.pinnedIndex = nil;
        self.hoverIndex = nil;
    }

    ///
    /// Link Clicks Card - Content.
    ///
    /// A spinner, the problem, "No clicks yet", or the bars.
    ///
    /// - Since: 2.3.0
    ///
    @ViewBuilder
    private var content: some View {
        if let issue = self.issue {
            Text(verbatim: issue)
                .font(.footnote)
                .foregroundStyle(.secondary)
                .multilineTextAlignment(.center)
                .frame(maxWidth: .infinity, minHeight: LinkClicksCard.contentHeight);
        } else if let clicks = self.clicks, let plan = self.plan {
            if clicks.total == 0 {
                Text("No clicks yet")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                    .frame(maxWidth: .infinity, minHeight: LinkClicksCard.contentHeight);
            } else {
                ClicksChart(plan: plan, pinnedIndex: self.$pinnedIndex, hoverIndex: self.$hoverIndex)
                    .frame(height: LinkClicksCard.contentHeight);
            }
        } else {
            ProgressView()
                .frame(maxWidth: .infinity)
                .frame(height: LinkClicksCard.contentHeight);
        }
    }

    ///
    /// Link Clicks Card - Load.
    ///
    /// Reads the clicks for the range.
    ///
    /// - Since: 2.3.0
    ///
    private func load() async {
        guard let editor = self.deploymentStore.editor, let linkID = self.link.databaseID else {
            self.clicks = nil;
            self.plan = nil;
            self.issue = DeploymentEditingError.outdatedWorker.errorDescription;

            return;
        }

        let requestedRange = self.range;

        do {
            let loadedClicks = try await editor.clicks(linkID: linkID, range: requestedRange);

            guard !Task.isCancelled, requestedRange == self.range else {
                return;
            }

            self.plan = ClicksChartPlan(clicks: loadedClicks);
            self.clicks = loadedClicks;
            self.issue = nil;
        } catch {
            guard !Task.isCancelled else {
                return;
            }

            self.clicks = nil;
            self.plan = nil;
            self.issue = DeploymentEditingError.from(error).errorDescription;
        }
    }
}

///
/// Clicks Chart.
///
/// One lime bar per day with clicks over a flat baseline, three whole-number
/// ticks on the trailing edge, and 4 or 5 day labels counted back from today.
/// Tap a bar to show its day in the card's header and tap it again to clear;
/// drag across, or hover with a pointer, to scrub.
///
/// - Since: 2.3.0
///
private struct ClicksChart: View {
    ///
    /// Clicks Chart - Plan.
    ///
    /// The bars, labels, and scale to draw.
    ///
    /// - Since: 2.3.0
    ///
    fileprivate let plan: ClicksChartPlan;

    ///
    /// Clicks Chart - Pinned index.
    ///
    /// The tapped or dragged bar.
    ///
    /// - Since: 2.3.0
    ///
    @Binding fileprivate var pinnedIndex: Int?;

    ///
    /// Clicks Chart - Hover index.
    ///
    /// The bar under the pointer.
    ///
    /// - Since: 2.3.0
    ///
    @Binding fileprivate var hoverIndex: Int?;

    ///
    /// Clicks Chart - Y axis width.
    ///
    /// Room the trailing tick labels take, for sizing bars before layout.
    ///
    /// - Since: 2.3.0
    ///
    private static let yAxisWidth: Double = 28;

    ///
    /// Clicks Chart - Label gap.
    ///
    /// Space between the baseline and the day labels.
    ///
    /// - Since: 2.3.0
    ///
    private static let labelGap: Double = 6;

    ///
    /// Clicks Chart - Label spacing.
    ///
    /// Smallest space between two day labels.
    ///
    /// - Since: 2.3.0
    ///
    private static let labelSpacing: Double = 8;

    ///
    /// Clicks Chart - Label height.
    ///
    /// Room kept under the plot for the day labels, growing with the text
    /// size.
    ///
    /// - Since: 2.3.0
    ///
    @ScaledMetric(relativeTo: .caption2) fileprivate var labelHeight: Double = 16;

    ///
    /// Clicks Chart - Body.
    ///
    /// The chart sized to its width, with day labels underneath.
    ///
    /// - Since: 2.3.0
    ///
    fileprivate var body: some View {
        GeometryReader { geometry in
            let slotWidth = max(geometry.size.width - ClicksChart.yAxisWidth, 1) / Double(max(self.plan.bars.count, 1));

            self.chart(barWidth: ClicksChartPlan.barWidth(slotWidth: slotWidth));
        };
    }

    ///
    /// Clicks Chart - Chart.
    ///
    /// The bars, grid, baseline, and the selection rule.
    ///
    /// - Parameter barWidth: Bar width.
    ///
    /// - Returns: The chart.
    ///
    /// - Since: 2.3.0
    ///
    private func chart(barWidth: Double) -> some View {
        let cornerRadius = min(4, barWidth / 2);
        let highlightIndex = self.hoverIndex ?? self.pinnedIndex;
        let selectedBar = highlightIndex.flatMap { index in self.plan.bars.indices.contains(index) ? self.plan.bars[index] : nil };
        // Bars are sorted, but the range is built from the extremes so it can never be
        // reversed, which would crash.
        let domainStart = self.plan.bars.map { bar in bar.start }.min() ?? Date();
        let domainEnd = max(self.plan.bars.map { bar in bar.end }.max() ?? domainStart, domainStart.addingTimeInterval(1));

        return Chart {
            // Zero days get an empty mark, so nothing is drawn over the baseline but
            // VoiceOver still reads every day.
            ForEach(self.plan.bars) { bar in
                BarMark(
                    x: .value("Day", bar.middle),
                    y: .value("Clicks", bar.clicks),
                    width: .fixed(barWidth)
                )
                .foregroundStyle(BrandPalette.lime.opacity((selectedBar == nil || selectedBar == bar) ? 1 : 0.35))
                .clipShape(UnevenRoundedRectangle(topLeadingRadius: cornerRadius, topTrailingRadius: cornerRadius))
                .accessibilityLabel(Text(verbatim: DatabaseModeFormat.shortDay(bar.start)))
                .accessibilityValue(Text(verbatim: LinkClicks.countLabel(bar.clicks)));
            };

            if let selectedBar {
                RuleMark(x: .value("Day", selectedBar.middle))
                    .foregroundStyle(Color.secondary.opacity(0.5))
                    .lineStyle(StrokeStyle(lineWidth: 1));
            }

            RuleMark(y: .value("Clicks", 0))
                .foregroundStyle(Color.secondary.opacity(0.6))
                .lineStyle(StrokeStyle(lineWidth: 1));
        }
        .chartXScale(domain: domainStart...domainEnd)
        .chartYScale(domain: 0...self.plan.yTop)
        .chartXAxis {
            AxisMarks(values: self.plan.gridBars.map { bar in bar.middle }) { _ in
                AxisGridLine(stroke: StrokeStyle(lineWidth: 0.5, dash: [2, 3]));
            };
        }
        .chartYAxis {
            AxisMarks(position: .trailing, values: self.plan.yTicks) { axisValue in
                AxisGridLine(stroke: StrokeStyle(lineWidth: 0.5, dash: [2, 3]));
                AxisValueLabel {
                    if let count = axisValue.as(Int.self) {
                        Text(verbatim: count.formatted());
                    }
                };
            };
        }
        .chartOverlay { proxy in
            GeometryReader { geometry in
                if let plotAnchor = proxy.plotFrame {
                    let plotFrame = geometry[plotAnchor];

                    Rectangle()
                        .fill(Color.clear)
                        .contentShape(Rectangle())
                        .accessibilityHidden(true)
                        .onTapGesture { location in
                            if let index = self.barIndex(at: location, proxy: proxy, plotFrame: plotFrame) {
                                self.pinnedIndex = (self.pinnedIndex == index) ? nil : index;
                            } else {
                                self.pinnedIndex = nil;
                            }
                        }
                        .simultaneousGesture(
                            DragGesture(minimumDistance: 8)
                                .onChanged { value in
                                    guard abs(value.translation.width) > abs(value.translation.height) else {
                                        return;
                                    }

                                    if let index = self.barIndex(at: value.location, proxy: proxy, plotFrame: plotFrame) {
                                        self.pinnedIndex = index;
                                    }
                                }
                        )
                        .onContinuousHover { phase in
                            switch phase {
                            case .active(let location):
                                self.hoverIndex = self.barIndex(at: location, proxy: proxy, plotFrame: plotFrame);
                            case .ended:
                                self.hoverIndex = nil;
                            }
                        };

                    ClicksDayLabelsLayout(
                        centers: self.plan.labelBars.map { bar in (proxy.position(forX: bar.middle) ?? 0) + plotFrame.minX },
                        lowerBound: plotFrame.minX,
                        upperBound: plotFrame.maxX,
                        spacing: ClicksChart.labelSpacing
                    ) {
                        ForEach(self.plan.labelBars) { bar in
                            Text(verbatim: DatabaseModeFormat.shortDay(bar.start))
                                .font(.caption2)
                                .foregroundStyle(.secondary)
                                .fixedSize();
                        };
                    }
                    .frame(width: geometry.size.width, height: self.labelHeight)
                    .position(x: geometry.size.width / 2, y: plotFrame.maxY + ClicksChart.labelGap + (self.labelHeight / 2))
                    .allowsHitTesting(false)
                    .accessibilityHidden(true);
                }
            };
        }
        .padding(.bottom, ClicksChart.labelGap + self.labelHeight);
    }

    ///
    /// Clicks Chart - Bar index.
    ///
    /// The bar under a point in the overlay.
    ///
    /// - Parameters:
    ///   - location: Location.
    ///   - proxy: Chart proxy.
    ///   - plotFrame: Plot frame.
    ///
    /// - Returns: The index, or nil off the plot.
    ///
    /// - Since: 2.3.0
    ///
    private func barIndex(at location: CGPoint, proxy: ChartProxy, plotFrame: CGRect) -> Int? {
        guard let date = proxy.value(atX: location.x - plotFrame.minX, as: Date.self) else {
            return nil;
        }

        return self.plan.barIndex(at: date);
    }
}

///
/// Clicks Day Labels Layout.
///
/// Places each day label under its bar, measured, and moved inward when it
/// would run past either edge of the plot. When labels would touch, such as
/// at large text sizes, every other one is left out, keeping today's.
///
/// - Since: 2.3.0
///
private struct ClicksDayLabelsLayout: Layout {
    ///
    /// Clicks Day Labels Layout - Centers.
    ///
    /// Center of each label's bar, in the layout's coordinates.
    ///
    /// - Since: 2.3.0
    ///
    fileprivate let centers: [Double];

    ///
    /// Clicks Day Labels Layout - Lower bound.
    ///
    /// Leading edge of the plot.
    ///
    /// - Since: 2.3.0
    ///
    fileprivate let lowerBound: Double;

    ///
    /// Clicks Day Labels Layout - Upper bound.
    ///
    /// Trailing edge of the plot.
    ///
    /// - Since: 2.3.0
    ///
    fileprivate let upperBound: Double;

    ///
    /// Clicks Day Labels Layout - Spacing.
    ///
    /// Smallest space between two labels.
    ///
    /// - Since: 2.3.0
    ///
    fileprivate let spacing: Double;

    ///
    /// Clicks Day Labels Layout - Size that fits.
    ///
    /// The offered width and the tallest label.
    ///
    /// - Parameters:
    ///   - proposal: Proposal.
    ///   - subviews: Subviews.
    ///   - cache: Cache.
    ///
    /// - Returns: The size.
    ///
    /// - Since: 2.3.0
    ///
    fileprivate func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let height = subviews.map { subview in subview.sizeThatFits(.unspecified).height }.max() ?? 0;

        return CGSize(width: proposal.width ?? self.upperBound, height: height);
    }

    ///
    /// Clicks Day Labels Layout - Place subviews.
    ///
    /// Centers each label on its bar, kept inside the plot.
    ///
    /// - Parameters:
    ///   - bounds: Bounds.
    ///   - proposal: Proposal.
    ///   - subviews: Subviews.
    ///   - cache: Cache.
    ///
    /// - Since: 2.3.0
    ///
    fileprivate func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        let count = min(subviews.count, self.centers.count);
        let widths = (0..<count).map { index in Double(subviews[index].sizeThatFits(.unspecified).width) };
        let centers = (0..<count).map { index in
            ClicksChartPlan.labelCenter(self.centers[index], labelWidth: widths[index], lowerBound: self.lowerBound, upperBound: self.upperBound)
        };
        let visibleIndices = Set(ClicksChartPlan.visibleLabelIndices(centers: centers, widths: widths, gap: self.spacing));

        for (index, subview) in subviews.enumerated() {
            // A layout can't hide a subview, so labels that don't fit are placed far off
            // to the side, outside anything drawn.
            let x = (index < count && visibleIndices.contains(index)) ? bounds.minX + centers[index] : bounds.minX - 10_000;

            subview.place(at: CGPoint(x: x, y: bounds.minY), anchor: .top, proposal: .unspecified);
        }
    }
}
