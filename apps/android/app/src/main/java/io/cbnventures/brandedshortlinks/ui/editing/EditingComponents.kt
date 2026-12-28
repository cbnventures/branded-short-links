package io.cbnventures.brandedshortlinks.ui.editing

import android.os.Build
import android.view.WindowManager
import androidx.annotation.DrawableRes
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.windowInsetsBottomHeight
import androidx.compose.foundation.layout.windowInsetsEndWidth
import androidx.compose.foundation.layout.windowInsetsStartWidth
import androidx.compose.foundation.relocation.BringIntoViewRequester
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import androidx.compose.ui.window.DialogWindowProvider
import androidx.core.view.WindowCompat
import io.cbnventures.brandedshortlinks.R
import io.cbnventures.brandedshortlinks.billing.PurchaseState
import io.cbnventures.brandedshortlinks.data.DeploymentState
import io.cbnventures.brandedshortlinks.data.EditingIssue
import io.cbnventures.brandedshortlinks.helpers.QrCodeScanner
import io.cbnventures.brandedshortlinks.theme.usesLightSystemBars
import io.cbnventures.brandedshortlinks.ui.AdaptiveLayoutSpec
import io.cbnventures.brandedshortlinks.ui.common.BrandPalette
import io.cbnventures.brandedshortlinks.ui.common.BrandSurfaces
import io.cbnventures.brandedshortlinks.ui.links.RefreshIssueBanner
import io.cbnventures.brandedshortlinks.ui.upgrade.DatabaseModeHint
import io.cbnventures.brandedshortlinks.ui.upgrade.DatabaseModeHintCard
import io.cbnventures.brandedshortlinks.ui.upgrade.FullAppAccessActions
import io.cbnventures.brandedshortlinks.ui.upgrade.FullAppAccessContent
import io.cbnventures.brandedshortlinks.ui.upgrade.FullAppAccessUiState

/**
 * Unlock Editing Sheet.
 *
 * The quick Full App Access sheet that locked actions open. It shows the
 * same content as the Full App Access screen. Dismissed by swipe or the
 * scrim, so it has no close button; the price is always Google Play's own.
 *
 * @param purchaseState - Purchase state.
 * @param databaseModeHint - The "Editing Needs Database Mode" note, or null.
 * @param onBuy - On buy.
 * @param onRestore - On restore.
 * @param onDismiss - On dismiss.
 *
 * @since 2.3.0
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun UnlockEditingSheet(
    purchaseState: PurchaseState,
    databaseModeHint: DatabaseModeHint?,
    onBuy: () -> Unit,
    onRestore: () -> Unit,
    onDismiss: () -> Unit,
) {
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    val uiState = FullAppAccessUiState.from(purchaseState)
    val databaseModeHintRequester = remember { BringIntoViewRequester() }

    LaunchedEffect(purchaseState.isUnlocked) {
        if (purchaseState.isUnlocked) {
            onDismiss()
        }
    }

    ModalBottomSheet(onDismissRequest = onDismiss, sheetState = sheetState) {
        Column(
            modifier = Modifier
                .widthIn(max = 560.dp)
                .fillMaxWidth()
                .align(Alignment.CenterHorizontally)
                .padding(bottom = 16.dp)
                .navigationBarsPadding(),
            verticalArrangement = Arrangement.spacedBy(16.dp),
        ) {
            // Only the content scrolls, so Buy stays visible on short screens.
            FullAppAccessContent(
                modifier = Modifier
                    .weight(1f, fill = false)
                    .verticalScroll(rememberScrollState())
                    .padding(horizontal = 16.dp),
                uiState = uiState,
                databaseModeHint = databaseModeHint,
                databaseModeHintRequester = databaseModeHintRequester,
            )

            FullAppAccessActions(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 24.dp),
                uiState = uiState,
                onBuy = onBuy,
                onRestore = onRestore,
                databaseModeHint = databaseModeHint,
                databaseModeHintRequester = databaseModeHintRequester,
            )
        }
    }
}

/**
 * Edit In App Card.
 *
 * Offers editing on a Database-mode Worker before it's unlocked; the close
 * button hides it for good.
 *
 * @param onUnlock - On unlock.
 * @param onDismiss - On dismiss.
 * @param modifier - Modifier.
 *
 * @since 2.3.0
 */
@Composable
public fun EditInAppCard(onUnlock: () -> Unit, onDismiss: () -> Unit, modifier: Modifier = Modifier) {
    EditingNoticeCard(
        modifier = modifier,
        iconResource = R.drawable.ic_lock_open,
        tint = BrandPalette.accent,
        tintFill = BrandPalette.tonalFill,
        title = stringResource(R.string.edit_card_title),
        message = stringResource(R.string.edit_card_message),
        actionLabel = stringResource(R.string.unlock_title),
        onAction = onUnlock,
        onDismiss = onDismiss,
    )
}

/**
 * Key Changed Card.
 *
 * Warns that the access key changed on the Worker, with Scan QR Code to
 * sign in again.
 *
 * @param onScannedCode - On scanned code.
 * @param modifier - Modifier.
 *
 * @since 2.3.0
 */
@Composable
public fun KeyChangedCard(onScannedCode: (String) -> Unit, modifier: Modifier = Modifier) {
    val context = LocalContext.current

    EditingNoticeCard(
        modifier = modifier,
        iconResource = R.drawable.ic_key,
        tint = BrandPalette.amber,
        tintFill = BrandPalette.amberFill,
        title = null,
        message = stringResource(R.string.issue_key_changed),
        actionLabel = stringResource(R.string.action_scan_qr_code),
        onAction = { QrCodeScanner.scan(context, onScannedCode) },
    )
}

/**
 * Database Notices.
 *
 * The notices above the links in Database mode: the unlock card, the
 * offline and key-changed warnings, and why changes can't be saved (none
 * in the demo). In Config mode, once editing is unlocked, the "Editing Needs
 * Database Mode" card. Before any session is verified, a warning when the
 * Worker answered with an editing notice, such as a blocked session check.
 *
 * @param deploymentState - Deployment state.
 * @param purchaseState - Purchase state.
 * @param onUnlock - On unlock.
 * @param onScannedCode - On scanned code, for a changed access key.
 * @param onRetry - On retry.
 * @param isEditInAppDismissed - Is the "Edit in the App" card dismissed.
 * @param onDismissEditInApp - On dismiss of the "Edit in the App" card.
 * @param isConfigModeDismissed - Is the "Editing Needs Database Mode" card dismissed.
 * @param onDismissConfigMode - On dismiss of the "Editing Needs Database Mode" card.
 *
 * @since 2.3.0
 */
@Composable
public fun DatabaseNotices(
    deploymentState: DeploymentState,
    purchaseState: PurchaseState,
    onUnlock: () -> Unit,
    onScannedCode: (String) -> Unit,
    onRetry: () -> Unit,
    isEditInAppDismissed: Boolean,
    onDismissEditInApp: () -> Unit,
    isConfigModeDismissed: Boolean,
    onDismissConfigMode: () -> Unit,
) {
    val unreachableReason = deploymentState.editingUnreachableReason
    val modifier = Modifier.padding(bottom = 12.dp)

    if (deploymentState.isKeyChanged && !deploymentState.isDemo) {
        KeyChangedCard(onScannedCode = onScannedCode, modifier = modifier)

        return
    }

    val sessionlessEditingNotice = deploymentState.sessionlessEditingNotice

    if (sessionlessEditingNotice != null) {
        EditingNoticeCard(
            modifier = modifier,
            iconResource = R.drawable.ic_warning,
            tint = BrandPalette.amber,
            tintFill = BrandPalette.amberFill,
            title = null,
            message = editingIssueMessage(sessionlessEditingNotice),
        )

        return
    }

    if (deploymentState.isConfigMode) {
        val showsConfigModeCard = DatabaseModeHint.showsLinksCard(
            isConfigMode = true,
            isUnlocked = purchaseState.isUnlocked,
            isKeyChanged = deploymentState.isKeyChanged,
            hasEditingNotice = deploymentState.editingNotice != null,
            isDismissed = isConfigModeDismissed,
        )

        if (showsConfigModeCard) {
            DatabaseModeHintCard(hint = DatabaseModeHint.AfterPurchase, modifier = modifier, onDismiss = onDismissConfigMode)
        }

        return
    }

    if (!deploymentState.isDatabaseMode) {
        return
    }

    // The Demo Worker card above already explains that changes reset.
    if (deploymentState.isDemo) {
        return
    }

    // A failed refresh already shows its own banner with the same sentence.
    if (deploymentState.refreshIssue != null) {
        return
    }

    if (deploymentState.isOffline) {
        RefreshIssueBanner(
            modifier = modifier,
            message = stringResource(R.string.issue_offline),
            onRetry = onRetry,
        )

        return
    }

    if (unreachableReason != null) {
        EditingNoticeCard(
            modifier = modifier,
            iconResource = R.drawable.ic_warning,
            tint = BrandPalette.amber,
            tintFill = BrandPalette.amberFill,
            title = stringResource(R.string.refresh_issue_title),
            message = editingUnreachableMessage(unreachableReason),
            actionLabel = stringResource(R.string.action_try_again),
            onAction = onRetry,
        )

        return
    }

    val role = deploymentState.role

    if (!purchaseState.isUnlocked && !isEditInAppDismissed && role != null && role.canEditLinks) {
        EditInAppCard(modifier = modifier, onUnlock = onUnlock, onDismiss = onDismissEditInApp)
    }
}

/**
 * Editing Issue Dialog.
 *
 * Shows a failed change made outside a form, such as a delete from the
 * list.
 *
 * @param issue - Issue.
 * @param onDismiss - On dismiss.
 *
 * @since 2.3.0
 */
@Composable
public fun EditingIssueDialog(issue: EditingIssue, onDismiss: () -> Unit) {
    AlertDialog(
        onDismissRequest = onDismiss,
        text = {
            Text(text = editingIssueMessage(issue))
        },
        confirmButton = {
            TextButton(onClick = onDismiss) {
                Text(text = stringResource(R.string.action_ok))
            }
        },
    )
}

/**
 * Destructive Confirm Dialog.
 *
 * The delete and revoke question, with Cancel and a red confirm button.
 *
 * @param title - Title.
 * @param message - Message.
 * @param confirmLabel - Confirm label.
 * @param onConfirm - On confirm.
 * @param onDismiss - On dismiss.
 *
 * @since 2.3.0
 */
@Composable
public fun DestructiveConfirmDialog(
    title: String,
    message: String,
    confirmLabel: String,
    onConfirm: () -> Unit,
    onDismiss: () -> Unit,
) {
    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Text(text = title)
        },
        text = {
            Text(text = message)
        },
        confirmButton = {
            TextButton(
                onClick = {
                    onDismiss()

                    onConfirm()
                },
            ) {
                Text(text = confirmLabel, color = MaterialTheme.colorScheme.error)
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text(text = stringResource(R.string.action_cancel))
            }
        },
    )
}

/**
 * Form Issue Text.
 *
 * A form-level error line, spaced away from the fields.
 *
 * @param message - Message.
 * @param modifier - Modifier.
 *
 * @since 2.3.0
 */
@Composable
public fun FormIssueText(message: String, modifier: Modifier = Modifier) {
    Row(
        modifier = modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(12.dp))
            .background(MaterialTheme.colorScheme.errorContainer)
            .padding(12.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.Top,
    ) {
        Icon(
            painter = painterResource(R.drawable.ic_warning),
            contentDescription = null,
            tint = MaterialTheme.colorScheme.onErrorContainer,
        )

        Text(
            text = message,
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onErrorContainer,
        )
    }
}

/**
 * Close Icon Button.
 *
 * The full-screen dialog's close icon, read as "Cancel".
 *
 * @param onClick - On click.
 *
 * @since 2.3.0
 */
@Composable
public fun CloseIconButton(onClick: () -> Unit) {
    IconButton(onClick = onClick) {
        Icon(painter = painterResource(R.drawable.ic_close), contentDescription = stringResource(R.string.action_cancel))
    }
}

/**
 * Editor Dialog Mode.
 *
 * Chooses between a full-screen dialog on Compact phones and a centered
 * Material 3 modal card on Medium and Expanded tablets.
 *
 * @since 2.3.1
 */
public enum class EditorDialogMode {
    FullScreen,
    ModalCard,
}

/**
 * Adaptive Editor Dialog Spec.
 *
 * Pure-Kotlin presentation rules for editor forms across window widths.
 *
 * @param mode - Mode.
 * @param maxWidthDp - Maximum card width in dp for modal mode, or null for full-screen.
 * @param cornerRadiusDp - Corner radius in dp.
 * @param dismissOnClickOutside - Dismiss on click outside.
 * @param dismissOnBackPress - Dismiss on back press.
 *
 * @since 2.3.1
 */
public data class AdaptiveEditorDialogSpec(
    public val mode: EditorDialogMode,
    public val maxWidthDp: Int?,
    public val cornerRadiusDp: Int,
    public val dismissOnClickOutside: Boolean,
    public val dismissOnBackPress: Boolean,
)

/**
 * Adaptive Editor Dialog Spec Factory.
 *
 * Computes the dialog presentation for the given window width and unsaved
 * change state.
 *
 * @param widthDp - Width dp.
 * @param hasChanges - Has changes.
 * @param isSaving - Is saving.
 *
 * @return AdaptiveEditorDialogSpec
 *
 * @since 2.3.1
 */
public fun adaptiveEditorDialogSpec(
    widthDp: Int,
    hasChanges: Boolean,
    isSaving: Boolean,
): AdaptiveEditorDialogSpec {
    val layoutSpec = AdaptiveLayoutSpec.fromWidthDp(widthDp)
    val canDismissOnBack = !hasChanges && !isSaving

    if (!layoutSpec.usesModalEditorDialog) {
        return AdaptiveEditorDialogSpec(
            mode = EditorDialogMode.FullScreen,
            maxWidthDp = null,
            cornerRadiusDp = 0,
            dismissOnClickOutside = false,
            dismissOnBackPress = canDismissOnBack,
        )
    }

    return AdaptiveEditorDialogSpec(
        mode = EditorDialogMode.ModalCard,
        maxWidthDp = layoutSpec.editorDialogMaxWidthDp,
        cornerRadiusDp = 28,
        dismissOnClickOutside = false,
        dismissOnBackPress = canDismissOnBack,
    )
}

/**
 * Adaptive Editor Dialog.
 *
 * Keeps Compact phones in the existing FullScreenEditorDialog and presents
 * Medium and Expanded tablets with a centered 560dp Material 3 modal card
 * over a dimmed scrim while preserving unsaved-change protection.
 *
 * @param onDismiss - On dismiss.
 * @param hasChanges - Has changes.
 * @param isSaving - Is saving.
 * @param content - Content.
 *
 * @since 2.3.1
 */
@Composable
public fun AdaptiveEditorDialog(
    onDismiss: () -> Unit,
    hasChanges: Boolean,
    isSaving: Boolean,
    content: @Composable () -> Unit,
) {
    val screenWidthDp = LocalConfiguration.current.screenWidthDp
    val spec = adaptiveEditorDialogSpec(
        widthDp = screenWidthDp,
        hasChanges = hasChanges,
        isSaving = isSaving,
    )

    if (spec.mode == EditorDialogMode.FullScreen) {
        FullScreenEditorDialog(
            onDismiss = onDismiss,
            dismissOnBackPress = spec.dismissOnBackPress,
            content = content,
        )

        return
    }

    val maxWidthDp = spec.maxWidthDp ?: 560

    Dialog(
        onDismissRequest = onDismiss,
        properties = DialogProperties(
            dismissOnBackPress = spec.dismissOnBackPress,
            dismissOnClickOutside = spec.dismissOnClickOutside,
            usePlatformDefaultWidth = false,
        ),
    ) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .safeDrawingPadding()
                .imePadding()
                .padding(horizontal = 24.dp, vertical = 24.dp),
            contentAlignment = Alignment.Center,
        ) {
            Surface(
                modifier = Modifier
                    .widthIn(max = maxWidthDp.dp)
                    .fillMaxWidth()
                    .heightIn(max = 720.dp)
                    .fillMaxHeight(0.9f),
                shape = RoundedCornerShape(spec.cornerRadiusDp.dp),
                color = BrandSurfaces.pageBackground,
                tonalElevation = 0.dp,
                shadowElevation = 6.dp,
            ) {
                content()
            }
        }
    }
}

/**
 * Full Screen Editor Dialog.
 *
 * Holds a full-screen form, such as "Edit Link". It covers the screen
 * behind the status and navigation bars too, so nothing underneath shows
 * through; the form's Scaffold keeps its content clear of the bars.
 *
 * @param onDismiss - On dismiss.
 * @param dismissOnBackPress - Dismiss on back press.
 * @param content - Content.
 *
 * @since 2.3.0
 */
@Composable
public fun FullScreenEditorDialog(
    onDismiss: () -> Unit,
    dismissOnBackPress: Boolean,
    content: @Composable () -> Unit,
) {
    Dialog(
        onDismissRequest = onDismiss,
        properties = fullScreenEditorDialogProperties(dismissOnBackPress),
    ) {
        EditorSystemBars()

        if (!usesNavigationBarScrim(Build.VERSION.SDK_INT)) {
            content()
        } else {
            Box(modifier = Modifier.fillMaxSize()) {
                content()

                EditorNavigationBarScrim()
            }
        }
    }
}

/**
 * Full Screen Editor Dialog Properties.
 *
 * The form fills the screen, behind the status and navigation bars too.
 * A tap outside never closes it, and Back closes it only when allowed.
 *
 * @param dismissOnBackPress - Dismiss on back press.
 *
 * @return DialogProperties
 *
 * @since 2.3.0
 */
internal fun fullScreenEditorDialogProperties(dismissOnBackPress: Boolean): DialogProperties {
    return DialogProperties(
        dismissOnBackPress = dismissOnBackPress,
        dismissOnClickOutside = false,
        usePlatformDefaultWidth = false,
        decorFitsSystemWindows = false,
    )
}

/**
 * Uses Navigation Bar Scrim.
 *
 * Tells whether the form draws a dark shade behind the navigation buttons.
 * Before Android 8 the buttons are always white, so the main screen puts the
 * same shade behind them.
 *
 * @param apiLevel - API level.
 *
 * @return Boolean
 *
 * @since 2.3.0
 */
internal fun usesNavigationBarScrim(apiLevel: Int): Boolean {
    return apiLevel < Build.VERSION_CODES.O
}

/**
 * Uses Short Edges Cutout Mode.
 *
 * Tells whether the form asks to draw into the notch in short-edges mode.
 * Android 9 and 10 don't know the dialog's own "always" mode, so they would
 * keep the form out of the notch and show the screen behind there.
 *
 * @param apiLevel - API level.
 *
 * @return Boolean
 *
 * @since 2.3.0
 */
internal fun usesShortEdgesCutoutMode(apiLevel: Int): Boolean {
    return apiLevel == Build.VERSION_CODES.P || apiLevel == Build.VERSION_CODES.Q
}

/**
 * Editing Notice Card.
 *
 * @param modifier - Modifier.
 * @param iconResource - Icon resource.
 * @param tint - Tint.
 * @param tintFill - Tint fill.
 * @param title - Title, or null for a message-only card.
 * @param message - Message.
 * @param actionLabel - Action label, or null for no action button.
 * @param onAction - On action, or null for no action button.
 * @param onDismiss - On dismiss; shows a close button when set.
 *
 * @private
 * @since 2.3.0
 */
@Composable
private fun EditingNoticeCard(
    modifier: Modifier,
    @DrawableRes iconResource: Int,
    tint: Color,
    tintFill: Color,
    title: String?,
    message: String,
    actionLabel: String? = null,
    onAction: (() -> Unit)? = null,
    onDismiss: (() -> Unit)? = null,
) {
    Column(
        modifier = modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(16.dp))
            .background(BrandSurfaces.cardBackground)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        Row(
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            verticalAlignment = Alignment.Top,
        ) {
            Box(
                modifier = Modifier
                    .size(36.dp)
                    .background(color = tintFill, shape = RoundedCornerShape(10.dp)),
                contentAlignment = Alignment.Center,
            ) {
                Icon(painter = painterResource(iconResource), contentDescription = null, tint = tint)
            }

            Column(
                modifier = Modifier.weight(1f),
                verticalArrangement = Arrangement.spacedBy(4.dp),
            ) {
                if (title != null) {
                    Text(text = title, style = MaterialTheme.typography.titleSmall)
                }

                Text(
                    text = message,
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }

            if (onDismiss != null) {
                IconButton(modifier = Modifier.size(36.dp), onClick = onDismiss) {
                    Icon(painter = painterResource(R.drawable.ic_close), contentDescription = stringResource(R.string.action_dismiss))
                }
            }
        }

        if (actionLabel != null && onAction != null) {
            TextButton(modifier = Modifier.align(Alignment.End), onClick = onAction) {
                Text(text = actionLabel)
            }
        }
    }
}

/**
 * Editor System Bars.
 *
 * The editor draws behind both bars, so their icons follow the page, and on
 * Android 9 and 10 it asks for short-edges mode to reach into the notch.
 *
 * @private
 * @since 2.3.0
 */
@Composable
private fun EditorSystemBars() {
    val dialogView = LocalView.current
    val dialogWindowProvider = dialogView.parent as? DialogWindowProvider
    val hasLightSystemBars = usesLightSystemBars(MaterialTheme.colorScheme.background)

    SideEffect {
        if (dialogWindowProvider == null) {
            return@SideEffect
        }

        val dialogWindow = dialogWindowProvider.window
        val insetsController = WindowCompat.getInsetsController(dialogWindow, dialogView)

        insetsController.isAppearanceLightStatusBars = hasLightSystemBars
        insetsController.isAppearanceLightNavigationBars = hasLightSystemBars

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P && usesShortEdgesCutoutMode(Build.VERSION.SDK_INT)) {
            val dialogWindowAttributes = dialogWindow.attributes

            dialogWindowAttributes.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
            dialogWindow.attributes = dialogWindowAttributes
        }
    }
}

/**
 * Editor Navigation Bar Scrim.
 *
 * The dark shade behind the navigation buttons, at the bottom or, in
 * landscape, at the side where the buttons sit.
 *
 * @private
 * @since 2.3.0
 */
@Composable
private fun BoxScope.EditorNavigationBarScrim() {
    Box(
        modifier = Modifier
            .align(Alignment.BottomCenter)
            .fillMaxWidth()
            .windowInsetsBottomHeight(WindowInsets.navigationBars)
            .background(NAVIGATION_BAR_SCRIM),
    )

    Box(
        modifier = Modifier
            .align(Alignment.CenterStart)
            .fillMaxHeight()
            .windowInsetsStartWidth(WindowInsets.navigationBars)
            .background(NAVIGATION_BAR_SCRIM),
    )

    Box(
        modifier = Modifier
            .align(Alignment.CenterEnd)
            .fillMaxHeight()
            .windowInsetsEndWidth(WindowInsets.navigationBars)
            .background(NAVIGATION_BAR_SCRIM),
    )
}

/**
 * Navigation Bar Scrim.
 *
 * Matches MainActivity's DARK_SCRIM, the shade the main screen puts behind
 * the navigation buttons before Android 8; change both together.
 *
 * @private
 * @since 2.3.0
 */
private val NAVIGATION_BAR_SCRIM: Color = Color(0x801B1B1B)
