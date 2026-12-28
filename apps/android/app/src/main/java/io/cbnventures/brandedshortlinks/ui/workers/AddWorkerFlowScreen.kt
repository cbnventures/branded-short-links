package io.cbnventures.brandedshortlinks.ui.workers

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.autofill.ContentType
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.contentType
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import io.cbnventures.brandedshortlinks.R
import io.cbnventures.brandedshortlinks.data.DemoDeployment
import io.cbnventures.brandedshortlinks.data.DeploymentIssue
import io.cbnventures.brandedshortlinks.data.DeploymentLink
import io.cbnventures.brandedshortlinks.helpers.ExternalActions
import io.cbnventures.brandedshortlinks.helpers.ProductLinks
import io.cbnventures.brandedshortlinks.helpers.QrCodeScanner
import io.cbnventures.brandedshortlinks.ui.common.BrandButtonLabel
import io.cbnventures.brandedshortlinks.ui.common.BrandCard
import io.cbnventures.brandedshortlinks.ui.common.BrandFieldRow
import io.cbnventures.brandedshortlinks.ui.common.BrandGlowBackground
import io.cbnventures.brandedshortlinks.ui.common.BrandMark
import io.cbnventures.brandedshortlinks.ui.common.BrandPalette
import io.cbnventures.brandedshortlinks.ui.common.BrandPill
import io.cbnventures.brandedshortlinks.ui.common.BrandPrimaryButton
import io.cbnventures.brandedshortlinks.ui.common.BrandSurfaces
import io.cbnventures.brandedshortlinks.ui.common.BrandTonalButton
import io.cbnventures.brandedshortlinks.ui.common.deploymentIssueMessage

/**
 * Add Worker Flow Actions.
 *
 * Bundles the callbacks the flow screens raise, so the screens stay pure
 * drawing code over the flow model.
 *
 * @since 2.2.0
 */
public data class AddWorkerFlowActions(
    /**
     * Add Worker Flow Actions - On Deployment Address Change.
     *
     * Receives Step 1 edits.
     *
     * @since 2.2.0
     */
    public val onDeploymentAddressChange: (String) -> Unit,

    /**
     * Add Worker Flow Actions - On Username Change.
     *
     * Receives Step 2 username edits.
     *
     * @since 2.2.0
     */
    public val onUsernameChange: (String) -> Unit,

    /**
     * Add Worker Flow Actions - On Access Key Change.
     *
     * Receives Step 2 access key edits.
     *
     * @since 2.2.0
     */
    public val onAccessKeyChange: (String) -> Unit,

    /**
     * Add Worker Flow Actions - On Connect.
     *
     * Opens Step 1 from the welcome screen.
     *
     * @since 2.2.0
     */
    public val onConnect: () -> Unit,

    /**
     * Add Worker Flow Actions - On Start Demo.
     *
     * Starts the offline demo from the welcome screen.
     *
     * @since 2.2.0
     */
    public val onStartDemo: () -> Unit,

    /**
     * Add Worker Flow Actions - On Scanned Code.
     *
     * Receives the text of the QR code read by Scan QR Code on Step 1, which
     * fills Step 2 or starts the demo when it is a bsl link.
     *
     * @since 2.2.0
     */
    public val onScannedCode: (String) -> Unit,

    /**
     * Add Worker Flow Actions - On Continue.
     *
     * Validates Step 1 and opens Step 2.
     *
     * @since 2.2.0
     */
    public val onContinue: () -> Unit,

    /**
     * Add Worker Flow Actions - On Change Address.
     *
     * Returns from Step 2 to Step 1.
     *
     * @since 2.2.0
     */
    public val onChangeAddress: () -> Unit,

    /**
     * Add Worker Flow Actions - On Go Back.
     *
     * Pops one step, returning false when already on the root screen.
     *
     * @since 2.2.0
     */
    public val onGoBack: () -> Boolean,

    /**
     * Add Worker Flow Actions - On Submit.
     *
     * Checks and saves the Worker from Step 2.
     *
     * @since 2.2.0
     */
    public val onSubmit: () -> Unit,

    /**
     * Add Worker Flow Actions - On Cancel.
     *
     * Closes the flow when opened from Settings; null on first run.
     *
     * @since 2.2.0
     */
    public val onCancel: (() -> Unit)?,
)

/**
 * Add Worker Flow Screen.
 *
 * Shows the step on top of the flow, the welcome screen, Step 1, or Step 2,
 * and routes the system back gesture through the flow first.
 *
 * @param flowState - Flow state.
 * @param actions - Actions.
 *
 * @since 2.2.0
 */
@Composable
public fun AddWorkerFlowScreen(flowState: AddWorkerFlowState, actions: AddWorkerFlowActions) {
    val onCancel = actions.onCancel
    val canHandleBack = flowState.path.isNotEmpty() || onCancel != null

    BackHandler(enabled = canHandleBack) {
        val didGoBack = actions.onGoBack()

        if (!didGoBack && onCancel != null && !flowState.isAddingWorker) {
            onCancel()
        }
    }

    when (flowState.currentStep) {
        AddWorkerStep.Welcome -> {
            AddWorkerWelcomeScreen(actions = actions)
        }

        AddWorkerStep.Access -> {
            AddWorkerAccessScreen(flowState = flowState, actions = actions)
        }

        else -> {
            AddWorkerAddressScreen(flowState = flowState, actions = actions)
        }
    }
}

/**
 * Add Worker Welcome Screen.
 *
 * Introduces the app with the mark, headline, and demo preview rows, with
 * Connect a Worker and Try the Demo pinned at the bottom.
 *
 * @param actions - Actions.
 *
 * @private
 * @since 2.2.0
 */
@Composable
private fun AddWorkerWelcomeScreen(actions: AddWorkerFlowActions) {
    val context = LocalContext.current
    val previewLinks = remember { DemoDeployment.response.links.take(3) }

    BrandGlowBackground {
        FlowPage(
            topBar = {},
            bottomBar = {
                BrandPrimaryButton(onClick = actions.onConnect) {
                    BrandButtonLabel(text = stringResource(R.string.action_connect_worker))
                }

                BrandTonalButton(onClick = actions.onStartDemo) {
                    Icon(
                        modifier = Modifier.size(20.dp),
                        painter = painterResource(R.drawable.ic_play_arrow),
                        contentDescription = null,
                    )

                    Spacer(modifier = Modifier.size(6.dp))

                    BrandButtonLabel(text = stringResource(R.string.action_try_demo))
                }

                TextButton(
                    modifier = Modifier.padding(top = 2.dp),
                    onClick = { ExternalActions.openUrl(context, ProductLinks.APP_ACCESS_GUIDE_URL) },
                ) {
                    Text(
                        text = stringResource(R.string.welcome_app_access_link),
                        color = BrandPalette.accent,
                        fontWeight = FontWeight.Medium,
                        style = MaterialTheme.typography.bodyMedium,
                    )
                }
            },
            isPageBackgroundTransparent = true,
        ) {
            Column(
                modifier = Modifier.fillMaxWidth(),
                verticalArrangement = Arrangement.spacedBy(18.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                BrandMark(size = 76.dp, modifier = Modifier.padding(top = 32.dp))

                Text(
                    modifier = Modifier.semantics { heading() },
                    text = stringResource(R.string.welcome_title),
                    textAlign = TextAlign.Center,
                    fontWeight = FontWeight.Bold,
                    style = MaterialTheme.typography.headlineLarge,
                )

                Text(
                    text = stringResource(R.string.welcome_subtitle),
                    textAlign = TextAlign.Center,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    style = MaterialTheme.typography.bodyLarge,
                )

                Column(
                    modifier = Modifier
                        .padding(top = 8.dp)
                        .clearAndSetSemantics {},
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    for ((previewIndex, previewLink) in previewLinks.withIndex()) {
                        val previewAlpha = if (previewIndex == 2) 0.5f else 1f

                        AddWorkerPreviewRow(link = previewLink, modifier = Modifier.alpha(previewAlpha))
                    }
                }
            }
        }
    }
}

/**
 * Add Worker Address Screen.
 *
 * Step 1 of 2: one large Worker URL field with an "https://" pill, an
 * error under it, and Continue pinned at the bottom with Scan QR Code
 * under it when Google Play services can scan.
 *
 * @param flowState - Flow state.
 * @param actions - Actions.
 *
 * @private
 * @since 2.2.0
 */
@Composable
private fun AddWorkerAddressScreen(flowState: AddWorkerFlowState, actions: AddWorkerFlowActions) {
    val focusRequester = remember { FocusRequester() }
    val addressIssue = flowState.addressIssue
    val borderColor = if (addressIssue == null) Color.Transparent else MaterialTheme.colorScheme.error
    val workerUrlLabel = stringResource(R.string.field_worker_url)
    val context = LocalContext.current
    val canScan = remember { QrCodeScanner.canScan(context) }

    LaunchedEffect(Unit) {
        focusRequester.requestFocus()
    }

    FlowPage(
        topBar = {
            FlowTopBar(flowState = flowState, actions = actions)
        },
        bottomBar = {
            BrandPrimaryButton(onClick = actions.onContinue, enabled = flowState.canContinue) {
                BrandButtonLabel(text = stringResource(R.string.action_continue))
            }

            if (canScan) {
                BrandTonalButton(onClick = { QrCodeScanner.scan(context, actions.onScannedCode) }) {
                    Icon(
                        modifier = Modifier.size(20.dp),
                        painter = painterResource(R.drawable.ic_qr_code_scanner),
                        contentDescription = null,
                    )

                    Spacer(modifier = Modifier.size(6.dp))

                    BrandButtonLabel(text = stringResource(R.string.action_scan_qr_code))
                }
            }

            AppAccessGuideLink()
        },
    ) {
        Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
            BrandPill(text = stringResource(R.string.step_one_of_two))

            StepTitle(text = stringResource(R.string.address_title))

            Text(
                text = stringResource(R.string.address_subtitle),
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                style = MaterialTheme.typography.bodyLarge,
            )

            Row(
                modifier = Modifier
                    .padding(top = 12.dp)
                    .fillMaxWidth()
                    .background(color = BrandSurfaces.cardBackground, shape = RoundedCornerShape(20.dp))
                    .border(width = 1.5.dp, color = borderColor, shape = RoundedCornerShape(20.dp))
                    .padding(16.dp),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                BrandPill(text = stringResource(R.string.address_scheme))

                FlowTextField(
                    modifier = Modifier
                        .weight(1f)
                        .focusRequester(focusRequester)
                        .semantics { contentDescription = workerUrlLabel },
                    value = flowState.deploymentAddress,
                    onValueChange = actions.onDeploymentAddressChange,
                    placeholder = stringResource(R.string.field_worker_url_placeholder),
                    textStyle = MaterialTheme.typography.headlineSmall,
                    keyboardOptions = KeyboardOptions(
                        capitalization = KeyboardCapitalization.None,
                        autoCorrectEnabled = false,
                        keyboardType = KeyboardType.Uri,
                        imeAction = ImeAction.Next,
                    ),
                    keyboardActions = KeyboardActions(
                        onNext = {
                            actions.onContinue()
                        },
                    ),
                )
            }

            if (addressIssue != null) {
                FlowIssueLabel(issue = addressIssue)
            }
        }
    }
}

/**
 * Add Worker Access Screen.
 *
 * Step 2 of 2: the chosen host with Change, the username and access key
 * card, any error, and Add Worker pinned at the bottom.
 *
 * @param flowState - Flow state.
 * @param actions - Actions.
 *
 * @private
 * @since 2.2.0
 */
@Composable
private fun AddWorkerAccessScreen(flowState: AddWorkerFlowState, actions: AddWorkerFlowActions) {
    val focusManager = LocalFocusManager.current
    val usernameFocusRequester = remember { FocusRequester() }
    var isAccessKeyVisible by remember { mutableStateOf(false) }
    val accessIssue = flowState.accessIssue
    val usernameLabel = stringResource(R.string.field_username)
    val accessKeyLabel = stringResource(R.string.field_access_key)
    val submitWorker = {
        if (flowState.canSubmit) {
            focusManager.clearFocus()

            actions.onSubmit()
        }
    }

    LaunchedEffect(Unit) {
        usernameFocusRequester.requestFocus()
    }

    FlowPage(
        topBar = {
            FlowTopBar(flowState = flowState, actions = actions)
        },
        bottomBar = {
            BrandPrimaryButton(onClick = submitWorker, enabled = flowState.canSubmit || flowState.isAddingWorker) {
                if (flowState.isAddingWorker) {
                    CircularProgressIndicator(
                        modifier = Modifier.size(22.dp),
                        color = BrandPalette.ink,
                        strokeWidth = 2.5.dp,
                    )
                } else {
                    BrandButtonLabel(text = stringResource(R.string.action_add_worker))
                }
            }

            AppAccessGuideLink()
        },
    ) {
        Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
            BrandPill(text = stringResource(R.string.step_two_of_two))

            StepTitle(text = stringResource(R.string.access_title))

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(color = BrandSurfaces.cardBackground, shape = RoundedCornerShape(16.dp))
                    .padding(start = 14.dp, end = 4.dp, top = 4.dp, bottom = 4.dp),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Icon(
                    painter = painterResource(R.drawable.ic_public),
                    contentDescription = null,
                    tint = BrandPalette.accent,
                )

                Text(
                    modifier = Modifier.weight(1f),
                    text = flowState.addressHost,
                    fontWeight = FontWeight.Medium,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis,
                    style = MaterialTheme.typography.bodyLarge,
                )

                TextButton(onClick = actions.onChangeAddress, enabled = !flowState.isAddingWorker) {
                    Text(
                        text = stringResource(R.string.action_change),
                        color = BrandPalette.accent,
                        fontWeight = FontWeight.Medium,
                    )
                }
            }

            BrandCard(modifier = Modifier.padding(top = 4.dp)) {
                BrandFieldRow(
                    title = usernameLabel,
                    iconResource = R.drawable.ic_person,
                    field = {
                        FlowTextField(
                            modifier = Modifier
                                .weight(1f)
                                .focusRequester(usernameFocusRequester)
                                .semantics {
                                    contentDescription = usernameLabel
                                    contentType = ContentType.Username
                                },
                            value = flowState.username,
                            onValueChange = actions.onUsernameChange,
                            placeholder = stringResource(R.string.field_username_placeholder),
                            textStyle = MaterialTheme.typography.bodyLarge,
                            keyboardOptions = KeyboardOptions(
                                capitalization = KeyboardCapitalization.None,
                                autoCorrectEnabled = false,
                                keyboardType = KeyboardType.Email,
                                imeAction = ImeAction.Next,
                            ),
                            keyboardActions = KeyboardActions.Default,
                        )
                    },
                )

                HorizontalDivider()

                BrandFieldRow(
                    title = accessKeyLabel,
                    iconResource = R.drawable.ic_key,
                    field = {
                        FlowTextField(
                            modifier = Modifier
                                .weight(1f)
                                .semantics {
                                    contentDescription = accessKeyLabel
                                    contentType = ContentType.Password
                                },
                            value = flowState.accessKey,
                            onValueChange = actions.onAccessKeyChange,
                            placeholder = stringResource(R.string.field_access_key_placeholder),
                            textStyle = MaterialTheme.typography.bodyLarge.copy(fontFamily = FontFamily.Monospace),
                            visualTransformation = if (isAccessKeyVisible) VisualTransformation.None else PasswordVisualTransformation(),
                            keyboardOptions = KeyboardOptions(
                                capitalization = KeyboardCapitalization.None,
                                autoCorrectEnabled = false,
                                keyboardType = KeyboardType.Password,
                                imeAction = ImeAction.Go,
                            ),
                            keyboardActions = KeyboardActions(
                                onGo = {
                                    submitWorker()
                                },
                            ),
                        )
                    },
                    accessory = {
                        val visibilityIcon = if (isAccessKeyVisible) R.drawable.ic_visibility_off else R.drawable.ic_visibility
                        val visibilityLabel = if (isAccessKeyVisible) R.string.action_hide_access_key else R.string.action_show_access_key

                        IconButton(
                            onClick = { isAccessKeyVisible = !isAccessKeyVisible },
                        ) {
                            Icon(
                                painter = painterResource(visibilityIcon),
                                contentDescription = stringResource(visibilityLabel),
                                tint = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                    },
                )
            }

            Text(
                text = stringResource(R.string.access_footer),
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                style = MaterialTheme.typography.bodySmall,
            )

            if (accessIssue != null) {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    FlowIssueLabel(issue = accessIssue)

                    if (flowState.isAddressRelatedIssue) {
                        TextButton(onClick = actions.onChangeAddress) {
                            Text(
                                text = stringResource(R.string.action_change_worker_url),
                                color = BrandPalette.accent,
                                fontWeight = FontWeight.SemiBold,
                            )
                        }
                    }
                }
            }
        }
    }
}

/**
 * Flow Page.
 *
 * Lays out a flow screen: an optional top bar, scrolling content capped at
 * 520dp wide, and actions pinned above the keyboard and system bars.
 *
 * @param topBar - Top bar.
 * @param bottomBar - Bottom bar.
 * @param isPageBackgroundTransparent - Is page background transparent.
 * @param content - Content.
 *
 * @private
 * @since 2.2.0
 */
@Composable
private fun FlowPage(
    topBar: @Composable () -> Unit,
    bottomBar: @Composable ColumnScope.() -> Unit,
    isPageBackgroundTransparent: Boolean = false,
    content: @Composable () -> Unit,
) {
    val pageBackground = BrandSurfaces.pageBackground
    val pageFill = if (isPageBackgroundTransparent) Color.Transparent else pageBackground

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(pageFill)
            .windowInsetsPadding(WindowInsets.safeDrawing),
    ) {
        topBar()

        Box(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth()
                .verticalScroll(rememberScrollState()),
            contentAlignment = Alignment.TopCenter,
        ) {
            Box(
                modifier = Modifier
                    .widthIn(max = MAX_CONTENT_WIDTH)
                    .fillMaxWidth()
                    .padding(start = 24.dp, end = 24.dp, top = 8.dp, bottom = 16.dp),
            ) {
                content()
            }
        }

        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(pageBackground.copy(alpha = 0.94f)),
            contentAlignment = Alignment.TopCenter,
        ) {
            Column(
                modifier = Modifier
                    .widthIn(max = MAX_CONTENT_WIDTH)
                    .fillMaxWidth()
                    .padding(start = 24.dp, end = 24.dp, top = 8.dp, bottom = 12.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                content = bottomBar,
            )
        }
    }
}

/**
 * Flow Top Bar.
 *
 * Shows the back arrow when a step can be popped, or Cancel on Step 1 when
 * the flow was opened from Settings.
 *
 * @param flowState - Flow state.
 * @param actions - Actions.
 *
 * @private
 * @since 2.2.0
 */
@Composable
private fun FlowTopBar(flowState: AddWorkerFlowState, actions: AddWorkerFlowActions) {
    val onCancel = actions.onCancel

    Box(
        modifier = Modifier.fillMaxWidth(),
        contentAlignment = Alignment.Center,
    ) {
        Row(
            modifier = Modifier
                .widthIn(max = MAX_CONTENT_WIDTH)
                .fillMaxWidth()
                .height(56.dp)
                .padding(horizontal = 4.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            if (flowState.path.isNotEmpty()) {
                IconButton(onClick = { actions.onGoBack() }, enabled = !flowState.isAddingWorker) {
                    Icon(
                        painter = painterResource(R.drawable.ic_arrow_back),
                        contentDescription = stringResource(R.string.action_back),
                    )
                }
            } else if (onCancel != null) {
                TextButton(onClick = onCancel, enabled = !flowState.isAddingWorker) {
                    Text(
                        text = stringResource(R.string.action_cancel),
                        color = BrandPalette.accent,
                    )
                }
            }
        }
    }
}

/**
 * Step Title.
 *
 * Sets a step's large bold heading, announced as a heading by TalkBack.
 *
 * @param text - Text.
 *
 * @private
 * @since 2.2.0
 */
@Composable
private fun StepTitle(text: String) {
    Text(
        modifier = Modifier.semantics { heading() },
        text = text,
        fontWeight = FontWeight.Bold,
        style = MaterialTheme.typography.headlineLarge,
    )
}

/**
 * Flow Text Field.
 *
 * Draws a borderless text field with a gray placeholder, for fields that
 * sit inside brand cards instead of outlined boxes.
 *
 * @param modifier - Modifier.
 * @param value - Value.
 * @param onValueChange - On value change.
 * @param placeholder - Placeholder.
 * @param textStyle - Text style.
 * @param keyboardOptions - Keyboard options.
 * @param keyboardActions - Keyboard actions.
 * @param visualTransformation - Visual transformation.
 *
 * @private
 * @since 2.2.0
 */
@Composable
private fun FlowTextField(
    modifier: Modifier,
    value: String,
    onValueChange: (String) -> Unit,
    placeholder: String,
    textStyle: TextStyle,
    keyboardOptions: KeyboardOptions,
    keyboardActions: KeyboardActions,
    visualTransformation: VisualTransformation = VisualTransformation.None,
) {
    val textColor = MaterialTheme.colorScheme.onSurface

    BasicTextField(
        modifier = modifier.heightIn(min = 28.dp),
        value = value,
        onValueChange = onValueChange,
        singleLine = true,
        textStyle = textStyle.copy(color = textColor),
        cursorBrush = SolidColor(BrandPalette.accent),
        keyboardOptions = keyboardOptions,
        keyboardActions = keyboardActions,
        visualTransformation = visualTransformation,
        decorationBox = { innerTextField ->
            Box(contentAlignment = Alignment.CenterStart) {
                if (value.isEmpty()) {
                    Text(
                        text = placeholder,
                        color = MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.6f),
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        style = textStyle,
                    )
                }

                innerTextField()
            }
        },
    )
}

/**
 * Flow Issue Label.
 *
 * Shows a problem in the error color with a warning icon beside it.
 *
 * @param issue - Issue.
 *
 * @private
 * @since 2.2.0
 */
@Composable
private fun FlowIssueLabel(issue: DeploymentIssue) {
    Row(
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        verticalAlignment = Alignment.Top,
    ) {
        Icon(
            modifier = Modifier.size(20.dp),
            painter = painterResource(R.drawable.ic_warning),
            contentDescription = null,
            tint = MaterialTheme.colorScheme.error,
        )

        Text(
            text = deploymentIssueMessage(issue),
            color = MaterialTheme.colorScheme.error,
            style = MaterialTheme.typography.bodyMedium,
        )
    }
}

/**
 * App Access Guide Link.
 *
 * Opens the app access guide from the bottom of Step 1 and Step 2.
 *
 * @private
 * @since 2.2.0
 */
@Composable
private fun AppAccessGuideLink() {
    val context = LocalContext.current

    TextButton(onClick = { ExternalActions.openUrl(context, ProductLinks.APP_ACCESS_GUIDE_URL) }) {
        Icon(
            modifier = Modifier.size(18.dp),
            painter = painterResource(R.drawable.ic_menu_book),
            contentDescription = null,
            tint = BrandPalette.accent,
        )

        Spacer(modifier = Modifier.size(6.dp))

        Text(
            text = stringResource(R.string.action_set_up_app_access),
            color = BrandPalette.accent,
            fontWeight = FontWeight.Medium,
            style = MaterialTheme.typography.bodyMedium,
        )
    }
}

/**
 * Add Worker Preview Row.
 *
 * Draws one decorative demo link on the welcome screen: path, destination,
 * status chip, and copy icon, shortened the same way as the link rows.
 *
 * @param link - Link.
 * @param modifier - Modifier.
 *
 * @private
 * @since 2.2.0
 */
@Composable
private fun AddWorkerPreviewRow(link: DeploymentLink, modifier: Modifier = Modifier) {
    val accent = BrandPalette.accent
    // Same colours as the links list: lime for permanent codes, amber for temporary ones.
    val isPermanent = DeploymentLink.isPermanentRedirect(link.httpResponse)
    val badgeTextColor = if (isPermanent) accent else BrandPalette.amber
    val badgeFillColor = if (isPermanent) BrandPalette.tonalFill else BrandPalette.amberFill

    Row(
        modifier = modifier
            .fillMaxWidth()
            .background(color = BrandSurfaces.cardBackground, shape = RoundedCornerShape(16.dp))
            .padding(horizontal = 14.dp, vertical = 12.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Column(
            modifier = Modifier.weight(1f),
            verticalArrangement = Arrangement.spacedBy(2.dp),
        ) {
            Text(
                text = link.displayTitle,
                fontWeight = FontWeight.SemiBold,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis,
                style = MaterialTheme.typography.bodyMedium,
            )

            Text(
                text = link.displayRedirectUrl,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis,
                style = MaterialTheme.typography.bodySmall,
            )
        }

        Text(
            modifier = Modifier
                .background(color = badgeFillColor, shape = RoundedCornerShape(6.dp))
                .padding(horizontal = 6.dp, vertical = 2.dp),
            text = link.httpResponse.toString(),
            color = badgeTextColor,
            fontFamily = FontFamily.Monospace,
            fontWeight = FontWeight.SemiBold,
            style = MaterialTheme.typography.labelMedium,
        )

        Icon(
            painter = painterResource(R.drawable.ic_content_copy),
            contentDescription = null,
            tint = accent,
        )
    }
}

/**
 * Max Content Width.
 *
 * Caps the flow's content and buttons at 520dp so they stay readable on
 * tablets and wide windows, like the Apple flow.
 *
 * @private
 * @since 2.2.0
 */
private val MAX_CONTENT_WIDTH: Dp = 520.dp
