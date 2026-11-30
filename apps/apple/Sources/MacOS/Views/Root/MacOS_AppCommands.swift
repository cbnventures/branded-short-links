import AppKit;
import SwiftUI;

///
/// macOS App Commands.
///
/// Menu bar commands: About Branded Short Links opens the About pane,
/// Settings… (⌘,) opens the AppKit Settings window, Refresh Links (⌘R) in
/// the View menu reloads the shown Worker's links, and Branded Short Links
/// Help (⌘?) opens the documentation.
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
    /// macOS App Commands - Body.
    ///
    /// Replaces the standard About and Settings items so they open the AppKit
    /// window, adds Refresh Links after the toolbar items in the View menu,
    /// and replaces the Help item, since the app ships no help book.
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
