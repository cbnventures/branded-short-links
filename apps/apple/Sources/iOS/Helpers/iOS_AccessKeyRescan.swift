import SwiftUI;

///
/// iOS Access Key Rescan.
///
/// The re-scan action for a Worker whose access key changed on iPhone and
/// iPad: Scan QR Code. The new key replaces the old one on the same Worker
/// entry, keeping its place.
///
/// - Since: UNRELEASED
///
internal enum iOS_AccessKeyRescan {
    ///
    /// iOS Access Key Rescan - Button title.
    ///
    /// The existing "Scan QR Code" title.
    ///
    /// - Since: UNRELEASED
    ///
    internal static var buttonTitle: LocalizedStringKey {
        return "Scan QR Code";
    }

    ///
    /// iOS Access Key Rescan - Is available.
    ///
    /// Whether the device can scan a QR code. An iPad without a usable camera
    /// can't scan; opening the bsl link from the Camera app on another device
    /// still works.
    ///
    /// - Since: UNRELEASED
    ///
    @MainActor
    internal static var isAvailable: Bool {
        return iOS_QRCodeScannerView.canScan;
    }
}

///
/// iOS Access Key Rescan Modifier.
///
/// Presents the QR code scanner sheet when asked and shows an alert if the
/// new key cannot be saved.
///
/// - Since: UNRELEASED
///
private struct iOS_AccessKeyRescanModifier: ViewModifier {
    ///
    /// iOS Access Key Rescan Modifier - Is requested.
    ///
    /// Set by the Scan QR Code button.
    ///
    /// - Since: UNRELEASED
    ///
    @Binding fileprivate var isRequested: Bool;

    ///
    /// iOS Access Key Rescan Modifier - Deployment store.
    ///
    /// Shared store that checks and saves the new key.
    ///
    /// - Since: UNRELEASED
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// iOS Access Key Rescan Modifier - Issue.
    ///
    /// Why the new key wasn't saved.
    ///
    /// - Since: UNRELEASED
    ///
    @State private var issue: String? = nil;

    ///
    /// iOS Access Key Rescan Modifier - Issue binding.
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
    /// iOS Access Key Rescan Modifier - Body.
    ///
    /// Attaches the QR code scanner sheet and the alert.
    ///
    /// - Parameter content: Content.
    ///
    /// - Returns: The content with the re-scan attached.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate func body(content: Content) -> some View {
        content
            .sheet(isPresented: self.$isRequested) {
                iOS_QRCodeScannerView { appLink in
                    self.isRequested = false;
                    self.handle(appLink);
                };
            }
            .alert("Couldn't Update the Access Key", isPresented: self.issueBinding) {
                Button("OK", role: .cancel) {};
            } message: {
                Text(verbatim: self.issue ?? "");
            };
    }

    ///
    /// iOS Access Key Rescan Modifier - Handle.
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
    /// Attaches the iOS QR code re-scan flow for a changed access key.
    ///
    /// - Parameter isRequested: Is requested.
    ///
    /// - Returns: The view with the re-scan attached.
    ///
    /// - Since: UNRELEASED
    ///
    internal func accessKeyRescan(isRequested: Binding<Bool>) -> some View {
        return self.modifier(iOS_AccessKeyRescanModifier(isRequested: isRequested));
    }
}
