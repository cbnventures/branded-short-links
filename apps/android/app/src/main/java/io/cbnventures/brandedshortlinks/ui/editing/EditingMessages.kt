package io.cbnventures.brandedshortlinks.ui.editing

import android.text.format.DateFormat
import androidx.compose.runtime.Composable
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import io.cbnventures.brandedshortlinks.R
import io.cbnventures.brandedshortlinks.billing.PurchaseIssue
import io.cbnventures.brandedshortlinks.data.DeploymentIssue
import io.cbnventures.brandedshortlinks.data.DeploymentRole
import io.cbnventures.brandedshortlinks.data.EditedItem
import io.cbnventures.brandedshortlinks.data.EditingIssue
import io.cbnventures.brandedshortlinks.data.LinkFieldIssue
import io.cbnventures.brandedshortlinks.data.TrackerFieldIssue
import io.cbnventures.brandedshortlinks.ui.common.deploymentIssueMessage
import java.util.Date

/**
 * Editing Issue Message.
 *
 * Turns an editing issue into the sentence shown in a form, a warning card
 * or an alert, worded like the Apple app.
 *
 * @param issue - Issue.
 *
 * @return String
 *
 * @since UNRELEASED
 */
@Composable
public fun editingIssueMessage(issue: EditingIssue): String {
    return when (issue) {
        is EditingIssue.Conflict -> {
            stringResource(if (issue.item == EditedItem.Tracker) R.string.issue_tracker_conflict else R.string.issue_link_conflict)
        }

        is EditingIssue.Removed -> {
            stringResource(if (issue.item == EditedItem.Tracker) R.string.issue_tracker_removed else R.string.issue_link_removed)
        }

        is EditingIssue.WritesPaused -> {
            stringResource(if (issue.reason == "disable") R.string.issue_writes_paused_config else R.string.issue_writes_paused_restore)
        }

        is EditingIssue.DailyLimit -> {
            val resetTime = DateFormat.getTimeFormat(LocalContext.current).format(Date(issue.resetsAtMillis))

            stringResource(R.string.issue_daily_limit, resetTime)
        }

        is EditingIssue.ForbiddenRole -> {
            stringResource(R.string.issue_forbidden_role)
        }

        is EditingIssue.Locked -> {
            stringResource(R.string.issue_locked)
        }

        is EditingIssue.LastAdmin -> {
            stringResource(R.string.issue_last_admin)
        }

        is EditingIssue.ShortcodeTaken -> {
            stringResource(R.string.issue_shortcode_taken)
        }

        is EditingIssue.NameTaken -> {
            stringResource(if (issue.item == EditedItem.AccessToken) R.string.issue_token_name_taken else R.string.issue_tracker_name_taken, issue.name)
        }

        is EditingIssue.ReservedShortcode -> {
            stringResource(R.string.issue_reserved_shortcode)
        }

        is EditingIssue.InvalidRequest -> {
            stringResource(R.string.issue_invalid_request)
        }

        is EditingIssue.ConfigMode -> {
            stringResource(R.string.issue_writes_paused_config)
        }

        is EditingIssue.OutdatedWorker -> {
            stringResource(R.string.issue_outdated_worker)
        }

        is EditingIssue.InvalidCredentials -> {
            deploymentIssueMessage(DeploymentIssue.InvalidCredentials)
        }

        is EditingIssue.KeyChanged -> {
            stringResource(R.string.issue_key_changed)
        }

        is EditingIssue.BlockedBySecurityRules -> {
            stringResource(R.string.issue_blocked_by_security_rules)
        }

        is EditingIssue.ConnectionFailed -> {
            deploymentIssueMessage(DeploymentIssue.ConnectionFailed(issue.failure, issue.detail))
        }

        is EditingIssue.UnexpectedStatus -> {
            deploymentIssueMessage(DeploymentIssue.UnexpectedStatus(issue.statusCode))
        }

        is EditingIssue.SessionChanged -> {
            stringResource(R.string.issue_session_changed)
        }

        is EditingIssue.EditingLocked -> {
            stringResource(R.string.issue_editing_locked)
        }

        else -> {
            deploymentIssueMessage(DeploymentIssue.UnreadableResponse)
        }
    }
}

/**
 * Editing Unreachable Message.
 *
 * "Changes can't be saved right now." followed by the reason.
 *
 * @param issue - Issue.
 *
 * @return String
 *
 * @since UNRELEASED
 */
@Composable
public fun editingUnreachableMessage(issue: EditingIssue): String {
    return stringResource(R.string.editing_unreachable, editingIssueMessage(issue))
}

/**
 * Purchase Issue Message.
 *
 * @param issue - Issue.
 *
 * @return String
 *
 * @since UNRELEASED
 */
@Composable
public fun purchaseIssueMessage(issue: PurchaseIssue): String {
    return when (issue) {
        PurchaseIssue.StoreUnavailable -> {
            stringResource(R.string.purchase_store_unavailable)
        }

        PurchaseIssue.ProductUnavailable -> {
            stringResource(R.string.purchase_product_unavailable)
        }

        PurchaseIssue.NothingToRestore -> {
            stringResource(R.string.purchase_nothing_to_restore)
        }

        else -> {
            stringResource(R.string.purchase_failed)
        }
    }
}

/**
 * Link Field Issue Message.
 *
 * @param issue - Issue.
 *
 * @return String
 *
 * @since UNRELEASED
 */
@Composable
public fun linkFieldIssueMessage(issue: LinkFieldIssue): String {
    return when (issue) {
        LinkFieldIssue.ShortcodeRequired -> {
            stringResource(R.string.link_issue_shortcode_required)
        }

        LinkFieldIssue.ShortcodeReserved -> {
            stringResource(R.string.issue_reserved_shortcode)
        }

        LinkFieldIssue.ShortcodeInvalid -> {
            stringResource(R.string.link_issue_shortcode_invalid)
        }

        LinkFieldIssue.RedirectUrlRequired -> {
            stringResource(R.string.link_issue_redirect_required)
        }

        else -> {
            stringResource(R.string.link_issue_redirect_invalid)
        }
    }
}

/**
 * Tracker Field Issue Message.
 *
 * @param issue - Issue.
 *
 * @return String
 *
 * @since UNRELEASED
 */
@Composable
public fun trackerFieldIssueMessage(issue: TrackerFieldIssue): String {
    return when (issue) {
        is TrackerFieldIssue.Required -> {
            stringResource(R.string.tracker_issue_required, issue.label)
        }

        is TrackerFieldIssue.NeedsPrefix -> {
            stringResource(R.string.tracker_issue_prefix, issue.label, issue.prefix)
        }

        else -> {
            stringResource(R.string.tracker_issue_name_required)
        }
    }
}

/**
 * Role Title.
 *
 * @param role - Role.
 *
 * @return String
 *
 * @since UNRELEASED
 */
@Composable
public fun roleTitle(role: DeploymentRole): String {
    return when (role) {
        DeploymentRole.Admin -> {
            stringResource(R.string.role_admin)
        }

        DeploymentRole.Editor -> {
            stringResource(R.string.role_editor)
        }

        else -> {
            stringResource(R.string.role_viewer)
        }
    }
}

/**
 * Role Description.
 *
 * @param role - Role.
 *
 * @return String
 *
 * @since UNRELEASED
 */
@Composable
public fun roleDescription(role: DeploymentRole): String {
    return when (role) {
        DeploymentRole.Admin -> {
            stringResource(R.string.role_admin_description)
        }

        DeploymentRole.Editor -> {
            stringResource(R.string.role_editor_description)
        }

        else -> {
            stringResource(R.string.role_viewer_description)
        }
    }
}
