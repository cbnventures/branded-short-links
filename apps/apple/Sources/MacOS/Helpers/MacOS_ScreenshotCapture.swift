#if DEBUG
import AppKit;
import Foundation;

///
/// macOS Screenshot Capture.
///
/// Debug-only. Captures one Branded Short Links window from inside the app
/// when "-ScreenshotOutput <token>" is passed with a screenshot scene.
/// Rendering the app's own windows keeps the native title bar, traffic
/// lights, rounded corners, and window shadow, and needs no Screen Recording
/// access, since nothing outside this process is captured.
///
/// With "-ScreenshotFileDescriptor <number>", the PNG is written to that
/// inherited descriptor, so the capture script picks the destination while
/// the app sandbox stays on.
///
/// - Since: 2.2.0
///
@MainActor
internal enum MacOS_ScreenshotCapture {
    ///
    /// macOS Screenshot Capture - Main window size.
    ///
    /// Size the main window is set to before capture, the app's default
    /// size, so every capture fits the 2880×1800 App Store canvas at 2x.
    ///
    /// - Since: 2.2.0
    ///
    private static let mainWindowSize: NSSize = NSSize(width: 1_040, height: 680);

    ///
    /// macOS Screenshot Capture - Window settle delay.
    ///
    /// Seconds after launch before the main window is sized and brought to
    /// the front.
    ///
    /// - Since: 2.2.0
    ///
    private static let windowSettleDelay: Double = 1.0;

    ///
    /// macOS Screenshot Capture - Scene setup delay.
    ///
    /// Seconds after launch before Settings or the Workers menu opens.
    ///
    /// - Since: 2.2.0
    ///
    private static let sceneSetupDelay: Double = 3.0;

    ///
    /// macOS Screenshot Capture - Capture delay.
    ///
    /// Seconds after launch before the window is captured, so content and
    /// any opened window have settled.
    ///
    /// - Since: 2.2.0
    ///
    private static let captureDelay: Double = 6.0;

    ///
    /// macOS Screenshot Capture - Key window settle delay.
    ///
    /// Seconds between making the captured window key and capturing it, so
    /// it redraws in its active state.
    ///
    /// - Since: 2.2.0
    ///
    private static let keyWindowSettleDelay: Double = 0.5;

    ///
    /// macOS Screenshot Capture - Schedule if requested.
    ///
    /// Sizes the main window, opens what the scene needs, and captures it,
    /// when both a scene and an output token were passed.
    ///
    /// - Since: 2.2.0
    ///
    internal static func scheduleIfRequested() {
        guard let screenshotScene = ScreenshotScene.active else {
            return;
        }

        let arguments = ProcessInfo.processInfo.arguments;

        guard let outputToken = MacOS_ScreenshotCapture.argumentValue(named: "-ScreenshotOutput", in: arguments), !outputToken.isEmpty else {
            return;
        }

        let outputFileDescriptorValue = MacOS_ScreenshotCapture.argumentValue(named: "-ScreenshotFileDescriptor", in: arguments) ?? "";
        let outputFileDescriptor = Int32(outputFileDescriptorValue);

        MacOS_ScreenshotCapture.log("scheduled \(outputToken)");

        DispatchQueue.main.asyncAfter(deadline: .now() + MacOS_ScreenshotCapture.windowSettleDelay) {
            MacOS_ScreenshotCapture.prepareMainWindow();
        };

        DispatchQueue.main.asyncAfter(deadline: .now() + MacOS_ScreenshotCapture.sceneSetupDelay) {
            MacOS_ScreenshotCapture.setUp(screenshotScene, outputToken: outputToken, outputFileDescriptor: outputFileDescriptor);
        };

        guard screenshotScene != .workers else {
            return;
        }

        DispatchQueue.main.asyncAfter(deadline: .now() + MacOS_ScreenshotCapture.captureDelay) {
            MacOS_ScreenshotCapture.capture(screenshotScene, outputToken: outputToken, outputFileDescriptor: outputFileDescriptor);
        };
    }

    ///
    /// macOS Screenshot Capture - Argument value.
    ///
    /// Value right after the named launch argument.
    ///
    /// - Parameter name: Name.
    /// - Parameter arguments: Arguments.
    ///
    /// - Returns: The value, or nil when the argument or its value is missing.
    ///
    /// - Since: 2.2.0
    ///
    private static func argumentValue(named name: String, in arguments: [String]) -> String? {
        guard let argumentIndex = arguments.firstIndex(of: name) else {
            return nil;
        }

        let valueIndex = argumentIndex + 1;

        guard arguments.indices.contains(valueIndex) else {
            return nil;
        }

        return arguments[valueIndex];
    }

    ///
    /// macOS Screenshot Capture - Main window.
    ///
    /// Visible app window that is not Settings.
    ///
    /// - Returns: The main window, or nil when none is showing.
    ///
    /// - Since: 2.2.0
    ///
    private static func mainWindow() -> NSWindow? {
        return NSApplication.shared.windows.first { window in
            window.isVisible
                && window.level == .normal
                && window.identifier != MacOS_SettingsWindowController.windowIdentifier
                && window.canBecomeMain
        };
    }

    ///
    /// macOS Screenshot Capture - Settings window.
    ///
    /// Settings window, when it is showing.
    ///
    /// - Returns: The Settings window, or nil.
    ///
    /// - Since: 2.2.0
    ///
    private static func settingsWindow() -> NSWindow? {
        return NSApplication.shared.windows.first { window in
            window.isVisible
                && window.identifier == MacOS_SettingsWindowController.windowIdentifier
        };
    }

    ///
    /// macOS Screenshot Capture - Prepare main window.
    ///
    /// Gives the main window a fixed size in the middle of the screen, with
    /// frame saving turned off, and brings it to the front.
    ///
    /// - Since: 2.2.0
    ///
    private static func prepareMainWindow() {
        guard let mainWindow = MacOS_ScreenshotCapture.mainWindow() else {
            MacOS_ScreenshotCapture.log("error no-main-window");

            return;
        }

        let mainWindowSize = MacOS_ScreenshotCapture.mainWindowSize;
        let visibleFrame = (mainWindow.screen ?? NSScreen.main)?.visibleFrame ?? NSRect(origin: .zero, size: mainWindowSize);
        let mainWindowOrigin = NSPoint(
            x: (visibleFrame.midX - (mainWindowSize.width / 2)).rounded(),
            y: (visibleFrame.midY - (mainWindowSize.height / 2)).rounded()
        );

        mainWindow.setFrameAutosaveName("");

        mainWindow.setFrame(NSRect(origin: mainWindowOrigin, size: mainWindowSize), display: true, animate: false);

        MacOS_ScreenshotCapture.bringToFront(mainWindow);
    }

    ///
    /// macOS Screenshot Capture - Set up.
    ///
    /// Opens Settings on the Workers pane for the settings scene, or the
    /// Workers menu for the workers scene. The menu capture is scheduled
    /// first, because an open menu keeps tracking until the app quits.
    ///
    /// - Parameter screenshotScene: Screenshot scene.
    /// - Parameter outputToken: Output token.
    /// - Parameter outputFileDescriptor: Output file descriptor.
    ///
    /// - Since: 2.2.0
    ///
    private static func setUp(_ screenshotScene: ScreenshotScene, outputToken: String, outputFileDescriptor: Int32?) {
        switch screenshotScene {
            case .settings: do {
                MacOS_OpenSettings.invoke(pane: .workers);
            }

            case .workers: do {
                let remainingDelay = MacOS_ScreenshotCapture.captureDelay - MacOS_ScreenshotCapture.sceneSetupDelay;

                DispatchQueue.main.asyncAfter(deadline: .now() + remainingDelay) {
                    MacOS_ScreenshotCapture.capture(screenshotScene, outputToken: outputToken, outputFileDescriptor: outputFileDescriptor);
                };

                MacOS_ScreenshotCapture.openWorkerMenu();
            }

            case .links, .linkDetail, .search, .welcome, .linkClicks, .editLink, .trackers, .accessTokens: do {
                return;
            }
        }
    }

    ///
    /// macOS Screenshot Capture - Open worker menu.
    ///
    /// Clicks the Worker identity menu at the top of the sidebar, the same
    /// control a person clicks to switch Workers. SwiftUI draws that menu
    /// without an AppKit control, so the click goes to the Worker mark's
    /// spot: 14 points in and 8 points below the toolbar, 26 points square.
    ///
    /// - Since: 2.2.0
    ///
    private static func openWorkerMenu() {
        guard let mainWindow = MacOS_ScreenshotCapture.mainWindow() else {
            MacOS_ScreenshotCapture.log("error no-main-window");

            return;
        }

        let contentLayoutRect = mainWindow.contentLayoutRect;
        let clickLocation = NSPoint(
            x: contentLayoutRect.minX + 14 + 13,
            y: contentLayoutRect.maxY - 8 - 13
        );
        let mouseEventTypes: [NSEvent.EventType] = [
            .leftMouseDown,
            .leftMouseUp,
        ];

        for mouseEventType in mouseEventTypes {
            guard let mouseEvent = NSEvent.mouseEvent(
                with: mouseEventType,
                location: clickLocation,
                modifierFlags: [],
                timestamp: ProcessInfo.processInfo.systemUptime,
                windowNumber: mainWindow.windowNumber,
                context: nil,
                eventNumber: 0,
                clickCount: 1,
                pressure: 1
            ) else {
                MacOS_ScreenshotCapture.log("error no-mouse-event");

                return;
            }

            NSApplication.shared.postEvent(mouseEvent, atStart: false);
        }
    }

    ///
    /// macOS Screenshot Capture - Capture.
    ///
    /// Captures the scene's window: Settings for the settings scene, the
    /// main window and its open menu for the workers scene, and the main
    /// window otherwise.
    ///
    /// - Parameter screenshotScene: Screenshot scene.
    /// - Parameter outputToken: Output token.
    /// - Parameter outputFileDescriptor: Output file descriptor.
    ///
    /// - Since: 2.2.0
    ///
    private static func capture(_ screenshotScene: ScreenshotScene, outputToken: String, outputFileDescriptor: Int32?) {
        let captureWindow: NSWindow?;

        if screenshotScene == .settings {
            captureWindow = MacOS_ScreenshotCapture.settingsWindow();
        } else {
            captureWindow = MacOS_ScreenshotCapture.mainWindow();
        }

        guard let captureWindow else {
            MacOS_ScreenshotCapture.log("error no-visible-window");

            return;
        }

        if captureWindow.firstResponder is NSText {
            captureWindow.makeFirstResponder(nil);
        }

        // A sheet's first field takes focus when it opens; clear it so the
        // capture shows no focus ring or caret.
        if let attachedSheet = captureWindow.attachedSheet, attachedSheet.firstResponder is NSText {
            attachedSheet.makeFirstResponder(nil);
        }

        guard screenshotScene != .workers else {
            MacOS_ScreenshotCapture.write(screenshotScene, captureWindow: captureWindow, outputToken: outputToken, outputFileDescriptor: outputFileDescriptor);

            return;
        }

        MacOS_ScreenshotCapture.bringToFront(captureWindow);

        DispatchQueue.main.asyncAfter(deadline: .now() + MacOS_ScreenshotCapture.keyWindowSettleDelay) {
            MacOS_ScreenshotCapture.write(screenshotScene, captureWindow: captureWindow, outputToken: outputToken, outputFileDescriptor: outputFileDescriptor);
        };
    }

    ///
    /// macOS Screenshot Capture - Bring to front.
    ///
    /// Makes the app active and the window key, so the capture shows the
    /// colored traffic lights and active title bar.
    ///
    /// - Parameter window: Window.
    ///
    /// - Since: 2.2.0
    ///
    private static func bringToFront(_ window: NSWindow) {
        NSApplication.shared.activate(ignoringOtherApps: true);

        window.makeKeyAndOrderFront(nil);
    }

    ///
    /// macOS Screenshot Capture - Write.
    ///
    /// Renders the window, with any open menu for the workers scene, and
    /// writes it as a PNG.
    ///
    /// - Parameter screenshotScene: Screenshot scene.
    /// - Parameter captureWindow: Capture window.
    /// - Parameter outputToken: Output token.
    /// - Parameter outputFileDescriptor: Output file descriptor.
    ///
    /// - Since: 2.2.0
    ///
    private static func write(_ screenshotScene: ScreenshotScene, captureWindow: NSWindow, outputToken: String, outputFileDescriptor: Int32?) {
        captureWindow.displayIfNeeded();

        var windowIDs: [CGWindowID] = [];

        if screenshotScene == .workers {
            windowIDs.append(contentsOf: MacOS_ScreenshotCapture.menuWindowIDs());
        }

        // A sheet, such as Edit Link, is its own window drawn over the main
        // one, so it is composited in front.
        if let attachedSheet = captureWindow.attachedSheet, attachedSheet.isVisible {
            windowIDs.append(CGWindowID(attachedSheet.windowNumber));
        }

        windowIDs.append(CGWindowID(captureWindow.windowNumber));

        guard let windowImage = MacOS_ScreenshotCapture.image(windowIDs: windowIDs) else {
            MacOS_ScreenshotCapture.log("error no-window-image");

            return;
        }

        let bitmap = NSBitmapImageRep(cgImage: windowImage);

        guard let pngData = bitmap.representation(using: .png, properties: [:]) else {
            MacOS_ScreenshotCapture.log("error no-png-representation");

            return;
        }

        MacOS_ScreenshotCapture.write(pngData, outputToken: outputToken, outputFileDescriptor: outputFileDescriptor);
    }

    ///
    /// macOS Screenshot Capture - Menu window IDs.
    ///
    /// On-screen windows of this app above the normal window level, which is
    /// where an open menu draws.
    ///
    /// - Returns: The menu window IDs, front to back.
    ///
    /// - Since: 2.2.0
    ///
    private static func menuWindowIDs() -> [CGWindowID] {
        let processID = ProcessInfo.processInfo.processIdentifier;

        guard let windowInfos = CGWindowListCopyWindowInfo([.optionOnScreenOnly, .excludeDesktopElements], kCGNullWindowID) as? [[String: Any]] else {
            return [];
        }

        return windowInfos.compactMap { windowInfo in
            let windowOwnerProcessID = windowInfo[kCGWindowOwnerPID as String] as? Int32;
            let windowLayer = windowInfo[kCGWindowLayer as String] as? Int ?? 0;
            let windowNumber = windowInfo[kCGWindowNumber as String] as? UInt32;

            guard windowOwnerProcessID == processID, windowLayer > 0, windowLayer < Int(CGWindowLevelForKey(.mainMenuWindow)) || windowLayer > Int(CGWindowLevelForKey(.statusWindow)) else {
                return nil;
            }

            return windowNumber;
        };
    }

    ///
    /// macOS Screenshot Capture - Image.
    ///
    /// Composites the given windows, front to back, into one image with
    /// their system shadows, sized to the smallest rectangle that holds them.
    ///
    /// - Parameter windowIDs: Window IDs.
    ///
    /// - Returns: The window image, or nil when it could not be made.
    ///
    /// - Since: 2.2.0
    ///
    private static func image(windowIDs: [CGWindowID]) -> CGImage? {
        if windowIDs.count == 1, let windowID = windowIDs.first {
            return CGWindowListCreateImage(.null, .optionIncludingWindow, windowID, [.bestResolution]);
        }

        var windowPointers: [UnsafeRawPointer?] = windowIDs.map { windowID in UnsafeRawPointer(bitPattern: UInt(windowID)) };

        guard let windowArray = CFArrayCreate(kCFAllocatorDefault, &windowPointers, windowPointers.count, nil) else {
            return nil;
        }

        return CGImage(windowListFromArrayScreenBounds: .null, windowArray: windowArray, imageOption: [.bestResolution]);
    }

    ///
    /// macOS Screenshot Capture - Write.
    ///
    /// Writes the PNG to the inherited descriptor, or to the app's temporary
    /// folder when none was passed, and reports it to the capture script.
    ///
    /// - Parameter pngData: PNG data.
    /// - Parameter outputToken: Output token.
    /// - Parameter outputFileDescriptor: Output file descriptor.
    ///
    /// - Since: 2.2.0
    ///
    private static func write(_ pngData: Data, outputToken: String, outputFileDescriptor: Int32?) {
        if let outputFileDescriptor {
            let fileHandle = FileHandle(fileDescriptor: outputFileDescriptor, closeOnDealloc: true);

            fileHandle.write(pngData);

            fileHandle.synchronizeFile();

            MacOS_ScreenshotCapture.log("written \(outputToken)");

            return;
        }

        let outputFileName = URL(fileURLWithPath: outputToken).lastPathComponent;
        let outputURL = FileManager.default.temporaryDirectory.appendingPathComponent(outputFileName, isDirectory: false);

        do {
            try pngData.write(to: outputURL, options: .atomic);
        } catch {
            MacOS_ScreenshotCapture.log("error \(error.localizedDescription)");

            return;
        }

        MacOS_ScreenshotCapture.log("path \(outputURL.path)");
    }

    ///
    /// macOS Screenshot Capture - Log.
    ///
    /// Writes a "SCREENSHOT_" line to standard error straight away, so the
    /// capture script sees it while the app keeps running.
    ///
    /// - Parameter message: Message.
    ///
    /// - Since: 2.2.0
    ///
    private static func log(_ message: String) {
        let line = "SCREENSHOT_\(message)\n";
        let lineData = Data(line.utf8);

        FileHandle.standardError.write(lineData);
    }
}
#endif
