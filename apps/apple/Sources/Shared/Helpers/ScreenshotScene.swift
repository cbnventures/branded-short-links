#if DEBUG
import Foundation;

///
/// Screenshot Scene.
///
/// Debug-only App Store screenshot scenes. Launching the app with
/// "-ScreenshotScene <name>" seeds three fake Workers and the demo sample
/// links in memory, then opens the scene's screen. Nothing is sent over the
/// network, read from or written to the Keychain, or saved to preferences.
///
/// - Since: 2.2.0
///
internal enum ScreenshotScene: String, CaseIterable {
    ///
    /// Screenshot Scene - Links.
    ///
    /// Main Worker's links list, loaded and updated just now.
    ///
    /// - Since: 2.2.0
    ///
    case links;

    ///
    /// Screenshot Scene - Link detail.
    ///
    /// Detail of the permanent (301) sample link.
    ///
    /// - Since: 2.2.0
    ///
    case linkDetail;

    ///
    /// Screenshot Scene - Search.
    ///
    /// Links list filtered by a typed search, with the keyboard hidden.
    ///
    /// - Since: 2.2.0
    ///
    case search;

    ///
    /// Screenshot Scene - Workers.
    ///
    /// Workers switcher open over the links list, with the main Worker checked.
    /// On iPad it opens as a popover on the Worker identity button.
    ///
    /// - Since: 2.2.0
    ///
    case workers;

    ///
    /// Screenshot Scene - Welcome.
    ///
    /// First-run welcome screen with no Workers added.
    ///
    /// - Since: 2.2.0
    ///
    case welcome;

    ///
    /// Screenshot Scene - Settings.
    ///
    /// Settings with the fake Workers listed.
    ///
    /// - Since: 2.2.0
    ///
    case settings;

    ///
    /// Screenshot Scene - Launch argument.
    ///
    /// Launch argument whose next value names the scene.
    ///
    /// - Since: 2.2.0
    ///
    internal static let launchArgument: String = "-ScreenshotScene";

    ///
    /// Screenshot Scene - Detail shortcode.
    ///
    /// Permanent (301) sample link the detail scene shows.
    ///
    /// - Since: 2.2.0
    ///
    private static let detailShortcode: String = "/github";

    ///
    /// Screenshot Scene - Search text.
    ///
    /// Query the search scene puts in the search field.
    ///
    /// - Since: 2.2.0
    ///
    private static let searchText: String = "git";

    ///
    /// Screenshot Scene - Fake worker entries.
    ///
    /// Fictional Workers on reserved example domains, the main one first.
    ///
    /// - Since: 2.2.0
    ///
    private static let fakeWorkerEntries: [(address: String, username: String)] = [
        (address: "https://go.example.com", username: "jane"),
        (address: "https://links.example.org", username: "jane"),
        (address: "https://share.example.net", username: "alex"),
    ];

    ///
    /// Screenshot Scene - Active.
    ///
    /// Scene named in this launch's arguments, or nil for a normal launch.
    ///
    /// - Since: 2.2.0
    ///
    internal static var active: ScreenshotScene? {
        return ScreenshotScene.scene(arguments: ProcessInfo.processInfo.arguments);
    }

    ///
    /// Screenshot Scene - Fake workers.
    ///
    /// The three fictional Workers with a placeholder access key.
    ///
    /// - Since: 2.2.0
    ///
    internal static var fakeWorkers: [DeploymentCredentials] {
        return ScreenshotScene.fakeWorkerEntries.compactMap { fakeWorkerEntry in
            guard let deploymentURL = URL(string: fakeWorkerEntry.address) else {
                return nil;
            }

            return DeploymentCredentials(
                deploymentURL: deploymentURL,
                username: fakeWorkerEntry.username,
                accessKey: "screenshot-placeholder-key"
            );
        };
    }

    ///
    /// Screenshot Scene - Has workers.
    ///
    /// Whether the scene seeds the fake Workers. Only the welcome scene
    /// starts with none.
    ///
    /// - Since: 2.2.0
    ///
    internal var hasWorkers: Bool {
        return self != .welcome;
    }

    ///
    /// Screenshot Scene - Initial search text.
    ///
    /// Text the links list starts filtered by.
    ///
    /// - Since: 2.2.0
    ///
    internal var initialSearchText: String {
        switch self {
            case .search: do {
                return ScreenshotScene.searchText;
            }

            case .links, .linkDetail, .workers, .welcome, .settings: do {
                return "";
            }
        }
    }

    ///
    /// Screenshot Scene - Initial detail link.
    ///
    /// Link the scene opens the detail of, or nil to stay on the list.
    ///
    /// - Since: 2.2.0
    ///
    internal var initialDetailLink: DeploymentLink? {
        guard self == .linkDetail else {
            return nil;
        }

        guard let mainWorker = ScreenshotScene.fakeWorkers.first else {
            return nil;
        }

        let mainWorkerResponse = ScreenshotScene.response(for: mainWorker);

        return mainWorkerResponse.links.first { link in link.shortcode == ScreenshotScene.detailShortcode };
    }

    ///
    /// Screenshot Scene - Is showing worker switcher.
    ///
    /// Whether the Workers switcher starts open.
    ///
    /// - Since: 2.2.0
    ///
    internal var isShowingWorkerSwitcher: Bool {
        return self == .workers;
    }

    ///
    /// Screenshot Scene - Is showing settings.
    ///
    /// Whether Settings starts open.
    ///
    /// - Since: 2.2.0
    ///
    internal var isShowingSettings: Bool {
        return self == .settings;
    }

    ///
    /// Screenshot Scene - Scene.
    ///
    /// Reads the scene from launch arguments: the value right after
    /// "-ScreenshotScene", when it names a known scene.
    ///
    /// - Parameter arguments: Arguments.
    ///
    /// - Returns: The named scene, or nil.
    ///
    /// - Since: 2.2.0
    ///
    internal static func scene(arguments: [String]) -> ScreenshotScene? {
        guard let argumentIndex = arguments.firstIndex(of: ScreenshotScene.launchArgument) else {
            return nil;
        }

        let valueIndex = argumentIndex + 1;

        guard arguments.indices.contains(valueIndex) else {
            return nil;
        }

        return ScreenshotScene(rawValue: arguments[valueIndex]);
    }

    ///
    /// Screenshot Scene - Response.
    ///
    /// Demo sample response moved onto the given Worker's address, the same
    /// shape a real Worker sends.
    ///
    /// - Parameter worker: Worker.
    ///
    /// - Returns: The Worker's sample links response.
    ///
    /// - Since: 2.2.0
    ///
    internal static func response(for worker: DeploymentCredentials) -> DeploymentLinksResponse {
        let demoResponse = DemoDeploymentService.response;
        let demoDeployment = demoResponse.deployment;
        let workerURL = "https://\(worker.deploymentHost)";
        let deployment = DeploymentSummary(
            name: demoDeployment.name,
            baseURL: workerURL,
            fallbackURL: workerURL
        );
        let links = demoResponse.links.map { link in
            let linkShortcode = link.shortcode;

            return DeploymentLink(
                shortcode: linkShortcode,
                httpResponse: link.httpResponse,
                redirectURL: link.redirectURL,
                brandedURL: "\(workerURL)\(linkShortcode)"
            );
        };

        return DeploymentLinksResponse(
            apiVersion: demoResponse.apiVersion,
            deployment: deployment,
            links: links
        );
    }

    ///
    /// Screenshot Scene - Seed.
    ///
    /// Loads the fake Workers and the main Worker's links into the store
    /// before the first frame, so no spinner shows. The welcome scene leaves
    /// the store with no Worker.
    ///
    /// - Parameter deploymentStore: Deployment store.
    ///
    /// - Since: 2.2.0
    ///
    @MainActor
    internal func seed(_ deploymentStore: DeploymentStore) {
        guard self.hasWorkers else {
            return;
        }

        let fakeWorkers = ScreenshotScene.fakeWorkers;

        guard let mainWorker = fakeWorkers.first else {
            return;
        }

        let mainWorkerResponse = ScreenshotScene.response(for: mainWorker);

        deploymentStore.loadScreenshotScene(workers: fakeWorkers, selectedWorker: mainWorker, response: mainWorkerResponse);
    }
}
#endif
