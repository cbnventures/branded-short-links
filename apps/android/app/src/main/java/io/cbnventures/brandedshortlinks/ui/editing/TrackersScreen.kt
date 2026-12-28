package io.cbnventures.brandedshortlinks.ui.editing

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.consumeWindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ExposedDropdownMenuAnchorType
import androidx.compose.material3.ExposedDropdownMenuBox
import androidx.compose.material3.ExposedDropdownMenuDefaults
import androidx.compose.material3.ExtendedFloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import io.cbnventures.brandedshortlinks.R
import io.cbnventures.brandedshortlinks.data.DeploymentState
import io.cbnventures.brandedshortlinks.data.DeploymentTracker
import io.cbnventures.brandedshortlinks.data.EditedItem
import io.cbnventures.brandedshortlinks.data.EditingException
import io.cbnventures.brandedshortlinks.data.EditingIssue
import io.cbnventures.brandedshortlinks.data.EditingPermission
import io.cbnventures.brandedshortlinks.data.EditingSessionId
import io.cbnventures.brandedshortlinks.data.TrackerDraft
import io.cbnventures.brandedshortlinks.data.TrackerField
import io.cbnventures.brandedshortlinks.data.TrackerFieldKind
import io.cbnventures.brandedshortlinks.data.TrackerReload
import io.cbnventures.brandedshortlinks.data.TrackerType
import io.cbnventures.brandedshortlinks.ui.AppViewModel
import io.cbnventures.brandedshortlinks.ui.common.BrandPalette
import io.cbnventures.brandedshortlinks.ui.common.SectionGroup
import io.cbnventures.brandedshortlinks.ui.common.SectionRow
import io.cbnventures.brandedshortlinks.ui.common.brandFabColors

/**
 * Trackers Screen.
 *
 * Lists the Worker's trackers for Admins. Tapping one opens its editor;
 * "Add Tracker" opens a new one.
 *
 * @param viewModel - View model.
 * @param deploymentState - Deployment state.
 * @param isPurchased - Is purchased.
 * @param onBack - On back.
 * @param onUnlock - On unlock.
 *
 * @since 2.3.0
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun TrackersScreen(
    viewModel: AppViewModel,
    deploymentState: DeploymentState,
    isPurchased: Boolean,
    onBack: () -> Unit,
    onUnlock: () -> Unit,
    showBackButton: Boolean = true,
) {
    val sessionId = deploymentState.sessionId
    var trackers by remember(sessionId) { mutableStateOf<List<DeploymentTracker>?>(null) }
    var issue by remember(sessionId) { mutableStateOf<EditingIssue?>(null) }
    var reloadCount by remember { mutableIntStateOf(0) }
    val editorTarget by viewModel.trackerEditor.target.collectAsStateWithLifecycle()
    val canManage = deploymentState.allowsEditing(sessionId, isPurchased, EditingPermission.ManageWorker)

    LaunchedEffect(sessionId, reloadCount, deploymentState.lastRefreshMillis) {
        val reader = viewModel.reader(sessionId)

        if (reader == null) {
            issue = EditingIssue.ConfigMode

            return@LaunchedEffect
        }

        try {
            trackers = reader.trackers()
            issue = null
        } catch (exception: EditingException) {
            issue = exception.issue

            viewModel.handleEditingIssue(exception.issue, sessionId)
        }
    }

    val fabColors = brandFabColors()

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Text(text = stringResource(R.string.trackers_title))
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
        floatingActionButton = {
            ExtendedFloatingActionButton(
                text = {
                    Text(text = stringResource(R.string.action_add_tracker))
                },
                icon = {
                    Icon(painter = painterResource(R.drawable.ic_add), contentDescription = null)
                },
                containerColor = fabColors.containerColor,
                contentColor = fabColors.contentColor,
                onClick = {
                    if (canManage) {
                        viewModel.trackerEditor.open(TrackerEditorTarget(sessionId = sessionId, tracker = null))
                    } else {
                        onUnlock()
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
                    .padding(top = 8.dp, bottom = 96.dp),
            ) {
                val currentIssue = issue
                val currentTrackers = trackers

                if (currentIssue != null) {
                    FormIssueText(modifier = Modifier.padding(16.dp), message = editingIssueMessage(currentIssue))
                }

                if (currentTrackers == null && currentIssue == null) {
                    Box(modifier = Modifier.fillMaxWidth().padding(32.dp), contentAlignment = Alignment.Center) {
                        CircularProgressIndicator()
                    }
                }

                if (currentTrackers != null) {
                    SectionGroup(footer = stringResource(R.string.trackers_footer)) {
                        for (tracker in currentTrackers) {
                            SectionRow(
                                headline = tracker.name,
                                supporting = tracker.typeTitle,
                                leadingIcon = R.drawable.ic_track_changes,
                                leadingIconTint = BrandPalette.accent,
                                onClick = {
                                    if (canManage) {
                                        viewModel.trackerEditor.open(TrackerEditorTarget(sessionId = sessionId, tracker = tracker))
                                    } else {
                                        onUnlock()
                                    }
                                },
                            )
                        }
                    }
                }
            }
        }
    }

    val currentTarget = editorTarget

    if (currentTarget != null) {
        TrackerEditorDialog(
            viewModel = viewModel,
            deploymentState = deploymentState,
            isPurchased = isPurchased,
            target = currentTarget,
            onSaved = { reloadCount += 1 },
            onDismiss = { viewModel.trackerEditor.close() },
        )
    }
}

/**
 * Tracker Editor Target.
 *
 * A tracker form, bound to the session it opened in. The open form is kept
 * on the view model, so it survives a configuration change.
 *
 * @since 2.3.0
 */
public data class TrackerEditorTarget(
    /**
     * Tracker Editor Target - Session ID.
     *
     * @since 2.3.0
     */
    public val sessionId: EditingSessionId,

    /**
     * Tracker Editor Target - Tracker.
     *
     * The tracker being changed, or null to add one.
     *
     * @since 2.3.0
     */
    public val tracker: DeploymentTracker?,
)

/**
 * Tracker Editor Dialog.
 *
 * The full-screen "Add Tracker" or "Edit Tracker" form. Secret fields that
 * are already saved show "Saved" with a Replace button and are never sent
 * back unless replaced. A conflict loads the latest tracker and keeps the
 * draft.
 *
 * @param viewModel - View model.
 * @param deploymentState - Deployment state.
 * @param isPurchased - Is purchased.
 * @param target - Target.
 * @param onSaved - On saved.
 * @param onDismiss - On dismiss.
 *
 * @private
 * @since 2.3.0
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun TrackerEditorDialog(
    viewModel: AppViewModel,
    deploymentState: DeploymentState,
    isPurchased: Boolean,
    target: TrackerEditorTarget,
    onSaved: () -> Unit,
    onDismiss: () -> Unit,
) {
    val originalTracker = target.tracker
    val initialDraft = remember(target) { if (originalTracker == null) TrackerDraft() else TrackerDraft.fromTracker(originalTracker) }
    var draft by remember(target) { mutableStateOf(viewModel.trackerEditor.keptDraft ?: initialDraft) }
    var hasTriedSaving by remember(target) { mutableStateOf(viewModel.trackerEditor.hasTriedSaving) }
    var isSaving by remember { mutableStateOf(false) }
    var formIssue by remember(target) { mutableStateOf<EditingIssue?>(null) }
    var isTypeMenuExpanded by remember { mutableStateOf(false) }
    var isConfirmingDelete by remember { mutableStateOf(false) }
    val hasChanges = draft != initialDraft
    val fieldIssue = if (hasTriedSaving) draft.issue else null
    val isUnreachable = deploymentState.editingUnreachableReason != null

    OpenEditorKeeper(editor = viewModel.trackerEditor, draft = draft, hasTriedSaving = hasTriedSaving)

    EditingSessionGuard(
        deploymentState = deploymentState,
        sessionId = target.sessionId,
        isPurchased = isPurchased,
        permission = EditingPermission.ManageWorker,
        onClose = onDismiss,
    )

    AdaptiveEditorDialog(
        onDismiss = onDismiss,
        hasChanges = hasChanges,
        isSaving = isSaving,
    ) {
        Scaffold(
            topBar = {
                TopAppBar(
                    title = {
                        Text(text = stringResource(if (originalTracker == null) R.string.action_add_tracker else R.string.edit_tracker_title))
                    },
                    navigationIcon = {
                        CloseIconButton(onClick = onDismiss)
                    },
                    actions = {
                        if (isSaving) {
                            CircularProgressIndicator(modifier = Modifier.padding(end = 16.dp))
                        } else {
                            TextButton(
                                enabled = !isUnreachable,
                                onClick = {
                                    hasTriedSaving = true

                                    if (draft.issue != null) {
                                        return@TextButton
                                    }

                                    isSaving = true
                                    formIssue = null

                                    val sentDraft = draft

                                    viewModel.runEditing(
                                        action = { store -> store.saveTracker(sentDraft, target.sessionId, isPurchased) },
                                        onResult = { savedTracker, issue ->
                                            isSaving = false

                                            if (savedTracker != null || issue == EditingIssue.SessionChanged) {
                                                onSaved()

                                                onDismiss()
                                            } else {
                                                formIssue = issue

                                                val currentOriginal = sentDraft.original

                                                if (issue is EditingIssue.Conflict && currentOriginal != null) {
                                                    viewModel.runEditing(
                                                        action = { store -> store.reloadTracker(currentOriginal.id, target.sessionId) },
                                                        onResult = { reload, _ ->
                                                            if (reload is TrackerReload.Latest) {
                                                                draft = draft.copy(original = reload.tracker)
                                                            } else if (reload is TrackerReload.Gone) {
                                                                formIssue = EditingIssue.Removed(EditedItem.Tracker)
                                                            }
                                                        },
                                                    )
                                                }
                                            }
                                        },
                                    )
                                },
                            ) {
                                Text(text = stringResource(R.string.action_save))
                            }
                        }
                    },
                )
            },
        ) { innerPadding ->
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding)
                    .consumeWindowInsets(innerPadding)
                    .imePadding()
                    .verticalScroll(rememberScrollState()),
                contentAlignment = Alignment.TopCenter,
            ) {
                Column(
                    modifier = Modifier
                        .widthIn(max = 640.dp)
                        .fillMaxWidth()
                        .padding(horizontal = 20.dp, vertical = 16.dp),
                    verticalArrangement = Arrangement.spacedBy(16.dp),
                ) {
                    EditingUnreachableNotice(deploymentState = deploymentState, onRetry = { viewModel.refresh() })

                    val currentFormIssue = formIssue

                    if (currentFormIssue != null) {
                        FormIssueText(message = editingIssueMessage(currentFormIssue))
                    }

                    if (fieldIssue != null) {
                        FormIssueText(message = trackerFieldIssueMessage(fieldIssue))
                    }

                    ExposedDropdownMenuBox(
                        expanded = isTypeMenuExpanded,
                        onExpandedChange = { isExpanded -> isTypeMenuExpanded = isExpanded },
                    ) {
                        OutlinedTextField(
                            modifier = Modifier
                                .fillMaxWidth()
                                .menuAnchor(ExposedDropdownMenuAnchorType.PrimaryNotEditable),
                            value = draft.type.title,
                            onValueChange = {},
                            readOnly = true,
                            trailingIcon = {
                                ExposedDropdownMenuDefaults.TrailingIcon(expanded = isTypeMenuExpanded)
                            },
                            label = {
                                Text(text = stringResource(R.string.field_tracker_type))
                            },
                        )

                        ExposedDropdownMenu(expanded = isTypeMenuExpanded, onDismissRequest = { isTypeMenuExpanded = false }) {
                            for (trackerType in TrackerType.entries) {
                                DropdownMenuItem(
                                    text = {
                                        Text(text = trackerType.title)
                                    },
                                    onClick = {
                                        isTypeMenuExpanded = false

                                        if (trackerType != draft.type) {
                                            draft = draft.withType(trackerType)
                                        }
                                    },
                                )
                            }
                        }
                    }

                    OutlinedTextField(
                        modifier = Modifier.fillMaxWidth(),
                        value = draft.name,
                        onValueChange = { value -> draft = draft.copy(name = value) },
                        label = {
                            Text(text = stringResource(R.string.field_tracker_name))
                        },
                        singleLine = true,
                    )

                    for (trackerField in draft.type.fields) {
                        val storedValue = draft.storedValue(trackerField)

                        if (storedValue != null) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(16.dp),
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                    Text(text = trackerField.label, style = MaterialTheme.typography.bodyLarge)

                                    val storedHint = storedValue.hint

                                    Text(
                                        text = if (storedHint == null) stringResource(R.string.tracker_saved) else stringResource(R.string.tracker_saved_hint, storedHint),
                                        style = MaterialTheme.typography.bodyMedium,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    )
                                }

                                OutlinedButton(onClick = { draft = draft.copy(replacing = draft.replacing + trackerField.key) }) {
                                    Text(text = stringResource(R.string.action_replace))
                                }
                            }
                        } else {
                            val isSecret = trackerField.kind == TrackerFieldKind.Secret

                            OutlinedTextField(
                                modifier = Modifier.fillMaxWidth(),
                                value = draft.values[trackerField.key] ?: "",
                                onValueChange = { value -> draft = draft.copy(values = draft.values + (trackerField.key to value)) },
                                label = {
                                    Text(text = trackerField.label)
                                },
                                singleLine = true,
                                visualTransformation = if (isSecret) PasswordVisualTransformation() else VisualTransformation.None,
                                keyboardOptions = trackerFieldKeyboardOptions(trackerField),
                            )
                        }
                    }

                    if (originalTracker != null) {
                        TextButton(
                            modifier = Modifier.padding(top = 16.dp),
                            enabled = !isSaving && !isUnreachable,
                            onClick = { isConfirmingDelete = true },
                        ) {
                            Text(text = stringResource(R.string.action_delete_tracker), color = MaterialTheme.colorScheme.error)
                        }
                    }
                }
            }
        }
    }

    if (isConfirmingDelete && originalTracker != null) {
        DestructiveConfirmDialog(
            title = stringResource(R.string.delete_named_title, originalTracker.name),
            message = stringResource(R.string.delete_tracker_message),
            confirmLabel = stringResource(R.string.action_delete),
            onConfirm = {
                isSaving = true

                viewModel.runEditing(
                    action = { store -> store.deleteTracker(draft.original ?: originalTracker, target.sessionId, isPurchased) },
                    onResult = { _, issue ->
                        isSaving = false

                        if (issue == null || issue == EditingIssue.SessionChanged) {
                            onSaved()

                            onDismiss()
                        } else {
                            formIssue = issue
                        }
                    },
                )
            },
            onDismiss = { isConfirmingDelete = false },
        )
    }
}

/**
 * Tracker Field Keyboard Options.
 *
 * Tells the keyboard that a secret field holds a password, with autocorrect
 * off, like the Access Key field in Add Worker, so keyboard apps don't learn or
 * suggest what was typed. Other fields keep the default keyboard.
 *
 * @param field - Field.
 *
 * @return KeyboardOptions
 *
 * @since 2.3.0
 */
internal fun trackerFieldKeyboardOptions(field: TrackerField): KeyboardOptions {
    if (field.kind != TrackerFieldKind.Secret) {
        return KeyboardOptions.Default
    }

    return KeyboardOptions(
        capitalization = KeyboardCapitalization.None,
        autoCorrectEnabled = false,
        keyboardType = KeyboardType.Password,
    )
}
