import SwiftUI;

///
/// Branded Short Links App.
///
/// Entry point for iOS and macOS. Creates the shared deployment store,
/// restores the saved Workers, and opens each platform's root view.
///
/// - Since: 2.1.2
///
@main
internal struct BrandedShortLinksApp: App {
    ///
    /// Branded Short Links App - Deployment store.
    ///
    /// Kept as a plain constant so the scene body never observes it; views read
    /// it from the environment and macOS settings get it passed in.
    ///
    /// - Since: 2.1.2
    ///
    private let deploymentStore: DeploymentStore;

    ///
    /// Branded Short Links App - Constructor.
    ///
    /// Builds the store and restores the saved Workers, except when the app
    /// is only hosting unit tests, then hands the store to macOS settings.
    ///
    /// - Since: 2.1.2
    ///
    internal init() {
        let deploymentStore = DeploymentStore();

        if !UnitTestRuntime.isActive() {
            deploymentStore.restoreWorkers();
        }

        self.deploymentStore = deploymentStore;

        #if os(macOS)
        MacOS_OpenSettings.configure(deploymentStore: deploymentStore);
        #endif
    }

    ///
    /// Branded Short Links App - Body.
    ///
    /// One window group per platform. macOS adds a default size, a minimum
    /// size, and menu commands for Settings and Refresh.
    ///
    /// - Since: 2.1.2
    ///
    internal var body: some Scene {
        #if os(macOS)
        WindowGroup {
            MacOS_RootView()
                .environmentObject(self.deploymentStore)
                .frame(minWidth: 720, minHeight: 480);
        }
        .defaultSize(width: 1_040, height: 680)
        .commands {
            MacOS_AppCommands(deploymentStore: self.deploymentStore);
        }
        #else
        WindowGroup {
            iOS_RootView()
                .environmentObject(self.deploymentStore);
        }
        #endif
    }
}
