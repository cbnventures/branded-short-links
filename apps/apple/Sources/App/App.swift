import SwiftUI;

///
/// Branded Short Links App.
///
/// Entry point for iOS and macOS. Creates the shared deployment store,
/// restores the saved Workers, and opens each platform's root view.
///
/// - Since: 2.2.0
///
@main
internal struct BrandedShortLinksApp: App {
    ///
    /// Branded Short Links App - Main window ID.
    ///
    /// ID of the main window group, so the Mac's New Window (⌥⌘N) can open
    /// another one now that ⌘N is New Link.
    ///
    /// - Since: 2.3.0
    ///
    internal static let mainWindowID: String = "main";

    ///
    /// Branded Short Links App - Deployment store.
    ///
    /// Kept as a plain constant so the scene body never observes it; views read
    /// it from the environment and macOS settings get it passed in.
    ///
    /// - Since: 2.2.0
    ///
    private let deploymentStore: DeploymentStore;

    ///
    /// Branded Short Links App - Purchase store.
    ///
    /// Owns the Full App Access purchase. Kept as a plain constant, like the
    /// deployment store, and read from the environment.
    ///
    /// - Since: 2.3.0
    ///
    private let purchaseStore: PurchaseStore;

    ///
    /// Branded Short Links App - Scene phase.
    ///
    /// Tells the app when it comes back to the front, so Workers changed on
    /// the person's other devices show up.
    ///
    /// - Since: 2.2.0
    ///
    @Environment(\.scenePhase) private var scenePhase;

    ///
    /// Branded Short Links App - Constructor.
    ///
    /// Builds the store and restores the saved Workers, except when the app
    /// is only hosting unit tests, then hands the store to macOS settings.
    ///
    /// - Since: 2.2.0
    ///
    internal init() {
        let deploymentStore = DeploymentStore();
        let purchaseStore = PurchaseStore();

        BrandedShortLinksApp.prepare(deploymentStore);

        #if DEBUG
        // A screenshot scene shows Full App Access as bought, without
        // StoreKit, so no purchase state from this device leaks in.
        let isScreenshotScene = ScreenshotScene.active != nil;

        if isScreenshotScene {
            purchaseStore.setUnlockedForPreviews(true);
        }
        #else
        let isScreenshotScene = false;
        #endif

        if !UnitTestRuntime.isActive() && !isScreenshotScene {
            purchaseStore.start();
        }

        self.deploymentStore = deploymentStore;
        self.purchaseStore = purchaseStore;

        #if os(macOS)
        MacOS_OpenSettings.configure(deploymentStore: deploymentStore);
        #endif

        #if DEBUG && os(macOS)
        MacOS_ScreenshotCapture.scheduleIfRequested();
        #endif
    }

    ///
    /// Branded Short Links App - Body.
    ///
    /// One window group per platform, each applying the saved appearance when
    /// it opens. macOS adds a default size, a minimum size, and menu commands
    /// for About, Settings, Refresh, and Help; iPad adds keyboard commands.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some Scene {
        #if os(macOS)
        WindowGroup(id: BrandedShortLinksApp.mainWindowID) {
            MacOS_RootView()
                .environmentObject(self.deploymentStore)
                .environmentObject(self.purchaseStore)
                .frame(minWidth: 720, minHeight: 480)
                .onAppear {
                    BrandedShortLinksApp.restoreAppearance();
                }
                .onOpenURL { url in
                    self.open(url);
                }
                .handlesExternalEvents(preferring: ["*"], allowing: ["*"]);
        }
        .defaultSize(width: 1_040, height: 680)
        .commands {
            MacOS_AppCommands(deploymentStore: self.deploymentStore, purchaseStore: self.purchaseStore);
        }
        .onChange(of: self.scenePhase) { _, newScenePhase in
            self.syncWorkers(scenePhase: newScenePhase);
        }
        #else
        WindowGroup {
            iOS_RootView()
                .environmentObject(self.deploymentStore)
                .environmentObject(self.purchaseStore)
                .onAppear {
                    BrandedShortLinksApp.restoreAppearance();
                }
                .onOpenURL { url in
                    self.open(url);
                };
        }
        .commands {
            iOS_AppCommands(deploymentStore: self.deploymentStore);
        }
        .onChange(of: self.scenePhase) { _, newScenePhase in
            self.syncWorkers(scenePhase: newScenePhase);
        }
        #endif
    }

    ///
    /// Branded Short Links App - Open.
    ///
    /// Passes an opened bsl link to the store. Other URLs, and links that
    /// are missing a field, are ignored.
    ///
    /// - Parameter url: URL.
    ///
    /// - Since: 2.2.0
    ///
    @MainActor
    private func open(_ url: URL) {
        guard let appLink = AppLink.parse(url: url) else {
            return;
        }

        self.deploymentStore.open(appLink);
    }

    ///
    /// Branded Short Links App - Sync workers.
    ///
    /// Re-reads the Workers synced through iCloud Keychain each time the app
    /// becomes active, except when the app is only hosting unit tests.
    ///
    /// - Parameter scenePhase: Scene phase.
    ///
    /// - Since: 2.2.0
    ///
    @MainActor
    private func syncWorkers(scenePhase: ScenePhase) {
        guard scenePhase == .active, !UnitTestRuntime.isActive() else {
            return;
        }

        #if DEBUG
        if ScreenshotScene.active != nil {
            return;
        }
        #endif

        self.deploymentStore.syncWorkers();
    }

    ///
    /// Branded Short Links App - Prepare.
    ///
    /// Restores the saved Workers, except when the app is only hosting unit
    /// tests. A Debug screenshot scene seeds fake Workers in memory instead
    /// and never reads the Keychain.
    ///
    /// - Parameter deploymentStore: Deployment store.
    ///
    /// - Since: 2.2.0
    ///
    @MainActor
    private static func prepare(_ deploymentStore: DeploymentStore) {
        #if DEBUG
        if let screenshotScene = ScreenshotScene.active {
            screenshotScene.seed(deploymentStore);

            BrandedShortLinksApp.openLaunchLink(in: deploymentStore);

            return;
        }
        #endif

        if UnitTestRuntime.isActive() {
            return;
        }

        deploymentStore.restoreWorkers();
    }

    #if DEBUG
    ///
    /// Branded Short Links App - Open launch link.
    ///
    /// Opens the bsl link passed after "-OpenAppLink" in a Debug screenshot
    /// scene, so the link flows can be checked in Simulator without the
    /// system's Open prompt that a real link shows.
    ///
    /// - Parameter deploymentStore: Deployment store.
    ///
    /// - Since: 2.2.0
    ///
    @MainActor
    private static func openLaunchLink(in deploymentStore: DeploymentStore) {
        let arguments = ProcessInfo.processInfo.arguments;

        guard let argumentIndex = arguments.firstIndex(of: "-OpenAppLink"), arguments.indices.contains(argumentIndex + 1) else {
            return;
        }

        guard let appLink = AppLink.parse(text: arguments[argumentIndex + 1]) else {
            return;
        }

        deploymentStore.open(appLink);
    }
    #endif

    ///
    /// Branded Short Links App - Restore appearance.
    ///
    /// Applies the appearance saved in Settings without saving it again,
    /// except when the app is only hosting unit tests.
    ///
    /// - Since: 2.2.0
    ///
    @MainActor
    private static func restoreAppearance() {
        if UnitTestRuntime.isActive() {
            return;
        }

        AppAppearance.current.apply(shouldSave: false);
    }
}
