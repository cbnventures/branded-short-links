import Foundation;

///
/// Worker Mode Detection.
///
/// Works out whether the open Worker is known to be in Config mode, where
/// editing in the app can't work even after the purchase.
///
/// - Since: UNRELEASED
///
internal enum WorkerModeDetection {
    ///
    /// Worker Mode Detection - Is config mode.
    ///
    /// A verified v2 session decides. Without one, the mode the Worker
    /// reports decides. A Worker that reports no mode and no v2 support is
    /// older than Database mode, so it's in Config mode too; a v2 Worker
    /// always reports its mode, so a missing one stays unknown. Nothing
    /// counts before the Worker answers, and the demo never counts.
    ///
    /// - Parameter accessMode: The verified session's mode, or nil.
    /// - Parameter reportedMode: The mode the links response reports, or nil.
    /// - Parameter reportsV2: Whether the links response says the Worker
    ///   answers v2.
    /// - Parameter hasLoadedDeployment: Whether the Worker has answered.
    /// - Parameter isDemo: Is demo.
    ///
    /// - Returns: Whether the open Worker is in Config mode.
    ///
    /// - Since: UNRELEASED
    ///
    internal static func isConfigMode(accessMode: DeploymentMode?, reportedMode: String?, reportsV2: Bool, hasLoadedDeployment: Bool, isDemo: Bool) -> Bool {
        guard !isDemo, hasLoadedDeployment else {
            return false;
        }

        if let accessMode {
            return accessMode == .config;
        }

        if let reportedMode {
            return reportedMode == DeploymentMode.config.rawValue;
        }

        return !reportsV2;
    }
}

///
/// Database Mode Hint.
///
/// The "Editing Needs Database Mode" note for a Config-mode Worker.
///
/// - Since: UNRELEASED
///
internal enum DatabaseModeHint: Equatable {
    ///
    /// Database Mode Hint - Before purchase.
    ///
    /// Shown near Buy, so nobody buys editing for a Worker that can't use it
    /// yet without knowing.
    ///
    /// - Since: UNRELEASED
    ///
    case beforePurchase;

    ///
    /// Database Mode Hint - After purchase.
    ///
    /// Shown where editing would appear, once editing is unlocked.
    ///
    /// - Since: UNRELEASED
    ///
    case afterPurchase;

    ///
    /// Database Mode Hint - Current.
    ///
    /// Picks the note for the open Worker, or nil.
    ///
    /// - Parameter isConfigMode: Is config mode.
    /// - Parameter isUnlocked: Is unlocked.
    ///
    /// - Returns: The note, or nil.
    ///
    /// - Since: UNRELEASED
    ///
    internal static func current(isConfigMode: Bool, isUnlocked: Bool) -> DatabaseModeHint? {
        guard isConfigMode else {
            return nil;
        }

        return (isUnlocked) ? .afterPurchase : .beforePurchase;
    }

    ///
    /// Database Mode Hint - Message.
    ///
    /// The note's body.
    ///
    /// - Since: UNRELEASED
    ///
    internal var message: String {
        switch self {
            case .beforePurchase: do {
                return DatabaseModeHintCopy.beforePurchaseMessage;
            }

            case .afterPurchase: do {
                return DatabaseModeHintCopy.afterPurchaseMessage;
            }
        }
    }
}

///
/// Database Mode Hint Copy.
///
/// The note's approved wording.
///
/// - Since: UNRELEASED
///
internal enum DatabaseModeHintCopy {
    ///
    /// Database Mode Hint Copy - Approved.
    ///
    /// Translator comment shared by the approved strings.
    ///
    /// - Since: UNRELEASED
    ///
    private static let approved: StaticString = "Note for a Worker in Config mode, on the Full App Access screen and above the links.";

    ///
    /// Database Mode Hint Copy - Title.
    ///
    /// - Since: UNRELEASED
    ///
    internal static let title: String = String(localized: "database_mode_hint.title", defaultValue: "Editing Needs Database Mode", comment: DatabaseModeHintCopy.approved);

    ///
    /// Database Mode Hint Copy - Purchase reminder.
    ///
    /// The short line above Buy that scrolls to the note.
    ///
    /// - Since: UNRELEASED
    ///
    internal static let purchaseReminder: String = String(localized: "database_mode_hint.purchase_reminder", defaultValue: "Database Mode Required, Redeploy before Purchase", comment: DatabaseModeHintCopy.approved);

    ///
    /// Database Mode Hint Copy - Before purchase message.
    ///
    /// - Since: UNRELEASED
    ///
    internal static let beforePurchaseMessage: String = String(localized: "database_mode_hint.before_purchase", defaultValue: "This Worker uses Config mode, so it can't be edited in the app. Turn on Database mode from your terminal:", comment: DatabaseModeHintCopy.approved);

    ///
    /// Database Mode Hint Copy - After purchase message.
    ///
    /// - Since: UNRELEASED
    ///
    internal static let afterPurchaseMessage: String = String(localized: "database_mode_hint.after_purchase", defaultValue: "Editing is unlocked, but this Worker uses Config mode. Turn on Database mode from your terminal to edit it here:", comment: DatabaseModeHintCopy.approved);

    ///
    /// Database Mode Hint Copy - Docs link.
    ///
    /// - Since: UNRELEASED
    ///
    internal static let docsLink: String = String(localized: "database_mode_hint.docs_link", defaultValue: "Learn About Database Mode", comment: DatabaseModeHintCopy.approved);

    ///
    /// Database Mode Hint Copy - Copy command label.
    ///
    /// Screen reader label of the command's copy button.
    ///
    /// - Since: UNRELEASED
    ///
    internal static let copyCommandLabel: String = String(localized: "database_mode_hint.copy_command", defaultValue: "Copy Command", comment: DatabaseModeHintCopy.approved);

    ///
    /// Database Mode Hint Copy - Command.
    ///
    /// The CLI command that turns on Database mode, shown and copied as is.
    ///
    /// - Since: UNRELEASED
    ///
    internal static let command: String = "npx branded-short-links database enable";
}

extension DeploymentStore {
    ///
    /// Deployment Store - Is config mode.
    ///
    /// Whether the open Worker is known to be in Config mode.
    ///
    /// - Since: UNRELEASED
    ///
    internal var isConfigMode: Bool {
        return WorkerModeDetection.isConfigMode(
            accessMode: self.access.map { access in access.mode },
            reportedMode: self.deployment.flatMap { deployment in deployment.mode },
            reportsV2: self.deployment.flatMap { deployment in deployment.apiV2 } == true,
            hasLoadedDeployment: self.deployment != nil,
            isDemo: self.isDemo
        );
    }
}
