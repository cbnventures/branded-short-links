package io.cbnventures.brandedshortlinks.ui.links

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import io.cbnventures.brandedshortlinks.R
import io.cbnventures.brandedshortlinks.data.DeploymentCredentials
import io.cbnventures.brandedshortlinks.data.DeploymentState
import io.cbnventures.brandedshortlinks.ui.common.BrandButtonLabel
import io.cbnventures.brandedshortlinks.ui.common.BrandMark
import io.cbnventures.brandedshortlinks.ui.common.BrandPalette
import io.cbnventures.brandedshortlinks.ui.common.BrandPrimaryButton
import io.cbnventures.brandedshortlinks.ui.common.BrandTonalButton
import io.cbnventures.brandedshortlinks.ui.common.deploymentIssueMessage

/**
 * Links Placeholder.
 *
 * Fills the list area when there is nothing to show: loading, a failed first
 * load, a Worker with no links, or a search with no matches, each with the
 * brand mark and its actions.
 *
 * @param deploymentState - Deployment state.
 * @param searchText - Search text.
 * @param visibleLinkCount - Visible link count.
 * @param onRetry - On retry.
 * @param onRemoveWorker - On remove worker.
 * @param onClearSearch - On clear search.
 * @param modifier - Modifier.
 *
 * @since 2.2.0
 */
@Composable
public fun LinksPlaceholder(
    deploymentState: DeploymentState,
    searchText: String,
    visibleLinkCount: Int,
    onRetry: () -> Unit,
    onRemoveWorker: (String) -> Unit,
    onClearSearch: () -> Unit,
    modifier: Modifier = Modifier,
) {
    var workerPendingRemoval by remember { mutableStateOf<DeploymentCredentials?>(null) }

    if (!deploymentState.hasLoadedLinks) {
        val refreshIssue = deploymentState.refreshIssue

        if (refreshIssue == null) {
            Column(
                modifier = modifier,
                verticalArrangement = Arrangement.spacedBy(16.dp, Alignment.CenterVertically),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                CircularProgressIndicator(color = BrandPalette.accent)

                Text(
                    text = stringResource(R.string.links_loading),
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }

            return
        }

        val selectedWorker = deploymentState.selectedWorker

        PlaceholderLayout(
            modifier = modifier,
            title = stringResource(R.string.links_load_failed_title),
            message = deploymentIssueMessage(refreshIssue),
        ) {
            BrandPrimaryButton(onClick = onRetry) {
                BrandButtonLabel(text = stringResource(R.string.action_try_again))
            }

            if (selectedWorker != null) {
                TextButton(
                    onClick = { workerPendingRemoval = selectedWorker },
                    colors = ButtonDefaults.textButtonColors(contentColor = MaterialTheme.colorScheme.error),
                ) {
                    Text(text = stringResource(R.string.action_remove_worker))
                }
            }
        }

        val pendingWorker = workerPendingRemoval

        if (pendingWorker != null) {
            AlertDialog(
                onDismissRequest = { workerPendingRemoval = null },
                title = {
                    Text(text = stringResource(R.string.remove_worker_title, pendingWorker.deploymentHost))
                },
                text = {
                    Text(text = stringResource(R.string.remove_worker_message))
                },
                confirmButton = {
                    TextButton(
                        onClick = {
                            workerPendingRemoval = null

                            onRemoveWorker(pendingWorker.id)
                        },
                        colors = ButtonDefaults.textButtonColors(contentColor = MaterialTheme.colorScheme.error),
                    ) {
                        Text(text = stringResource(R.string.action_remove_worker))
                    }
                },
                dismissButton = {
                    TextButton(onClick = { workerPendingRemoval = null }) {
                        Text(text = stringResource(R.string.action_cancel))
                    }
                },
            )
        }

        return
    }

    if (deploymentState.links.isEmpty()) {
        PlaceholderLayout(
            modifier = modifier,
            title = stringResource(R.string.links_empty_title),
            message = stringResource(if (deploymentState.isDatabaseMode) R.string.links_empty_database else R.string.links_empty_message),
        ) {}

        return
    }

    if (visibleLinkCount == 0) {
        val trimmedSearchText = searchText.trim()

        PlaceholderLayout(
            modifier = modifier,
            title = stringResource(R.string.search_no_results_title),
            message = stringResource(R.string.search_no_results_message, trimmedSearchText),
        ) {
            BrandTonalButton(onClick = onClearSearch) {
                Icon(
                    modifier = Modifier.size(18.dp),
                    painter = painterResource(R.drawable.ic_close),
                    contentDescription = null,
                )

                Text(
                    modifier = Modifier.padding(start = 8.dp),
                    text = stringResource(R.string.action_clear_search),
                    fontWeight = FontWeight.SemiBold,
                )
            }
        }
    }
}

/**
 * Placeholder Layout.
 *
 * Centers the brand mark, a title, a message, and up to 240dp of buttons,
 * the Android port of the Apple placeholder layout.
 *
 * @param modifier - Modifier.
 * @param title - Title.
 * @param message - Message.
 * @param actions - Actions.
 *
 * @private
 * @since 2.2.0
 */
@Composable
private fun PlaceholderLayout(
    modifier: Modifier,
    title: String,
    message: String,
    actions: @Composable ColumnScope.() -> Unit,
) {
    Column(
        modifier = modifier.padding(horizontal = 32.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp, Alignment.CenterVertically),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        BrandMark(
            modifier = Modifier.padding(bottom = 4.dp),
            size = 56.dp,
        )

        Text(
            text = title,
            textAlign = TextAlign.Center,
            fontWeight = FontWeight.Bold,
            style = MaterialTheme.typography.titleLarge,
        )

        Text(
            modifier = Modifier.widthIn(max = 420.dp),
            text = message,
            textAlign = TextAlign.Center,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            style = MaterialTheme.typography.bodyMedium,
        )

        Column(
            modifier = Modifier
                .widthIn(max = 240.dp)
                .fillMaxWidth()
                .padding(top = 6.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            content = actions,
        )
    }
}
