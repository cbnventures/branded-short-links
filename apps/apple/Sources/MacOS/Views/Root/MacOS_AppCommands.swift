import AppKit;
import SwiftUI;

///
/// macOS Home Command Actions.
///
/// Actions the main window's home view hands to the menu bar commands,
/// since the search field's focus lives in the view's own state.
///
/// - Since: UNRELEASED
///
internal struct MacOS_HomeCommandActions {
    ///
    /// macOS Home Command Actions - Focus search.
    ///
    /// Moves the keyboard into the sidebar search field (⌘F).
    ///
    /// - Since: UNRELEASED
    ///
    internal let focusSearch: () -> Void;
}

extension FocusedValues {
    ///
    /// Focused Values - Home command actions.
    ///
    /// Published by the macOS home view while its window is focused, so
    /// Search Links and the Worker items turn off everywhere else.
    ///
    /// - Since: UNRELEASED
    ///
    @Entry internal var homeCommandActions: MacOS_HomeCommandActions? = nil;
}

///
/// macOS App Commands.
///
/// Menu bar commands: About Branded Short Links opens the About pane,
/// Settings… (⌘,) opens the AppKit Settings window, Refresh Links (⌘R),
/// Search Links (⌘F), and one item per Worker (⌘1 to ⌘9) in the View menu
/// reload, search, and switch the shown Worker's links, and Branded Short
/// Links Help (⌘?) opens the documentation.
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
    /// - Since: UNRELEASED
    ///
    @FocusedValue(\.homeCommandActions) private var homeCommandActions;

    ///
    /// macOS App Commands - Constructor.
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
    /// - Since: UNRELEASED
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
    /// - Since: UNRELEASED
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
    /// Replaces the standard About and Settings items so they open the AppKit
    /// window, adds Refresh Links, Search Links, and the Worker items after
    /// the toolbar items in the View menu, and replaces the Help item, since
    /// the app ships no help book.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some Commands {
        CommandGroup(replacing: .appInfo) {
            Button("About Branded Short Links") {
                MacOS_OpenSettings.invoke(pane: .about);
            };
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
