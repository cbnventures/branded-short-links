package io.cbnventures.brandedshortlinks.ui

import androidx.compose.runtime.Composable
import androidx.compose.ui.platform.LocalConfiguration

/**
 * Adaptive Width Class.
 *
 * Groups window widths into Compact phones, Medium portrait tablets, Expanded
 * landscape tablets, and Large displays.
 *
 * @since 2.3.1
 */
public enum class AdaptiveWidthClass {
    Compact,
    Medium,
    Expanded,
    Large,
}

/**
 * Adaptive Layout Spec.
 *
 * Pure-Kotlin layout decisions derived from the current window width in dp.
 *
 * @param widthClass - Width class.
 * @param usesTwoPaneLinks - Uses two-pane Links and Detail layout.
 * @param supportsCollapsibleListPane - Supports collapsing the Links list pane.
 * @param usesTwoPaneSettings - Uses two-pane Settings layout.
 * @param usesModalEditorDialog - Uses centered modal editor dialogs instead of full-screen forms.
 * @param usesAnchoredWorkerMenu - Uses an anchored Workers dropdown menu instead of a bottom sheet.
 * @param linksListPaneWidthDp - Preferred width of the Links list pane in dp, or 0 for single-pane.
 * @param settingsListPaneWidthDp - Preferred width of the Settings list pane in dp, or 0 for single-pane.
 * @param editorDialogMaxWidthDp - Maximum width of modal editor dialogs in dp.
 * @param detailMaxContentWidthDp - Maximum width of Link Detail content cards in dp.
 * @param settingsContentMaxWidthDp - Maximum width of Settings and admin content cards in dp.
 *
 * @since 2.3.1
 */
public data class AdaptiveLayoutSpec(
    public val widthClass: AdaptiveWidthClass,
    public val usesTwoPaneLinks: Boolean,
    public val supportsCollapsibleListPane: Boolean,
    public val usesTwoPaneSettings: Boolean,
    public val usesModalEditorDialog: Boolean,
    public val usesAnchoredWorkerMenu: Boolean,
    public val linksListPaneWidthDp: Int,
    public val settingsListPaneWidthDp: Int,
    public val editorDialogMaxWidthDp: Int,
    public val detailMaxContentWidthDp: Int,
    public val settingsContentMaxWidthDp: Int,
) {
    public companion object {
        /**
         * Adaptive Layout Spec - From Width Dp.
         *
         * Computes the layout rules for the given window width in dp.
         *
         * @param widthDp - Width dp.
         *
         * @return AdaptiveLayoutSpec
         *
         * @since 2.3.1
         */
        public fun fromWidthDp(widthDp: Int): AdaptiveLayoutSpec {
            return when {
                widthDp < 600 -> {
                    AdaptiveLayoutSpec(
                        widthClass = AdaptiveWidthClass.Compact,
                        usesTwoPaneLinks = false,
                        supportsCollapsibleListPane = false,
                        usesTwoPaneSettings = false,
                        usesModalEditorDialog = false,
                        usesAnchoredWorkerMenu = false,
                        linksListPaneWidthDp = 0,
                        settingsListPaneWidthDp = 0,
                        editorDialogMaxWidthDp = 560,
                        detailMaxContentWidthDp = 640,
                        settingsContentMaxWidthDp = 640,
                    )
                }

                widthDp < 840 -> {
                    AdaptiveLayoutSpec(
                        widthClass = AdaptiveWidthClass.Medium,
                        usesTwoPaneLinks = true,
                        supportsCollapsibleListPane = true,
                        usesTwoPaneSettings = false,
                        usesModalEditorDialog = true,
                        usesAnchoredWorkerMenu = true,
                        linksListPaneWidthDp = if (widthDp >= 720) 360 else 320,
                        settingsListPaneWidthDp = 0,
                        editorDialogMaxWidthDp = 560,
                        detailMaxContentWidthDp = 640,
                        settingsContentMaxWidthDp = 640,
                    )
                }

                widthDp < 1200 -> {
                    AdaptiveLayoutSpec(
                        widthClass = AdaptiveWidthClass.Expanded,
                        usesTwoPaneLinks = true,
                        supportsCollapsibleListPane = true,
                        usesTwoPaneSettings = true,
                        usesModalEditorDialog = true,
                        usesAnchoredWorkerMenu = true,
                        linksListPaneWidthDp = 380,
                        settingsListPaneWidthDp = 380,
                        editorDialogMaxWidthDp = 560,
                        detailMaxContentWidthDp = 560,
                        settingsContentMaxWidthDp = 640,
                    )
                }

                else -> {
                    AdaptiveLayoutSpec(
                        widthClass = AdaptiveWidthClass.Large,
                        usesTwoPaneLinks = true,
                        supportsCollapsibleListPane = true,
                        usesTwoPaneSettings = true,
                        usesModalEditorDialog = true,
                        usesAnchoredWorkerMenu = true,
                        linksListPaneWidthDp = 400,
                        settingsListPaneWidthDp = 400,
                        editorDialogMaxWidthDp = 560,
                        detailMaxContentWidthDp = 560,
                        settingsContentMaxWidthDp = 640,
                    )
                }
            }
        }
    }
}

/**
 * Remember Adaptive Layout Spec.
 *
 * Reads the current window width from configuration and returns its adaptive
 * layout specification.
 *
 * @return AdaptiveLayoutSpec
 *
 * @since 2.3.1
 */
@Composable
public fun rememberAdaptiveLayoutSpec(): AdaptiveLayoutSpec {
    val screenWidthDp = LocalConfiguration.current.screenWidthDp

    return AdaptiveLayoutSpec.fromWidthDp(screenWidthDp)
}
