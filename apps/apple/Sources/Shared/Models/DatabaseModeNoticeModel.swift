import Foundation;

///
/// Database Mode Notice.
///
/// The one Database-mode card at the top of the links list, in order of
/// importance, or the Config-mode card once editing is unlocked.
///
/// - Since: UNRELEASED
///
internal enum DatabaseModeNotice: Equatable {
    ///
    /// Database Mode Notice - Key changed.
    ///
    /// The access key changed; re-scan.
    ///
    /// - Since: UNRELEASED
    ///
    case keyChanged;

    ///
    /// Database Mode Notice - Editing unavailable.
    ///
    /// Why editing is off, such as an older Worker.
    ///
    /// - Since: UNRELEASED
    ///
    case editingUnavailable(String);

    ///
    /// Database Mode Notice - Viewer role.
    ///
    /// The token can view but not change.
    ///
    /// - Since: UNRELEASED
    ///
    case viewerRole;

    ///
    /// Database Mode Notice - Edit in app.
    ///
    /// The "Edit in the App" card, before editing is unlocked.
    ///
    /// - Since: UNRELEASED
    ///
    case editInApp;

    ///
    /// Database Mode Notice - Config mode.
    ///
    /// The "Editing Needs Database Mode" card, after editing is unlocked on a
    /// Worker in Config mode.
    ///
    /// - Since: UNRELEASED
    ///
    case configMode;

    ///
    /// Database Mode Notice - Dismissed defaults key.
    ///
    /// User defaults key that remembers the "Edit in the App" card was
    /// dismissed.
    ///
    /// - Since: UNRELEASED
    ///
    internal static let editInAppDismissedKey: String = "EditInAppCardDismissed";

    ///
    /// Database Mode Notice - Config mode dismissed defaults key.
    ///
    /// User defaults key that remembers the "Editing Needs Database Mode"
    /// card was dismissed.
    ///
    /// - Since: UNRELEASED
    ///
    internal static let configModeDismissedKey: String = "ConfigModeCardDismissed";

    ///
    /// Database Mode Notice - Current.
    ///
    /// Picks the card to show, or nil.
    ///
    /// - Parameter isKeyChanged: Is key changed.
    /// - Parameter isDatabaseMode: Is database mode.
    /// - Parameter isConfigMode: Is config mode.
    /// - Parameter editingNotice: Editing notice.
    /// - Parameter role: Role.
    /// - Parameter isReachable: Is reachable.
    /// - Parameter isUnlocked: Is unlocked.
    /// - Parameter isEditInAppDismissed: Is edit in app dismissed.
    /// - Parameter isConfigModeDismissed: Is config mode dismissed.
    ///
    /// - Returns: The card, or nil.
    ///
    /// - Since: UNRELEASED
    ///
    internal static func current(isKeyChanged: Bool, isDatabaseMode: Bool, isConfigMode: Bool, editingNotice: String?, role: DeploymentRole?, isReachable: Bool, isUnlocked: Bool, isEditInAppDismissed: Bool, isConfigModeDismissed: Bool) -> DatabaseModeNotice? {
        if isKeyChanged {
            return .keyChanged;
        }

        if let editingNotice {
            return .editingUnavailable(editingNotice);
        }

        if isConfigMode {
            return (isUnlocked && !isConfigModeDismissed) ? .configMode : nil;
        }

        guard isDatabaseMode, isReachable, let role else {
            return nil;
        }

        if role == .viewer {
            return .viewerRole;
        }

        if !isUnlocked && !isEditInAppDismissed {
            return .editInApp;
        }

        return nil;
    }
}

///
/// Database Mode Notice Reader.
///
/// Works out the current notice from the stores, for the links lists.
///
/// - Since: UNRELEASED
///
@MainActor
internal enum DatabaseModeNoticeReader {
    ///
    /// Database Mode Notice Reader - Notice.
    ///
    /// The card the links list shows now.
    ///
    /// - Parameter deploymentStore: Deployment store.
    /// - Parameter purchaseStore: Purchase store.
    /// - Parameter isEditInAppDismissed: Is edit in app dismissed, from the
    ///   list's own stored flag so the list redraws when it changes.
    /// - Parameter isConfigModeDismissed: Is config mode dismissed, from the
    ///   list's own stored flag, the same way.
    ///
    /// - Returns: The card, or nil.
    ///
    /// - Since: UNRELEASED
    ///
    internal static func notice(deploymentStore: DeploymentStore, purchaseStore: PurchaseStore, isEditInAppDismissed: Bool, isConfigModeDismissed: Bool) -> DatabaseModeNotice? {
        return DatabaseModeNotice.current(
            isKeyChanged: deploymentStore.isKeyChanged,
            isDatabaseMode: deploymentStore.isDatabaseMode,
            isConfigMode: deploymentStore.isConfigMode,
            editingNotice: deploymentStore.editingNotice,
            role: deploymentStore.role,
            isReachable: deploymentStore.canReachEditing,
            isUnlocked: EditingGate.isUnlocked(isPurchased: purchaseStore.isUnlocked, isDemo: deploymentStore.isDemo),
            isEditInAppDismissed: isEditInAppDismissed,
            isConfigModeDismissed: isConfigModeDismissed
        );
    }
}
