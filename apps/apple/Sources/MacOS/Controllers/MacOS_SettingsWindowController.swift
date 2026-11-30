import AppKit;
import Combine;
import SwiftUI;

///
/// macOS Settings Selection Model.
///
/// Selected pane shared by the SwiftUI sidebar list and the AppKit window
/// controller, which swaps the detail pane whenever it changes.
///
/// - Since: 2.2.0
///
@MainActor
internal final class MacOS_SettingsSelectionModel: ObservableObject {
    ///
    /// macOS Settings Selection Model - Selected pane.
    ///
    /// Pane highlighted in the sidebar and shown in the detail area,
    /// restored from the last visit when the window is built.
    ///
    /// - Since: 2.2.0
    ///
    @Published internal var selectedPane: MacOS_SettingsPane;

    ///
    /// macOS Settings Selection Model - Constructor.
    ///
    /// Starts on the given pane, which the controller restores from the pane
    /// saved in user defaults.
    ///
    /// - Parameter initialPane: Initial pane.
    ///
    /// - Since: 2.2.0
    ///
    internal init(initialPane: MacOS_SettingsPane) {
        self.selectedPane = initialPane;
    }
}

///
/// macOS Settings Sidebar Root.
///
/// SwiftUI list hosted in the window's sidebar split item, bound to the
/// shared selection model so picking a row selects that pane.
///
/// - Since: 2.2.0
///
private struct MacOS_SettingsSidebarRoot: View {
    ///
    /// macOS Settings Sidebar Root - Selection model.
    ///
    /// Shared selection the list writes to, owned by the window controller
    /// for the life of the window.
    ///
    /// - Since: 2.2.0
    ///
    @ObservedObject fileprivate var selectionModel: MacOS_SettingsSelectionModel;

    ///
    /// macOS Settings Sidebar Root - Body.
    ///
    /// Lists every pane with its symbol in the standard sidebar style of
    /// System Settings.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate var body: some View {
        List(MacOS_SettingsPane.allCases, selection: self.$selectionModel.selectedPane) { pane in
            Label(pane.title, systemImage: pane.systemImage)
                .tag(pane);
        }
        .listStyle(.sidebar);
    }
}

///
/// macOS Settings Window Controller.
///
/// AppKit Settings window with a sidebar of panes. A split view controller
/// gives the sidebar material and toolbar tracking System Settings has.
///
/// - Since: 2.2.0
///
@MainActor
internal final class MacOS_SettingsWindowController: NSWindowController, NSWindowDelegate, NSToolbarDelegate {
    ///
    /// macOS Settings Window Controller - Frame autosave name.
    ///
    /// Name AppKit saves the window frame under, so the window reopens where
    /// the person left it.
    ///
    /// - Since: 2.2.0
    ///
    private static let frameAutosaveName: String = "BrandedShortLinksSettingsWindow";

    ///
    /// macOS Settings Window Controller - Split view autosave name.
    ///
    /// Name AppKit saves the sidebar width under, so a resized sidebar keeps
    /// its width between launches.
    ///
    /// - Since: 2.2.0
    ///
    private static let splitViewAutosaveName: String = "BrandedShortLinksSettingsSplitView";

    ///
    /// macOS Settings Window Controller - Window identifier.
    ///
    /// Identifier set on the Settings window so it can be told apart from
    /// the main windows.
    ///
    /// - Since: 2.2.0
    ///
    internal static let windowIdentifier = NSUserInterfaceItemIdentifier("io.cbnventures.brandedshortlinks.settings");

    ///
    /// macOS Settings Window Controller - Toolbar identifier.
    ///
    /// Identifier of the toolbar that carries the sidebar toggle and the
    /// tracking separator above the split view divider.
    ///
    /// - Since: 2.2.0
    ///
    private static let toolbarIdentifier = NSToolbar.Identifier("io.cbnventures.brandedshortlinks.settings.toolbar");

    ///
    /// macOS Settings Window Controller - Canonical toolbar identifiers.
    ///
    /// Leading flexible space pushes the sidebar toggle against the tracking
    /// separator, matching Mail and System Settings.
    ///
    /// - Since: 2.2.0
    ///
    private static let canonicalToolbarIdentifiers: [NSToolbarItem.Identifier] = [
        .flexibleSpace,
        .toggleSidebar,
        .sidebarTrackingSeparator,
        .flexibleSpace,
    ];

    ///
    /// macOS Settings Window Controller - Selected pane defaults key.
    ///
    /// User defaults key holding the last selected pane, so Settings opens
    /// where the person left it.
    ///
    /// - Since: 2.2.0
    ///
    private static let selectedPaneDefaultsKey: String = "macos.settings.selected_pane";

    ///
    /// macOS Settings Window Controller - Sidebar minimum thickness.
    ///
    /// Narrowest the sidebar may be dragged while the pane titles still fit
    /// beside their symbols.
    ///
    /// - Since: 2.2.0
    ///
    private static let sidebarMinimumThickness: CGFloat = 180;

    ///
    /// macOS Settings Window Controller - Sidebar maximum thickness.
    ///
    /// Widest the sidebar may be dragged, which also sets aside room for it in
    /// the minimum window width.
    ///
    /// - Since: 2.2.0
    ///
    private static let sidebarMaximumThickness: CGFloat = 240;

    ///
    /// macOS Settings Window Controller - Detail minimum thickness.
    ///
    /// Narrowest the pane area may get, wide enough for a grouped form's
    /// labels and values.
    ///
    /// - Since: 2.2.0
    ///
    private static let detailMinimumThickness: CGFloat = 480;

    ///
    /// macOS Settings Window Controller - Default window size.
    ///
    /// Size the window opens at the first time, before AppKit has a saved
    /// frame to restore.
    ///
    /// - Since: 2.2.0
    ///
    private static let defaultWindowSize = NSSize(
        width: MacOS_SettingsWindowController.sidebarMaximumThickness + MacOS_SettingsWindowController.detailMinimumThickness,
        height: 520
    );

    ///
    /// macOS Settings Window Controller - Minimum window size.
    ///
    /// Smallest window that still fits a full-width sidebar beside the
    /// narrowest pane area.
    ///
    /// - Since: 2.2.0
    ///
    private static let minimumWindowSize = NSSize(
        width: MacOS_SettingsWindowController.sidebarMaximumThickness + MacOS_SettingsWindowController.detailMinimumThickness,
        height: 400
    );

    ///
    /// macOS Settings Window Controller - Deployment store.
    ///
    /// Shared store injected into each pane whenever the detail area is
    /// rebuilt for a new selection.
    ///
    /// - Since: 2.2.0
    ///
    private let deploymentStore: DeploymentStore;

    ///
    /// macOS Settings Window Controller - Selection model.
    ///
    /// Held strongly here because the sidebar only observes it, which does
    /// not keep it alive.
    ///
    /// - Since: 2.2.0
    ///
    private let selectionModel: MacOS_SettingsSelectionModel;

    ///
    /// macOS Settings Window Controller - Sidebar hosting controller.
    ///
    /// Hosts the SwiftUI pane list inside the sidebar split item for the
    /// life of the window.
    ///
    /// - Since: 2.2.0
    ///
    private let sidebarHostingController: NSHostingController<AnyView>;

    ///
    /// macOS Settings Window Controller - Detail hosting controller.
    ///
    /// Hosts the selected pane. Its root view is replaced whenever the
    /// selection changes.
    ///
    /// - Since: 2.2.0
    ///
    private let detailHostingController: NSHostingController<AnyView>;

    ///
    /// macOS Settings Window Controller - Selection subscription.
    ///
    /// Combine subscription that swaps the detail pane, retitles the window,
    /// and saves the selection on every change.
    ///
    /// - Since: 2.2.0
    ///
    private var selectionSubscription: AnyCancellable? = nil;

    ///
    /// macOS Settings Window Controller - Constructor.
    ///
    /// Builds the split view, the window, and its toolbar, restores the last
    /// pane and frame, and starts following sidebar selection.
    ///
    /// - Parameter deploymentStore: Deployment store.
    ///
    /// - Since: 2.2.0
    ///
    internal init(deploymentStore: DeploymentStore) {
        let restoredPane = MacOS_SettingsWindowController.restoredPane();
        let selectionModel = MacOS_SettingsSelectionModel(initialPane: restoredPane);
        let splitView = MacOS_SettingsWindowController.makeSplitViewController(
            selectionModel: selectionModel,
            deploymentStore: deploymentStore
        );
        let window = NSWindow(
            contentRect: NSRect(origin: .zero, size: MacOS_SettingsWindowController.defaultWindowSize),
            styleMask: [.titled, .closable, .miniaturizable, .resizable, .fullSizeContentView],
            backing: .buffered,
            defer: false
        );

        self.deploymentStore = deploymentStore;
        self.selectionModel = selectionModel;
        self.sidebarHostingController = splitView.sidebarHostingController;
        self.detailHostingController = splitView.detailHostingController;

        window.identifier = MacOS_SettingsWindowController.windowIdentifier;
        window.contentViewController = splitView.splitViewController;
        window.title = MacOS_SettingsWindowController.windowTitle(for: restoredPane);
        window.titleVisibility = .visible;
        window.titlebarAppearsTransparent = true;
        window.toolbarStyle = .unified;
        window.minSize = MacOS_SettingsWindowController.minimumWindowSize;
        window.isReleasedWhenClosed = false;

        super.init(window: window);

        window.delegate = self;

        let toolbar = NSToolbar(identifier: MacOS_SettingsWindowController.toolbarIdentifier);

        toolbar.delegate = self;
        toolbar.allowsUserCustomization = false;
        toolbar.displayMode = .iconOnly;
        window.toolbar = toolbar;

        self.selectionSubscription = selectionModel.$selectedPane
            .dropFirst()
            .removeDuplicates()
            .receive(on: RunLoop.main)
            .sink { [weak self] selectedPane in
                guard let self else {
                    return;
                }

                self.showPane(selectedPane);
            };

        self.restoreFrame();
    }

    ///
    /// macOS Settings Window Controller - Constructor from coder.
    ///
    /// Unsupported, because the window is always built in code rather than
    /// loaded from a nib or storyboard.
    ///
    /// - Parameter coder: Coder.
    ///
    /// - Since: 2.2.0
    ///
    @available(*, unavailable)
    internal required init?(coder: NSCoder) {
        fatalError("init(coder:) is not supported");
    }

    ///
    /// macOS Settings Window Controller - Window should close.
    ///
    /// Hides the window instead of closing it, so the next open brings back
    /// the same pane and sidebar width.
    ///
    /// - Parameter sender: Sender.
    ///
    /// - Returns: False, which keeps the window alive.
    ///
    /// - Since: 2.2.0
    ///
    internal func windowShouldClose(_ sender: NSWindow) -> Bool {
        sender.orderOut(nil);

        return false;
    }

    ///
    /// macOS Settings Window Controller - Set settings window visible.
    ///
    /// Shows the window in front with the app activated, or hides it, for
    /// every Settings entry point.
    ///
    /// - Parameter isVisible: Is visible.
    ///
    /// - Since: 2.2.0
    ///
    internal func setSettingsWindowVisible(_ isVisible: Bool) {
        guard let window = self.window else {
            return;
        }

        guard isVisible else {
            window.orderOut(nil);

            return;
        }

        NSApplication.shared.activate();

        self.showWindow(nil);

        window.makeKeyAndOrderFront(nil);
    }

    ///
    /// macOS Settings Window Controller - Select pane.
    ///
    /// Selects the pane in the sidebar, which swaps the detail area through
    /// the selection subscription.
    ///
    /// - Parameter pane: Pane.
    ///
    /// - Since: 2.2.0
    ///
    internal func selectPane(_ pane: MacOS_SettingsPane) {
        self.selectionModel.selectedPane = pane;
    }

    ///
    /// macOS Settings Window Controller - Toolbar default item identifiers.
    ///
    /// Supplies the canonical toolbar layout: the sidebar toggle and the
    /// tracking separator between flexible spaces.
    ///
    /// - Parameter toolbar: Toolbar.
    ///
    /// - Returns: The identifiers the toolbar starts with.
    ///
    /// - Since: 2.2.0
    ///
    internal func toolbarDefaultItemIdentifiers(_ toolbar: NSToolbar) -> [NSToolbarItem.Identifier] {
        return MacOS_SettingsWindowController.canonicalToolbarIdentifiers;
    }

    ///
    /// macOS Settings Window Controller - Toolbar allowed item identifiers.
    ///
    /// Allows only the canonical items, since customization is turned off
    /// for the Settings toolbar.
    ///
    /// - Parameter toolbar: Toolbar.
    ///
    /// - Returns: The identifiers the toolbar may hold.
    ///
    /// - Since: 2.2.0
    ///
    internal func toolbarAllowedItemIdentifiers(_ toolbar: NSToolbar) -> [NSToolbarItem.Identifier] {
        return MacOS_SettingsWindowController.canonicalToolbarIdentifiers;
    }

    ///
    /// macOS Settings Window Controller - Toolbar will add item.
    ///
    /// Marks the sidebar toggle as non-navigational so AppKit keeps it where
    /// the identifier list puts it, beside the tracking separator.
    ///
    /// - Parameter notification: Notification.
    ///
    /// - Since: 2.2.0
    ///
    internal func toolbarWillAddItem(_ notification: Notification) {
        guard let userInfo = notification.userInfo else {
            return;
        }

        guard let toolbarItem = userInfo["item"] as? NSToolbarItem else {
            return;
        }

        guard toolbarItem.itemIdentifier == .toggleSidebar else {
            return;
        }

        toolbarItem.isNavigational = false;
    }

    ///
    /// macOS Settings Window Controller - Show pane.
    ///
    /// Swaps the detail area to the pane, retitles the window, and saves the
    /// pane for the next time Settings opens.
    ///
    /// - Parameter pane: Pane.
    ///
    /// - Since: 2.2.0
    ///
    private func showPane(_ pane: MacOS_SettingsPane) {
        let detailView = MacOS_SettingsWindowController.makeDetailView(for: pane, deploymentStore: self.deploymentStore);

        self.detailHostingController.rootView = detailView;

        if let window = self.window {
            window.title = MacOS_SettingsWindowController.windowTitle(for: pane);
        }

        #if DEBUG
        if ScreenshotScene.active != nil {
            return;
        }
        #endif

        UserDefaults.standard.set(pane.rawValue, forKey: MacOS_SettingsWindowController.selectedPaneDefaultsKey);
    }

    ///
    /// macOS Settings Window Controller - Restore frame.
    ///
    /// Restores the saved window frame, or centers the window at its default
    /// size the first time it opens. A Debug screenshot scene always centers
    /// a window tall enough for the whole Workers pane and saves nothing.
    ///
    /// - Since: 2.2.0
    ///
    private func restoreFrame() {
        guard let window = self.window else {
            return;
        }

        #if DEBUG
        if ScreenshotScene.active != nil {
            let screenshotWindowSize = NSSize(
                width: MacOS_SettingsWindowController.defaultWindowSize.width,
                height: 640
            );

            window.setContentSize(screenshotWindowSize);

            window.center();

            return;
        }
        #endif

        let autosaveName = NSWindow.FrameAutosaveName(MacOS_SettingsWindowController.frameAutosaveName);
        let hasRestoredFrame = window.setFrameUsingName(autosaveName);

        window.setFrameAutosaveName(autosaveName);

        guard !hasRestoredFrame else {
            return;
        }

        window.center();
    }

    ///
    /// macOS Settings Window Controller - Restored pane.
    ///
    /// Reads the last selected pane from user defaults, falling back to
    /// Workers when nothing usable was saved. A Debug screenshot scene always
    /// opens on Workers.
    ///
    /// - Returns: The pane to open on.
    ///
    /// - Since: 2.2.0
    ///
    private static func restoredPane() -> MacOS_SettingsPane {
        #if DEBUG
        if ScreenshotScene.active != nil {
            return .workers;
        }
        #endif

        guard let storedPane = UserDefaults.standard.string(forKey: MacOS_SettingsWindowController.selectedPaneDefaultsKey) else {
            return .workers;
        }

        return MacOS_SettingsPane(rawValue: storedPane) ?? .workers;
    }

    ///
    /// macOS Settings Window Controller - Make split view controller.
    ///
    /// Builds the sidebar and detail split items and returns them with their
    /// hosting controllers, so the detail pane can be swapped later.
    ///
    /// - Parameter selectionModel: Selection model.
    /// - Parameter deploymentStore: Deployment store.
    ///
    /// - Returns: The split view controller and both hosting controllers.
    ///
    /// - Since: 2.2.0
    ///
    private static func makeSplitViewController(
        selectionModel: MacOS_SettingsSelectionModel,
        deploymentStore: DeploymentStore
    ) -> (
        splitViewController: NSSplitViewController,
        sidebarHostingController: NSHostingController<AnyView>,
        detailHostingController: NSHostingController<AnyView>
    ) {
        let sidebarRootView = AnyView(MacOS_SettingsSidebarRoot(selectionModel: selectionModel));
        let sidebarHostingController = NSHostingController(rootView: sidebarRootView);

        sidebarHostingController.sizingOptions = [];

        let sidebarItem = NSSplitViewItem(sidebarWithViewController: sidebarHostingController);

        sidebarItem.minimumThickness = MacOS_SettingsWindowController.sidebarMinimumThickness;
        sidebarItem.maximumThickness = MacOS_SettingsWindowController.sidebarMaximumThickness;
        sidebarItem.canCollapse = true;
        sidebarItem.canCollapseFromWindowResize = false;

        let detailRootView = MacOS_SettingsWindowController.makeDetailView(
            for: selectionModel.selectedPane,
            deploymentStore: deploymentStore
        );
        let detailHostingController = NSHostingController(rootView: detailRootView);

        detailHostingController.sizingOptions = [];

        let detailItem = NSSplitViewItem(viewController: detailHostingController);

        detailItem.minimumThickness = MacOS_SettingsWindowController.detailMinimumThickness;
        detailItem.canCollapse = false;

        let splitViewController = NSSplitViewController();

        splitViewController.splitView.dividerStyle = .thin;

        #if DEBUG
        if ScreenshotScene.active == nil {
            splitViewController.splitView.autosaveName = NSSplitView.AutosaveName(MacOS_SettingsWindowController.splitViewAutosaveName);
        }
        #else
        splitViewController.splitView.autosaveName = NSSplitView.AutosaveName(MacOS_SettingsWindowController.splitViewAutosaveName);
        #endif

        splitViewController.addSplitViewItem(sidebarItem);
        splitViewController.addSplitViewItem(detailItem);

        return (splitViewController, sidebarHostingController, detailHostingController);
    }

    ///
    /// macOS Settings Window Controller - Make detail view.
    ///
    /// Builds the SwiftUI view for a pane with the deployment store injected,
    /// erased so any pane fits the detail hosting controller.
    ///
    /// - Parameter pane: Pane.
    /// - Parameter deploymentStore: Deployment store.
    ///
    /// - Returns: The pane view, ready for the detail hosting controller.
    ///
    /// - Since: 2.2.0
    ///
    private static func makeDetailView(for pane: MacOS_SettingsPane, deploymentStore: DeploymentStore) -> AnyView {
        let paneView: AnyView;

        switch pane {
            case .workers:
                paneView = AnyView(MacOS_WorkersPane());
            case .appearance:
                paneView = AnyView(MacOS_AppearancePane());
            case .about:
                paneView = AnyView(MacOS_AboutPane());
        }

        return AnyView(
            paneView
                .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
                .environmentObject(deploymentStore)
        );
    }

    ///
    /// macOS Settings Window Controller - Window title.
    ///
    /// Window title for a pane, using the same words as the pane's row in
    /// the sidebar list.
    ///
    /// - Parameter pane: Pane.
    ///
    /// - Returns: The localized window title.
    ///
    /// - Since: 2.2.0
    ///
    private static func windowTitle(for pane: MacOS_SettingsPane) -> String {
        switch pane {
            case .workers:
                return String(localized: "Workers");
            case .appearance:
                return String(localized: "Appearance");
            case .about:
                return String(localized: "About");
        }
    }
}
