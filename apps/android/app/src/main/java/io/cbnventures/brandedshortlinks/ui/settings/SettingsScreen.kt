package io.cbnventures.brandedshortlinks.ui.settings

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
import androidx.navigation3.runtime.NavKey
import io.cbnventures.brandedshortlinks.AppearanceKey
import io.cbnventures.brandedshortlinks.LicensesKey
import io.cbnventures.brandedshortlinks.R
import io.cbnventures.brandedshortlinks.WorkerKey
import io.cbnventures.brandedshortlinks.data.DeploymentCredentials
import io.cbnventures.brandedshortlinks.data.DeploymentState
import io.cbnventures.brandedshortlinks.helpers.AppVersionInfo
import io.cbnventures.brandedshortlinks.helpers.ExternalActions
import io.cbnventures.brandedshortlinks.helpers.LocalIsScreenshotScene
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
 * @param onOpenWorker - On open worker.
 * @param onRemoveWorker - On remove worker.
 * @param onAddWorker - On add worker.
 * @param onExitDemo - On exit demo.
 * @param onOpenAppearance - On open appearance.
 * @param onOpenLicenses - On open licenses.
 * @param databaseSection - The demo's Worker Details row.
 * @param fullAppAccessCard - The Full App Access card shown first, in every mode.
 *
 * @since 2.2.0
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun SettingsScreen(
    deploymentState: DeploymentState,
    onBack: () -> Unit,
    onOpenWorker: (String) -> Unit,
    onRemoveWorker: (DeploymentCredentials) -> Unit,
    onAddWorker: () -> Unit,
    onExitDemo: () -> Unit,
    onOpenAppearance: () -> Unit,
    onOpenLicenses: () -> Unit,
    databaseSection: @Composable () -> Unit = {},
    fullAppAccessCard: @Composable () -> Unit = {},
    selectedDestination: NavKey? = null,
) {
    val context = LocalContext.current
    val coroutineScope = rememberCoroutineScope()
    val burstState = remember { BootBurstState() }
    val performHaptic = rememberBootHaptic()
    var workerPendingRemoval by remember { mutableStateOf<DeploymentCredentials?>(null) }
    val appVersionLabel = remember(context) { AppVersionInfo.label(context) }
    val isDebugBuild = remember(context) { AppVersionInfo.isDebugBuild(context) }
    val channelLabel = stringResource(AppVersionInfo.channelLabelResource(isDebugBuild, LocalIsScreenshotScene.current))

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
                    fullAppAccessCard()

                    WorkersSection(
                        deploymentState = deploymentState,
                        onOpenWorker = onOpenWorker,
                        onRequestRemoval = { worker -> workerPendingRemoval = worker },
                        onAddWorker = onAddWorker,
                        onExitDemo = onExitDemo,
                        selectedDestination = selectedDestination,
                    )

                    databaseSection()

                    SectionGroup(header = stringResource(R.string.settings_customization_header)) {
                        SectionRow(
                            headline = stringResource(R.string.appearance_title),
                            leadingIcon = R.drawable.ic_contrast,
                            onClick = onOpenAppearance,
                            isSelected = selectedDestination == AppearanceKey,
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
                            isSelected = selectedDestination == LicensesKey,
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
            }

            BootBurstOverlay(burstState = burstState)
        }
    }

    val pendingWorker = workerPendingRemoval

    if (pendingWorker != null) {
        RemoveWorkerDialog(
            worker = pendingWorker,
            onConfirm = {
                workerPendingRemoval = null

                onRemoveWorker(pendingWorker)
            },
            onDismiss = { workerPendingRemoval = null },
        )
    }
}

/**
 * Workers Section.
 *
 * Lists the added Workers, each opening its page and with a remove button,
 * or the demo summary with Exit Demo while the demo is on. Switching Workers
 * stays in the links header.
 *
 * @param deploymentState - Deployment state.
 * @param onOpenWorker - On open worker.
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
    onOpenWorker: (String) -> Unit,
    onRequestRemoval: (DeploymentCredentials) -> Unit,
    onAddWorker: () -> Unit,
    onExitDemo: () -> Unit,
    selectedDestination: NavKey? = null,
) {
    if (deploymentState.isDemo) {
        SectionGroup(
            header = stringResource(R.string.workers_title),
            footer = stringResource(R.string.settings_demo_footer),
        ) {
            ValueRow(title = stringResource(R.string.settings_mode), value = stringResource(R.string.settings_mode_demo))

            if (deploymentState.hasLoadedLinks) {
                val linkCount = deploymentState.links.size

                ValueRow(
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
            SectionRow(
                headline = worker.deploymentHost,
                supporting = worker.username,
                isSelected = selectedDestination == WorkerKey(worker.id),
                trailing = {
                    IconButton(onClick = { onRequestRemoval(worker) }) {
                        Icon(
                            painter = painterResource(R.drawable.ic_delete),
                            contentDescription = stringResource(R.string.action_remove_named_worker, worker.deploymentHost),
                        )
                    }
                },
                onClick = { onOpenWorker(worker.id) },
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
 * Shows a label with a monospaced value on the right, used for the app
 * version and channel.
 *
 * @param title - Title.
 * @param value - Value.
 *
 * @private
 * @since 2.2.0
 */
@Composable
private fun VersionRow(title: String, value: String) {
    ValueRow(title = title, value = value, fontFamily = FontFamily.Monospace)
}

/**
 * Value Row.
 *
 * Shows a label with a value on the right in the regular font, used for
 * the demo's mode and link count.
 *
 * @param title - Title.
 * @param value - Value.
 * @param fontFamily - Font family, or null for the regular font.
 *
 * @private
 * @since 2.3.0
 */
@Composable
private fun ValueRow(title: String, value: String, fontFamily: FontFamily? = null) {
    SectionRow(
        headline = title,
        trailing = {
            Text(
                text = value,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                fontFamily = fontFamily,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis,
                style = MaterialTheme.typography.bodyMedium,
            )
        },
    )
}
