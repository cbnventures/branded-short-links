package io.cbnventures.brandedshortlinks.ui.links

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import io.cbnventures.brandedshortlinks.R
import io.cbnventures.brandedshortlinks.data.DeploymentState
import io.cbnventures.brandedshortlinks.ui.common.BrandButtonLabel
import io.cbnventures.brandedshortlinks.ui.common.BrandCard
import io.cbnventures.brandedshortlinks.ui.common.BrandMark
import io.cbnventures.brandedshortlinks.ui.common.BrandPalette
import io.cbnventures.brandedshortlinks.ui.common.BrandPrimaryButton
import io.cbnventures.brandedshortlinks.ui.common.BrandSurfaces
import kotlinx.coroutines.launch

/**
 * Worker Switcher Sheet.
 *
 * Lists the Offline Demo (while it is showing) and every added Worker on
 * one card, with an Add Worker button below; it has no Done button and
 * closes by swipe, scrim tap, or back.
 *
 * @param deploymentState - Deployment state.
 * @param onSelectWorker - On select worker.
 * @param onAddWorker - On add worker.
 * @param onDismiss - On dismiss.
 *
 * @since 2.2.0
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun WorkerSwitcherSheet(
    deploymentState: DeploymentState,
    onSelectWorker: (String) -> Unit,
    onAddWorker: () -> Unit,
    onDismiss: () -> Unit,
) {
    val sheetState = rememberModalBottomSheetState()
    val coroutineScope = rememberCoroutineScope()
    val currentWorkerTitle = workerTitle(deploymentState)
    val closeSheet = { afterClose: () -> Unit ->
        coroutineScope.launch {
            sheetState.hide()
        }.invokeOnCompletion { _ ->
            onDismiss()

            afterClose()
        }

        Unit
    }

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = sheetState,
        containerColor = BrandSurfaces.pageBackground,
    ) {
        Box(
            modifier = Modifier.fillMaxWidth(),
            contentAlignment = Alignment.TopCenter,
        ) {
            Column(
                modifier = Modifier
                    .widthIn(max = 600.dp)
                    .fillMaxWidth()
                    .verticalScroll(rememberScrollState())
                    .padding(start = 16.dp, end = 16.dp, bottom = 24.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp),
            ) {
                Text(
                    modifier = Modifier
                        .padding(start = 4.dp)
                        .semantics { heading() },
                    text = stringResource(R.string.workers_title),
                    fontWeight = FontWeight.SemiBold,
                    style = MaterialTheme.typography.titleMedium,
                )

                BrandCard {
                    if (deploymentState.isDemo) {
                        WorkerSwitcherRow(
                            title = currentWorkerTitle,
                            deploymentState = deploymentState,
                            isCurrent = true,
                            isDemo = true,
                            onClick = { closeSheet {} },
                        )

                        if (deploymentState.workers.isNotEmpty()) {
                            HorizontalDivider()
                        }
                    }

                    deploymentState.workers.forEachIndexed { workerIndex, worker ->
                        val isCurrent = worker.id == deploymentState.selectedWorkerId
                        val rowTitle = if (isCurrent) currentWorkerTitle else worker.deploymentHost

                        if (workerIndex > 0) {
                            HorizontalDivider()
                        }

                        WorkerSwitcherRow(
                            title = rowTitle,
                            deploymentState = deploymentState,
                            isCurrent = isCurrent,
                            isDemo = false,
                            onClick = {
                                onSelectWorker(worker.id)

                                closeSheet {}
                            },
                        )
                    }
                }

                BrandPrimaryButton(onClick = { closeSheet(onAddWorker) }) {
                    Icon(
                        modifier = Modifier.size(20.dp),
                        painter = painterResource(R.drawable.ic_add),
                        contentDescription = null,
                    )

                    Box(modifier = Modifier.padding(start = 8.dp)) {
                        BrandButtonLabel(text = stringResource(R.string.action_add_worker))
                    }
                }
            }
        }
    }
}

/**
 * Worker Switcher Dropdown Menu.
 *
 * Anchors the Worker switcher directly under the top-left Worker selector on
 * Medium and Expanded tablets so the detail pane remains unobstructed.
 *
 * @param expanded - Expanded.
 * @param deploymentState - Deployment state.
 * @param onSelectWorker - On select worker.
 * @param onAddWorker - On add worker.
 * @param onDismiss - On dismiss.
 *
 * @since 2.3.1
 */
@Composable
public fun WorkerSwitcherDropdownMenu(
    expanded: Boolean,
    deploymentState: DeploymentState,
    onSelectWorker: (String) -> Unit,
    onAddWorker: () -> Unit,
    onDismiss: () -> Unit,
) {
    val currentWorkerTitle = workerTitle(deploymentState)

    DropdownMenu(
        expanded = expanded,
        onDismissRequest = onDismiss,
        shape = RoundedCornerShape(20.dp),
        containerColor = BrandSurfaces.pageBackground,
    ) {
        Column(
            modifier = Modifier
                .width(340.dp)
                .padding(horizontal = 16.dp, vertical = 12.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Text(
                modifier = Modifier
                    .padding(start = 4.dp)
                    .semantics { heading() },
                text = stringResource(R.string.workers_title),
                fontWeight = FontWeight.SemiBold,
                style = MaterialTheme.typography.titleMedium,
            )

            BrandCard {
                if (deploymentState.isDemo) {
                    WorkerSwitcherRow(
                        title = currentWorkerTitle,
                        deploymentState = deploymentState,
                        isCurrent = true,
                        isDemo = true,
                        onClick = onDismiss,
                    )

                    if (deploymentState.workers.isNotEmpty()) {
                        HorizontalDivider()
                    }
                }

                deploymentState.workers.forEachIndexed { workerIndex, worker ->
                    val isCurrent = worker.id == deploymentState.selectedWorkerId
                    val rowTitle = if (isCurrent) currentWorkerTitle else worker.deploymentHost

                    if (workerIndex > 0) {
                        HorizontalDivider()
                    }

                    WorkerSwitcherRow(
                        title = rowTitle,
                        deploymentState = deploymentState,
                        isCurrent = isCurrent,
                        isDemo = false,
                        onClick = {
                            onSelectWorker(worker.id)
                            onDismiss()
                        },
                    )
                }
            }

            BrandPrimaryButton(
                onClick = {
                    onDismiss()
                    onAddWorker()
                },
            ) {
                Icon(
                    modifier = Modifier.size(20.dp),
                    painter = painterResource(R.drawable.ic_add),
                    contentDescription = null,
                )

                Box(modifier = Modifier.padding(start = 8.dp)) {
                    BrandButtonLabel(text = stringResource(R.string.action_add_worker))
                }
            }
        }
    }
}

/**
 * Worker Switcher Row.
 *
 * Shows one Worker (or the Offline Demo) with its mark, title, and, for the
 * one showing, the stats line and a lime check.
 *
 * @param title - Title.
 * @param deploymentState - Deployment state.
 * @param isCurrent - Is current.
 * @param isDemo - Is demo.
 * @param onClick - On click.
 *
 * @private
 * @since 2.2.0
 */
@Composable
private fun WorkerSwitcherRow(
    title: String,
    deploymentState: DeploymentState,
    isCurrent: Boolean,
    isDemo: Boolean,
    onClick: () -> Unit,
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .selectable(selected = isCurrent, role = Role.Button, onClick = onClick)
            .padding(vertical = 12.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        if (isDemo) {
            Box(
                modifier = Modifier
                    .size(30.dp)
                    .background(color = BrandPalette.tonalFill, shape = RoundedCornerShape(7.5.dp)),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    modifier = Modifier.size(18.dp),
                    painter = painterResource(R.drawable.ic_play_arrow),
                    contentDescription = null,
                    tint = BrandPalette.accent,
                )
            }
        } else {
            BrandMark(size = 30.dp)
        }

        Column(
            modifier = Modifier.weight(1f),
            verticalArrangement = Arrangement.spacedBy(2.dp),
        ) {
            Text(
                text = title,
                fontWeight = FontWeight.SemiBold,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis,
                style = MaterialTheme.typography.bodyLarge,
            )

            if (isCurrent) {
                LinksStatsLine(
                    deploymentState = deploymentState,
                    style = MaterialTheme.typography.bodySmall,
                )
            }
        }

        if (isCurrent) {
            Icon(
                painter = painterResource(R.drawable.ic_check),
                contentDescription = null,
                tint = BrandPalette.accent,
            )
        }
    }
}
