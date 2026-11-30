import SwiftUI;

///
/// Split Home Command Actions.
///
/// Actions the iPad split view hands to the menu bar commands, since the
/// search field and Settings sheet live in the view's own state.
///
/// - Since: 2.2.0
///
internal struct iOS_SplitHomeCommandActions {
    ///
    /// Split Home Command Actions - Open settings.
    ///
    /// Opens the Settings form sheet, run by Settings… (⌘,) in the app
    /// menu.
    ///
    /// - Since: 2.2.0
    ///
    internal let openSettings: () -> Void;

    ///
    /// Split Home Command Actions - Focus search.
    ///
    /// Moves the keyboard into the sidebar search field (⌘F).
    ///
    /// - Since: 2.2.0
    ///
    internal let focusSearch: () -> Void;
}

extension FocusedValues {
    ///
    /// Focused Values - Split home command actions.
    ///
    /// Published by the iPad split view while it is on screen, so the menu
    /// bar commands appear only in the iPad layout.
    ///
    /// - Since: 2.2.0
    ///
    @Entry internal var splitHomeCommandActions: iOS_SplitHomeCommandActions? = nil;
}

///
/// App Commands.
///
/// iPad menu bar and ⌘ shortcut list: Settings… (⌘,), Refresh Links (⌘R),
/// Search Links (⌘F), and one item per Worker (⌘1 to ⌘9). They show only
/// while the split view is on screen.
///
/// - Since: 2.2.0
///
internal struct iOS_AppCommands: Commands {
    ///
    /// App Commands - Deployment store.
    ///
    /// Shared store observed for the Workers list, the one showing, and
    /// whether a refresh is already running.
    ///
    /// - Since: 2.2.0
    ///
    @ObservedObject private var deploymentStore: DeploymentStore;

    ///
    /// App Commands - Split home command actions.
    ///
    /// Actions from the split view, or nil while the iPhone layout or the
    /// welcome screen is showing.
    ///
    /// - Since: 2.2.0
    ///
    @FocusedValue(\.splitHomeCommandActions) private var splitHomeCommandActions;

    ///
    /// App Commands - Constructor.
    ///
    /// Takes the store from the app entry point, since commands sit above
    /// the window environment.
    ///
    /// - Parameter deploymentStore: Deployment store.
    ///
    /// - Since: 2.2.0
    ///
    internal init(deploymentStore: DeploymentStore) {
        self._deploymentStore = ObservedObject(wrappedValue: deploymentStore);
    }

    ///
    /// App Commands - Shortcut workers.
    ///
    /// Added Workers that get a number shortcut, the first nine in list
    /// order, paired with the number that picks each one.
    ///
    /// - Since: 2.2.0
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
    /// App Commands - Body.
    ///
    /// Replaces the Settings item in the app menu and adds the refresh,
    /// search, and Worker items after the View menu's toolbar items.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some Commands {
        CommandGroup(replacing: .appSettings) {
            if let splitHomeCommandActions = self.splitHomeCommandActions {
                Button {
                    splitHomeCommandActions.openSettings();
                } label: {
                    Label("Settings…", systemImage: "gearshape");
                }
                .keyboardShortcut(",", modifiers: .command);
            }
        }

        CommandGroup(after: .toolbar) {
            if let splitHomeCommandActions = self.splitHomeCommandActions {
                Button {
                    Task {
                        await self.deploymentStore.refresh();
                    };
                } label: {
                    Label("Refresh Links", systemImage: "arrow.clockwise");
                }
                .keyboardShortcut("r", modifiers: .command)
                .disabled(self.deploymentStore.isRefreshing);

                Button {
                    splitHomeCommandActions.focusSearch();
                } label: {
                    Label("Search Links", systemImage: "magnifyingglass");
                }
                .keyboardShortcut("f", modifiers: .command);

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
                        .keyboardShortcut(shortcutKey, modifiers: .command);
                    }
                }
            }
        }
    }
}
