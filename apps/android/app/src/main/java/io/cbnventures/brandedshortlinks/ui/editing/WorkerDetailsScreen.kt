package io.cbnventures.brandedshortlinks.ui.editing

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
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
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import io.cbnventures.brandedshortlinks.R
import io.cbnventures.brandedshortlinks.data.DeploymentState
import io.cbnventures.brandedshortlinks.data.EditingException
import io.cbnventures.brandedshortlinks.data.EditingIssue
import io.cbnventures.brandedshortlinks.data.EditingPermission
import io.cbnventures.brandedshortlinks.data.WorkerSettings
import io.cbnventures.brandedshortlinks.data.WorkerSettingsChange
import io.cbnventures.brandedshortlinks.ui.AppViewModel
import io.cbnventures.brandedshortlinks.ui.common.BrandPalette
import io.cbnventures.brandedshortlinks.ui.common.SectionGroup
import io.cbnventures.brandedshortlinks.ui.common.SectionRow
import io.cbnventures.brandedshortlinks.ui.common.brandSwitchColors
import io.cbnventures.brandedshortlinks.ui.settings.WorkerPage

/**
 * Worker Details Screen.
 *
 * Database-mode settings of the open Worker, opened from its page under
 * Settings (or from Settings in the demo): its mode and role, the
 * Worker settings (fallback URL and root page), and, for Admins, Trackers
 * and Access Tokens. Viewers and Editors see the settings read-only.
 *
 * @param viewModel - View model.
 * @param deploymentState - Deployment state.
 * @param isPurchased - Is purchased.
 * @param onBack - On back.
 * @param onOpenTrackers - On open trackers.
 * @param onOpenAccessTokens - On open access tokens.
 * @param onUnlock - On unlock.
 *
 * @since 2.3.0
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun WorkerDetailsScreen(
    viewModel: AppViewModel,
    deploymentState: DeploymentState,
    isPurchased: Boolean,
    onBack: () -> Unit,
    onOpenTrackers: () -> Unit,
    onOpenAccessTokens: () -> Unit,
    onUnlock: () -> Unit,
    showBackButton: Boolean = true,
) {
    val sessionId = deploymentState.sessionId
    val role = deploymentState.role
    var settings by remember(sessionId) { mutableStateOf<WorkerSettings?>(null) }
    var fallbackText by remember(sessionId) { mutableStateOf("") }
    var issue by remember(sessionId) { mutableStateOf<EditingIssue?>(null) }
    var isSaving by remember { mutableStateOf(false) }
    val canChange = deploymentState.canEdit(EditingPermission.ManageWorker, isPurchased)

    LaunchedEffect(sessionId, deploymentState.lastRefreshMillis) {
        val reader = viewModel.reader(sessionId)

        if (reader == null) {
            return@LaunchedEffect
        }

        try {
            val loadedSettings = reader.settings()

            settings = loadedSettings
            fallbackText = loadedSettings.fallbackUrl ?: ""
            issue = null
        } catch (exception: EditingException) {
            issue = exception.issue

            viewModel.handleEditingIssue(exception.issue, sessionId)
        }
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Text(text = stringResource(R.string.action_worker_details))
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
                SectionGroup(header = deploymentState.deploymentDisplayHost) {
                    SectionRow(headline = stringResource(R.string.settings_mode), supporting = stringResource(WorkerPage.detailsModeResource(deploymentState)))

                    if (role != null) {
                        SectionRow(headline = stringResource(R.string.worker_role), supporting = "${roleTitle(role)} · ${roleDescription(role)}")
                    }
                }

                val currentSettings = settings
                val settingsFooter = stringResource(if (deploymentState.hasAdminRole) R.string.worker_settings_admin_footer else R.string.worker_settings_viewer_footer)

                SectionGroup(header = stringResource(R.string.worker_settings_title), footer = settingsFooter) {
                    if (currentSettings != null) {
                        Column(
                            modifier = Modifier.padding(horizontal = 16.dp, vertical = 12.dp),
                            verticalArrangement = Arrangement.spacedBy(16.dp),
                        ) {
                            val trimmedFallback = fallbackText.trim()
                            val isFallbackValid = trimmedFallback.isEmpty() || WorkerSettingsChange.isFallbackUrlValid(trimmedFallback)
                            val isFallbackChanged = trimmedFallback != (currentSettings.fallbackUrl ?: "")

                            OutlinedTextField(
                                modifier = Modifier.fillMaxWidth(),
                                value = fallbackText,
                                onValueChange = { value -> fallbackText = value },
                                label = {
                                    Text(text = stringResource(R.string.field_fallback_url))
                                },
                                singleLine = true,
                                enabled = deploymentState.hasAdminRole && !isSaving,
                                isError = !isFallbackValid,
                                supportingText = if (isFallbackValid) null else ({ Text(text = stringResource(R.string.link_issue_redirect_invalid)) }),
                            )

                            if (deploymentState.hasAdminRole && isFallbackChanged) {
                                TextButton(
                                    modifier = Modifier.align(Alignment.End),
                                    enabled = isFallbackValid && !isSaving,
                                    onClick = {
                                        if (!canChange) {
                                            issue = deploymentState.editingBlock(sessionId, isPurchased, EditingPermission.ManageWorker)

                                            if (issue == EditingIssue.EditingLocked) {
                                                onUnlock()
                                            }

                                            return@TextButton
                                        }

                                        val change = WorkerSettingsChange.FallbackUrl(if (trimmedFallback.isEmpty()) null else trimmedFallback)

                                        isSaving = true

                                        viewModel.runEditing(
                                            action = { store -> store.updateSettings(change, sessionId, isPurchased) },
                                            onResult = { savedSettings, saveIssue ->
                                                isSaving = false
                                                issue = saveIssue

                                                if (savedSettings != null) {
                                                    settings = savedSettings
                                                    fallbackText = savedSettings.fallbackUrl ?: ""
                                                }
                                            },
                                        )
                                    },
                                ) {
                                    Text(text = stringResource(R.string.action_save))
                                }
                            }

                            Row(
                                horizontalArrangement = Arrangement.spacedBy(16.dp),
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                    Text(text = stringResource(R.string.field_root_page), style = MaterialTheme.typography.bodyLarge)

                                    Text(
                                        text = stringResource(R.string.root_page_description),
                                        style = MaterialTheme.typography.bodyMedium,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    )
                                }

                                Switch(
                                    checked = currentSettings.rootPage,
                                    enabled = deploymentState.hasAdminRole && !isSaving,
                                    colors = brandSwitchColors(),
                                    onCheckedChange = { isChecked ->
                                        if (!canChange) {
                                            issue = deploymentState.editingBlock(sessionId, isPurchased, EditingPermission.ManageWorker)

                                            if (issue == EditingIssue.EditingLocked) {
                                                onUnlock()
                                            }

                                            return@Switch
                                        }

                                        isSaving = true

                                        viewModel.runEditing(
                                            action = { store -> store.updateSettings(WorkerSettingsChange.RootPage(isChecked), sessionId, isPurchased) },
                                            onResult = { savedSettings, saveIssue ->
                                                isSaving = false
                                                issue = saveIssue

                                                if (savedSettings != null) {
                                                    settings = savedSettings
                                                }
                                            },
                                        )
                                    },
                                )
                            }
                        }
                    }

                    val currentIssue = issue

                    if (currentIssue != null && currentIssue != EditingIssue.EditingLocked) {
                        FormIssueText(modifier = Modifier.padding(16.dp), message = editingIssueMessage(currentIssue))
                    }
                }

                if (deploymentState.hasAdminRole) {
                    SectionGroup {
                        SectionRow(
                            headline = stringResource(R.string.trackers_title),
                            leadingIcon = R.drawable.ic_track_changes,
                            leadingIconTint = BrandPalette.accent,
                            onClick = onOpenTrackers,
                        )

                        SectionRow(
                            headline = stringResource(R.string.access_tokens_title),
                            leadingIcon = R.drawable.ic_key,
                            leadingIconTint = BrandPalette.accent,
                            onClick = onOpenAccessTokens,
                        )
                    }
                }
            }
        }
    }
}
