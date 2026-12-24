import Foundation;

///
/// macOS Home Navigation.
///
/// What the main window shows beside the sidebar: the selected link, or
/// Worker Settings with any screens pushed from it. Kept apart from the view
/// so the rules can be tested.
///
/// - Since: 2.3.0
///
internal struct MacOS_HomeNavigation: Equatable {
    ///
    /// macOS Home Navigation - Selected link ID.
    ///
    /// Shortcode of the link selected in the sidebar, or nil.
    ///
    /// - Since: 2.3.0
    ///
    internal private(set) var selectedLinkID: DeploymentLink.ID? = nil;

    ///
    /// macOS Home Navigation - Is showing worker settings.
    ///
    /// Whether Worker Settings fills the detail column.
    ///
    /// - Since: 2.3.0
    ///
    internal private(set) var isShowingWorkerSettings: Bool = false;

    ///
    /// macOS Home Navigation - Worker screens.
    ///
    /// Screens pushed from Worker Settings.
    ///
    /// - Since: 2.3.0
    ///
    internal var workerScreens: [MacOS_WorkerScreen] = [];

    ///
    /// macOS Home Navigation - Opens unlock.
    ///
    /// Whether a change of the pushed screens opens the unlock sheet.
    ///
    /// - Parameter oldWorkerScreens: Old worker screens.
    /// - Parameter newWorkerScreens: New worker screens.
    /// - Parameter isUnlocked: Is unlocked.
    ///
    /// - Returns: Whether the unlock sheet opens.
    ///
    /// - Since: 2.3.0
    ///
    internal static func opensUnlock(from oldWorkerScreens: [MacOS_WorkerScreen], to newWorkerScreens: [MacOS_WorkerScreen], isUnlocked: Bool) -> Bool {
        guard !isUnlocked, !newWorkerScreens.isEmpty else {
            return false;
        }

        return !oldWorkerScreens.starts(with: newWorkerScreens);
    }

    ///
    /// macOS Home Navigation - Select.
    ///
    /// Picks a link in the sidebar, closing Worker Settings. Nil, from a click on
    /// empty list space, only clears the link and leaves Worker Settings open.
    ///
    /// - Parameter linkID: Link ID.
    ///
    /// - Since: 2.3.0
    ///
    internal mutating func select(_ linkID: DeploymentLink.ID?) {
        self.selectedLinkID = linkID;

        guard linkID != nil else {
            return;
        }

        self.isShowingWorkerSettings = false;
        self.workerScreens = [];
    }

    ///
    /// macOS Home Navigation - Show worker settings.
    ///
    /// Opens Worker Settings.
    ///
    /// - Since: 2.3.0
    ///
    internal mutating func showWorkerSettings() {
        self.selectedLinkID = nil;
        self.isShowingWorkerSettings = true;
        self.workerScreens = [];
    }

    ///
    /// macOS Home Navigation - Reset.
    ///
    /// Starts over after another Worker is picked.
    ///
    /// - Since: 2.3.0
    ///
    internal mutating func reset() {
        self = MacOS_HomeNavigation();
    }

    ///
    /// macOS Home Navigation - Limit.
    ///
    /// Keeps only what the Worker's mode and role still allow.
    ///
    /// - Parameter access: Access.
    ///
    /// - Since: 2.3.0
    ///
    internal mutating func limit(to access: MacOS_WorkerSettingsAccess) {
        guard access.showsWorkerSettings else {
            self.isShowingWorkerSettings = false;
            self.workerScreens = [];

            return;
        }

        let allowedWorkerScreens = self.workerScreens.prefix(while: { workerScreen in access.workerScreens.contains(workerScreen) });

        self.workerScreens = Array(allowedWorkerScreens);
    }
}

///
/// macOS Worker Settings Access.
///
/// What the Worker's mode and role open.
///
/// - Since: 2.3.0
///
internal struct MacOS_WorkerSettingsAccess: Equatable {
    ///
    /// macOS Worker Settings Access - Shows worker settings.
    ///
    /// Whether the Worker Settings button shows, which the View menu item also needs.
    ///
    /// - Since: 2.3.0
    ///
    internal let showsWorkerSettings: Bool;

    ///
    /// macOS Worker Settings Access - Worker screens.
    ///
    /// Rows inside Worker Settings.
    ///
    /// - Since: 2.3.0
    ///
    internal let workerScreens: [MacOS_WorkerScreen];

    ///
    /// macOS Worker Settings Access - Constructor.
    ///
    /// Shows Worker Settings in Database mode, with its Trackers and Access
    /// Tokens rows only for Admins.
    ///
    /// - Parameter isDatabaseMode: Is database mode.
    /// - Parameter hasAdminRole: Has admin role.
    ///
    /// - Since: 2.3.0
    ///
    internal init(isDatabaseMode: Bool, hasAdminRole: Bool) {
        self.showsWorkerSettings = isDatabaseMode;
        self.workerScreens = (isDatabaseMode && hasAdminRole) ? MacOS_WorkerScreen.allCases : [];
    }
}
