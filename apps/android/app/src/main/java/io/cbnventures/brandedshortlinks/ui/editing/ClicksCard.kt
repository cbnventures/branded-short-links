package io.cbnventures.brandedshortlinks.ui.editing

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.res.pluralStringResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import io.cbnventures.brandedshortlinks.R
import io.cbnventures.brandedshortlinks.data.ClickRange
import io.cbnventures.brandedshortlinks.data.DeploymentLink
import io.cbnventures.brandedshortlinks.data.EditingException
import io.cbnventures.brandedshortlinks.data.EditingIssue
import io.cbnventures.brandedshortlinks.data.EditingSessionId
import io.cbnventures.brandedshortlinks.data.LinkClicks
import io.cbnventures.brandedshortlinks.ui.AppViewModel
import io.cbnventures.brandedshortlinks.ui.common.BrandPalette
import io.cbnventures.brandedshortlinks.ui.common.BrandSurfaces

/**
 * Clicks Card.
 *
 * Daily clicks for a Database-mode link, with 7, 30 and 90 day filter
 * chips and bars drawn on a Canvas. Reading clicks is free.
 *
 * @param viewModel - View model.
 * @param link - Link.
 * @param sessionId - Session ID.
 * @param refreshMillis - Last refresh time, so a refresh reloads the card.
 * @param modifier - Modifier.
 *
 * @since UNRELEASED
 */
@Composable
public fun ClicksCard(
    viewModel: AppViewModel,
    link: DeploymentLink,
    sessionId: EditingSessionId,
    refreshMillis: Long?,
    modifier: Modifier = Modifier,
) {
    var rangeDays by rememberSaveable { mutableStateOf(ClickRange.SevenDays.days) }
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

    Column(
        modifier = modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(22.dp))
            .background(BrandSurfaces.cardBackground)
            .padding(20.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        Text(text = stringResource(R.string.clicks_title), style = MaterialTheme.typography.titleMedium)

        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            for (clickRange in ClickRange.entries) {
                FilterChip(
                    selected = clickRange == range,
                    onClick = { rangeDays = clickRange.days },
                    label = {
                        Text(text = stringResource(R.string.clicks_range_days, clickRange.days))
                    },
                )
            }
        }

        val currentClicks = clicks
        val currentIssue = issue

        if (currentIssue != null) {
            Text(
                text = editingIssueMessage(currentIssue),
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        } else if (currentClicks == null) {
            Box(modifier = Modifier.fillMaxWidth().height(CHART_HEIGHT), contentAlignment = Alignment.Center) {
                CircularProgressIndicator()
            }
        } else if (currentClicks.total == 0) {
            Text(
                text = stringResource(R.string.clicks_empty),
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        } else {
            val totalLabel = pluralStringResource(R.plurals.clicks_count, currentClicks.total, currentClicks.total)

            Text(text = totalLabel, style = MaterialTheme.typography.headlineSmall)

            ClickBars(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(CHART_HEIGHT)
                    .semantics { contentDescription = totalLabel },
                clicks = currentClicks,
            )
        }
    }
}

/**
 * Click Bars.
 *
 * @param modifier - Modifier.
 * @param clicks - Clicks.
 *
 * @private
 * @since UNRELEASED
 */
@Composable
private fun ClickBars(modifier: Modifier, clicks: LinkClicks) {
    val barColor = BrandPalette.accent
    val trackColor = BrandPalette.tonalFill

    Canvas(modifier = modifier) {
        val bucketCount = clicks.buckets.size

        if (bucketCount == 0) {
            return@Canvas
        }

        val maxClicks = clicks.buckets.maxOf { bucket -> bucket.clicks }.coerceAtLeast(1)
        val slotWidth = this.size.width / bucketCount
        val barWidth = (slotWidth * 0.6f).coerceAtLeast(1f)
        val cornerRadius = CornerRadius(barWidth / 2f, barWidth / 2f)

        clicks.buckets.forEachIndexed { bucketIndex, bucket ->
            val left = (bucketIndex * slotWidth) + ((slotWidth - barWidth) / 2f)
            val barHeight = (bucket.clicks.toFloat() / maxClicks) * this.size.height

            drawRoundRect(
                color = trackColor,
                topLeft = Offset(left, 0f),
                size = Size(barWidth, this.size.height),
                cornerRadius = cornerRadius,
            )

            if (bucket.clicks > 0) {
                drawRoundRect(
                    color = barColor,
                    topLeft = Offset(left, this.size.height - barHeight),
                    size = Size(barWidth, barHeight),
                    cornerRadius = cornerRadius,
                )
            }
        }
    }
}

/**
 * Clicks Card - Chart Height.
 *
 * @private
 * @since UNRELEASED
 */
private val CHART_HEIGHT: Dp = 120.dp
