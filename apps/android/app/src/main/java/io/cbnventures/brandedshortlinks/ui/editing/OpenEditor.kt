package io.cbnventures.brandedshortlinks.ui.editing

import androidx.activity.compose.LocalActivity
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.SideEffect
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

/**
 * Open Editor.
 *
 * Which full-screen form is open and what was typed in it, kept in memory on
 * the view model so a configuration change keeps both, and nothing typed is
 * written to saved instance state.
 *
 * @since 2.3.0
 */
public class OpenEditor<Target, Draft> {
    /**
     * Open Editor - Mutable Target.
     *
     * @private
     * @since 2.3.0
     */
    private val mutableTarget: MutableStateFlow<Target?> = MutableStateFlow(null)

    /**
     * Open Editor - Target.
     *
     * What the open form edits, or null when no form is open.
     *
     * @since 2.3.0
     */
    public val target: StateFlow<Target?> = this.mutableTarget.asStateFlow()

    /**
     * Open Editor - Kept Draft.
     *
     * What was typed in the open form, or null until something is kept.
     *
     * @since 2.3.0
     */
    public var keptDraft: Draft? = null
        private set

    /**
     * Open Editor - Has Tried Saving.
     *
     * Whether Save was tapped in the open form, so its field errors keep
     * showing after a configuration change.
     *
     * @since 2.3.0
     */
    public var hasTriedSaving: Boolean = false
        private set

    /**
     * Open Editor - Open.
     *
     * Opens a form with nothing typed yet, so a draft from an earlier form
     * never carries over. Opening the form that is already open changes
     * nothing, so what was typed in it stays.
     *
     * @param target - Target.
     *
     * @since 2.3.0
     */
    public fun open(target: Target) {
        if (this.mutableTarget.value == target) {
            return
        }

        this.keptDraft = null
        this.hasTriedSaving = false
        this.mutableTarget.value = target
    }

    /**
     * Open Editor - Keep.
     *
     * Keeps what was typed in the open form and whether Save was tapped; with
     * no form open, there is nothing to keep.
     *
     * @param draft - Draft.
     * @param hasTriedSaving - Has tried saving.
     *
     * @since 2.3.0
     */
    public fun keep(draft: Draft, hasTriedSaving: Boolean) {
        if (this.mutableTarget.value == null) {
            return
        }

        this.keptDraft = draft
        this.hasTriedSaving = hasTriedSaving
    }

    /**
     * Open Editor - Close.
     *
     * Closes the form and drops what was typed in it.
     *
     * @since 2.3.0
     */
    public fun close() {
        this.mutableTarget.value = null
        this.keptDraft = null
        this.hasTriedSaving = false
    }

    /**
     * Open Editor - Leave.
     *
     * Closes the form once it leaves the screen for good, such as when its
     * screen closes behind it. A configuration change brings the form back,
     * so the form and its draft stay.
     *
     * @param isChangingConfigurations - Is changing configurations.
     *
     * @since 2.3.0
     */
    public fun leave(isChangingConfigurations: Boolean) {
        if (isChangingConfigurations) {
            return
        }

        this.close()
    }
}

/**
 * Open Editor Keeper.
 *
 * Keeps the open form's draft and whether Save was tapped on the view model
 * after each change, and closes the form once it leaves the screen for good,
 * so only a configuration change lets its draft outlive it.
 *
 * @param editor - Editor.
 * @param draft - Draft.
 * @param hasTriedSaving - Has tried saving.
 *
 * @since 2.3.0
 */
@Composable
public fun <Target, Draft> OpenEditorKeeper(editor: OpenEditor<Target, Draft>, draft: Draft, hasTriedSaving: Boolean) {
    val activity = LocalActivity.current

    SideEffect {
        editor.keep(draft = draft, hasTriedSaving = hasTriedSaving)
    }

    DisposableEffect(editor) {
        onDispose {
            val isChangingConfigurations = activity != null && activity.isChangingConfigurations

            editor.leave(isChangingConfigurations = isChangingConfigurations)
        }
    }
}
