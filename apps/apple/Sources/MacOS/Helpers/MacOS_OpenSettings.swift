import AppKit;
import Foundation;

///
/// Open macOS Settings.
///
/// Single entry point for every surface that opens Settings: the app menu
/// item, the ⌘, shortcut, and the toolbar gear in the main window.
///
/// - Since: 2.2.0
///
@MainActor
internal enum MacOS_OpenSettings {
    ///
    /// Open macOS Settings - Deployment store.
    ///
    /// Store handed over by the app entry point, which the Settings window's
    /// panes read and act on.
    ///
    /// - Since: 2.2.0
    ///
    private static var deploymentStore: DeploymentStore? = nil;

    ///
    /// Open macOS Settings - Window controller.
    ///
    /// Settings window, built on first use and kept so later opens bring back
    /// the same window and pane.
    ///
    /// - Since: 2.2.0
    ///
    private static var windowController: MacOS_SettingsWindowController? = nil;

    ///
    /// Open macOS Settings - Configure.
    ///
    /// Stores the shared deployment store. Called once from the app entry
    /// point before any window opens.
    ///
    /// - Parameter deploymentStore: Deployment store.
    ///
    /// - Since: 2.2.0
    ///
    internal static func configure(deploymentStore: DeploymentStore) {
        MacOS_OpenSettings.deploymentStore = deploymentStore;
    }

    ///
    /// Open macOS Settings - Invoke.
    ///
    /// Builds the Settings window on first use, switches to the given pane
    /// when one is passed, then brings it to the front with the app
    /// activated.
    ///
    /// - Parameter pane: Pane.
    ///
    /// - Since: 2.2.0
    ///
    internal static func invoke(pane: MacOS_SettingsPane? = nil) {
        if let windowController = MacOS_OpenSettings.windowController {
            if let pane {
                windowController.selectPane(pane);
            }

            windowController.setSettingsWindowVisible(true);

            return;
        }

        guard let deploymentStore = MacOS_OpenSettings.deploymentStore else {
            return;
        }

        let windowController = MacOS_SettingsWindowController(deploymentStore: deploymentStore);

        MacOS_OpenSettings.windowController = windowController;

        if let pane {
            windowController.selectPane(pane);
        }

        windowController.setSettingsWindowVisible(true);
    }
}
