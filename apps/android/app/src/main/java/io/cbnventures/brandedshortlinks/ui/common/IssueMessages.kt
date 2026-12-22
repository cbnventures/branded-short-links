package io.cbnventures.brandedshortlinks.ui.common

import androidx.compose.runtime.Composable
import androidx.compose.ui.res.stringResource
import io.cbnventures.brandedshortlinks.R
import io.cbnventures.brandedshortlinks.data.ConnectionFailure
import io.cbnventures.brandedshortlinks.data.DeploymentIssue

/**
 * Deployment Issue Message.
 *
 * Turns a deployment issue into the sentence shown to the person, worded
 * like the Apple app's error descriptions.
 *
 * @param issue - Issue.
 *
 * @return String
 *
 * @since 2.2.0
 */
@Composable
public fun deploymentIssueMessage(issue: DeploymentIssue): String {
    return when (issue) {
        is DeploymentIssue.MissingDeploymentAddress -> {
            stringResource(R.string.issue_missing_deployment_address)
        }

        is DeploymentIssue.InsecureDeploymentAddress -> {
            stringResource(R.string.issue_insecure_deployment_address)
        }

        is DeploymentIssue.InvalidDeploymentAddress -> {
            stringResource(R.string.issue_invalid_deployment_address)
        }

        is DeploymentIssue.MissingUsername -> {
            stringResource(R.string.issue_missing_username)
        }

        is DeploymentIssue.MissingAccessKey -> {
            stringResource(R.string.issue_missing_access_key)
        }

        is DeploymentIssue.UnrecognizedSetupCode -> {
            stringResource(R.string.issue_unrecognized_setup_code)
        }

        is DeploymentIssue.InvalidCredentials -> {
            stringResource(R.string.issue_invalid_credentials)
        }

        is DeploymentIssue.KeyChanged -> {
            stringResource(R.string.issue_key_changed)
        }

        is DeploymentIssue.AppAccessUnavailable -> {
            stringResource(R.string.issue_app_access_unavailable)
        }

        is DeploymentIssue.Redirected -> {
            stringResource(R.string.issue_redirected, issue.statusCode)
        }

        is DeploymentIssue.UnexpectedStatus -> {
            stringResource(R.string.issue_unexpected_status, issue.statusCode)
        }

        is DeploymentIssue.UnsupportedApiVersion -> {
            stringResource(R.string.issue_unsupported_api_version, issue.apiVersion)
        }

        is DeploymentIssue.ConnectionFailed -> {
            connectionFailureMessage(issue)
        }

        else -> {
            stringResource(R.string.issue_unreadable_response)
        }
    }
}

/**
 * Connection Failure Message.
 *
 * Picks the sentence for a network failure, naming the exception only for
 * the catch-all case.
 *
 * @param issue - Issue.
 *
 * @return String
 *
 * @private
 * @since 2.2.0
 */
@Composable
private fun connectionFailureMessage(issue: DeploymentIssue.ConnectionFailed): String {
    return when (issue.failure) {
        ConnectionFailure.Offline -> {
            stringResource(R.string.issue_offline)
        }

        ConnectionFailure.HostNotFound -> {
            stringResource(R.string.issue_host_not_found)
        }

        ConnectionFailure.CannotConnect -> {
            stringResource(R.string.issue_cannot_connect)
        }

        ConnectionFailure.TimedOut -> {
            stringResource(R.string.issue_timed_out)
        }

        ConnectionFailure.SecureConnectionFailed -> {
            stringResource(R.string.issue_secure_connection_failed)
        }

        else -> {
            stringResource(R.string.issue_connection_other, issue.detail)
        }
    }
}
