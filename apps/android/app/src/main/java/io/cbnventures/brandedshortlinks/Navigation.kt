package io.cbnventures.brandedshortlinks

import android.os.Build
import android.view.HapticFeedbackConstants
import android.widget.Toast
import androidx.activity.compose.LocalActivity
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.adaptive.ExperimentalMaterial3AdaptiveApi
import androidx.compose.material3.adaptive.navigation3.ListDetailSceneStrategy
import androidx.compose.material3.adaptive.navigation3.rememberListDetailSceneStrategy
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import io.cbnventures.brandedshortlinks.billing.ActivityPurchaseHost
import io.cbnventures.brandedshortlinks.data.DeploymentLink
import io.cbnventures.brandedshortlinks.data.EditingIssue
import io.cbnventures.brandedshortlinks.data.EditingPermission
import io.cbnventures.brandedshortlinks.data.EditingSessionId
import io.cbnventures.brandedshortlinks.ui.RescanIssue
import io.cbnventures.brandedshortlinks.ui.common.SectionGroup
import io.cbnventures.brandedshortlinks.ui.common.SectionRow
import io.cbnventures.brandedshortlinks.ui.common.deploymentIssueMessage
import io.cbnventures.brandedshortlinks.ui.editing.AccessTokensScreen
import io.cbnventures.brandedshortlinks.ui.editing.ClicksCard
import io.cbnventures.brandedshortlinks.ui.editing.DatabaseNotices
import io.cbnventures.brandedshortlinks.ui.editing.DestructiveConfirmDialog
import io.cbnventures.brandedshortlinks.ui.editing.EditingIssueDialog
import io.cbnventures.brandedshortlinks.ui.editing.KeyChangedCard
import io.cbnventures.brandedshortlinks.ui.editing.LinkEditorDialog
import io.cbnventures.brandedshortlinks.ui.editing.TrackersScreen
import io.cbnventures.brandedshortlinks.ui.editing.UnlockEditingSheet
import io.cbnventures.brandedshortlinks.ui.editing.WorkerDetailsScreen
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.navigation3.runtime.NavBackStack
import androidx.navigation3.runtime.NavKey
import androidx.navigation3.runtime.entryProvider
import androidx.navigation3.runtime.rememberNavBackStack
import androidx.navigation3.ui.NavDisplay
import io.cbnventures.brandedshortlinks.ui.AppViewModel
import io.cbnventures.brandedshortlinks.ui.detail.LinkDetailScreen
import io.cbnventures.brandedshortlinks.ui.links.LinksScreen
import io.cbnventures.brandedshortlinks.ui.links.workerTitle
import io.cbnventures.brandedshortlinks.ui.settings.AppearanceScreen
import io.cbnventures.brandedshortlinks.ui.settings.LicensesScreen
import io.cbnventures.brandedshortlinks.ui.settings.SettingsScreen
import io.cbnventures.brandedshortlinks.ui.settings.WorkerPage
import io.cbnventures.brandedshortlinks.ui.settings.WorkerScreen
import io.cbnventures.brandedshortlinks.ui.upgrade.DatabaseModeHint
import io.cbnventures.brandedshortlinks.ui.upgrade.FullAppAccessScreen
import io.cbnventures.brandedshortlinks.ui.upgrade.FullAppAccessSettingsCard
import io.cbnventures.brandedshortlinks.ui.workers.AddWorkerFlowActions
import io.cbnventures.brandedshortlinks.ui.workers.AddWorkerFlowState
import io.cbnventures.brandedshortlinks.ui.workers.AddWorkerFlowScreen

/**
 * Main Navigation.
 *
 * Shows the first-run Add Worker screen until a Worker or the demo is
 * active, then the Links back stack with its detail and Settings screens.
 * On wide windows the Links list and a link's detail sit side by side in
 * list and detail panes; compact windows show one screen at a time.
 *
 * @param viewModel - View model.
 * @param initialBackStack - Initial back stack.
 * @param initialSearchText - Initial search text.
 * @param isShowingWorkerSwitcherInitially - Is showing worker switcher initially.
 *
 * @since 2.1.1
 */
@OptIn(ExperimentalMaterial3AdaptiveApi::class)
@Composable
public fun MainNavigation(
    viewModel: AppViewModel,
    initialBackStack: List<NavKey> = listOf(LinksKey),
    initialSearchText: String = "",
    isShowingWorkerSwitcherInitially: Boolean = false,
) {
    val deploymentState by viewModel.deploymentState.collectAsStateWithLifecycle()
    val appearance by viewModel.appearance.collectAsStateWithLifecycle()
    val initialBackStackKeys = initialBackStack.toTypedArray()
    val backStack = rememberNavBackStack(*initialBackStackKeys)
    val hasRestoredWorkers = deploymentState.hasRestoredWorkers
    val hasNoWorker = deploymentState.hasNoWorker
    val isAddWorkerRequested by viewModel.isAddWorkerRequested.collectAsStateWithLifecycle()
    val isWorkerAdded by viewModel.isWorkerAdded.collectAsStateWithLifecycle()
    val isAddWorkerDismissRequested by viewModel.isAddWorkerDismissRequested.collectAsStateWithLifecycle()
    val view = LocalView.current
    val purchaseState by viewModel.purchaseState.collectAsStateWithLifecycle()
    val rescanIssue by viewModel.rescanIssue.collectAsStateWithLifecycle()
    val isEditInAppDismissed by viewModel.isEditInAppDismissed.collectAsStateWithLifecycle()
    val isConfigModeDismissed by viewModel.isConfigModeDismissed.collectAsStateWithLifecycle()
    val databaseModeHint = DatabaseModeHint.current(isConfigMode = deploymentState.isConfigMode, isUnlocked = purchaseState.isUnlocked)
    val isPurchased = purchaseState.isUnlocked
    var isShowingUnlockSheet by rememberSaveable { mutableStateOf(false) }
    var linkEditorTarget by remember { mutableStateOf<LinkEditorTarget?>(null) }
    var linkPendingDeletion by remember { mutableStateOf<LinkEditorTarget?>(null) }
    val activity = LocalActivity.current
    val openUnlock = {
        viewModel.loadProductIfNeeded()
        viewModel.dismissPurchaseIssue()

        isShowingUnlockSheet = true
    }
    val openLinkEditor = { link: DeploymentLink? ->
        val sessionId = deploymentState.sessionId

        if (deploymentState.canEdit(EditingPermission.EditLinks, isPurchased) || deploymentState.allowsEditing(sessionId, isPurchased, EditingPermission.EditLinks)) {
            linkEditorTarget = LinkEditorTarget(sessionId = sessionId, link = link)
        } else if (deploymentState.editingBlock(sessionId, isPurchased, EditingPermission.EditLinks) == EditingIssue.EditingLocked) {
            openUnlock()
        }
    }
    val requestLinkDeletion = { link: DeploymentLink ->
        val sessionId = deploymentState.sessionId

        if (deploymentState.editingBlock(sessionId, isPurchased, EditingPermission.EditLinks) == EditingIssue.EditingLocked) {
            openUnlock()
        } else {
            linkPendingDeletion = LinkEditorTarget(sessionId = sessionId, link = link)
        }
    }
    val role = deploymentState.role
    val showsLinkEditing = role != null && role.canEditLinks
    val listDetailStrategy = rememberListDetailSceneStrategy<NavKey>()
    val topKey = backStack.lastOrNull()
    val selectedLinkKey = when (topKey) {
        is LinkDetailKey -> topKey.listKey
        else -> null
    }

    LaunchedEffect(hasRestoredWorkers, hasNoWorker) {
        if (hasRestoredWorkers && hasNoWorker) {
            popToLinks(backStack)
        }
    }

    LaunchedEffect(isAddWorkerRequested) {
        if (!isAddWorkerRequested) {
            return@LaunchedEffect
        }

        viewModel.consumeAddWorkerRequest()

        if (backStack.lastOrNull() != AddWorkerKey) {
            backStack.add(AddWorkerKey)
        }
    }

    LaunchedEffect(isWorkerAdded) {
        if (!isWorkerAdded) {
            return@LaunchedEffect
        }

        viewModel.consumeWorkerAdded()

        val hapticConstant = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) HapticFeedbackConstants.CONFIRM else HapticFeedbackConstants.LONG_PRESS

        view.performHapticFeedback(hapticConstant)

        backStack.remove(AddWorkerKey)
    }

    LaunchedEffect(isAddWorkerDismissRequested) {
        if (!isAddWorkerDismissRequested) {
            return@LaunchedEffect
        }

        viewModel.consumeAddWorkerDismissRequest()

        backStack.remove(AddWorkerKey)
    }

    if (!hasRestoredWorkers) {
        RestoringPage()
    } else if (hasNoWorker) {
        AddWorkerFlowHost(viewModel = viewModel, isFirstRun = true, onCancel = null)
    } else {
        NavDisplay(
            backStack = backStack,
            onBack = { backStack.removeLastOrNull() },
            sceneStrategy = listDetailStrategy,
            entryProvider = entryProvider {
                entry<LinksKey>(
                    metadata = ListDetailSceneStrategy.listPane(
                        detailPlaceholder = {
                            LinkDetailPlaceholder()
                        },
                    ),
                ) {
                    LinksScreen(
                        deploymentState = deploymentState,
                        onRefresh = { viewModel.refresh() },
                        onRefreshIfNeeded = { viewModel.refreshIfNeeded() },
                        onSelectWorker = { workerId -> viewModel.selectWorker(workerId) },
                        onAddWorker = { openAddWorker(viewModel, backStack) },
                        onRemoveWorker = { workerId -> viewModel.removeWorker(workerId) },
                        onExitDemo = { viewModel.exitDemo() },
                        onOpenSettings = { backStack.add(SettingsKey) },
                        onOpenLink = { link -> openLinkDetail(backStack, link.listKey) },
                        initialSearchText = initialSearchText,
                        isShowingWorkerSwitcherInitially = isShowingWorkerSwitcherInitially,
                        onAddLink = if (showsLinkEditing) ({ openLinkEditor(null) }) else null,
                        onEditLink = if (showsLinkEditing) ({ link -> openLinkEditor(link) }) else null,
                        onDeleteLink = if (showsLinkEditing) ({ link -> requestLinkDeletion(link) }) else null,
                        notices = {
                            DatabaseNotices(
                                deploymentState = deploymentState,
                                purchaseState = purchaseState,
                                onUnlock = openUnlock,
                                onScannedCode = { scannedText -> viewModel.rescanAccessKey(scannedText) },
                                onRetry = { viewModel.refresh() },
                                isEditInAppDismissed = isEditInAppDismissed,
                                onDismissEditInApp = { viewModel.dismissEditInApp() },
                                isConfigModeDismissed = isConfigModeDismissed,
                                onDismissConfigMode = { viewModel.dismissConfigMode() },
                            )
                        },
                        selectedLinkKey = selectedLinkKey,
                    )
                }

                entry<LinkDetailKey>(metadata = ListDetailSceneStrategy.detailPane()) { key ->
                    val link = deploymentState.link(key.listKey)

                    if (link == null && !deploymentState.hasLoadedLinks) {
                        // After a restore or a Worker switch the links are not loaded yet,
                        // so wait instead of closing a link that may still exist.
                        Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                            CircularProgressIndicator()
                        }
                    } else if (link == null) {
                        LaunchedEffect(key) {
                            backStack.remove(key)
                        }
                    } else {
                        val workerHost = deploymentState.deploymentDisplayHost ?: workerTitle(deploymentState)

                        LinkDetailScreen(
                            link = link,
                            isDemo = deploymentState.isDemo,
                            workerHost = workerHost,
                            onBack = { backStack.remove(key) },
                            topBarActions = {
                                if (showsLinkEditing && link.isEditable) {
                                    IconButton(onClick = { openLinkEditor(link) }) {
                                        Icon(painter = painterResource(R.drawable.ic_edit), contentDescription = stringResource(R.string.edit_link_title))
                                    }

                                    IconButton(onClick = { requestLinkDeletion(link) }) {
                                        Icon(painter = painterResource(R.drawable.ic_delete), contentDescription = stringResource(R.string.action_delete_link))
                                    }
                                }
                            },
                            noticeContent = {
                                if (deploymentState.isKeyChanged && !deploymentState.isDemo) {
                                    KeyChangedCard(onScannedCode = { scannedText -> viewModel.rescanAccessKey(scannedText) })
                                }
                            },
                            clicksContent = {
                                if (deploymentState.showsLinkClicks(link)) {
                                    ClicksCard(
                                        viewModel = viewModel,
                                        link = link,
                                        sessionId = deploymentState.sessionId,
                                        refreshMillis = deploymentState.lastRefreshMillis,
                                    )
                                }
                            },
                        )
                    }
                }

                entry<SettingsKey> {
                    SettingsScreen(
                        deploymentState = deploymentState,
                        onBack = { backStack.remove(SettingsKey) },
                        onOpenWorker = { workerId -> backStack.add(WorkerKey(workerId)) },
                        onRemoveWorker = { worker ->
                            if (deploymentState.workers.size == 1) {
                                popToLinks(backStack)
                            }

                            viewModel.removeWorker(worker.id)
                        },
                        onAddWorker = { openAddWorker(viewModel, backStack) },
                        onExitDemo = {
                            popToLinks(backStack)

                            viewModel.exitDemo()
                        },
                        onOpenAppearance = { backStack.add(AppearanceKey) },
                        onOpenLicenses = { backStack.add(LicensesKey) },
                        databaseSection = {
                            if (WorkerPage.settingsShowsWorkerDetails(deploymentState)) {
                                SectionGroup {
                                    SectionRow(
                                        headline = stringResource(R.string.action_worker_details),
                                        leadingIcon = R.drawable.ic_settings,
                                        onClick = { backStack.add(WorkerDetailsKey) },
                                    )
                                }
                            }
                        },
                        fullAppAccessCard = {
                            FullAppAccessSettingsCard(
                                purchaseState = purchaseState,
                                onClick = {
                                    viewModel.loadProductIfNeeded()
                                    viewModel.dismissPurchaseIssue()

                                    backStack.add(FullAppAccessKey)
                                },
                            )
                        },
                    )
                }
                entry<WorkerKey> { key ->
                    val page = WorkerPage.from(deploymentState, key.workerId)
                    var lastPage by remember(key) { mutableStateOf(page) }

                    if (page != null) {
                        lastPage = page
                    } else {
                        LaunchedEffect(key) {
                            backStack.remove(key)
                        }
                    }

                    // Keeps the removed Worker's page drawn while its entry animates out.
                    val shownPage = page ?: lastPage

                    if (shownPage != null) {
                        WorkerScreen(
                            page = shownPage,
                            onBack = { backStack.remove(key) },
                            onOpenWorkerDetails = { backStack.add(WorkerDetailsKey) },
                            onRemoveWorker = {
                                if (deploymentState.workers.size == 1) {
                                    popToLinks(backStack)
                                } else {
                                    backStack.remove(key)
                                }

                                viewModel.removeWorker(shownPage.worker.id)
                            },
                        )
                    }
                }
                entry<FullAppAccessKey> {
                    FullAppAccessScreen(
                        purchaseState = purchaseState,
                        databaseModeHint = databaseModeHint,
                        onBuy = {
                            if (activity != null) {
                                viewModel.buyEditing(ActivityPurchaseHost(activity))
                            }
                        },
                        onRestore = { viewModel.restorePurchase() },
                        onDebugOverride = { override -> viewModel.debugSetFullAppAccessOverride(override) },
                        onBack = {
                            backStack.remove(FullAppAccessKey)

                            viewModel.dismissPurchaseIssue()
                        },
                    )
                }
                entry<WorkerDetailsKey> {
                    if (!deploymentState.isDatabaseMode) {
                        LaunchedEffect(Unit) {
                            backStack.remove(WorkerDetailsKey)
                        }
                    } else {
                        WorkerDetailsScreen(
                            viewModel = viewModel,
                            deploymentState = deploymentState,
                            isPurchased = isPurchased,
                            onBack = { backStack.remove(WorkerDetailsKey) },
                            onOpenTrackers = { backStack.add(TrackersKey) },
                            onOpenAccessTokens = { backStack.add(AccessTokensKey) },
                            onUnlock = openUnlock,
                        )
                    }
                }
                entry<TrackersKey> {
                    if (!deploymentState.hasAdminRole) {
                        LaunchedEffect(Unit) {
                            backStack.remove(TrackersKey)
                        }
                    } else {
                        TrackersScreen(
                            viewModel = viewModel,
                            deploymentState = deploymentState,
                            isPurchased = isPurchased,
                            onBack = { backStack.remove(TrackersKey) },
                            onUnlock = openUnlock,
                        )
                    }
                }
                entry<AccessTokensKey> {
                    if (!deploymentState.hasAdminRole) {
                        LaunchedEffect(Unit) {
                            backStack.remove(AccessTokensKey)
                        }
                    } else {
                        AccessTokensScreen(
                            viewModel = viewModel,
                            deploymentState = deploymentState,
                            isPurchased = isPurchased,
                            onBack = { backStack.remove(AccessTokensKey) },
                            onUnlock = openUnlock,
                            onSignedOut = { popToLinks(backStack) },
                        )
                    }
                }

                entry<AddWorkerKey> {
                    AddWorkerFlowHost(
                        viewModel = viewModel,
                        isFirstRun = false,
                        onCancel = {
                            backStack.remove(AddWorkerKey)

                            viewModel.cancelAddWorkerFlow()
                        },
                    )
                }

                entry<AppearanceKey> {
                    AppearanceScreen(
                        selectedAppearance = appearance,
                        onSelectAppearance = { selectedAppearance -> viewModel.setAppearance(selectedAppearance) },
                        onBack = { backStack.remove(AppearanceKey) },
                    )
                }

                entry<LicensesKey> {
                    LicensesScreen(onBack = { backStack.remove(LicensesKey) })
                }
            },
        )
    }

    if (isShowingUnlockSheet) {
        UnlockEditingSheet(
            purchaseState = purchaseState,
            databaseModeHint = databaseModeHint,
            onBuy = {
                if (activity != null) {
                    viewModel.buyEditing(ActivityPurchaseHost(activity))
                }
            },
            onRestore = { viewModel.restorePurchase() },
            onDismiss = {
                isShowingUnlockSheet = false

                viewModel.dismissPurchaseIssue()
            },
        )
    }

    LaunchedEffect(purchaseState.unlockedNotice) {
        if (purchaseState.unlockedNotice) {
            Toast.makeText(view.context, view.context.getString(R.string.editing_unlocked), Toast.LENGTH_SHORT).show()

            viewModel.dismissUnlockedNotice()
        }
    }

    val currentLinkEditorTarget = linkEditorTarget

    if (currentLinkEditorTarget != null) {
        LinkEditorDialog(
            viewModel = viewModel,
            deploymentState = deploymentState,
            isPurchased = isPurchased,
            sessionId = currentLinkEditorTarget.sessionId,
            originalLink = currentLinkEditorTarget.link,
            onDismiss = { linkEditorTarget = null },
        )
    }

    val currentPendingDeletion = linkPendingDeletion
    val pendingDeletionLink = if (currentPendingDeletion == null) null else currentPendingDeletion.link

    if (currentPendingDeletion != null && pendingDeletionLink != null) {
        DestructiveConfirmDialog(
            title = stringResource(R.string.delete_named_title, pendingDeletionLink.shortcode),
            message = stringResource(R.string.delete_link_message),
            confirmLabel = stringResource(R.string.action_delete),
            onConfirm = {
                // The detail closes itself once the link leaves the list,
                // which happens only when the delete succeeds; that also
                // holds after a rotation replaced this back stack.
                viewModel.deleteLink(pendingDeletionLink, currentPendingDeletion.sessionId)
            },
            onDismiss = { linkPendingDeletion = null },
        )
    }

    val currentEditingIssue = deploymentState.editingIssue

    if (currentEditingIssue != null) {
        EditingIssueDialog(issue = currentEditingIssue, onDismiss = { viewModel.dismissEditingIssue() })
    }

    val currentRescanIssue = rescanIssue

    if (currentRescanIssue != null) {
        val rescanMessage = if (currentRescanIssue is RescanIssue.Failed) deploymentIssueMessage(currentRescanIssue.issue) else stringResource(R.string.issue_different_worker)

        AlertDialog(
            onDismissRequest = { viewModel.dismissRescanIssue() },
            text = {
                Text(text = rescanMessage)
            },
            confirmButton = {
                TextButton(onClick = { viewModel.dismissRescanIssue() }) {
                    Text(text = stringResource(R.string.action_ok))
                }
            },
        )
    }

    if (deploymentState.hasCredentialStorageIssue) {
        AlertDialog(
            onDismissRequest = { viewModel.dismissCredentialStorageIssue() },
            title = {
                Text(text = stringResource(R.string.storage_issue_title))
            },
            text = {
                Text(text = stringResource(R.string.storage_issue_message))
            },
            confirmButton = {
                TextButton(onClick = { viewModel.dismissCredentialStorageIssue() }) {
                    Text(text = stringResource(R.string.action_ok))
                }
            },
        )
    }
}

/**
 * Add Worker Flow Host.
 *
 * Connects the Add Worker flow screens to the view model; navigation
 * closes the screen and plays the success haptic when a Worker is added.
 *
 * @param viewModel - View model.
 * @param isFirstRun - Is first run.
 * @param onCancel - On cancel.
 *
 * @private
 * @since 2.2.0
 */
@Composable
private fun AddWorkerFlowHost(
    viewModel: AppViewModel,
    isFirstRun: Boolean,
    onCancel: (() -> Unit)?,
) {
    val addWorkerFlow = viewModel.addWorkerFlow
    val storedFlowState by addWorkerFlow.state.collectAsStateWithLifecycle()
    val isStaleForFirstRun = isFirstRun && !storedFlowState.isFirstWorker
    val isStaleForAddedWorkers = !isFirstRun && storedFlowState.isFirstWorker
    val flowState = when {
        isStaleForFirstRun -> AddWorkerFlowState()
        isStaleForAddedWorkers -> AddWorkerFlowState(isFirstWorker = false)
        else -> storedFlowState
    }

    LaunchedEffect(isStaleForFirstRun) {
        if (isStaleForFirstRun) {
            addWorkerFlow.reset(isFirstWorker = true)
        }
    }

    LaunchedEffect(isStaleForAddedWorkers) {
        if (isStaleForAddedWorkers) {
            viewModel.startAddWorkerFlow()
        }
    }
    val actions = AddWorkerFlowActions(
        onDeploymentAddressChange = { deploymentAddress -> addWorkerFlow.updateDeploymentAddress(deploymentAddress) },
        onUsernameChange = { username -> addWorkerFlow.updateUsername(username) },
        onAccessKeyChange = { accessKey -> addWorkerFlow.updateAccessKey(accessKey) },
        onConnect = { addWorkerFlow.connect() },
        onStartDemo = { viewModel.startDemo() },
        onScannedCode = { scannedText -> viewModel.openScannedCode(scannedText) },
        onContinue = { addWorkerFlow.continueToAccess() },
        onChangeAddress = { addWorkerFlow.changeAddress() },
        onGoBack = { addWorkerFlow.goBack() },
        onSubmit = { viewModel.submitAddWorker() },
        onCancel = onCancel,
    )

    AddWorkerFlowScreen(flowState = flowState, actions = actions)
}

/**
 * Restoring Page.
 *
 * Fills the window with the page color and a small spinner while saved
 * Workers are decrypted in the background at launch.
 *
 * @private
 * @since 2.2.0
 */
@Composable
private fun RestoringPage() {
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background),
        contentAlignment = Alignment.Center,
    ) {
        CircularProgressIndicator()
    }
}

/**
 * Link Detail Placeholder.
 *
 * Fills the empty detail pane beside the Links list on wide windows until
 * a link is opened.
 *
 * @private
 * @since 2.3.0
 */
@Composable
private fun LinkDetailPlaceholder() {
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
            .padding(horizontal = 32.dp, vertical = 24.dp),
        contentAlignment = Alignment.Center,
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(16.dp),
        ) {
            Icon(
                painter = painterResource(R.drawable.ic_link),
                contentDescription = null,
                modifier = Modifier.size(48.dp),
                tint = MaterialTheme.colorScheme.onSurfaceVariant,
            )

            Text(
                text = stringResource(R.string.links_select_prompt),
                style = MaterialTheme.typography.bodyLarge,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                textAlign = TextAlign.Center,
            )
        }
    }
}

/**
 * Open Link Detail.
 *
 * Shows a link's detail. Any detail already open is dropped first, so in
 * the two-pane layout a new pick replaces the detail pane instead of
 * stacking details, and Back returns straight to the list.
 *
 * @param backStack - Back stack.
 * @param listKey - List key.
 *
 * @private
 * @since 2.3.0
 */
private fun openLinkDetail(backStack: NavBackStack<NavKey>, listKey: String) {
    backStack.removeAll { key -> key is LinkDetailKey }

    backStack.add(LinkDetailKey(listKey))
}

/**
 * Open Add Worker.
 *
 * Starts a fresh Step 1 flow and pushes it above the current screen.
 *
 * @param viewModel - View model.
 * @param backStack - Back stack.
 *
 * @private
 * @since 2.2.0
 */
private fun openAddWorker(viewModel: AppViewModel, backStack: NavBackStack<NavKey>) {
    viewModel.startAddWorkerFlow()

    backStack.add(AddWorkerKey)
}

/**
 * Pop To Links.
 *
 * Drops every screen above the Links home, used after switching Workers,
 * exiting the demo, or removing the last Worker.
 *
 * @param backStack - Back stack.
 *
 * @private
 * @since 2.2.0
 */
private fun popToLinks(backStack: NavBackStack<NavKey>) {
    while (backStack.size > 1) {
        backStack.removeAt(backStack.lastIndex)
    }

    if (backStack.isEmpty()) {
        backStack.add(LinksKey)
    }
}

/**
 * Link Editor Target.
 *
 * A link form or delete question, bound to the session it opened in.
 *
 * @since 2.3.0
 */
private data class LinkEditorTarget(
    /**
     * Link Editor Target - Session ID.
     *
     * @since 2.3.0
     */
    val sessionId: EditingSessionId,

    /**
     * Link Editor Target - Link.
     *
     * The link being changed, or null to add one.
     *
     * @since 2.3.0
     */
    val link: DeploymentLink?,
)
