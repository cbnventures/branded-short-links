import Foundation;
import SwiftUI;

///
/// Copy Feedback Store.
///
/// Copies a link's short URL for the links list and keeps the brief
/// confirmation that follows: the row's checkmark, the "Copied" toast, and
/// the haptic trigger.
///
/// - Since: 2.2.0
///
@MainActor
internal final class CopyFeedbackStore: ObservableObject {
    ///
    /// Copy Feedback Store - Copied link ID.
    ///
    /// Link whose Copy button shows the checkmark, cleared after a moment.
    ///
    /// - Since: 2.2.0
    ///
    @Published internal private(set) var copiedLinkID: DeploymentLink.ID? = nil;

    ///
    /// Copy Feedback Store - Toast message.
    ///
    /// Words in the toast near the bottom of the screen, such as "Copied
    /// example.com/github", or nil when the toast is hidden.
    ///
    /// - Since: 2.2.0
    ///
    @Published internal private(set) var toastMessage: String? = nil;

    ///
    /// Copy Feedback Store - Copy count.
    ///
    /// Bumped on every copy, so the success haptic plays even when the same
    /// link is copied twice in a row.
    ///
    /// - Since: 2.2.0
    ///
    @Published internal private(set) var copyCount: Int = 0;

    ///
    /// Copy Feedback Store - Constructor.
    ///
    /// Starts with nothing copied.
    ///
    /// - Since: 2.2.0
    ///
    internal init() {}

    ///
    /// Copy Feedback Store - Copy short link.
    ///
    /// Puts the full branded URL on the pasteboard, shows the confirmation,
    /// announces it to VoiceOver, and clears it after 1.5 seconds unless
    /// another copy happened meanwhile.
    ///
    /// - Parameter link: Link.
    ///
    /// - Since: 2.2.0
    ///
    internal func copyShortLink(_ link: DeploymentLink) {
        PlatformClipboard.copy(link.brandedURL);

        let message = "Copied \(link.displayBrandedURL)";

        self.copyCount += 1;
        self.copiedLinkID = link.id;
        self.toastMessage = message;

        AccessibilityNotification.Announcement(message).post();

        let currentCopyCount = self.copyCount;

        Task {
            do {
                try await Task.sleep(for: .seconds(1.5));
            } catch {
                return;
            }

            guard currentCopyCount == self.copyCount else {
                return;
            }

            withAnimation(.easeOut(duration: 0.2)) {
                self.copiedLinkID = nil;
                self.toastMessage = nil;
            };
        };
    }
}
