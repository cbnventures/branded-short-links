package io.cbnventures.brandedshortlinks.ui.upgrade

import androidx.annotation.DrawableRes
import androidx.annotation.StringRes
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.requiredSize
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.relocation.BringIntoViewRequester
import androidx.compose.foundation.relocation.bringIntoViewRequester
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import io.cbnventures.brandedshortlinks.R
import io.cbnventures.brandedshortlinks.billing.DebugFullAppAccessOverride
import io.cbnventures.brandedshortlinks.billing.PurchaseState
import io.cbnventures.brandedshortlinks.debugtools.DebugFullAppAccessSection
import io.cbnventures.brandedshortlinks.helpers.ExternalActions
import io.cbnventures.brandedshortlinks.helpers.ProductLinks
import io.cbnventures.brandedshortlinks.ui.common.BrandButtonLabel
import io.cbnventures.brandedshortlinks.ui.common.BrandPalette
import io.cbnventures.brandedshortlinks.ui.common.BrandSurfaces
import io.cbnventures.brandedshortlinks.ui.editing.purchaseIssueMessage
import kotlinx.coroutines.launch

/**
 * Full App Access Screen.
 *
 * The full-screen destination opened from the Settings card: a top bar
 * with a back arrow, what Full App Access includes, and a docked bottom
 * panel with Buy, Restore Purchase, and the legal links. The upgrade area
 * keeps the fixed brand lime even when dynamic color is on.
 *
 * @param purchaseState - Purchase state.
 * @param databaseModeHint - The "Editing Needs Database Mode" note, or null.
 * @param onBuy - On buy.
 * @param onRestore - On restore.
 * @param onBack - On back.
 *
 * @since 2.3.0
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun FullAppAccessScreen(
    purchaseState: PurchaseState,
    databaseModeHint: DatabaseModeHint?,
    onBuy: () -> Unit,
    onRestore: () -> Unit,
    onBack: () -> Unit,
    onDebugOverride: (DebugFullAppAccessOverride) -> Unit = {},
    showBackButton: Boolean = true,
) {
    val uiState = FullAppAccessUiState.from(purchaseState)
    val databaseModeHintRequester = remember { BringIntoViewRequester() }

    Scaffold(
        topBar = {
            TopAppBar(
                title = {},
                navigationIcon = {
                    if (showBackButton) {
                        IconButton(onClick = onBack) {
                            Icon(
                                painter = painterResource(R.drawable.ic_arrow_back),
                                contentDescription = stringResource(R.string.action_back),
                            )
                        }
                    }
                },
            )
        },
        bottomBar = {
            Surface(color = MaterialTheme.colorScheme.surfaceContainer, tonalElevation = 2.dp) {
                Box(modifier = Modifier.fillMaxWidth(), contentAlignment = Alignment.TopCenter) {
                    FullAppAccessActions(
                        modifier = Modifier
                            .widthIn(max = 600.dp)
                            .fillMaxWidth()
                            .navigationBarsPadding()
                            .padding(horizontal = 24.dp, vertical = 16.dp),
                        uiState = uiState,
                        onBuy = onBuy,
                        onRestore = onRestore,
                        databaseModeHint = databaseModeHint,
                        databaseModeHintRequester = databaseModeHintRequester,
                    )
                }
            }
        },
    ) { innerPadding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding),
            contentAlignment = Alignment.TopCenter,
        ) {
            Column(
                modifier = Modifier
                    .widthIn(max = 600.dp)
                    .fillMaxWidth()
                    .verticalScroll(rememberScrollState())
                    .padding(horizontal = 16.dp, vertical = 8.dp),
            ) {
                FullAppAccessContent(
                    modifier = Modifier.fillMaxWidth(),
                    uiState = uiState,
                    databaseModeHint = databaseModeHint,
                    databaseModeHintRequester = databaseModeHintRequester,
                )

                DebugFullAppAccessSection(
                    override = purchaseState.debugOverride,
                    onSelect = onDebugOverride,
                )
            }
        }
    }
}

/**
 * Full App Access Settings Card.
 *
 * The lime card at the top of Settings, in every mode: the round icon, the
 * title and summary, and Google Play's price or "Unlocked", with "One-time
 * purchase for all your Workers." under it until editing is unlocked.
 *
 * @param purchaseState - Purchase state.
 * @param onClick - On click.
 *
 * @since 2.3.0
 */
@Composable
public fun FullAppAccessSettingsCard(purchaseState: PurchaseState, onClick: () -> Unit) {
    val uiState = FullAppAccessUiState.from(purchaseState)

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 8.dp),
    ) {
        FullAppAccessSettingsCardRow(uiState = uiState, onClick = onClick)

        if (uiState.showsSettingsFooter) {
            Text(
                modifier = Modifier.padding(start = 16.dp, end = 16.dp, top = 8.dp),
                text = stringResource(R.string.full_app_access_settings_footer),
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                style = MaterialTheme.typography.bodySmall,
            )
        }
    }
}

/**
 * Full App Access Settings Card Row.
 *
 * The tappable lime card itself: the round icon, the title and summary,
 * and Google Play's price or "Unlocked".
 *
 * @param uiState - UI state.
 * @param onClick - On click.
 *
 * @private
 * @since 2.3.0
 */
@Composable
private fun FullAppAccessSettingsCardRow(uiState: FullAppAccessUiState, onClick: () -> Unit) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(24.dp))
            .background(BrandPalette.lime.copy(alpha = 0.22f))
            .clickable(role = Role.Button, onClick = onClick)
            .padding(16.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        RoundAppIcon(size = 48.dp, isUnlocked = false)

        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = stringResource(R.string.full_app_access_title),
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.SemiBold,
            )

            Text(
                text = stringResource(if (uiState.status == FullAppAccessStatus.Unlocked) R.string.full_app_access_settings_summary_unlocked else R.string.full_app_access_settings_summary),
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }

        when (val badge = uiState.settingsBadge) {
            is SettingsBadge.Price -> {
                Text(
                    modifier = Modifier
                        .background(MaterialTheme.colorScheme.surfaceContainerLowest, RoundedCornerShape(8.dp))
                        .padding(horizontal = 10.dp, vertical = 6.dp),
                    text = badge.formattedPrice,
                    style = MaterialTheme.typography.labelLarge,
                    fontWeight = FontWeight.SemiBold,
                )
            }

            SettingsBadge.Unlocked -> {
                UnlockedChip()
            }

            SettingsBadge.None -> {
                // The price is still loading.
            }
        }
    }
}

/**
 * Full App Access Content.
 *
 * The round icon, title, chip and description, one pending or error card,
 * the Includes and "Always free" sections. Shared by the full screen and
 * the bottom sheet that locked actions open.
 *
 * @param uiState - UI state.
 * @param modifier - Modifier.
 * @param databaseModeHint - The "Editing Needs Database Mode" note, or null.
 * @param databaseModeHintRequester - Scrolls the note into view, or null.
 *
 * @since 2.3.0
 */
@Composable
public fun FullAppAccessContent(
    uiState: FullAppAccessUiState,
    modifier: Modifier = Modifier,
    databaseModeHint: DatabaseModeHint? = null,
    databaseModeHintRequester: BringIntoViewRequester? = null,
) {
    val isUnlocked = uiState.status == FullAppAccessStatus.Unlocked

    Column(
        modifier = modifier,
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        Column(
            modifier = Modifier.fillMaxWidth(),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            RoundAppIcon(size = 96.dp, isUnlocked = isUnlocked)

            Text(
                modifier = Modifier.semantics { heading() },
                text = stringResource(R.string.full_app_access_title),
                style = MaterialTheme.typography.headlineMedium,
                textAlign = TextAlign.Center,
            )

            if (isUnlocked) {
                UnlockedChip()
            } else {
                Text(
                    modifier = Modifier
                        .border(BorderStroke(1.dp, MaterialTheme.colorScheme.outline), RoundedCornerShape(8.dp))
                        .padding(horizontal = 12.dp, vertical = 6.dp),
                    text = stringResource(R.string.full_app_access_chip),
                    style = MaterialTheme.typography.labelLarge,
                    textAlign = TextAlign.Center,
                )
            }

            Text(
                text = stringResource(if (isUnlocked) R.string.full_app_access_unlocked_message else R.string.full_app_access_description),
                style = MaterialTheme.typography.bodyLarge,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                textAlign = TextAlign.Center,
            )
        }

        val notice = uiState.notice

        if (notice != null) {
            NoticeCard(notice = notice)
        }

        if (databaseModeHint != null) {
            DatabaseModeHintCard(
                hint = databaseModeHint,
                modifier = if (databaseModeHintRequester != null) Modifier.bringIntoViewRequester(databaseModeHintRequester) else Modifier,
            )
        }

        Text(
            modifier = Modifier
                .padding(start = 16.dp, top = 4.dp)
                .semantics { heading() },
            text = stringResource(R.string.full_app_access_includes),
            color = BrandPalette.accent,
            style = MaterialTheme.typography.labelLarge,
            fontWeight = FontWeight.SemiBold,
        )

        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(20.dp))
                .background(MaterialTheme.colorScheme.surfaceContainerLow)
                .padding(vertical = 4.dp),
        ) {
            for (feature in FullAppAccessFeature.entries) {
                FeatureRow(feature = feature, isUnlocked = isUnlocked)
            }
        }

        if (!isUnlocked) {
            Text(
                modifier = Modifier
                    .padding(start = 16.dp, top = 4.dp)
                    .semantics { heading() },
                text = stringResource(R.string.full_app_access_always_free),
                color = BrandPalette.accent,
                style = MaterialTheme.typography.labelLarge,
                fontWeight = FontWeight.SemiBold,
            )

            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(20.dp))
                    .background(MaterialTheme.colorScheme.surfaceContainerLow)
                    .padding(vertical = 4.dp),
            ) {
                AlwaysFreeRow(iconResource = R.drawable.ic_visibility, titleResource = R.string.full_app_access_free_viewing)
                AlwaysFreeRow(iconResource = R.drawable.ic_terminal, titleResource = R.string.full_app_access_free_cli)
                AlwaysFreeRow(iconResource = R.drawable.ic_play_circle, titleResource = R.string.full_app_access_free_demo)
            }
        }
    }
}

/**
 * Full App Access Actions.
 *
 * Buy with Google Play's price, an outlined Restore Purchase 12dp below,
 * then Terms of Use and Privacy Policy. Once unlocked, only the legal links
 * stay. On a Config-mode Worker, a short reminder sits above Buy and
 * scrolls to the note, so it's seen before buying even below the fold.
 *
 * @param uiState - UI state.
 * @param onBuy - On buy.
 * @param onRestore - On restore.
 * @param modifier - Modifier.
 * @param databaseModeHint - The "Editing Needs Database Mode" note, or null.
 * @param databaseModeHintRequester - Scrolls the note into view, or null.
 *
 * @since 2.3.0
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
public fun FullAppAccessActions(
    uiState: FullAppAccessUiState,
    onBuy: () -> Unit,
    onRestore: () -> Unit,
    modifier: Modifier = Modifier,
    databaseModeHint: DatabaseModeHint? = null,
    databaseModeHintRequester: BringIntoViewRequester? = null,
) {
    val context = LocalContext.current
    val coroutineScope = rememberCoroutineScope()
    val isDarkPage = MaterialTheme.colorScheme.background.luminance() < 0.5f
    val formattedPrice = uiState.formattedPrice
    var isRestoring by rememberSaveable { mutableStateOf(false) }
    val isBuying = uiState.isBusy && !isRestoring

    Column(
        modifier = modifier,
        verticalArrangement = Arrangement.spacedBy(12.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        if (databaseModeHint == DatabaseModeHint.BeforePurchase) {
            TextButton(
                onClick = {
                    if (databaseModeHintRequester != null) {
                        coroutineScope.launch { databaseModeHintRequester.bringIntoView() }
                    }
                },
                colors = ButtonDefaults.textButtonColors(contentColor = BrandPalette.amber),
            ) {
                Icon(
                    modifier = Modifier.size(18.dp),
                    painter = painterResource(R.drawable.ic_database),
                    contentDescription = null,
                )

                Text(
                    modifier = Modifier.padding(start = 8.dp),
                    text = stringResource(R.string.database_mode_hint_purchase_reminder),
                    fontWeight = FontWeight.SemiBold,
                    textAlign = TextAlign.Center,
                )
            }
        }

        if (uiState.showsPurchaseButtons) {
            Button(
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(min = 52.dp),
                enabled = uiState.isBuyEnabled,
                onClick = {
                    isRestoring = false

                    onBuy()
                },
                colors = ButtonDefaults.buttonColors(
                    containerColor = BrandPalette.accent,
                    contentColor = if (isDarkPage) BrandPalette.ink else Color.White,
                ),
            ) {
                if (isBuying) {
                    CircularProgressIndicator(modifier = Modifier.size(18.dp), strokeWidth = 2.dp)
                } else if (formattedPrice != null) {
                    BrandButtonLabel(text = stringResource(R.string.action_buy_for, formattedPrice))
                } else {
                    BrandButtonLabel(text = stringResource(R.string.action_buy))
                }
            }

            OutlinedButton(
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(min = 52.dp),
                enabled = uiState.isRestoreEnabled,
                onClick = {
                    isRestoring = true

                    onRestore()
                },
                colors = ButtonDefaults.outlinedButtonColors(contentColor = BrandPalette.accent),
            ) {
                if (uiState.isBusy && isRestoring) {
                    CircularProgressIndicator(modifier = Modifier.size(18.dp), strokeWidth = 2.dp)
                } else {
                    BrandButtonLabel(text = stringResource(R.string.action_restore_purchase))
                }
            }
        }

        FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally)) {
            TextButton(
                onClick = { ExternalActions.openUrl(context, ProductLinks.TERMS_OF_USE_URL) },
                colors = ButtonDefaults.textButtonColors(contentColor = BrandPalette.accent),
            ) {
                Text(text = stringResource(R.string.settings_terms_of_use))
            }

            TextButton(
                onClick = { ExternalActions.openUrl(context, ProductLinks.PRIVACY_POLICY_URL) },
                colors = ButtonDefaults.textButtonColors(contentColor = BrandPalette.accent),
            ) {
                Text(text = stringResource(R.string.settings_privacy_policy))
            }
        }
    }
}

/**
 * Round App Icon.
 *
 * The launcher artwork in a circle, with a check badge once unlocked.
 * Decorative, so TalkBack skips it.
 *
 * @param size - Size.
 * @param isUnlocked - Is unlocked.
 *
 * @private
 * @since 2.3.0
 */
@Composable
private fun RoundAppIcon(size: Dp, isUnlocked: Boolean) {
    Box(modifier = Modifier.clearAndSetSemantics {}) {
        Box(
            modifier = Modifier
                .size(size)
                .clip(CircleShape)
                .background(BrandPalette.lime),
            contentAlignment = Alignment.Center,
        ) {
            Image(
                modifier = Modifier.fillMaxSize(),
                painter = painterResource(R.drawable.ic_launcher_background),
                contentDescription = null,
                contentScale = ContentScale.Crop,
            )

            Image(
                modifier = Modifier.requiredSize(size * ICON_ARTWORK_SCALE),
                painter = painterResource(R.drawable.ic_launcher_foreground),
                contentDescription = null,
            )
        }

        if (isUnlocked) {
            Icon(
                modifier = Modifier
                    .align(Alignment.BottomEnd)
                    .offset(x = 4.dp, y = 4.dp)
                    .size(size / 3)
                    .background(BrandSurfaces.pageBackground, CircleShape)
                    .padding(2.dp),
                painter = painterResource(R.drawable.ic_check_circle),
                contentDescription = null,
                tint = BrandPalette.accent,
            )
        }
    }
}

/**
 * Unlocked Chip.
 *
 * The lime "Unlocked" chip with a check.
 *
 * @private
 * @since 2.3.0
 */
@Composable
private fun UnlockedChip() {
    Row(
        modifier = Modifier
            .background(BrandPalette.tonalFill, RoundedCornerShape(8.dp))
            .padding(horizontal = 12.dp, vertical = 6.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(6.dp),
    ) {
        Icon(
            modifier = Modifier.size(18.dp),
            painter = painterResource(R.drawable.ic_check),
            contentDescription = null,
            tint = BrandPalette.accent,
        )

        Text(
            text = stringResource(R.string.full_app_access_unlocked),
            color = BrandPalette.accent,
            style = MaterialTheme.typography.labelLarge,
            fontWeight = FontWeight.SemiBold,
        )
    }
}

/**
 * Notice Card.
 *
 * The amber pending card or the red error card.
 *
 * @param notice - Notice.
 *
 * @private
 * @since 2.3.0
 */
@Composable
private fun NoticeCard(notice: FullAppAccessNotice) {
    val isPending = notice is FullAppAccessNotice.Pending
    val tint = if (isPending) BrandPalette.amber else MaterialTheme.colorScheme.error
    val fill = if (isPending) BrandPalette.amberFill else MaterialTheme.colorScheme.error.copy(alpha = 0.12f)

    Row(
        modifier = Modifier
            .fillMaxWidth()
            .semantics(mergeDescendants = true) { liveRegion = LiveRegionMode.Polite }
            .background(fill, RoundedCornerShape(16.dp))
            .padding(16.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Icon(
            painter = painterResource(if (isPending) R.drawable.ic_schedule else R.drawable.ic_warning),
            contentDescription = null,
            tint = tint,
        )

        Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
            when (notice) {
                FullAppAccessNotice.Pending -> {
                    Text(
                        text = stringResource(R.string.purchase_pending),
                        color = tint,
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.SemiBold,
                    )

                    Text(
                        text = stringResource(R.string.full_app_access_pending_message),
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        style = MaterialTheme.typography.bodyMedium,
                    )
                }

                is FullAppAccessNotice.Error -> {
                    Text(
                        text = purchaseIssueMessage(notice.issue),
                        color = tint,
                        style = MaterialTheme.typography.bodyMedium,
                    )
                }
            }
        }
    }
}

/**
 * Feature Row.
 *
 * A feature's Material icon in a light lime circle, its name and detail,
 * and a check once unlocked.
 *
 * @param feature - Feature.
 * @param isUnlocked - Is unlocked.
 *
 * @private
 * @since 2.3.0
 */
@Composable
private fun FeatureRow(feature: FullAppAccessFeature, isUnlocked: Boolean) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        Box(
            modifier = Modifier
                .size(40.dp)
                .background(BrandPalette.tonalFill, CircleShape),
            contentAlignment = Alignment.Center,
        ) {
            Icon(
                painter = painterResource(feature.iconResource),
                contentDescription = null,
                tint = BrandPalette.accent,
            )
        }

        Column(modifier = Modifier.weight(1f)) {
            Text(text = stringResource(feature.titleResource), style = MaterialTheme.typography.bodyLarge)

            Text(
                text = stringResource(feature.detailResource),
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                style = MaterialTheme.typography.bodyMedium,
            )
        }

        if (isUnlocked) {
            Spacer(modifier = Modifier.width(4.dp))

            Icon(
                painter = painterResource(R.drawable.ic_check_circle),
                contentDescription = stringResource(R.string.full_app_access_unlocked),
                tint = BrandPalette.accent,
            )
        }
    }
}

/**
 * Always Free Row.
 *
 * One thing that stays free, laid out like the Includes rows.
 *
 * @param iconResource - Icon resource.
 * @param titleResource - Title resource.
 *
 * @private
 * @since 2.3.0
 */
@Composable
private fun AlwaysFreeRow(@DrawableRes iconResource: Int, @StringRes titleResource: Int) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        Box(
            modifier = Modifier
                .size(40.dp)
                .background(MaterialTheme.colorScheme.surfaceContainerHighest, CircleShape),
            contentAlignment = Alignment.Center,
        ) {
            Icon(
                painter = painterResource(iconResource),
                contentDescription = null,
                tint = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }

        Text(
            modifier = Modifier.weight(1f),
            text = stringResource(titleResource),
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            style = MaterialTheme.typography.bodyLarge,
        )
    }
}

/**
 * Icon Artwork Scale.
 *
 * Scales the adaptive-icon foreground so the mark fills the circle like
 * the launcher icon.
 *
 * @private
 * @since 2.3.0
 */
private const val ICON_ARTWORK_SCALE: Float = 1.5f
