import AppKit;
import SwiftUI;

///
/// macOS Home Command Actions.
///
/// Actions the main window's home view hands to the menu bar commands,
/// since the search field's focus lives in the view's own state.
///
/// - Since: 2.3.0
///
internal struct MacOS_HomeCommandActions {
    ///
    /// macOS Home Command Actions - Focus search.
    ///
    /// Moves the keyboard into the sidebar search field (⌘F).
    ///
    /// - Since: 2.3.0
    ///
    internal let focusSearch: () -> Void;

    ///
    /// macOS Home Command Actions - New link.
    ///
    /// Opens New Link, or nil when the token can't add links.
    ///
    /// - Since: 2.3.0
    ///
    internal var newLink: (() -> Void)? = nil;

    ///
    /// macOS Home Command Actions - Edit selected link.
    ///
    /// Opens Edit Link on the selected link, or nil.
    ///
    /// - Since: 2.3.0
    ///
    internal var editSelectedLink: (() -> Void)? = nil;

    ///
    /// macOS Home Command Actions - Delete selected link.
    ///
    /// Asks to delete the selected link, or nil.
    ///
    /// - Since: 2.3.0
    ///
    internal var deleteSelectedLink: (() -> Void)? = nil;

    ///
    /// macOS Home Command Actions - Show unlock.
    ///
    /// Opens the unlock sheet on this window.
    ///
    /// - Since: 2.3.0
    ///
    internal var showUnlock: (() -> Void)? = nil;

    ///
    /// macOS Home Command Actions - Restore purchase.
    ///
    /// Opens the unlock sheet and restores, so the answer shows there.
    ///
    /// - Since: 2.3.0
    ///
    internal var restorePurchase: (() -> Void)? = nil;

    ///
    /// macOS Home Command Actions - Show worker settings.
    ///
    /// Opens Worker Settings in this window, or nil outside Database mode or while a
    /// sheet is open.
    ///
    /// - Since: 2.3.0
    ///
    internal var showWorkerSettings: (() -> Void)? = nil;
}

extension FocusedValues {
    ///
    /// Focused Values - Home command actions.
    ///
    /// Published by the macOS home view while its window is focused, so items like
    /// Search Links, Worker Settings, and the Worker items turn off everywhere else.
    ///
    /// - Since: 2.3.0
    ///
    @Entry internal var homeCommandActions: MacOS_HomeCommandActions? = nil;
}

///
/// macOS App Commands.
///
/// Menu bar items: About, Settings…, Help, New Window, unlock items, and in the
/// View menu Refresh Links (⌘R), Search Links (⌘F), Worker Settings, and ⌘1 to ⌘9.
/// Worker Settings, New Link (⌘N), Edit Link, and Delete Link need Database mode.
///
/// - Since: 2.2.0
///
internal struct MacOS_AppCommands: Commands {
    ///
    /// macOS App Commands - Deployment store.
    ///
    /// Shared store observed so Refresh Links turns off while no Worker is
    /// showing or while a refresh is already running.
    ///
    /// - Since: 2.2.0
    ///
    @ObservedObject private var deploymentStore: DeploymentStore;

    ///
    /// macOS App Commands - Home command actions.
    ///
    /// Actions from the home view, or nil while the Add Worker screen, the
    /// Settings window, or no window is focused.
    ///
    /// - Since: 2.3.0
    ///
    @FocusedValue(\.homeCommandActions) private var homeCommandActions;

    ///
    /// macOS App Commands - Purchase store.
    ///
    /// Shared store observed so Unlock Editing… hides once unlocked.
    ///
    /// - Since: 2.3.0
    ///
    @ObservedObject private var purchaseStore: PurchaseStore;

    ///
    /// macOS App Commands - Open window.
    ///
    /// Opens another main window for New Window (⌥⌘N).
    ///
    /// - Since: 2.3.0
    ///
    @Environment(\.openWindow) private var openWindow;

    ///
    /// macOS App Commands - Constructor.
    ///
    /// Takes the stores from the app entry point, since commands sit above
    /// the window environment.
    ///
    /// - Parameter deploymentStore: Deployment store.
    /// - Parameter purchaseStore: Purchase store.
    ///
    /// - Since: 2.2.0
    ///
    internal init(deploymentStore: DeploymentStore, purchaseStore: PurchaseStore) {
        self._deploymentStore = ObservedObject(wrappedValue: deploymentStore);
        self._purchaseStore = ObservedObject(wrappedValue: purchaseStore);
    }

    ///
    /// macOS App Commands - Action.
    ///
    /// One of the home view's optional actions, or nil when the home view
    /// isn't focused.
    ///
    /// - Parameter keyPath: Key path.
    ///
    /// - Returns: The action, or nil.
    ///
    /// - Since: 2.3.0
    ///
    private func action(_ keyPath: KeyPath<MacOS_HomeCommandActions, (() -> Void)?>) -> (() -> Void)? {
        guard let homeCommandActions = self.homeCommandActions else {
            return nil;
        }

        return homeCommandActions[keyPath: keyPath];
    }

    ///
    /// macOS App Commands - Run.
    ///
    /// Runs an optional action.
    ///
    /// - Parameter keyPath: Key path.
    ///
    /// - Since: 2.3.0
    ///
    private func run(_ keyPath: KeyPath<MacOS_HomeCommandActions, (() -> Void)?>) {
        if let action = self.action(keyPath) {
            action();
        }
    }

    ///
    /// macOS App Commands - Is refresh disabled.
    ///
    /// Whether Refresh Links has nothing to do, because no Worker or demo is
    /// showing or a request is already in flight.
    ///
    /// - Since: 2.2.0
    ///
    private var isRefreshDisabled: Bool {
        if self.deploymentStore.hasNoWorker {
            return true;
        }

        return self.deploymentStore.isRefreshing;
    }

    ///
    /// macOS App Commands - Is search disabled.
    ///
    /// Whether Search Links has nothing to focus, because no Worker or demo
    /// is showing or the home view is not in the focused window.
    ///
    /// - Since: 2.3.0
    ///
    private var isSearchDisabled: Bool {
        if self.deploymentStore.hasNoWorker {
            return true;
        }

        return self.homeCommandActions == nil;
    }

    ///
    /// macOS App Commands - Shortcut workers.
    ///
    /// Added Workers that get a number shortcut, the first nine in list
    /// order, paired with the number that picks each one.
    ///
    /// - Since: 2.3.0
    ///
    private var shortcutWorkers: [(number: Int, worker: DeploymentCredentials)] {
        let workers = self.deploymentStore.workers;
        let numbers = Array(1...9);

        return numbers.compactMap { number in
            guard let workerIndex = LinkSelection.workerShortcutIndex(number: number, workerCount: workers.count) else {
                return nil;
            }

            return (number: number, worker: workers[workerIndex]);
        };
    }

    ///
    /// macOS App Commands - Body.
    ///
    /// Replaces About and Settings so they open the AppKit window, adds
    /// Refresh Links, Search Links, Worker Settings, and the Worker items to the View
    /// menu, and replaces Help, since the app ships no help book.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some Commands {
        CommandGroup(replacing: .appInfo) {
            Button("About Branded Short Links") {
                MacOS_OpenSettings.invoke(pane: .about);
            };

            Divider();

            if !self.purchaseStore.isUnlocked {
                Button("Unlock Editing…") {
                    self.run(\.showUnlock);
                }
                .disabled(self.action(\.showUnlock) == nil);
            }

            Button("Restore Purchase") {
                self.run(\.restorePurchase);
            }
            .disabled(self.action(\.restorePurchase) == nil);
        }

        CommandGroup(replacing: .newItem) {
            Button("New Link") {
                self.run(\.newLink);
            }
            .keyboardShortcut("n", modifiers: .command)
            .disabled(self.action(\.newLink) == nil);

            Button("New Window") {
                self.openWindow(id: BrandedShortLinksApp.mainWindowID);
            }
            .keyboardShortcut("n", modifiers: [.command, .option]);
        }

        CommandGroup(after: .pasteboard) {
            Divider();

            Button("Edit Link") {
                self.run(\.editSelectedLink);
            }
            .disabled(self.action(\.editSelectedLink) == nil);

            Button("Delete Link") {
                self.run(\.deleteSelectedLink);
            }
            .disabled(self.action(\.deleteSelectedLink) == nil);
        }

        CommandGroup(replacing: .appSettings) {
            Button {
                MacOS_OpenSettings.invoke();
            } label: {
                Label("Settings…", systemImage: "gearshape");
            }
            .keyboardShortcut(",", modifiers: .command);
        }

        CommandGroup(after: .toolbar) {
            Button("Refresh Links") {
                Task {
                    await self.deploymentStore.refresh();
                };
            }
            .keyboardShortcut("r", modifiers: .command)
            .disabled(self.isRefreshDisabled);

            Button("Search Links") {
                if let homeCommandActions = self.homeCommandActions {
                    homeCommandActions.focusSearch();
                }
            }
            .keyboardShortcut("f", modifiers: .command)
            .disabled(self.isSearchDisabled);

            Button("Worker Settings") {
                self.run(\.showWorkerSettings);
            }
            .disabled(self.action(\.showWorkerSettings) == nil);

            if !self.deploymentStore.workers.isEmpty {
                Divider();

                ForEach(self.shortcutWorkers, id: \.worker.id) { shortcutWorker in
                    let shortcutWorkerID = shortcutWorker.worker.id;
                    let shortcutKey = KeyEquivalent(Character(String(shortcutWorker.number)));

                    Button {
                        self.deploymentStore.selectWorker(shortcutWorkerID);
                    } label: {
                        Text(verbatim: shortcutWorker.worker.deploymentHost);
                    }
                    .keyboardShortcut(shortcutKey, modifiers: .command)
                    .disabled(self.homeCommandActions == nil);
                }
            }
        }

        CommandGroup(replacing: .help) {
            Button("Branded Short Links Help") {
                if let documentationURL = ProductLinks.documentationURL {
                    NSWorkspace.shared.open(documentationURL);
                }
            }
            .keyboardShortcut("?", modifiers: .command);
        }
    }
}
