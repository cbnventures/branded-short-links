package io.cbnventures.brandedshortlinks

import android.os.Build
import android.view.HapticFeedbackConstants
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.res.stringResource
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
import io.cbnventures.brandedshortlinks.ui.workers.AddWorkerFlowActions
import io.cbnventures.brandedshortlinks.ui.workers.AddWorkerFlowState
import io.cbnventures.brandedshortlinks.ui.workers.AddWorkerFlowScreen

/**
 * Main Navigation.
 *
 * Shows the first-run Add Worker screen until a Worker or the demo is
 * active, then the Links back stack with its detail and Settings screens.
 *
 * @param viewModel - View model.
 * @param initialBackStack - Initial back stack.
 * @param initialSearchText - Initial search text.
 * @param isShowingWorkerSwitcherInitially - Is showing worker switcher initially.
 *
 * @since 2.1.1
 */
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
            entryProvider = entryProvider {
                entry<LinksKey> {
                    LinksScreen(
                        deploymentState = deploymentState,
                        onRefresh = { viewModel.refresh() },
                        onRefreshIfNeeded = { viewModel.refreshIfNeeded() },
                        onSelectWorker = { workerId -> viewModel.selectWorker(workerId) },
                        onAddWorker = { openAddWorker(viewModel, backStack) },
                        onRemoveWorker = { workerId -> viewModel.removeWorker(workerId) },
                        onExitDemo = { viewModel.exitDemo() },
                        onOpenSettings = { backStack.add(SettingsKey) },
                        onOpenLink = { link -> backStack.add(LinkDetailKey(link.shortcode)) },
                        initialSearchText = initialSearchText,
                        isShowingWorkerSwitcherInitially = isShowingWorkerSwitcherInitially,
                    )
                }

                entry<LinkDetailKey> { key ->
                    val link = deploymentState.links.find { link -> link.shortcode == key.shortcode }

                    if (link == null) {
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
                        )
                    }
                }

                entry<SettingsKey> {
                    SettingsScreen(
                        deploymentState = deploymentState,
                        onBack = { backStack.remove(SettingsKey) },
                        onShowWorker = { workerId ->
                            viewModel.selectWorker(workerId)

                            popToLinks(backStack)
                        },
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
                    )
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
