package io.cbnventures.brandedshortlinks.ui.links

import android.text.format.DateFormat
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.pluralStringResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import io.cbnventures.brandedshortlinks.R
import io.cbnventures.brandedshortlinks.data.DeploymentState
import io.cbnventures.brandedshortlinks.data.LinkSummaryStatus
import io.cbnventures.brandedshortlinks.ui.common.BrandMark
import io.cbnventures.brandedshortlinks.ui.common.BrandPalette
import io.cbnventures.brandedshortlinks.ui.common.BrandSurfaces
import java.util.Date
import kotlinx.coroutines.delay

/**
 * Worker Title.
 *
 * Names what the Links screen shows: "Offline Demo" in the demo, otherwise
 * the Worker's host, or "Links" before the host is known.
 *
 * @param deploymentState - Deployment state.
 *
 * @return String
 *
 * @since 2.2.0
 */
@Composable
public fun workerTitle(deploymentState: DeploymentState): String {
    if (deploymentState.isDemo) {
        return stringResource(R.string.worker_offline_demo)
    }

    return deploymentState.deploymentDisplayHost ?: stringResource(R.string.links_title)
}

/**
 * Worker Identity Label.
 *
 * Shows the mark tile, the Worker title, and a lime chevron, the header
 * button that opens the Worker switcher.
 *
 * @param title - Title.
 * @param modifier - Modifier.
 * @param markSize - Mark size.
 *
 * @since 2.2.0
 */
@Composable
public fun WorkerIdentityLabel(title: String, modifier: Modifier = Modifier, markSize: Dp = 30.dp) {
    Row(
        modifier = modifier,
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        BrandMark(size = markSize)

        Text(
            modifier = Modifier.weight(1f, fill = false),
            text = title,
            fontWeight = FontWeight.Bold,
            maxLines = 2,
            overflow = TextOverflow.Ellipsis,
            style = MaterialTheme.typography.titleLarge,
        )

        Icon(
            modifier = Modifier.size(22.dp),
            painter = painterResource(R.drawable.ic_expand_more),
            contentDescription = null,
            tint = BrandPalette.accent,
        )
    }
}

/**
 * Links Stats Line.
 *
 * Shows the link count and freshness, such as "11 links · Updated just
 * now", re-reading the clock every 30 seconds.
 *
 * @param deploymentState - Deployment state.
 * @param modifier - Modifier.
 * @param style - Style.
 *
 * @since 2.2.0
 */
@Composable
public fun LinksStatsLine(
    deploymentState: DeploymentState,
    modifier: Modifier = Modifier,
    style: TextStyle = MaterialTheme.typography.bodyMedium,
) {
    var nowMillis by remember { mutableLongStateOf(System.currentTimeMillis()) }

    LaunchedEffect(deploymentState.lastRefreshMillis) {
        while (true) {
            nowMillis = System.currentTimeMillis()

            delay(STATS_TICK_MILLISECONDS)
        }
    }

    Text(
        modifier = modifier,
        text = linkSummaryLabel(deploymentState = deploymentState, nowMillis = nowMillis),
        color = MaterialTheme.colorScheme.onSurfaceVariant,
        fontWeight = FontWeight.Medium,
        maxLines = 2,
        overflow = TextOverflow.Ellipsis,
        style = style,
    )
}

/**
 * Link Search Field.
 *
 * Filters the list by shortcode or destination inside a capsule card above
 * the list, with a clear button once there is text.
 *
 * @param searchText - Search text.
 * @param onSearchTextChange - On search text change.
 * @param modifier - Modifier.
 *
 * @since 2.2.0
 */
@Composable
public fun LinkSearchField(searchText: String, onSearchTextChange: (String) -> Unit, modifier: Modifier = Modifier) {
    val focusManager = LocalFocusManager.current
    val searchLabel = stringResource(R.string.search_links_label)
    val capsuleShape = RoundedCornerShape(24.dp)
    val textStyle = MaterialTheme.typography.bodyLarge.copy(color = MaterialTheme.colorScheme.onSurface)
    val outlineColor = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.08f)

    Row(
        modifier = modifier
            .fillMaxWidth()
            .heightIn(min = 48.dp)
            .background(color = BrandSurfaces.cardBackground, shape = capsuleShape)
            .border(width = 1.dp, color = outlineColor, shape = capsuleShape)
            .padding(
                start = 14.dp,
                end = if (searchText.isNotEmpty()) 4.dp else 14.dp,
            ),
        horizontalArrangement = Arrangement.spacedBy(10.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Icon(
            modifier = Modifier.size(20.dp),
            painter = painterResource(R.drawable.ic_search),
            contentDescription = null,
            tint = MaterialTheme.colorScheme.onSurfaceVariant,
        )

        Box(
            modifier = Modifier
                .weight(1f)
                .padding(vertical = 8.dp),
            contentAlignment = Alignment.CenterStart,
        ) {
            if (searchText.isEmpty()) {
                Text(
                    text = stringResource(R.string.search_links_prompt),
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis,
                    style = MaterialTheme.typography.bodyLarge,
                )
            }

            BasicTextField(
                modifier = Modifier
                    .fillMaxWidth()
                    .semantics { contentDescription = searchLabel },
                value = searchText,
                onValueChange = onSearchTextChange,
                singleLine = true,
                textStyle = textStyle,
                cursorBrush = SolidColor(BrandPalette.accent),
                keyboardOptions = KeyboardOptions(
                    capitalization = KeyboardCapitalization.None,
                    autoCorrectEnabled = false,
                    imeAction = ImeAction.Search,
                ),
                keyboardActions = KeyboardActions(
                    onSearch = {
                        focusManager.clearFocus()
                    },
                ),
            )
        }

        if (searchText.isNotEmpty()) {
            IconButton(onClick = { onSearchTextChange("") }) {
                Icon(
                    modifier = Modifier.size(20.dp),
                    painter = painterResource(R.drawable.ic_close),
                    contentDescription = stringResource(R.string.action_clear_search),
                    tint = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
    }
}

/**
 * Link Summary Label.
 *
 * Words the stats line for the status the deployment state is in.
 *
 * @param deploymentState - Deployment state.
 * @param nowMillis - Now millis.
 *
 * @return String
 *
 * @private
 * @since 2.2.0
 */
@Composable
private fun linkSummaryLabel(deploymentState: DeploymentState, nowMillis: Long): String {
    val context = LocalContext.current
    val linkCount = deploymentState.links.size
    val linkCountLabel = pluralStringResource(R.plurals.links_summary_count, linkCount, linkCount)
    val summaryStatus = deploymentState.linkSummaryStatus(nowMillis)
    val statusLabel = when (summaryStatus) {
        LinkSummaryStatus.Loading -> {
            return stringResource(R.string.links_summary_loading)
        }

        LinkSummaryStatus.Updating -> {
            stringResource(R.string.links_summary_updating)
        }

        LinkSummaryStatus.SampleData -> {
            stringResource(R.string.links_summary_sample_data)
        }

        LinkSummaryStatus.UpdatedJustNow -> {
            stringResource(R.string.links_summary_just_now)
        }

        LinkSummaryStatus.UpdatedAt -> {
            val lastRefreshMillis = deploymentState.lastRefreshMillis ?: nowMillis
            val timeFormat = DateFormat.getTimeFormat(context)
            val formattedTime = timeFormat.format(Date(lastRefreshMillis))

            stringResource(R.string.links_updated_at, formattedTime)
        }

        else -> {
            return linkCountLabel
        }
    }

    return stringResource(R.string.links_summary_with_status, linkCountLabel, statusLabel)
}

/**
 * Stats Tick Milliseconds.
 *
 * Re-reads the clock every 30 seconds so "Updated just now" turns into a
 * time, like the Apple timeline view.
 *
 * @private
 * @since 2.2.0
 */
private const val STATS_TICK_MILLISECONDS: Long = 30_000
