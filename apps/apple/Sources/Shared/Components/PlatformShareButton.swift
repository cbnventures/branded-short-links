import SwiftUI;
#if os(iOS)
import UIKit;
#endif

///
/// Platform Share Button.
///
/// Share control for a short link. On iOS it presents the system share
/// sheet as a sheet that slides up from the bottom of the screen; on macOS
/// it keeps the standard share menu.
///
/// - Since: 2.2.0
///
internal struct PlatformShareButton<ShareLabel: View>: View {
    ///
    /// Platform Share Button - URL.
    ///
    /// Short link to share.
    ///
    /// - Since: 2.2.0
    ///
    internal let url: URL;

    ///
    /// Platform Share Button - Presentation delay.
    ///
    /// Wait before presenting on iOS, so a context menu has finished closing
    /// before the share sheet opens.
    ///
    /// - Since: 2.2.0
    ///
    internal var presentationDelay: Duration = .zero;

    ///
    /// Platform Share Button - Label.
    ///
    /// Content shown on the control.
    ///
    /// - Since: 2.2.0
    ///
    @ViewBuilder internal let label: () -> ShareLabel;

    ///
    /// Platform Share Button - Body.
    ///
    /// A button that presents the share sheet on iOS, or a share link on
    /// macOS.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        #if os(iOS)
        Button {
            let url = self.url;
            let presentationDelay = self.presentationDelay;

            Task { @MainActor in
                if presentationDelay > .zero {
                    try? await Task.sleep(for: presentationDelay);
                }

                PlatformShareSheet.present(url);
            };
        } label: {
            self.label();
        }
        #else
        ShareLink(item: self.url) {
            self.label();
        }
        #endif
    }
}

#if os(iOS)
///
/// Platform Share Sheet.
///
/// Presents the system share sheet from the top-most view controller, so it
/// slides up from the bottom instead of zooming out of the tapped control.
///
/// - Since: 2.2.0
///
internal enum PlatformShareSheet {
    ///
    /// Platform Share Sheet - Present.
    ///
    /// Shows the share sheet for the URL over whatever is on screen,
    /// including other sheets. On iPad it appears centered without an arrow.
    ///
    /// - Parameter url: URL.
    ///
    /// - Since: 2.2.0
    ///
    @MainActor
    internal static func present(_ url: URL) {
        let windowScenes = UIApplication.shared.connectedScenes.compactMap { scene in scene as? UIWindowScene };
        let activeScene = windowScenes.first { scene in scene.activationState == .foregroundActive } ?? windowScenes.first;

        guard var presenter = activeScene?.keyWindow?.rootViewController else {
            return;
        }

        while let presented = presenter.presentedViewController, !presented.isBeingDismissed {
            presenter = presented;
        }

        let activityViewController = UIActivityViewController(activityItems: [url], applicationActivities: nil);

        if let popover = activityViewController.popoverPresentationController {
            popover.sourceView = presenter.view;
            popover.sourceRect = CGRect(x: presenter.view.bounds.midX, y: presenter.view.bounds.midY, width: 0, height: 0);
            popover.permittedArrowDirections = [];
        }

        presenter.present(activityViewController, animated: true);
    }
}
#endif
