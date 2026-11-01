import Foundation;
#if canImport(UIKit)
import UIKit;
#elseif canImport(AppKit)
import AppKit;
#endif

///
/// Platform Clipboard.
///
/// Copies plain text to the system pasteboard on iOS and macOS, so shared
/// views can offer Copy without branching on the platform.
///
/// - Since: 2.1.2
///
internal enum PlatformClipboard {
    ///
    /// Platform Clipboard - Copy.
    ///
    /// Replaces the pasteboard contents with the given text. Short links are
    /// public, so the value may sync through Universal Clipboard.
    ///
    /// - Parameter text: Text.
    ///
    /// - Since: 2.1.2
    ///
    @MainActor
    internal static func copy(_ text: String) {
        #if os(macOS)
        let pasteboard = NSPasteboard.general;

        pasteboard.clearContents();
        pasteboard.setString(text, forType: .string);
        #else
        UIPasteboard.general.string = text;
        #endif
    }
}
