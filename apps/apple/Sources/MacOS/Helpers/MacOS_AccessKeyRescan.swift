import SwiftUI;

///
/// macOS Access Key Rescan.
///
/// The re-scan action for a Worker whose access key changed on macOS: Paste
/// Link. The new key replaces the old one on the same Worker entry, keeping
/// its place.
///
/// - Since: UNRELEASED
///
internal enum MacOS_AccessKeyRescan {
    ///
    /// macOS Access Key Rescan - Button title.
    ///
    /// The existing "Paste Link" title.
    ///
    /// - Since: UNRELEASED
    ///
    internal static var buttonTitle: LocalizedStringKey {
        return "Paste Link";
    }

    ///
    /// macOS Access Key Rescan - Is available.
    ///
    /// Whether the Mac can paste a setup link from the clipboard.
    ///
    /// - Since: UNRELEASED
    ///
    @MainActor
    internal static var isAvailable: Bool {
        return true;
    }
}

///
/// macOS Access Key Rescan Modifier.
///
/// Reads a bsl link from the clipboard when asked and shows an alert if the
/// new key cannot be saved.
///
/// - Since: UNRELEASED
///
private struct MacOS_AccessKeyRescanModifier: ViewModifier {
    ///
    /// macOS Access Key Rescan Modifier - Is requested.
    ///
    /// Set by the Paste Link button.
    ///
    /// - Since: UNRELEASED
    ///
    @Binding fileprivate var isRequested: Bool;

    ///
    /// macOS Access Key Rescan Modifier - Deployment store.
    ///
    /// Shared store that checks and saves the new key.
    ///
    /// - Since: UNRELEASED
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// macOS Access Key Rescan Modifier - Issue.
    ///
    /// Why the new key wasn't saved.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var issue: String? = nil;

    ///
    /// macOS Access Key Rescan Modifier - Issue binding.
    ///
    /// Presents the alert while there is an issue.
    ///
    /// - Since: UNRELEASED
    ///
    private var issueBinding: Binding<Bool> {
        return Binding(
            get: {
                return self.issue != nil;
            },
            set: { isPresented in
                if !isPresented {
                    self.issue = nil;
                }
            }
        );
    }

    ///
    /// macOS Access Key Rescan Modifier - Body.
    ///
    /// Attaches clipboard paste handling and the alert.
    ///
    /// - Parameter content: Content.
    ///
    /// - Returns: The content with the re-scan attached.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate func body(content: Content) -> some View {
        content
            .onChange(of: self.isRequested) { _, isRequested in
                guard isRequested else {
                    return;
                }

                self.isRequested = false;
                self.pasteLink();
            }
            .alert("Couldn't Update the Access Key", isPresented: self.issueBinding) {
                Button("OK", role: .cancel) {};
            } message: {
                Text(verbatim: self.issue ?? "");
            };
    }

    ///
    /// macOS Access Key Rescan Modifier - Paste link.
    ///
    /// Reads a bsl link from the clipboard.
    ///
    /// - Since: UNRELEASED
    ///
    private func pasteLink() {
        guard let clipboardText = PlatformClipboard.string(), let appLink = AppLink.parse(text: clipboardText) else {
            self.issue = "The clipboard doesn't hold a Branded Short Links setup link.";

            return;
        }

        self.handle(appLink);
    }

    ///
    /// macOS Access Key Rescan Modifier - Handle.
    ///
    /// Saves the key from a setup link for this Worker, or explains why not.
    ///
    /// - Parameter appLink: App link.
    ///
    /// - Since: UNRELEASED
    ///
    private func handle(_ appLink: AppLink) {
        guard case .addWorker(let addWorkerLink) = appLink else {
            self.issue = AccessKeyReplacementError.differentWorker.errorDescription;

            return;
        }

        Task {
            do {
                try await self.deploymentStore.replaceAccessKey(with: addWorkerLink);
            } catch {
                self.issue = error.localizedDescription;
            }
        };
    }
}

extension View {
    ///
    /// View - Access key rescan.
    ///
    /// Attaches the macOS clipboard paste re-scan flow for a changed access
    /// key.
    ///
    /// - Parameter isRequested: Is requested.
    ///
    /// - Returns: The view with the re-scan attached.
    ///
    /// - Since: UNRELEASED
    ///
    internal func accessKeyRescan(isRequested: Binding<Bool>) -> some View {
        return self.modifier(MacOS_AccessKeyRescanModifier(isRequested: isRequested));
    }
}
