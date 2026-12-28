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
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.RadioButton
import androidx.compose.material3.Scaffold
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
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import io.cbnventures.brandedshortlinks.R
import io.cbnventures.brandedshortlinks.data.DeploymentLink
import io.cbnventures.brandedshortlinks.data.DeploymentState
import io.cbnventures.brandedshortlinks.data.EditedItem
import io.cbnventures.brandedshortlinks.data.EditingIssue
import io.cbnventures.brandedshortlinks.data.EditingPermission
import io.cbnventures.brandedshortlinks.data.EditingSessionId
import io.cbnventures.brandedshortlinks.data.LinkDraft
import io.cbnventures.brandedshortlinks.data.LinkEditBase
import io.cbnventures.brandedshortlinks.data.LinkSaveTarget
import io.cbnventures.brandedshortlinks.data.RedirectType
import io.cbnventures.brandedshortlinks.ui.AppViewModel
import io.cbnventures.brandedshortlinks.ui.detail.redirectTypeSummary
import io.cbnventures.brandedshortlinks.ui.detail.redirectTypeTitle

/**
 * Link Editor Dialog.
 *
 * The full-screen "New Link" or "Edit Link" form. It belongs to the session
 * it opened in and closes when that session changes or editing is no longer
 * allowed; when only the Worker is out of reach, the draft stays and Save
 * shows why. After a conflict the latest link is used for the next save, so
 * the person reviews it and saves again.
 *
 * @param viewModel - View model.
 * @param deploymentState - Deployment state.
 * @param isPurchased - Is purchased.
 * @param sessionId - Session ID the form opened in.
 * @param originalLink - Link being edited, or null to add one.
 * @param onDismiss - On dismiss.
 *
 * @since 2.3.0
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LinkEditorDialog(
    viewModel: AppViewModel,
    deploymentState: DeploymentState,
    isPurchased: Boolean,
    sessionId: EditingSessionId,
    originalLink: DeploymentLink?,
    onDismiss: () -> Unit,
) {
    val initialDraft = remember(originalLink) { if (originalLink == null) LinkDraft() else LinkDraft.fromLink(originalLink) }
    val startingDraft = remember { viewModel.linkEditor.keptDraft ?: initialDraft }
    var shortcode by remember { mutableStateOf(startingDraft.shortcode) }
    var redirectUrl by remember { mutableStateOf(startingDraft.redirectUrl) }
    var httpResponse by remember { mutableStateOf(startingDraft.httpResponse) }
    var hasTriedSaving by remember { mutableStateOf(viewModel.linkEditor.hasTriedSaving) }
    var isSaving by remember { mutableStateOf(false) }
    var formIssue by remember { mutableStateOf<EditingIssue?>(null) }
    val draft = LinkDraft(shortcode = shortcode, redirectUrl = redirectUrl, httpResponse = httpResponse)
    val hasChanges = draft != initialDraft
    val shortcodeIssue = if (hasTriedSaving) draft.shortcodeIssue else null
    val redirectUrlIssue = if (hasTriedSaving) draft.redirectUrlIssue else null

    // The version the form saves against: the one it opened with, moved to
    // the latest once per conflict that has been shown.
    var editBase by remember(originalLink) { mutableStateOf(LinkEditBase(link = originalLink)) }
    val baseLink = editBase.link
    val latestLink = if (baseLink == null) null else deploymentState.link(baseLink.listKey)
    val isUnreachable = deploymentState.editingUnreachableReason != null

    LaunchedEffect(editBase.isAdoptingLatest, latestLink) {
        editBase = editBase.adoptLatest(latestLink)
    }

    OpenEditorKeeper(editor = viewModel.linkEditor, draft = draft, hasTriedSaving = hasTriedSaving)

    EditingSessionGuard(
        deploymentState = deploymentState,
        sessionId = sessionId,
        isPurchased = isPurchased,
        permission = EditingPermission.EditLinks,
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
                        Text(text = stringResource(if (originalLink == null) R.string.new_link_title else R.string.edit_link_title))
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

                                    if (!draft.isValid) {
                                        return@TextButton
                                    }

                                    val saveTarget = editBase.saveTarget(latestLink)

                                    if (saveTarget == LinkSaveTarget.Removed) {
                                        formIssue = EditingIssue.Removed(EditedItem.Link)

                                        return@TextButton
                                    }

                                    val savedAgainst = if (saveTarget is LinkSaveTarget.Update) saveTarget.link else null

                                    isSaving = true
                                    formIssue = null

                                    viewModel.runEditing(
                                        action = { store -> store.saveLink(draft, savedAgainst, sessionId, isPurchased) },
                                        onResult = { savedLink, issue ->
                                            isSaving = false

                                            if (savedLink != null || issue == EditingIssue.SessionChanged) {
                                                onDismiss()
                                            } else {
                                                formIssue = issue

                                                if (issue is EditingIssue.Conflict) {
                                                    editBase = editBase.conflictShown()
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

                    OutlinedTextField(
                        modifier = Modifier.fillMaxWidth(),
                        value = shortcode,
                        onValueChange = { value -> shortcode = value },
                        label = {
                            Text(text = stringResource(R.string.field_shortcode))
                        },
                        placeholder = {
                            Text(text = "/docs")
                        },
                        singleLine = true,
                        isError = shortcodeIssue != null,
                        supportingText = if (shortcodeIssue == null) null else ({ Text(text = linkFieldIssueMessage(shortcodeIssue)) }),
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Uri),
                    )

                    OutlinedTextField(
                        modifier = Modifier.fillMaxWidth(),
                        value = redirectUrl,
                        onValueChange = { value -> redirectUrl = value },
                        label = {
                            Text(text = stringResource(R.string.field_redirect_url))
                        },
                        placeholder = {
                            Text(text = "https://example.com/")
                        },
                        singleLine = true,
                        isError = redirectUrlIssue != null,
                        supportingText = if (redirectUrlIssue == null) null else ({ Text(text = linkFieldIssueMessage(redirectUrlIssue)) }),
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Uri),
                    )

                    Text(
                        modifier = Modifier.padding(top = 8.dp),
                        text = stringResource(R.string.field_http_response),
                        style = MaterialTheme.typography.titleSmall,
                    )

                    Column(modifier = Modifier.selectableGroup()) {
                        for (redirectCode in LinkDraft.redirectCodes) {
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .selectable(
                                        selected = httpResponse == redirectCode,
                                        role = Role.RadioButton,
                                        onClick = { httpResponse = redirectCode },
                                    )
                                    .padding(vertical = 8.dp),
                                horizontalArrangement = Arrangement.spacedBy(12.dp),
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                val redirectType = RedirectType.fromStatusCode(redirectCode)

                                RadioButton(selected = httpResponse == redirectCode, onClick = null)

                                Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                    Text(text = "$redirectCode · ${redirectTypeTitle(redirectType)}", style = MaterialTheme.typography.bodyLarge)

                                    Text(
                                        text = redirectTypeSummary(redirectType),
                                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                                        style = MaterialTheme.typography.bodySmall,
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

/**
 * Link Editor Target.
 *
 * A link form or delete question, bound to the session it opened in. The open
 * form is kept on the view model, so it survives a configuration change.
 *
 * @since 2.3.0
 */
public data class LinkEditorTarget(
    /**
     * Link Editor Target - Session ID.
     *
     * @since 2.3.0
     */
    public val sessionId: EditingSessionId,

    /**
     * Link Editor Target - Link.
     *
     * The link being changed, or null to add one.
     *
     * @since 2.3.0
     */
    public val link: DeploymentLink?,
)
