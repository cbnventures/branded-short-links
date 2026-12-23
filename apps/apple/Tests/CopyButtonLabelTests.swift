import SwiftUI;
import Testing;

@testable import BSL;

///
/// Copy Button Label Tests.
///
/// Covers that tapping Copy keeps the label's size, so a code block's text
/// never rewraps and the block never changes height.
///
/// - Since: 2.3.0
///
@MainActor
internal struct CopyButtonLabelTests {
    ///
    /// Copy Button Label Tests - Rendered size.
    ///
    /// Renders the label and returns its pixel size.
    ///
    /// - Parameter isCopied: Is copied.
    ///
    /// - Returns: The width and height.
    ///
    /// - Since: 2.3.0
    ///
    private func renderedSize(isCopied: Bool) -> (width: Int, height: Int)? {
        let renderer = ImageRenderer(content: CopyButtonLabel(isCopied: isCopied).font(.footnote.weight(.semibold)));

        renderer.scale = 2;

        guard let image = renderer.cgImage else {
            return nil;
        }

        return (image.width, image.height);
    }

    ///
    /// Copy Button Label Tests - Same size.
    ///
    /// "Copy" and "Copied" take the same width and height.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func copiedKeepsTheSameSize() throws {
        let copySize = try #require(self.renderedSize(isCopied: false));
        let copiedSize = try #require(self.renderedSize(isCopied: true));

        #expect(copySize.width == copiedSize.width);
        #expect(copySize.height == copiedSize.height);
    }

    ///
    /// Copy Button Label Tests - Wide enough for Copied.
    ///
    /// The label is at least as wide as "Copied" alone, so the wider text
    /// never gets cut off.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func reservesTheWiderLabel() throws {
        let renderer = ImageRenderer(content: Label("Copied", systemImage: "checkmark").font(.footnote.weight(.semibold)));

        renderer.scale = 2;

        let copiedOnly = try #require(renderer.cgImage);
        let copySize = try #require(self.renderedSize(isCopied: false));

        #expect(copySize.width >= copiedOnly.width);
    }
}
