import SwiftUI;

///
/// macOS App Commands.
///
/// Menu bar commands: Settings… (⌘,) opens the AppKit Settings window, and
/// Refresh Links (⌘R) in the View menu reloads the shown Worker's links.
///
/// - Since: 2.1.2
///
internal struct MacOS_AppCommands: Commands {
    ///
    /// macOS App Commands - Deployment store.
    ///
    /// Shared store observed so Refresh Links turns off while no Worker is
    /// showing or while a refresh is already running.
    ///
    /// - Since: 2.1.2
    ///
    @ObservedObject private var deploymentStore: DeploymentStore;

    ///
    /// macOS App Commands - Constructor.
    ///
    /// Takes the store from the app entry point, since commands sit above
    /// the window environment.
    ///
    /// - Parameter deploymentStore: Deployment store.
    ///
    /// - Since: 2.1.2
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
    /// - Since: 2.1.2
    ///
    private var isRefreshDisabled: Bool {
        if self.deploymentStore.hasNoWorker {
            return true;
        }

        return self.deploymentStore.isRefreshing;
    }

    ///
    /// macOS App Commands - Body.
    ///
    /// Replaces the standard Settings item so it opens the AppKit window, and
    /// adds Refresh Links after the toolbar items in the View menu.
    ///
    /// - Since: 2.1.2
    ///
    internal var body: some Commands {
        CommandGroup(replacing: .appSettings) {
            Button("Settings…") {
                MacOS_OpenSettings.invoke();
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
        }
    }
}
