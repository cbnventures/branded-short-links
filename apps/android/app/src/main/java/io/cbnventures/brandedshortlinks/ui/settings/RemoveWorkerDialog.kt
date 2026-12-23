package io.cbnventures.brandedshortlinks.ui.settings

import androidx.compose.material3.AlertDialog
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.res.stringResource
import io.cbnventures.brandedshortlinks.R
import io.cbnventures.brandedshortlinks.data.DeploymentCredentials

/**
 * Remove Worker Dialog.
 *
 * Asks before a Worker is removed, since removing it deletes its saved
 * access key. Shared by the Settings list and the Worker's page.
 *
 * @param worker - Worker.
 * @param onConfirm - On confirm.
 * @param onDismiss - On dismiss.
 *
 * @since UNRELEASED
 */
@Composable
public fun RemoveWorkerDialog(
    worker: DeploymentCredentials,
    onConfirm: () -> Unit,
    onDismiss: () -> Unit,
) {
    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Text(text = stringResource(R.string.remove_worker_title, worker.deploymentHost))
        },
        text = {
            Text(text = stringResource(R.string.remove_worker_message))
        },
        confirmButton = {
            TextButton(
                onClick = onConfirm,
                colors = ButtonDefaults.textButtonColors(contentColor = MaterialTheme.colorScheme.error),
            ) {
                Text(text = stringResource(R.string.action_remove_worker))
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text(text = stringResource(R.string.action_cancel))
            }
        },
    )
}
