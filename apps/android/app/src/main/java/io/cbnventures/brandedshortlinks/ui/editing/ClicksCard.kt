package io.cbnventures.brandedshortlinks.ui.editing

import android.text.format.DateFormat
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SegmentedButton
import androidx.compose.material3.SegmentedButtonDefaults
import androidx.compose.material3.SingleChoiceSegmentedButtonRow
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.RoundRect
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.pluralStringResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.drawText
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import io.cbnventures.brandedshortlinks.R
import io.cbnventures.brandedshortlinks.data.ClickRange
import io.cbnventures.brandedshortlinks.data.DeploymentLink
import io.cbnventures.brandedshortlinks.data.EditingException
import io.cbnventures.brandedshortlinks.data.EditingIssue
import io.cbnventures.brandedshortlinks.data.EditingSessionId
import io.cbnventures.brandedshortlinks.data.LinkClicks
import io.cbnventures.brandedshortlinks.screenshots.LocalScreenshotClickSelection
import io.cbnventures.brandedshortlinks.ui.AppViewModel
import io.cbnventures.brandedshortlinks.ui.common.BrandPalette
import io.cbnventures.brandedshortlinks.ui.common.BrandSurfaces
import java.text.NumberFormat
import java.util.Locale

/**
 * Clicks Card.
 *
 * Daily clicks for a Database-mode link: the total (or a tapped day) in the
 * header, 7, 30 and 90 day segmented buttons, and bars drawn on a Canvas.
 * Reading clicks is free.
 *
 * @param viewModel - View model.
 * @param link - Link.
 * @param sessionId - Session ID.
 * @param refreshMillis - Last refresh time, so a refresh reloads the card.
 * @param modifier - Modifier.
 *
 * @since 2.3.0
 */
@Composable
public fun ClicksCard(
    viewModel: AppViewModel,
    link: DeploymentLink,
    sessionId: EditingSessionId,
    refreshMillis: Long?,
    modifier: Modifier = Modifier,
) {
    val screenshotClickSelection = LocalScreenshotClickSelection.current
    var rangeDays by rememberSaveable { mutableStateOf(screenshotClickSelection?.rangeDays ?: ClickRange.SevenDays.days) }
    var clicks by remember { mutableStateOf<LinkClicks?>(null) }
    var issue by remember { mutableStateOf<EditingIssue?>(null) }
    val linkId = link.databaseId
    val range = ClickRange.entries.firstOrNull { clickRange -> clickRange.days == rangeDays } ?: ClickRange.SevenDays

    LaunchedEffect(linkId, link.etag, range, refreshMillis, sessionId) {
        val reader = viewModel.reader(sessionId)

        if (reader == null || linkId == null) {
            clicks = null
            issue = EditingIssue.OutdatedWorker

            return@LaunchedEffect
        }

        try {
            clicks = reader.clicks(linkId, range)
            issue = null
        } catch (exception: EditingException) {
            clicks = null
            issue = exception.issue
        }
    }

    val currentClicks = clicks
    val currentIssue = issue
    var selectedIndex by remember(currentClicks, range) { mutableStateOf(screenshotClickSelection?.initialDayIndex(currentClicks)) }
    val plan = remember(currentClicks) { if (currentClicks != null) ClicksChartPlan(currentClicks) else null }
    val locale = LocalConfiguration.current.locales[0] ?: Locale.getDefault()
    val dayPattern = remember(locale) { DateFormat.getBestDateTimePattern(locale, "MMMd") }

    Column(
        modifier = modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(22.dp))
            .background(BrandSurfaces.cardBackground)
            .padding(20.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        val dayColor = MaterialTheme.colorScheme.onSurfaceVariant
        val headerText = if (currentIssue == null && currentClicks != null && plan != null && currentClicks.total > 0) {
            val selectedBar = selectedIndex?.let { index -> plan.bars.getOrNull(index) }

            if (selectedBar != null) {
                val countLabel = pluralStringResource(R.plurals.clicks_count, selectedBar.clicks, selectedBar.clicks)

                buildAnnotatedString {
                    withStyle(SpanStyle(color = dayColor, fontWeight = FontWeight.Normal)) {
                        append(ClicksChartPlan.dayLabel(selectedBar.day, locale, dayPattern))
                        append(ClicksChartPlan.SELECTION_SEPARATOR)
                    }

                    append(countLabel)
                }
            } else {
                AnnotatedString(pluralStringResource(R.plurals.clicks_count, currentClicks.total, currentClicks.total))
            }
        } else {
            null
        }
        val headerStyle = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.SemiBold)

        // At large font sizes the day and count move under the title rather than being cut off.
        if (LocalDensity.current.fontScale >= LARGE_FONT_SCALE) {
            Column(modifier = Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                ClicksTitle()

                if (headerText != null) {
                    Text(text = headerText, style = headerStyle)
                }
            }
        } else {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                ClicksTitle(modifier = Modifier.padding(end = 8.dp))

                if (headerText != null) {
                    Text(
                        modifier = Modifier.weight(1f, fill = false),
                        text = headerText,
                        style = headerStyle,
                        textAlign = TextAlign.End,
                        maxLines = 2,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
            }
        }

        SingleChoiceSegmentedButtonRow(modifier = Modifier.fillMaxWidth()) {
            ClickRange.entries.forEachIndexed { rangeIndex, clickRange ->
                SegmentedButton(
                    selected = clickRange == range,
                    onClick = { rangeDays = clickRange.days },
                    shape = SegmentedButtonDefaults.itemShape(index = rangeIndex, count = ClickRange.entries.size),
                    colors = SegmentedButtonDefaults.colors(
                        activeContainerColor = BrandPalette.tonalFill,
                        activeContentColor = BrandPalette.accent,
                    ),
                    label = {
                        Text(text = stringResource(R.string.clicks_range_days, clickRange.days))
                    },
                )
            }
        }

        if (currentIssue != null) {
            Box(modifier = Modifier.fillMaxWidth().heightIn(min = CHART_HEIGHT), contentAlignment = Alignment.Center) {
                Text(
                    text = editingIssueMessage(currentIssue),
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    textAlign = TextAlign.Center,
                )
            }
        } else if (currentClicks == null || plan == null) {
            Box(modifier = Modifier.fillMaxWidth().height(CHART_HEIGHT), contentAlignment = Alignment.Center) {
                CircularProgressIndicator()
            }
        } else if (currentClicks.total == 0) {
            Box(modifier = Modifier.fillMaxWidth().heightIn(min = CHART_HEIGHT), contentAlignment = Alignment.Center) {
                Text(
                    text = stringResource(R.string.clicks_empty),
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        } else {
            val resources = LocalContext.current.resources
            val totalLabel = pluralStringResource(R.plurals.clicks_count, currentClicks.total, currentClicks.total)
            val labels = remember(plan, locale, dayPattern) {
                plan.labelIndices.map { index -> ClicksChartPlan.dayLabel(plan.bars[index].day, locale, dayPattern) }
            }
            val tickLabels = remember(plan, locale) {
                val numberFormat = NumberFormat.getIntegerInstance(locale)

                plan.yTicks.map { tick -> numberFormat.format(tick) }
            }
            // TalkBack reads the total, then each day with clicks ("Dec 7, 3 clicks") when
            // there are only a few, so a busy 90 days stays a short read.
            val chartDescription = remember(plan, locale, dayPattern, totalLabel, resources) {
                val busyBars = plan.bars.filter { bar -> bar.clicks > 0 }
                val dayDescriptions = if (busyBars.size > SPOKEN_DAY_LIMIT) {
                    emptyList()
                } else {
                    busyBars.map { bar ->
                        val dayLabel = ClicksChartPlan.dayLabel(bar.day, locale, dayPattern)
                        val countLabel = resources.getQuantityString(R.plurals.clicks_count, bar.clicks, bar.clicks)

                        "$dayLabel, $countLabel"
                    }
                }

                (listOf(totalLabel) + dayDescriptions).joinToString(separator = ". ")
            }

            ClickBars(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(CHART_HEIGHT)
                    .clearAndSetSemantics { contentDescription = chartDescription },
                plan = plan,
                labels = labels,
                tickLabels = tickLabels,
                selectedIndex = selectedIndex,
                onTap = { index -> selectedIndex = if (index == null || index == selectedIndex) null else index },
                onScrub = { index -> selectedIndex = index },
            )
        }
    }
}

/**
 * Click Bars.
 *
 * A lime bar for each day with clicks over a flat baseline, dashed
 * whole-number grid lines with their measured labels on the right, and
 * measured day labels kept inside the plot (every other one left out when
 * they would touch, keeping today's). Tap a bar to show its day in the
 * header and tap it again, or tap beside the bars, to clear; taps on the
 * day labels do nothing; drag sideways to scrub. The chart reads left to right in every language.
 *
 * @param modifier - Modifier.
 * @param plan - Plan.
 * @param labels - Day labels, one per label index.
 * @param tickLabels - Tick labels in the locale's digits, one per tick.
 * @param selectedIndex - Selected bar.
 * @param onTap - Called with the tapped bar, or null outside the bars.
 * @param onScrub - Called with the bar under a drag.
 *
 * @private
 * @since 2.3.0
 */
@Composable
private fun ClickBars(
    modifier: Modifier,
    plan: ClicksChartPlan,
    labels: List<String>,
    tickLabels: List<String>,
    selectedIndex: Int?,
    onTap: (Int?) -> Unit,
    onScrub: (Int) -> Unit,
) {
    val barColor = BrandPalette.lime
    val gridColor = MaterialTheme.colorScheme.outlineVariant
    val baselineColor = MaterialTheme.colorScheme.outline
    val labelColor = MaterialTheme.colorScheme.onSurfaceVariant
    val labelStyle = MaterialTheme.typography.labelSmall.copy(color = labelColor)
    val textMeasurer = rememberTextMeasurer()
    val density = LocalDensity.current
    val currentOnTap by rememberUpdatedState(onTap)
    val currentOnScrub by rememberUpdatedState(onScrub)
    // Room under the plot for the day labels, measured so it grows with the text size.
    val labelHeightPx = remember(labelStyle, textMeasurer) { textMeasurer.measure("0", labelStyle).size.height.toFloat() }
    // Room for the widest tick label plus its gap, so large counts and text sizes fit.
    val yGutterPx = remember(tickLabels, labelStyle, density) {
        val widestTick = tickLabels.maxOf { tickLabel -> textMeasurer.measure(tickLabel, labelStyle).size.width }

        widestTick + with(density) { TICK_GAP.toPx() }
    }

    Canvas(
        modifier = modifier
            .pointerInput(plan, yGutterPx, labelHeightPx) {
                detectTapGestures { offset ->
                    val plotHeight = this.size.height - (labelHeightPx + LABEL_GAP.toPx())

                    if (offset.y <= plotHeight) {
                        currentOnTap(plan.tapIndexAt(offset.x, this.size.width - yGutterPx))
                    }
                }
            }
            .pointerInput(plan, yGutterPx) {
                detectHorizontalDragGestures { change, _ ->
                    val index = plan.indexAt(change.position.x, this.size.width - yGutterPx)

                    if (index != null) {
                        currentOnScrub(index)
                    }
                }
            },
    ) {
        val plotWidth = this.size.width - yGutterPx
        val plotHeight = this.size.height - (labelHeightPx + LABEL_GAP.toPx())
        // Half a tick label of room above the top tick, so its label stays inside the chart.
        val plotTop = labelHeightPx / 2f
        val plotSpan = plotHeight - plotTop
        val slotWidth = plotWidth / plan.bars.size.coerceAtLeast(1)
        val barWidth = ClicksChartPlan.barWidth(slotWidth, minWidth = 4.dp.toPx(), maxWidth = 28.dp.toPx(), gap = 1.dp.toPx())
        val cornerRadius = minOf(4.dp.toPx(), barWidth / 2f)
        val dash = PathEffect.dashPathEffect(floatArrayOf(2.dp.toPx(), 3.dp.toPx()))

        fun centerX(index: Int): Float = (index * slotWidth) + (slotWidth / 2f)

        plan.yTicks.forEachIndexed { tickIndex, tick ->
            val y = plotHeight - (tick.toFloat() / plan.yTop.toFloat()) * plotSpan
            val tickLayout = textMeasurer.measure(tickLabels[tickIndex], labelStyle)

            if (tick == 0L) {
                drawLine(baselineColor, Offset(0f, y), Offset(plotWidth, y), strokeWidth = 1.dp.toPx())
            } else {
                drawLine(gridColor, Offset(0f, y), Offset(plotWidth, y), strokeWidth = 0.5.dp.toPx(), pathEffect = dash)
            }

            drawText(tickLayout, topLeft = Offset(plotWidth + TICK_GAP.toPx(), y - (tickLayout.size.height / 2f)))
        }

        for (index in plan.gridIndices) {
            drawLine(gridColor, Offset(centerX(index), plotTop), Offset(centerX(index), plotHeight), strokeWidth = 0.5.dp.toPx(), pathEffect = dash)
        }

        if (selectedIndex != null) {
            drawLine(labelColor.copy(alpha = 0.6f), Offset(centerX(selectedIndex), plotTop), Offset(centerX(selectedIndex), plotHeight), strokeWidth = 1.dp.toPx())
        }

        plan.bars.forEachIndexed { index, bar ->
            if (bar.clicks > 0) {
                val barHeight = (bar.clicks.toFloat() / plan.yTop.toFloat()) * plotSpan
                val left = centerX(index) - (barWidth / 2f)
                val alpha = if (selectedIndex == null || selectedIndex == index) 1f else 0.35f
                val barPath = Path().apply {
                    addRoundRect(
                        RoundRect(
                            left = left,
                            top = plotHeight - barHeight,
                            right = left + barWidth,
                            bottom = plotHeight,
                            topLeftCornerRadius = CornerRadius(cornerRadius, cornerRadius),
                            topRightCornerRadius = CornerRadius(cornerRadius, cornerRadius),
                        ),
                    )
                }

                drawPath(barPath, barColor.copy(alpha = alpha))
            }
        }

        val labelLayouts = labels.map { label -> textMeasurer.measure(label, labelStyle) }
        val labelLefts = plan.labelIndices.mapIndexed { labelIndex, barIndex ->
            ClicksChartPlan.labelLeft(centerX(barIndex), labelLayouts[labelIndex].size.width.toFloat(), plotWidth)
        }
        val visibleLabels = ClicksChartPlan.visibleLabelIndices(
            lefts = labelLefts,
            widths = labelLayouts.map { layout -> layout.size.width.toFloat() },
            gap = LABEL_SPACING.toPx(),
        )

        for (labelIndex in visibleLabels) {
            drawText(labelLayouts[labelIndex], topLeft = Offset(labelLefts[labelIndex], plotHeight + LABEL_GAP.toPx()))
        }
    }
}

/**
 * Clicks Title.
 *
 * "Clicks" with a lime bar-chart icon in front, the card's header.
 *
 * @param modifier - Modifier.
 *
 * @private
 * @since 2.3.0
 */
@Composable
private fun ClicksTitle(modifier: Modifier = Modifier) {
    Row(
        modifier = modifier,
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Icon(
            modifier = Modifier.size(20.dp),
            painter = painterResource(R.drawable.ic_bar_chart),
            contentDescription = null,
            tint = BrandPalette.accent,
        )

        Text(
            text = stringResource(R.string.clicks_title),
            style = MaterialTheme.typography.titleMedium,
            maxLines = 1,
            softWrap = false,
        )
    }
}

/**
 * Clicks Card - Chart Height.
 *
 * Height of the chart with its day labels, and of the spinner, empty and
 * error states, so the card keeps its size between them.
 *
 * @private
 * @since 2.3.0
 */
private val CHART_HEIGHT: Dp = 170.dp

/**
 * Clicks Card - Large Font Scale.
 *
 * Font scale from which the day and count move under the title.
 *
 * @private
 * @since 2.3.0
 */
private const val LARGE_FONT_SCALE: Float = 1.5f

/**
 * Clicks Card - Spoken Day Limit.
 *
 * Most days with clicks that TalkBack reads one by one after the total.
 *
 * @private
 * @since 2.3.0
 */
private const val SPOKEN_DAY_LIMIT: Int = 7

/**
 * Clicks Card - Tick Gap.
 *
 * Space between the plot and the tick labels on its right.
 *
 * @private
 * @since 2.3.0
 */
private val TICK_GAP: Dp = 6.dp

/**
 * Clicks Card - Label Spacing.
 *
 * Smallest space between two day labels.
 *
 * @private
 * @since 2.3.0
 */
private val LABEL_SPACING: Dp = 8.dp

/**
 * Clicks Card - Label Gap.
 *
 * Space between the baseline and the day labels.
 *
 * @private
 * @since 2.3.0
 */
private val LABEL_GAP: Dp = 6.dp
