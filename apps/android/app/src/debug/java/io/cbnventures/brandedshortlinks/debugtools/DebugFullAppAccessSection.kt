package io.cbnventures.brandedshortlinks.debugtools

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SegmentedButton
import androidx.compose.material3.SegmentedButtonDefaults
import androidx.compose.material3.SingleChoiceSegmentedButtonRow
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import io.cbnventures.brandedshortlinks.billing.DebugFullAppAccessOverride
import io.cbnventures.brandedshortlinks.ui.common.BrandPalette

/**
 * Debug Full App Access Section.
 *
 * Debug-only developer override at the bottom of Full App Access: Real,
 * Locked or Unlocked, the same as the iPhone's. The release source set has
 * an empty stand-in, so it never ships.
 *
 * @param override - Override.
 * @param onSelect - On select.
 *
 * @since UNRELEASED
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun DebugFullAppAccessSection(override: DebugFullAppAccessOverride, onSelect: (DebugFullAppAccessOverride) -> Unit) {
    val options = DebugFullAppAccessOverride.entries

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(top = 16.dp, bottom = 16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        Text(
            modifier = Modifier
                .padding(start = 16.dp, top = 4.dp)
                .semantics { heading() },
            text = "Debug",
            color = BrandPalette.accent,
            style = MaterialTheme.typography.labelLarge,
            fontWeight = FontWeight.SemiBold,
        )

        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(20.dp))
                .background(MaterialTheme.colorScheme.surfaceContainerLow)
                .padding(horizontal = 16.dp, vertical = 14.dp),
        ) {
            Text(
                text = "Debug: Full App Access",
                style = MaterialTheme.typography.bodyLarge,
            )

            Text(
                text = "Play",
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )

            SingleChoiceSegmentedButtonRow(modifier = Modifier.fillMaxWidth().padding(top = 12.dp)) {
                options.forEachIndexed { index, option ->
                    SegmentedButton(
                        selected = option == override,
                        onClick = { onSelect(option) },
                        shape = SegmentedButtonDefaults.itemShape(index = index, count = options.size),
                    ) {
                        Text(text = option.label)
                    }
                }
            }
        }
    }
}
