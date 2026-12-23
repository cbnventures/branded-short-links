import SwiftUI;

///
/// Copy Button Label.
///
/// "Copy" with its symbol, swapped for "Copied" with a checkmark after a
/// copy. Both versions are laid out and the wider one sets the size, so
/// tapping Copy never resizes the button or rewraps the text beside it.
///
/// - Since: UNRELEASED
///
internal struct CopyButtonLabel: View {
    ///
    /// Copy Button Label - Is copied.
    ///
    /// Whether the label shows "Copied" with a checkmark.
    ///
    /// - Since: UNRELEASED
    ///
    internal let isCopied: Bool;

    ///
    /// Copy Button Label - Alignment.
    ///
    /// Where the shorter label sits inside the reserved width, such as
    /// leading when the button sits under the text it copies.
    ///
    /// - Since: UNRELEASED
    ///
    internal var alignment: Alignment = .center;

    ///
    /// Copy Button Label - Body.
    ///
    /// Stacks both versions, hiding all but the current one, and crossfades
    /// between them.
    ///
    /// - Since: UNRELEASED
    ///
    internal var body: some View {
        ZStack(alignment: self.alignment) {
            Label("Copy", systemImage: "doc.on.doc")
                .opacity((self.isCopied) ? 0 : 1);

            Label("Copied", systemImage: "checkmark")
                .opacity((self.isCopied) ? 1 : 0);
        }
        .animation(.easeOut(duration: 0.15), value: self.isCopied)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel((self.isCopied) ? Text("Copied") : Text("Copy"));
    }
}
