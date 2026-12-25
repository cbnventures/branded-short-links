#if os(macOS)
import AppKit;
import Testing;

@testable import BSL;

///
/// macOS Trackers View Tests.
///
/// Checks that each tracker type gets its own SF Symbol on the Trackers
/// screen, and that a type this build doesn't know still gets one.
///
/// - Since: 2.3.0
///
@MainActor
internal struct MacOS_TrackersViewTests {
    ///
    /// macOS Trackers View Tests - Gives each type its own symbol.
    ///
    /// Google Analytics 4, Facebook Pixel, ntfy, Reverse Proxy for ntfy,
    /// Plain Text, and PostHog each get a different symbol.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func givesEachTypeItsOwnSymbol() {
        let systemImages = TrackerType.allCases.map { trackerType in MacOS_TrackersView.systemImage(forRawType: trackerType.rawValue) };

        #expect(systemImages == [
            "chart.bar.xaxis",
            "megaphone",
            "bell.badge",
            "arrow.triangle.branch",
            "doc.plaintext",
            "chart.line.uptrend.xyaxis",
        ]);
        #expect(Set(systemImages).count == TrackerType.allCases.count);
    }

    ///
    /// macOS Trackers View Tests - Falls back for unknown types.
    ///
    /// A type added to the Worker after this build shows the general
    /// tracker symbol.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func fallsBackForUnknownTypes() {
        #expect(MacOS_TrackersView.systemImage(forRawType: "matomo") == "antenna.radiowaves.left.and.right");
    }

    ///
    /// macOS Trackers View Tests - Uses symbols that exist.
    ///
    /// Every symbol, the fallback included, is a real SF Symbol, so no row
    /// draws an empty tile.
    ///
    /// - Parameter rawType: Raw type.
    ///
    /// - Since: 2.3.0
    ///
    @Test(arguments: TrackerType.allCases.map { trackerType in trackerType.rawValue } + ["matomo"])
    internal func usesSymbolsThatExist(rawType: String) {
        let systemImage = MacOS_TrackersView.systemImage(forRawType: rawType);

        #expect(NSImage(systemSymbolName: systemImage, accessibilityDescription: nil) != nil);
    }
}
#endif
