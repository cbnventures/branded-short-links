package io.cbnventures.brandedshortlinks.ui.editing

import android.graphics.Bitmap
import android.text.format.DateFormat
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.consumeWindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.selection.SelectionContainer
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ExtendedFloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.RadioButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.FilterQuality
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.google.zxing.BarcodeFormat
import com.google.zxing.EncodeHintType
import com.google.zxing.WriterException
import com.google.zxing.qrcode.QRCodeWriter
import io.cbnventures.brandedshortlinks.R
import io.cbnventures.brandedshortlinks.data.AccessTokenDraft
import io.cbnventures.brandedshortlinks.data.CreatedAccessToken
import io.cbnventures.brandedshortlinks.data.DatabaseModeFormat
import io.cbnventures.brandedshortlinks.data.DeploymentAccessToken
import io.cbnventures.brandedshortlinks.data.DeploymentRole
import io.cbnventures.brandedshortlinks.data.DeploymentState
import io.cbnventures.brandedshortlinks.data.EditingException
import io.cbnventures.brandedshortlinks.data.EditingIssue
import io.cbnventures.brandedshortlinks.data.EditingPermission
import io.cbnventures.brandedshortlinks.data.EditingSessionId
import io.cbnventures.brandedshortlinks.helpers.ExternalActions
import io.cbnventures.brandedshortlinks.ui.AppViewModel
import io.cbnventures.brandedshortlinks.ui.common.SectionGroup
import io.cbnventures.brandedshortlinks.ui.common.SectionRow
import io.cbnventures.brandedshortlinks.ui.common.brandFabColors
import java.util.Locale

/**
 * Access Tokens Screen.
 *
 * Lists the Worker's access tokens for Admins, marks the one this device
 * uses, creates new ones, and revokes them. Revoking this device's own token
 * warns first and signs this device out of the Worker.
 *
 * @param viewModel - View model.
 * @param deploymentState - Deployment state.
 * @param isPurchased - Is purchased.
 * @param onBack - On back.
 * @param onUnlock - On unlock.
 * @param onSignedOut - On signed out, after revoking this device's token.
 *
 * @since 2.3.0
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun AccessTokensScreen(
    viewModel: AppViewModel,
    deploymentState: DeploymentState,
    isPurchased: Boolean,
    onBack: () -> Unit,
    onUnlock: () -> Unit,
    onSignedOut: () -> Unit,
    showBackButton: Boolean = true,
) {
    val sessionId = deploymentState.sessionId
    var tokens by remember(sessionId) { mutableStateOf<List<DeploymentAccessToken>?>(null) }
    var issue by remember(sessionId) { mutableStateOf<EditingIssue?>(null) }
    var reloadCount by remember { mutableIntStateOf(0) }
    val newTokenSessionId by viewModel.accessTokenEditor.target.collectAsStateWithLifecycle()
    val createdToken by viewModel.createdAccessToken.collectAsStateWithLifecycle()
    var tokenPendingRevoke by remember { mutableStateOf<DeploymentAccessToken?>(null) }
    val canManage = deploymentState.allowsEditing(sessionId, isPurchased, EditingPermission.ManageWorker)

    LaunchedEffect(sessionId, reloadCount, deploymentState.lastRefreshMillis) {
        val reader = viewModel.reader(sessionId)

        if (reader == null) {
            issue = EditingIssue.ConfigMode

            return@LaunchedEffect
        }

        try {
            tokens = reader.accessTokens()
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
                    Text(text = stringResource(R.string.access_tokens_title))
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
                    Text(text = stringResource(R.string.new_token_title))
                },
                icon = {
                    Icon(painter = painterResource(R.drawable.ic_add), contentDescription = null)
                },
                containerColor = fabColors.containerColor,
                contentColor = fabColors.contentColor,
                onClick = {
                    if (canManage) {
                        viewModel.accessTokenEditor.open(sessionId)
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
                val currentTokens = tokens

                if (currentIssue != null) {
                    FormIssueText(modifier = Modifier.padding(16.dp), message = editingIssueMessage(currentIssue))
                }

                if (currentTokens == null && currentIssue == null) {
                    Box(modifier = Modifier.fillMaxWidth().padding(32.dp), contentAlignment = Alignment.Center) {
                        CircularProgressIndicator()
                    }
                }

                if (currentTokens != null) {
                    SectionGroup {
                        for (token in currentTokens) {
                            val tokenRole = token.role
                            val roleLabel = if (tokenRole == null) token.rawRole else roleTitle(tokenRole)
                            val thisDeviceLabel = if (deploymentState.isThisDevice(token)) stringResource(R.string.token_this_device) else null

                            SectionRow(
                                headline = token.name,
                                supporting = accessTokenSupportingText(roleLabel, thisDeviceLabel, lastUsedLabel(token.lastUsedOn)),
                                leadingIcon = R.drawable.ic_key,
                                trailing = {
                                    TextButton(
                                        onClick = {
                                            if (canManage) {
                                                tokenPendingRevoke = token
                                            } else {
                                                onUnlock()
                                            }
                                        },
                                    ) {
                                        Text(text = stringResource(R.string.action_revoke), color = MaterialTheme.colorScheme.error)
                                    }
                                },
                            )
                        }
                    }
                }
            }
        }
    }

    val currentNewTokenSessionId = newTokenSessionId

    if (currentNewTokenSessionId != null) {
        NewTokenDialog(
            viewModel = viewModel,
            deploymentState = deploymentState,
            isPurchased = isPurchased,
            sessionId = currentNewTokenSessionId,
            onCreated = { created ->
                viewModel.showCreatedAccessToken(created)
                reloadCount += 1
            },
            onDismiss = { viewModel.accessTokenEditor.close() },
        )
    }

    val currentCreatedToken = createdToken

    if (currentCreatedToken != null) {
        CreatedTokenSheet(
            createdToken = currentCreatedToken,
            deploymentHost = deploymentState.selectedWorker.let { worker -> if (worker == null) "example.com" else worker.deploymentHost },
            onDismiss = { viewModel.dismissCreatedAccessToken() },
        )
    }

    val currentPendingRevoke = tokenPendingRevoke

    if (currentPendingRevoke != null) {
        val isThisDevice = deploymentState.isThisDevice(currentPendingRevoke)

        DestructiveConfirmDialog(
            title = stringResource(R.string.revoke_title, currentPendingRevoke.name),
            message = stringResource(if (isThisDevice) R.string.revoke_this_device_message else R.string.revoke_message),
            confirmLabel = stringResource(R.string.action_revoke),
            onConfirm = {
                viewModel.runEditing(
                    action = { store -> store.revokeAccessToken(currentPendingRevoke, sessionId, isPurchased) },
                    onResult = { wasSignedOut, revokeIssue ->
                        issue = revokeIssue

                        if (wasSignedOut == true) {
                            onSignedOut()
                        } else {
                            reloadCount += 1
                        }
                    },
                )
            },
            onDismiss = { tokenPendingRevoke = null },
        )
    }
}

/**
 * Last Used Label.
 *
 * "Last used Dec 24" (the locale's short month and day, no year, like the
 * Apple app) or "Never used".
 *
 * @param lastUsedOn - Last used on, as a UTC day.
 *
 * @return String
 *
 * @private
 * @since 2.3.0
 */
@Composable
private fun lastUsedLabel(lastUsedOn: String?): String {
    val locale = LocalConfiguration.current.locales[0] ?: Locale.getDefault()
    val dayPattern = remember(locale) { DateFormat.getBestDateTimePattern(locale, "MMMd") }
    val lastUsedDay = accessTokenLastUsedDay(lastUsedOn, locale, dayPattern)

    if (lastUsedDay == null) {
        return stringResource(R.string.token_never_used)
    }

    return stringResource(R.string.token_last_used, lastUsedDay)
}

/**
 * Access Token Last Used Day.
 *
 * The Worker's UTC "YYYY-MM-DD" day as a short label, such as "Dec 24",
 * or null when the token was never used or the day can't be read.
 *
 * @param lastUsedOn - Last used on, as a UTC day.
 * @param locale - Locale.
 * @param pattern - Date pattern, such as the locale's best "MMMd".
 *
 * @return String?
 *
 * @since 2.3.0
 */
internal fun accessTokenLastUsedDay(lastUsedOn: String?, locale: Locale, pattern: String): String? {
    if (lastUsedOn == null || DatabaseModeFormat.utcDayMillis(lastUsedOn) == null) {
        return null
    }

    return ClicksChartPlan.dayLabel(lastUsedOn, locale, pattern)
}

/**
 * Access Token Supporting Text.
 *
 * The line under a token: its role, "This device" when it is the token in
 * use, and when it was last used, such as "Admin · This device · Last
 * used Dec 24".
 *
 * @param roleLabel - Role label.
 * @param thisDeviceLabel - "This device", or null for other tokens.
 * @param usageLabel - "Last used …" or "Never used".
 *
 * @return String
 *
 * @since 2.3.0
 */
internal fun accessTokenSupportingText(roleLabel: String, thisDeviceLabel: String?, usageLabel: String): String {
    return listOfNotNull(roleLabel, thisDeviceLabel, usageLabel).joinToString(" · ")
}

/**
 * New Token Dialog.
 *
 * The full-screen "New Token" form: a name and a role radio list.
 *
 * @param viewModel - View model.
 * @param deploymentState - Deployment state.
 * @param isPurchased - Is purchased.
 * @param sessionId - Session ID.
 * @param onCreated - On created.
 * @param onDismiss - On dismiss.
 *
 * @private
 * @since 2.3.0
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun NewTokenDialog(
    viewModel: AppViewModel,
    deploymentState: DeploymentState,
    isPurchased: Boolean,
    sessionId: EditingSessionId,
    onCreated: (CreatedAccessToken) -> Unit,
    onDismiss: () -> Unit,
) {
    var draft by remember { mutableStateOf(viewModel.accessTokenEditor.keptDraft ?: AccessTokenDraft()) }
    var hasTriedSaving by remember { mutableStateOf(viewModel.accessTokenEditor.hasTriedSaving) }
    var isSaving by remember { mutableStateOf(false) }
    var formIssue by remember { mutableStateOf<EditingIssue?>(null) }
    val hasChanges = draft != AccessTokenDraft()
    val showsNameRule = hasTriedSaving && !draft.isNameValid
    val isUnreachable = deploymentState.editingUnreachableReason != null

    OpenEditorKeeper(editor = viewModel.accessTokenEditor, draft = draft, hasTriedSaving = hasTriedSaving)

    EditingSessionGuard(
        deploymentState = deploymentState,
        sessionId = sessionId,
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
                        Text(text = stringResource(R.string.new_token_title))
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

                                    if (!draft.isNameValid) {
                                        return@TextButton
                                    }

                                    isSaving = true
                                    formIssue = null

                                    val sentDraft = draft

                                    viewModel.runEditing(
                                        action = { store -> store.createAccessToken(sentDraft, sessionId, isPurchased) },
                                        onResult = { created, issue ->
                                            isSaving = false

                                            if (created != null) {
                                                onDismiss()

                                                onCreated(created)
                                            } else if (issue == EditingIssue.SessionChanged) {
                                                onDismiss()
                                            } else {
                                                formIssue = issue
                                            }
                                        },
                                    )
                                },
                            ) {
                                Text(text = stringResource(R.string.action_create))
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
                        value = draft.name,
                        onValueChange = { value -> draft = draft.copy(name = value) },
                        label = {
                            Text(text = stringResource(R.string.field_name))
                        },
                        singleLine = true,
                        isError = showsNameRule,
                        supportingText = {
                            Text(text = stringResource(R.string.token_name_rule))
                        },
                    )

                    Text(
                        modifier = Modifier.padding(top = 8.dp),
                        text = stringResource(R.string.worker_role),
                        style = MaterialTheme.typography.titleSmall,
                    )

                    Column(modifier = Modifier.selectableGroup(), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        for (role in DeploymentRole.entries) {
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .selectable(
                                        selected = draft.role == role,
                                        role = Role.RadioButton,
                                        onClick = { draft = draft.copy(role = role) },
                                    )
                                    .padding(vertical = 4.dp),
                                horizontalArrangement = Arrangement.spacedBy(12.dp),
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                RadioButton(selected = draft.role == role, onClick = null)

                                Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                    Text(text = roleTitle(role), style = MaterialTheme.typography.bodyLarge)

                                    Text(
                                        text = roleDescription(role),
                                        style = MaterialTheme.typography.bodyMedium,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant,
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
 * Created Token Sheet.
 *
 * Shows the new access key once, with Copy and Share, the setup QR code,
 * and Share Setup Link. Dismissed by swipe or the scrim; the key is gone
 * afterwards.
 *
 * @param createdToken - Created token.
 * @param deploymentHost - Deployment host.
 * @param onDismiss - On dismiss.
 *
 * @private
 * @since 2.3.0
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun CreatedTokenSheet(createdToken: CreatedAccessToken, deploymentHost: String, onDismiss: () -> Unit) {
    val context = LocalContext.current
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    val setupUrl = remember(createdToken, deploymentHost) { createdToken.addWorkerUrl(deploymentHost) }
    val qrBitmap = remember(setupUrl) { qrCodeBitmap(setupUrl) }

    ModalBottomSheet(onDismissRequest = onDismiss, sheetState = sheetState) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .widthIn(max = 560.dp)
                .align(Alignment.CenterHorizontally)
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 24.dp)
                .padding(bottom = 24.dp)
                .navigationBarsPadding(),
            verticalArrangement = Arrangement.spacedBy(16.dp),
        ) {
            Text(text = createdToken.token.name, style = MaterialTheme.typography.headlineSmall)

            Text(
                text = stringResource(R.string.token_created_message),
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )

            SelectionContainer {
                Text(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(12.dp))
                        .background(MaterialTheme.colorScheme.surfaceVariant)
                        .padding(12.dp),
                    text = createdToken.key,
                    fontFamily = FontFamily.Monospace,
                    style = MaterialTheme.typography.bodyMedium,
                )
            }

            Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                Button(modifier = Modifier.weight(1f), onClick = { ExternalActions.copyText(context, createdToken.key) }) {
                    Text(text = stringResource(R.string.action_copy))
                }

                OutlinedButton(modifier = Modifier.weight(1f), onClick = { ExternalActions.shareText(context, createdToken.key) }) {
                    Text(text = stringResource(R.string.action_share))
                }
            }

            if (qrBitmap != null) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(top = 8.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Image(
                        modifier = Modifier
                            .size(200.dp)
                            .clip(RoundedCornerShape(12.dp))
                            .background(Color.White)
                            .padding(8.dp),
                        bitmap = qrBitmap.asImageBitmap(),
                        contentDescription = stringResource(R.string.token_qr_description),
                        filterQuality = FilterQuality.None,
                    )

                    Text(
                        text = stringResource(R.string.token_created_qr),
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }

            OutlinedButton(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(top = 8.dp),
                onClick = { ExternalActions.shareText(context, setupUrl) },
            ) {
                Text(text = stringResource(R.string.action_share_setup_link))
            }

            Text(
                text = stringResource(R.string.token_setup_link_note),
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
    }
}

/**
 * QR Code Bitmap.
 *
 * Encodes a setup link as a black-on-white QR code, one pixel per module;
 * the image scales it up without smoothing.
 *
 * @param text - Text.
 *
 * @return Bitmap?
 *
 * @private
 * @since 2.3.0
 */
private fun qrCodeBitmap(text: String): Bitmap? {
    val bitMatrix = try {
        QRCodeWriter().encode(text, BarcodeFormat.QR_CODE, 0, 0, mapOf(EncodeHintType.MARGIN to 1))
    } catch (exception: WriterException) {
        return null
    }

    val width = bitMatrix.width
    val height = bitMatrix.height
    val pixels = IntArray(width * height)

    for (y in 0 until height) {
        for (x in 0 until width) {
            pixels[(y * width) + x] = if (bitMatrix.get(x, y)) android.graphics.Color.BLACK else android.graphics.Color.WHITE
        }
    }

    return Bitmap.createBitmap(pixels, width, height, Bitmap.Config.ARGB_8888)
}
