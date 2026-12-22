package io.cbnventures.brandedshortlinks.ui.editing

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import io.cbnventures.brandedshortlinks.R
import io.cbnventures.brandedshortlinks.data.DeploymentState
import io.cbnventures.brandedshortlinks.data.EditingIssue
import io.cbnventures.brandedshortlinks.data.EditingPermission
import io.cbnventures.brandedshortlinks.data.EditingSessionId

/**
 * Editing Session Guard.
 *
 * Closes a form when its session ends (another Worker, the demo, a new
 * key), when the purchase is gone, or when a verified answer takes the
 * permission away, such as a Viewer role or Config mode. When only the
 * Worker is out of reach (offline, an outdated Worker, a session that
 * didn't answer), the form stays open with its draft.
 *
 * @param deploymentState - Deployment state.
 * @param sessionId - Session ID.
 * @param isPurchased - Is purchased.
 * @param permission - Permission.
 * @param onClose - On close.
 *
 * @since UNRELEASED
 */
@Composable
public fun EditingSessionGuard(
    deploymentState: DeploymentState,
    sessionId: EditingSessionId,
    isPurchased: Boolean,
    permission: EditingPermission,
    onClose: () -> Unit,
) {
    val allowsEditing = deploymentState.allowsEditing(sessionId, isPurchased, permission)

    LaunchedEffect(allowsEditing) {
        if (!allowsEditing) {
            onClose()
        }
    }
}

/**
 * Editing Unreachable Notice.
 *
 * Shown at the top of an open form while its change can't reach the
 * Worker (offline, a changed key, an outdated Worker, a session or links
 * read that didn't answer). The form keeps its draft and its Save stays
 * off; Try Again reloads the Worker, which turns Save back on once it
 * answers. A changed key needs a new QR code instead, so it has no Try
 * Again.
 *
 * @param deploymentState - Deployment state.
 * @param onRetry - On retry.
 *
 * @since UNRELEASED
 */
@Composable
public fun EditingUnreachableNotice(deploymentState: DeploymentState, onRetry: () -> Unit) {
    val unreachableReason = deploymentState.editingUnreachableReason

    if (unreachableReason == null) {
        return
    }

    Column(
        modifier = Modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        FormIssueText(message = editingUnreachableMessage(unreachableReason))

        if (unreachableReason != EditingIssue.KeyChanged) {
            OutlinedButton(
                modifier = Modifier.align(Alignment.End),
                enabled = !deploymentState.isRefreshing,
                onClick = onRetry,
            ) {
                Text(text = stringResource(R.string.action_try_again))
            }
        }
    }
}
