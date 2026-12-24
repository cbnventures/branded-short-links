#if os(macOS)
import Testing;

@testable import BSL;

///
/// macOS Home Command Actions Tests.
///
/// Checks that the menu items acting on a window grey out while a sheet is open on
/// it, and that each one checks again when chosen.
///
/// - Since: 2.3.0
///
@MainActor
internal struct MacOS_HomeCommandActionsTests {
    ///
    /// macOS Home Command Actions Tests - Window actions.
    ///
    /// The actions that take no input: Search Links, New Link, Edit Link, Delete Link,
    /// Unlock Editing, Restore Purchase, and Worker Settings.
    ///
    /// - Since: 2.3.0
    ///
    private static let windowActions: [KeyPath<MacOS_HomeCommandActions, (() -> Void)?>] = [
        \.focusSearch,
        \.newLink,
        \.editSelectedLink,
        \.deleteSelectedLink,
        \.showUnlock,
        \.restorePurchase,
        \.showWorkerSettings,
    ];

    ///
    /// macOS Home Command Actions Tests - Worker ID.
    ///
    /// The Worker that the Worker items switch to.
    ///
    /// - Since: 2.3.0
    ///
    private static let workerID: DeploymentCredentials.ID = "https://example.com";

    ///
    /// macOS Home Command Actions Tests - Make actions.
    ///
    /// Actions for every menu item, each reporting its own key path, or the chosen
    /// Worker, when it runs.
    ///
    /// - Parameter onRun: On run.
    /// - Parameter onSelectWorker: On select worker.
    ///
    /// - Returns: The actions.
    ///
    /// - Since: 2.3.0
    ///
    private static func makeActions(onRun: @escaping (KeyPath<MacOS_HomeCommandActions, (() -> Void)?>) -> Void, onSelectWorker: @escaping (DeploymentCredentials.ID) -> Void) -> MacOS_HomeCommandActions {
        return MacOS_HomeCommandActions(
            focusSearch: {
                onRun(\.focusSearch);
            },
            newLink: {
                onRun(\.newLink);
            },
            editSelectedLink: {
                onRun(\.editSelectedLink);
            },
            deleteSelectedLink: {
                onRun(\.deleteSelectedLink);
            },
            showUnlock: {
                onRun(\.showUnlock);
            },
            restorePurchase: {
                onRun(\.restorePurchase);
            },
            showWorkerSettings: {
                onRun(\.showWorkerSettings);
            },
            selectWorker: onSelectWorker
        );
    }

    ///
    /// macOS Home Command Actions Tests - Greys out window items while a sheet is open.
    ///
    /// With a sheet open, Search Links, the link and unlock items, Worker Settings, and
    /// the Worker items all get no action, so they grey out.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func greysOutWindowItemsWhileSheetIsOpen() {
        let actions = MacOS_HomeCommandActionsTests.makeActions(
            onRun: { _ in
            },
            onSelectWorker: { _ in
            }
        );
        let blockedActions = actions.blockedWhileSheetIsOpen {
            return true;
        };

        for windowAction in MacOS_HomeCommandActionsTests.windowActions {
            #expect(blockedActions[keyPath: windowAction] == nil);
        }

        #expect(blockedActions.selectWorker == nil);
    }

    ///
    /// macOS Home Command Actions Tests - Keeps window items with no sheet.
    ///
    /// With no sheet open, every item still runs its own action, and the Worker items
    /// still switch to the chosen Worker.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func keepsWindowItemsWithNoSheet() throws {
        var ranActions: [KeyPath<MacOS_HomeCommandActions, (() -> Void)?>] = [];
        var selectedWorkerIDs: [DeploymentCredentials.ID] = [];
        let actions = MacOS_HomeCommandActionsTests.makeActions(
            onRun: { windowAction in
                ranActions.append(windowAction);
            },
            onSelectWorker: { workerID in
                selectedWorkerIDs.append(workerID);
            }
        );
        let blockedActions = actions.blockedWhileSheetIsOpen {
            return false;
        };

        for windowAction in MacOS_HomeCommandActionsTests.windowActions {
            let action = try #require(blockedActions[keyPath: windowAction]);

            action();
        }

        let selectWorker = try #require(blockedActions.selectWorker);

        selectWorker(MacOS_HomeCommandActionsTests.workerID);

        #expect(ranActions == MacOS_HomeCommandActionsTests.windowActions);
        #expect(selectedWorkerIDs == [MacOS_HomeCommandActionsTests.workerID]);
    }

    ///
    /// macOS Home Command Actions Tests - Checks the sheet again when chosen.
    ///
    /// If a sheet opens while a menu is open, choosing any of these items does nothing,
    /// so it can't drop the sheet.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func checksSheetAgainWhenChosen() throws {
        var isShowingSheet = false;
        var ranActions: [KeyPath<MacOS_HomeCommandActions, (() -> Void)?>] = [];
        var selectedWorkerIDs: [DeploymentCredentials.ID] = [];
        let actions = MacOS_HomeCommandActionsTests.makeActions(
            onRun: { windowAction in
                ranActions.append(windowAction);
            },
            onSelectWorker: { workerID in
                selectedWorkerIDs.append(workerID);
            }
        );
        let blockedActions = actions.blockedWhileSheetIsOpen {
            return isShowingSheet;
        };

        isShowingSheet = true;

        for windowAction in MacOS_HomeCommandActionsTests.windowActions {
            let action = try #require(blockedActions[keyPath: windowAction]);

            action();
        }

        let selectWorker = try #require(blockedActions.selectWorker);

        selectWorker(MacOS_HomeCommandActionsTests.workerID);

        #expect(ranActions.isEmpty);
        #expect(selectedWorkerIDs.isEmpty);
    }

    ///
    /// macOS Home Command Actions Tests - Keeps missing items off.
    ///
    /// An item the window doesn't offer, such as Edit Link with no link selected, stays
    /// greyed out with no sheet open.
    ///
    /// - Since: 2.3.0
    ///
    @Test
    internal func keepsMissingItemsOff() {
        let actions = MacOS_HomeCommandActions();
        let blockedActions = actions.blockedWhileSheetIsOpen {
            return false;
        };

        for windowAction in MacOS_HomeCommandActionsTests.windowActions {
            #expect(blockedActions[keyPath: windowAction] == nil);
        }

        #expect(blockedActions.selectWorker == nil);
    }
}
#endif
