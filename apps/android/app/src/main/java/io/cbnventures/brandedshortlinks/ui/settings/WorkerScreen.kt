package io.cbnventures.brandedshortlinks.ui.settings

import android.text.format.DateFormat
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.pluralStringResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import io.cbnventures.brandedshortlinks.R
import io.cbnventures.brandedshortlinks.helpers.ExternalActions
import io.cbnventures.brandedshortlinks.ui.common.SectionGroup
import io.cbnventures.brandedshortlinks.ui.common.SectionRow
import io.cbnventures.brandedshortlinks.ui.common.rememberCopyFeedbackState
import java.util.Date

/**
 * Worker Screen.
 *
 * A Worker's page under Settings, titled with its domain: the domain, which
 * opens in the browser, and the username, which copies. The Worker open on
 * the links screen adds its link count and last update and, in Database
 * mode, Worker Details. Remove Worker sits in its own group. Switching
 * Workers stays in the links header.
 *
 * @param page - Page.
 * @param onBack - On back.
 * @param onOpenWorkerDetails - On open worker details.
 * @param onRemoveWorker - On remove worker, called after the person confirms.
 *
 * @since 2.3.0
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun WorkerScreen(
    page: WorkerPage,
    onBack: () -> Unit,
    onOpenWorkerDetails: () -> Unit,
    onRemoveWorker: () -> Unit,
    showBackButton: Boolean = true,
) {
    val context = LocalContext.current
    val view = LocalView.current
    val copyFeedbackState = rememberCopyFeedbackState()
    val worker = page.worker
    val isUsernameCopied = copyFeedbackState.copiedValue == worker.username
    var isConfirmingRemoval by remember { mutableStateOf(false) }

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Text(text = worker.deploymentHost, maxLines = 1, overflow = TextOverflow.MiddleEllipsis)
                },
                navigationIcon = {
                    if (showBackButton) {
                        IconButton(onClick = onBack) {
                            Icon(painter = painterResource(R.drawable.ic_arrow_back), contentDescription = stringResource(R.string.action_back))
                        }
                    }
                },
            )
        },
    ) { innerPadding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(innerPadding),
            contentAlignment = Alignment.TopCenter,
        ) {
            Column(
                modifier = Modifier
                    .widthIn(max = 640.dp)
                    .fillMaxWidth()
                    .padding(vertical = 8.dp),
            ) {
                SectionGroup {
                    SectionRow(
                        headline = stringResource(R.string.field_domain),
                        supporting = worker.deploymentHost,
                        trailing = {
                            Icon(painter = painterResource(R.drawable.ic_open_in_new), contentDescription = null)
                        },
                        onClickLabel = stringResource(R.string.action_open),
                        onClick = { ExternalActions.openUrl(context, worker.deploymentUrl) },
                    )

                    SectionRow(
                        headline = stringResource(R.string.field_username),
                        supporting = worker.username,
                        trailing = {
                            Icon(
                                painter = painterResource(if (isUsernameCopied) R.drawable.ic_check else R.drawable.ic_content_copy),
                                contentDescription = if (isUsernameCopied) stringResource(R.string.action_copied) else null,
                            )
                        },
                        onClickLabel = stringResource(R.string.action_copy),
                        onClick = { copyFeedbackState.copy(context, view, worker.username) },
                    )

                    val linkCount = page.linkCount

                    if (linkCount != null) {
                        SectionRow(
                            headline = stringResource(R.string.settings_links),
                            supporting = linkSummary(linkCount, page.lastRefreshMillis),
                        )
                    }
                }

                if (page.showsWorkerDetails) {
                    SectionGroup {
                        SectionRow(
                            headline = stringResource(R.string.action_worker_details),
                            leadingIcon = R.drawable.ic_settings,
                            onClick = onOpenWorkerDetails,
                        )
                    }
                }

                SectionGroup(footer = stringResource(R.string.settings_workers_footer)) {
                    SectionRow(
                        headline = stringResource(R.string.action_remove_worker),
                        headlineColor = MaterialTheme.colorScheme.error,
                        onClick = { isConfirmingRemoval = true },
                    )
                }
            }
        }
    }

    if (isConfirmingRemoval) {
        RemoveWorkerDialog(
            worker = worker,
            onConfirm = {
                isConfirmingRemoval = false

                onRemoveWorker()
            },
            onDismiss = { isConfirmingRemoval = false },
        )
    }
}

/**
 * Link Summary.
 *
 * The open Worker's link count, followed by when the links last loaded
 * once they have, such as "12 Links · Updated 3:41 PM".
 *
 * @param linkCount - Link count.
 * @param lastRefreshMillis - Last refresh millis.
 *
 * @returns The summary.
 *
 * @private
 * @since 2.3.0
 */
@Composable
private fun linkSummary(linkCount: Int, lastRefreshMillis: Long?): String {
    val context = LocalContext.current
    val linkCountLabel = pluralStringResource(R.plurals.link_count, linkCount, linkCount)

    if (lastRefreshMillis == null) {
        return linkCountLabel
    }

    val formattedTime = DateFormat.getTimeFormat(context).format(Date(lastRefreshMillis))

    return stringResource(R.string.links_summary_with_status, linkCountLabel, stringResource(R.string.links_updated_at, formattedTime))
}
