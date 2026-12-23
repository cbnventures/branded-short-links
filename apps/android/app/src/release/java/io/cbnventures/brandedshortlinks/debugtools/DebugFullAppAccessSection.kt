package io.cbnventures.brandedshortlinks.debugtools

import androidx.compose.runtime.Composable
import io.cbnventures.brandedshortlinks.billing.DebugFullAppAccessOverride

/**
 * Debug Full App Access Section.
 *
 * Release stand-in for the debug-only developer override: it shows nothing.
 *
 * @param override - Override.
 * @param onSelect - On select.
 *
 * @since UNRELEASED
 */
@Suppress("UNUSED_PARAMETER")
@Composable
public fun DebugFullAppAccessSection(override: DebugFullAppAccessOverride, onSelect: (DebugFullAppAccessOverride) -> Unit) {
}
