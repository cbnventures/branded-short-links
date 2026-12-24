import AppKit;
import SwiftUI;

///
/// macOS Sheet Reader.
///
/// Tells a view whether its window has a sheet open, from AppKit's sheet
/// notifications, so menu items can grey out while the sheet blocks the window.
///
/// - Since: 2.3.0
///
private struct MacOS_SheetReader: NSViewRepresentable {
    ///
    /// macOS Sheet Reader - Is showing sheet.
    ///
    /// Whether a sheet is open on the window around the view, set by the reader each
    /// time a sheet begins or ends.
    ///
    /// - Since: 2.3.0
    ///
    @Binding fileprivate var isShowingSheet: Bool;

    ///
    /// macOS Sheet Reader - Make NS view.
    ///
    /// Builds the invisible view that follows its window's sheets and reports each
    /// change to the binding.
    ///
    /// - Parameter context: Context.
    ///
    /// - Returns: The view.
    ///
    /// - Since: 2.3.0
    ///
    fileprivate func makeNSView(context: Context) -> MacOS_SheetReaderView {
        let sheetReaderView = MacOS_SheetReaderView();

        sheetReaderView.onChange = { isShowingSheet in
            self.isShowingSheet = isShowingSheet;
        };

        return sheetReaderView;
    }

    ///
    /// macOS Sheet Reader - Update NS view.
    ///
    /// Points the view at the current binding each time SwiftUI rebuilds the reader, so
    /// changes never reach a stale one.
    ///
    /// - Parameter nsView: NS view.
    /// - Parameter context: Context.
    ///
    /// - Since: 2.3.0
    ///
    fileprivate func updateNSView(_ nsView: MacOS_SheetReaderView, context: Context) {
        nsView.onChange = { isShowingSheet in
            self.isShowingSheet = isShowingSheet;
        };
    }
}

///
/// macOS Sheet Reader View.
///
/// Invisible AppKit view that follows its window's sheet notifications and reports
/// whether a sheet is still attached.
///
/// - Since: 2.3.0
///
private final class MacOS_SheetReaderView: NSView {
    ///
    /// macOS Sheet Reader View - On change.
    ///
    /// Called with whether a sheet is open, each time a sheet begins or ends on the
    /// view's window.
    ///
    /// - Since: 2.3.0
    ///
    fileprivate var onChange: ((Bool) -> Void)? = nil;

    ///
    /// macOS Sheet Reader View - View did move to window.
    ///
    /// Moves the sheet notifications to the view's new window, or removes them when the
    /// view leaves its window.
    ///
    /// - Since: 2.3.0
    ///
    override fileprivate func viewDidMoveToWindow() {
        super.viewDidMoveToWindow();

        let notificationCenter = NotificationCenter.default;

        notificationCenter.removeObserver(self, name: NSWindow.willBeginSheetNotification, object: nil);
        notificationCenter.removeObserver(self, name: NSWindow.didEndSheetNotification, object: nil);

        guard let window = self.window else {
            return;
        }

        notificationCenter.addObserver(self, selector: #selector(self.sheetDidChange(_:)), name: NSWindow.willBeginSheetNotification, object: window);
        notificationCenter.addObserver(self, selector: #selector(self.sheetDidChange(_:)), name: NSWindow.didEndSheetNotification, object: window);
    }

    ///
    /// macOS Sheet Reader View - Sheet did change.
    ///
    /// Reports whether a sheet is open. One counts as open from the moment it begins
    /// until the window has no sheet attached.
    ///
    /// - Parameter notification: Notification.
    ///
    /// - Since: 2.3.0
    ///
    @objc private func sheetDidChange(_ notification: Notification) {
        guard let window = self.window, let onChange = self.onChange else {
            return;
        }

        let isBeginning = notification.name == NSWindow.willBeginSheetNotification;
        let hasAttachedSheet = window.attachedSheet != nil;

        onChange(isBeginning || hasAttachedSheet);
    }
}

extension View {
    ///
    /// View - Sheet reader.
    ///
    /// Puts the sheet reader behind this view, so the binding follows whether its
    /// window has a sheet open.
    ///
    /// - Parameter isShowingSheet: Is showing sheet.
    ///
    /// - Returns: The view with the reader behind it.
    ///
    /// - Since: 2.3.0
    ///
    internal func sheetReader(isShowingSheet: Binding<Bool>) -> some View {
        return self.background(MacOS_SheetReader(isShowingSheet: isShowingSheet));
    }
}
