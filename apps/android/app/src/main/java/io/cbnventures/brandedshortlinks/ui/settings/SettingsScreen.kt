package io.cbnventures.brandedshortlinks.ui.settings

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.pluralStringResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import io.cbnventures.brandedshortlinks.R
import io.cbnventures.brandedshortlinks.data.DeploymentCredentials
import io.cbnventures.brandedshortlinks.data.DeploymentState
import io.cbnventures.brandedshortlinks.helpers.AppVersionInfo
import io.cbnventures.brandedshortlinks.helpers.ExternalActions
import io.cbnventures.brandedshortlinks.helpers.ProductLinks
import io.cbnventures.brandedshortlinks.ui.common.SectionGroup
import io.cbnventures.brandedshortlinks.ui.common.SectionRow
import kotlinx.coroutines.launch

/**
 * Settings Screen.
 *
 * Groups Workers, customization, help, legal, and version details in the
 * same order as the iOS Settings screen, ending with the app branding.
 *
 * @param deploymentState - Deployment state.
 * @param onBack - On back.
 * @param onShowWorker - On show worker.
 * @param onRemoveWorker - On remove worker.
 * @param onAddWorker - On add worker.
 * @param onExitDemo - On exit demo.
 * @param onOpenAppearance - On open appearance.
 * @param onOpenLicenses - On open licenses.
 * @param databaseSection - Database-mode rows, such as Worker Details.
 * @param fullAppAccessCard - The Full App Access card shown first, in every mode.
 *
 * @since 2.2.0
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun SettingsScreen(
    deploymentState: DeploymentState,
    onBack: () -> Unit,
    onShowWorker: (String) -> Unit,
    onRemoveWorker: (DeploymentCredentials) -> Unit,
    onAddWorker: () -> Unit,
    onExitDemo: () -> Unit,
    onOpenAppearance: () -> Unit,
    onOpenLicenses: () -> Unit,
    databaseSection: @Composable () -> Unit = {},
    fullAppAccessCard: @Composable () -> Unit = {},
) {
    val context = LocalContext.current
    val coroutineScope = rememberCoroutineScope()
    val burstState = remember { BootBurstState() }
    val performHaptic = rememberBootHaptic()
    var workerPendingRemoval by remember { mutableStateOf<DeploymentCredentials?>(null) }
    val appVersionLabel = remember(context) { AppVersionInfo.label(context) }
    val isDebugBuild = remember(context) { AppVersionInfo.isDebugBuild(context) }
    val channelLabel = if (isDebugBuild) stringResource(R.string.channel_debug) else stringResource(R.string.channel_release)

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Text(text = stringResource(R.string.settings_title))
                },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(
                            painter = painterResource(R.drawable.ic_arrow_back),
                            contentDescription = stringResource(R.string.action_back),
                        )
                    }
                },
            )
        },
    ) { innerPadding ->
        Box(modifier = Modifier.fillMaxSize()) {
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .verticalScroll(rememberScrollState())
                    .padding(innerPadding)
                    .padding(vertical = 8.dp),
            ) {
                fullAppAccessCard()

                WorkersSection(
                    deploymentState = deploymentState,
                    onShowWorker = onShowWorker,
                    onRequestRemoval = { worker -> workerPendingRemoval = worker },
                    onAddWorker = onAddWorker,
                    onExitDemo = onExitDemo,
                )

                databaseSection()

                SectionGroup(header = stringResource(R.string.settings_customization_header)) {
                    SectionRow(
                        headline = stringResource(R.string.appearance_title),
                        leadingIcon = R.drawable.ic_contrast,
                        onClick = onOpenAppearance,
                    )
                }

                SectionGroup(header = stringResource(R.string.settings_help_header)) {
                    SectionRow(
                        headline = stringResource(R.string.settings_documentation),
                        leadingIcon = R.drawable.ic_menu_book,
                        onClick = { ExternalActions.openUrl(context, ProductLinks.DOCUMENTATION_URL) },
                    )
                }

                SectionGroup(header = stringResource(R.string.settings_legal_header)) {
                    SectionRow(
                        headline = stringResource(R.string.licenses_title),
                        leadingIcon = R.drawable.ic_description,
                        onClick = onOpenLicenses,
                    )

                    SectionRow(
                        headline = stringResource(R.string.settings_terms_of_use),
                        leadingIcon = R.drawable.ic_newspaper,
                        onClick = { ExternalActions.openUrl(context, ProductLinks.TERMS_OF_USE_URL) },
                    )

                    SectionRow(
                        headline = stringResource(R.string.settings_privacy_policy),
                        leadingIcon = R.drawable.ic_privacy_tip,
                        onClick = { ExternalActions.openUrl(context, ProductLinks.PRIVACY_POLICY_URL) },
                    )
                }

                SectionGroup(header = stringResource(R.string.settings_versions_header)) {
                    VersionRow(title = stringResource(R.string.settings_app_version), value = appVersionLabel)

                    VersionRow(title = stringResource(R.string.settings_channel), value = channelLabel)
                }

                BrandingSection(
                    onBurst = { markCenter ->
                        coroutineScope.launch {
                            burstState.burst(markCenter, performHaptic)
                        }
                    },
                )
            }

            BootBurstOverlay(burstState = burstState)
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

                        onRemoveWorker(pendingWorker)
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
}

/**
 * Workers Section.
 *
 * Lists the added Workers with the showing one checked and a remove button
 * each, or the demo summary with Exit Demo while the demo is on.
 *
 * @param deploymentState - Deployment state.
 * @param onShowWorker - On show worker.
 * @param onRequestRemoval - On request removal.
 * @param onAddWorker - On add worker.
 * @param onExitDemo - On exit demo.
 *
 * @private
 * @since 2.2.0
 */
@Composable
private fun WorkersSection(
    deploymentState: DeploymentState,
    onShowWorker: (String) -> Unit,
    onRequestRemoval: (DeploymentCredentials) -> Unit,
    onAddWorker: () -> Unit,
    onExitDemo: () -> Unit,
) {
    if (deploymentState.isDemo) {
        SectionGroup(
            header = stringResource(R.string.workers_title),
            footer = stringResource(R.string.settings_demo_footer),
        ) {
            VersionRow(title = stringResource(R.string.settings_mode), value = stringResource(R.string.settings_mode_demo))

            if (deploymentState.hasLoadedLinks) {
                val linkCount = deploymentState.links.size

                VersionRow(
                    title = stringResource(R.string.settings_links),
                    value = pluralStringResource(R.plurals.link_count, linkCount, linkCount),
                )
            }

            SectionRow(
                headline = stringResource(R.string.action_exit_demo),
                headlineColor = MaterialTheme.colorScheme.error,
                onClick = onExitDemo,
            )
        }

        return
    }

    SectionGroup(
        header = stringResource(R.string.workers_title),
        footer = stringResource(R.string.settings_workers_footer),
    ) {
        for (worker in deploymentState.workers) {
            val isShowing = worker.id == deploymentState.selectedWorkerId

            SectionRow(
                headline = worker.deploymentHost,
                supporting = worker.username,
                trailing = {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        if (isShowing) {
                            Icon(
                                painter = painterResource(R.drawable.ic_check),
                                contentDescription = stringResource(R.string.worker_showing),
                                tint = MaterialTheme.colorScheme.primary,
                            )
                        }

                        IconButton(onClick = { onRequestRemoval(worker) }) {
                            Icon(
                                painter = painterResource(R.drawable.ic_delete),
                                contentDescription = stringResource(R.string.action_remove_named_worker, worker.deploymentHost),
                            )
                        }
                    }
                },
                onClick = { onShowWorker(worker.id) },
            )
        }

        SectionRow(
            headline = stringResource(R.string.action_add_worker),
            leadingIcon = R.drawable.ic_add,
            headlineColor = MaterialTheme.colorScheme.primary,
            onClick = onAddWorker,
        )
    }
}

/**
 * Version Row.
 *
 * Shows a label with a monospaced value on the right, used for version,
 * channel, and demo details.
 *
 * @param title - Title.
 * @param value - Value.
 *
 * @private
 * @since 2.2.0
 */
@Composable
private fun VersionRow(title: String, value: String) {
    SectionRow(
        headline = title,
        trailing = {
            Text(
                text = value,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                fontFamily = FontFamily.Monospace,
                maxLines = 1,
                overflow = TextOverflow.MiddleEllipsis,
                style = MaterialTheme.typography.bodyMedium,
            )
        },
    )
}
