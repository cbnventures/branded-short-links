import SwiftUI;

///
/// Database Mode Notice View.
///
/// Draws a Database-mode card, or the Config-mode card once editing is
/// unlocked, and runs its buttons through the window's link editing router.
///
/// - Since: UNRELEASED
///
internal struct DatabaseModeNoticeView: View {
    ///
    /// Database Mode Notice View - Notice.
    ///
    /// Card to draw.
    ///
    /// - Since: UNRELEASED
    ///
    internal let notice: DatabaseModeNotice;

    ///
    /// Database Mode Notice View - Rescan button title.
    ///
    /// Title for the key-changed action button, such as "Scan QR Code" on
    /// iPhone and iPad or "Paste Link" on macOS.
    ///
    /// - Since: UNRELEASED
    ///
    internal let rescanButtonTitle: LocalizedStringKey?;

    ///
    /// Database Mode Notice View - Is rescan available.
    ///
    /// Whether the current device can run the re-scan flow.
    ///
    /// - Since: UNRELEASED
    ///
    internal let isRescanAvailable: Bool;

    ///
    /// Database Mode Notice View - Is config mode dismissible.
    ///
    /// Whether "Editing Needs Database Mode" can be dismissed. Off on macOS,
    /// where the card is the only place that shows the command once
    /// editing is unlocked.
    ///
    /// - Since: UNRELEASED
    ///
    internal var isConfigModeDismissible: Bool = true;

    ///
    /// Database Mode Notice View - Router.
    ///
    /// The window's router, which opens the unlock sheet or the re-scan.
    ///
    /// - Since: UNRELEASED
    ///
    @Environment(\.linkEditingRouter) private var router;

    ///
    /// Database Mode Notice View - Is edit in app dismissed.
    ///
    /// Remembers that "Edit in the App" was dismissed.
    ///
    /// - Since: UNRELEASED
    ///
    @AppStorage(DatabaseModeNotice.editInAppDismissedKey) private var isEditInAppDismissed: Bool = false;

    ///
    /// Database Mode Notice View - Is config mode dismissed.
    ///
    /// Remembers that "Editing Needs Database Mode" was dismissed.
    ///
    /// - Since: UNRELEASED
    ///
    @AppStorage(DatabaseModeNotice.configModeDismissedKey) private var isConfigModeDismissed: Bool = false;

    ///
    /// Database Mode Notice View - Body.
    ///
    /// The card for the notice.
    ///
    /// - Since: UNRELEASED
    ///
    internal var body: some View {
        switch self.notice {
            case .keyChanged: do {
                KeyChangedBanner(actionTitle: self.rescanButtonTitle, onRescan: self.rescanAction);
            }

            case .editingUnavailable(let message): do {
                EditingWarningBanner(message: message);
            }

            case .viewerRole: do {
                EditingWarningBanner(message: DeploymentEditingError.forbiddenRole.errorDescription ?? "", systemImage: "eye");
            }

            case .editInApp: do {
                EditInAppCard(
                    onOpen: {
                        if let router = self.router {
                            router.isShowingUnlock = true;
                        }
                    },
                    onDismiss: {
                        withAnimation {
                            self.isEditInAppDismissed = true;
                        }
                    }
                );
            }

            case .configMode: do {
                DatabaseModeHintCard(hint: .afterPurchase, onDismiss: self.configModeDismissAction);
            }
        }
    }

    ///
    /// Database Mode Notice View - Config mode dismiss action.
    ///
    /// Hides "Editing Needs Database Mode" for good, or nil when it can't be
    /// dismissed.
    ///
    /// - Since: UNRELEASED
    ///
    private var configModeDismissAction: (() -> Void)? {
        guard self.isConfigModeDismissible else {
            return nil;
        }

        return {
            withAnimation {
                self.isConfigModeDismissed = true;
            }
        };
    }

    ///
    /// Database Mode Notice View - Rescan action.
    ///
    /// Starts the re-scan, or nil when the device can't.
    ///
    /// - Since: UNRELEASED
    ///
    private var rescanAction: (() -> Void)? {
        guard let router = self.router, self.isRescanAvailable else {
            return nil;
        }

        return {
            router.isRescanRequested = true;
        };
    }
}
