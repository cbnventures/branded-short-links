import SwiftUI;
import UIKit;

///
/// iOS Share Button.
///
/// Share control for a short link on iPhone and iPad, presenting the system
/// share sheet from the bottom of the screen.
///
/// - Since: 2.2.0
///
internal struct iOS_ShareButton<ShareLabel: View>: View {
    ///
    /// iOS Share Button - URL.
    ///
    /// Short link to share.
    ///
    /// - Since: 2.2.0
    ///
    internal let url: URL;

    ///
    /// iOS Share Button - Presentation delay.
    ///
    /// Wait before presenting, so a context menu has finished closing before
    /// the share sheet opens.
    ///
    /// - Since: 2.2.0
    ///
    internal var presentationDelay: Duration = .zero;

    ///
    /// iOS Share Button - Label.
    ///
    /// Content shown on the control.
    ///
    /// - Since: 2.2.0
    ///
    @ViewBuilder internal let label: () -> ShareLabel;

    ///
    /// iOS Share Button - Body.
    ///
    /// A button that presents the system share sheet.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        Button {
            let url = self.url;
            let presentationDelay = self.presentationDelay;

            Task { @MainActor in
                if presentationDelay > .zero {
                    try? await Task.sleep(for: presentationDelay);
                }

                iOS_ShareSheet.present(url);
            };
        } label: {
            self.label();
        }
    }
}

///
/// iOS Share Sheet.
///
/// Presents the system share sheet from the top-most view controller, so it
/// slides up from the bottom instead of zooming out of the tapped control.
///
/// - Since: 2.2.0
///
internal enum iOS_ShareSheet {
    ///
    /// iOS Share Sheet - Present.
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
