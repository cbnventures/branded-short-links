import Foundation;
import SwiftUI;

///
/// Deployment Store.
///
/// Owns the added Workers, the session, the loaded links, and refresh state
/// for every window, and is the only place that adds, switches, or removes
/// a Worker, or starts and ends the demo.
///
/// - Since: 2.2.0
///
@MainActor
internal final class DeploymentStore: ObservableObject {
    ///
    /// Deployment Store - Selected worker defaults key.
    ///
    /// User defaults key holding the ID of the Worker shown last, so the next
    /// launch opens on the same Worker. The ID is the Worker URL, not a secret.
    ///
    /// - Since: 2.2.0
    ///
    private static let selectedWorkerDefaultsKey: String = "SelectedWorkerID";

    ///
    /// Deployment Store - Workers.
    ///
    /// Added Workers in the order they were added. The Keychain keeps the
    /// same list, access keys included, for the next launch.
    ///
    /// - Since: 2.2.0
    ///
    @Published internal private(set) var workers: [DeploymentCredentials] = [];

    ///
    /// Deployment Store - Session.
    ///
    /// Current session, which each platform's root view reads to choose
    /// between the Add Worker screen and the links screen.
    ///
    /// - Since: 2.2.0
    ///
    @Published internal private(set) var session: DeploymentSession = .noWorker;

    ///
    /// Deployment Store - Deployment.
    ///
    /// Summary of the deployment from the latest successful response, or nil
    /// before the first load.
    ///
    /// - Since: 2.2.0
    ///
    @Published internal private(set) var deployment: DeploymentSummary? = nil;

    ///
    /// Deployment Store - Links.
    ///
    /// Links from the latest successful response, sorted by shortcode. They
    /// stay visible when a later refresh fails.
    ///
    /// - Since: 2.2.0
    ///
    @Published internal private(set) var links: [DeploymentLink] = [];

    ///
    /// Deployment Store - Is refreshing.
    ///
    /// Whether a request to the deployment is in flight, which drives the
    /// loading indicators and disables the refresh command.
    ///
    /// - Since: 2.2.0
    ///
    @Published internal private(set) var isRefreshing: Bool = false;

    ///
    /// Deployment Store - Has loaded links.
    ///
    /// Whether links have loaded at least once for the Worker on screen,
    /// separating the first load from a Worker with no links.
    ///
    /// - Since: 2.2.0
    ///
    @Published internal private(set) var hasLoadedLinks: Bool = false;

    ///
    /// Deployment Store - Last refresh date.
    ///
    /// Time of the latest successful load, shown as the "Updated" note under
    /// the links list.
    ///
    /// - Since: 2.2.0
    ///
    @Published internal private(set) var lastRefreshDate: Date? = nil;

    ///
    /// Deployment Store - Refresh issue.
    ///
    /// Message from the latest failed refresh, cleared by the next success.
    /// Shown as a banner over loaded links or as the empty state.
    ///
    /// - Since: 2.2.0
    ///
    @Published internal private(set) var refreshIssue: String? = nil;

    ///
    /// Deployment Store - Credential storage issue.
    ///
    /// Message shown once when the Workers changed but the Keychain refused
    /// the list, so the person knows to add them again next launch.
    ///
    /// - Since: 2.2.0
    ///
    @Published internal private(set) var credentialStorageIssue: String? = nil;

    ///
    /// Deployment Store - Pending add worker link.
    ///
    /// Worker details from an opened bsl://add-worker link, waiting for an
    /// Add Worker screen to fill them in at Step 2 and clear them.
    ///
    /// - Since: 2.2.0
    ///
    @Published internal var pendingAddWorkerLink: AddWorkerLink? = nil;

    ///
    /// Deployment Store - Open add worker flow count.
    ///
    /// Add Worker screens on screen right now. While one is open it takes an
    /// opened link itself, so the root view doesn't open a second sheet.
    ///
    /// - Since: 2.2.0
    ///
    internal var openAddWorkerFlowCount: Int = 0;

    ///
    /// Deployment Store - Active refresh task.
    ///
    /// Refresh in flight. A second refresh waits on it instead of sending a
    /// duplicate request, and switching Workers cancels it.
    ///
    /// - Since: 2.2.0
    ///
    private var activeRefreshTask: Task<Void, Never>? = nil;

    ///
    /// Deployment Store - Session generation.
    ///
    /// Counter bumped whenever the session changes, so a response that lands
    /// after switching Workers never fills the list with the old Worker's links.
    ///
    /// - Since: 2.2.0
    ///
    private var sessionGeneration: Int = 0;

    ///
    /// Deployment Store - Constructor.
    ///
    /// Starts with no Worker. The app entry point restores the saved Workers
    /// right after construction.
    ///
    /// - Since: 2.2.0
    ///
    internal init() {}

    ///
    /// Deployment Store - Has no worker.
    ///
    /// Whether neither the demo nor a Worker is showing, which shows the Add
    /// Worker screen.
    ///
    /// - Since: 2.2.0
    ///
    internal var hasNoWorker: Bool {
        switch self.session {
            case .noWorker:
                return true;
            case .demo, .worker:
                return false;
        }
    }

    ///
    /// Deployment Store - Is demo.
    ///
    /// Whether the built-in sample deployment is showing, which adds the demo
    /// banner and the Exit Demo actions.
    ///
    /// - Since: 2.2.0
    ///
    internal var isDemo: Bool {
        switch self.session {
            case .demo:
                return true;
            case .noWorker, .worker:
                return false;
        }
    }

    ///
    /// Deployment Store - Selected worker.
    ///
    /// Worker whose links are showing, or nil while there is no Worker or the
    /// demo is showing.
    ///
    /// - Since: 2.2.0
    ///
    internal var selectedWorker: DeploymentCredentials? {
        switch self.session {
            case .worker(let credentials):
                return credentials;
            case .noWorker, .demo:
                return nil;
        }
    }

    ///
    /// Deployment Store - Selected worker ID.
    ///
    /// ID of the Worker whose links are showing, which the Worker pickers
    /// check and the links screens reload on.
    ///
    /// - Since: 2.2.0
    ///
    internal var selectedWorkerID: DeploymentCredentials.ID? {
        return self.selectedWorker?.id;
    }

    ///
    /// Deployment Store - Selected worker username.
    ///
    /// Username used for the Worker on screen, or nil while there is no
    /// Worker or the demo is showing.
    ///
    /// - Since: 2.2.0
    ///
    internal var selectedWorkerUsername: String? {
        return self.selectedWorker?.username;
    }

    ///
    /// Deployment Store - Deployment display host.
    ///
    /// Host name that names the Worker in titles, taken from the loaded
    /// summary or, before the first load, from the saved credentials.
    ///
    /// - Since: 2.2.0
    ///
    internal var deploymentDisplayHost: String? {
        if let deployment = self.deployment {
            return deployment.displayHost;
        }

        return self.selectedWorker?.deploymentHost;
    }

    ///
    /// Deployment Store - Navigation title.
    ///
    /// Title for the links screen: the Worker's host when known, otherwise
    /// a generic "Links".
    ///
    /// - Since: 2.2.0
    ///
    internal var navigationTitle: String {
        return self.deploymentDisplayHost ?? "Links";
    }

    ///
    /// Deployment Store - Link count label.
    ///
    /// Number of loaded links worded for a section header, such as "1 Link"
    /// or "11 Links".
    ///
    /// - Since: 2.2.0
    ///
    internal var linkCountLabel: String {
        let linkCount = self.links.count;

        if linkCount == 1 {
            return "1 Link";
        }

        return "\(linkCount) Links";
    }

    ///
    /// Deployment Store - Last updated label.
    ///
    /// Footer note under the links, such as "Updated 3:41 PM", or a sample
    /// data note while the demo is showing.
    ///
    /// - Since: 2.2.0
    ///
    internal var lastUpdatedLabel: String? {
        if self.isDemo {
            return "Sample data, shown without a network connection";
        }

        guard let lastRefreshDate = self.lastRefreshDate else {
            return nil;
        }

        let formattedTime = lastRefreshDate.formatted(date: .omitted, time: .shortened);

        return "Updated \(formattedTime)";
    }

    ///
    /// Deployment Store - Worker title.
    ///
    /// Name of the Worker on screen for the links header and the Worker
    /// switcher: "Offline Demo" during the demo, otherwise the Worker's host.
    ///
    /// - Since: 2.2.0
    ///
    internal var workerTitle: String {
        if self.isDemo {
            return "Offline Demo";
        }

        return self.navigationTitle;
    }

    ///
    /// Deployment Store - Link summary label.
    ///
    /// Stats line under the links header, such as "9 links · Updated just
    /// now", worked out against the given time.
    ///
    /// - Parameter now: Now.
    ///
    /// - Returns: The stats line.
    ///
    /// - Since: 2.2.0
    ///
    internal func linkSummaryLabel(now: Date) -> String {
        return DeploymentStore.linkSummaryLabel(
            linkCount: self.links.count,
            hasLoadedLinks: self.hasLoadedLinks,
            isRefreshing: self.isRefreshing,
            isDemo: self.isDemo,
            lastRefreshDate: self.lastRefreshDate,
            now: now
        );
    }

    ///
    /// Deployment Store - Restore workers.
    ///
    /// Brings back the Workers saved by an earlier launch and shows the one
    /// shown last. The links screen loads its links as soon as it appears.
    ///
    /// - Since: 2.2.0
    ///
    internal func restoreWorkers() {
        guard self.hasNoWorker else {
            return;
        }

        let storedWorkers = DeploymentKeychainService.load();

        guard let firstStoredWorker = storedWorkers.first else {
            return;
        }

        let storedSelectedWorkerID = UserDefaults.standard.string(forKey: DeploymentStore.selectedWorkerDefaultsKey);
        let restoredWorker = storedWorkers.first { storedWorker in storedWorker.id == storedSelectedWorkerID } ?? firstStoredWorker;

        self.workers = storedWorkers;
        self.show(restoredWorker);
    }

    ///
    /// Deployment Store - Sync workers.
    ///
    /// Picks up Workers added, changed, or removed on the person's other
    /// devices through iCloud Keychain when the app comes back to the front.
    /// The demo and an unreadable Keychain leave the screen as it is.
    ///
    /// - Since: 2.2.0
    ///
    internal func syncWorkers() {
        if self.hasNoWorker {
            self.restoreWorkers();

            return;
        }

        guard !self.isDemo else {
            return;
        }

        guard let storedWorkers = DeploymentKeychainService.loadIfReadable(), storedWorkers != self.workers else {
            return;
        }

        let selectedWorkerID = self.selectedWorkerID;

        self.workers = storedWorkers;

        guard let firstStoredWorker = storedWorkers.first else {
            UserDefaults.standard.removeObject(forKey: DeploymentStore.selectedWorkerDefaultsKey);

            self.clear(to: .noWorker);

            return;
        }

        let storedSelectedWorker = storedWorkers.first { storedWorker in storedWorker.id == selectedWorkerID };

        if let storedSelectedWorker, self.session == .worker(storedSelectedWorker) {
            return;
        }

        self.show(storedSelectedWorker ?? firstStoredWorker);
    }

    ///
    /// Deployment Store - Add worker.
    ///
    /// Validates the form, fetches the Worker's links to prove the access key
    /// works, then adds the Worker to the list, shows it, and saves the list.
    /// Adding an address that is already in the list updates that Worker.
    ///
    /// - Parameter deploymentAddress: Deployment address.
    /// - Parameter username: Username.
    /// - Parameter accessKey: Access key.
    ///
    /// - Throws: A validation or links service error to show on the form.
    ///
    /// - Since: 2.2.0
    ///
    internal func addWorker(deploymentAddress: String, username: String, accessKey: String) async throws {
        let credentials = try DeploymentCredentials(
            deploymentAddress: deploymentAddress,
            username: username,
            accessKey: accessKey
        );
        let response = try await DeploymentLinksService.fetchLinks(credentials: credentials);

        self.workers = DeploymentStore.workers(self.workers, adding: credentials);
        self.show(credentials);
        self.apply(response);
        self.saveWorkers();
    }

    ///
    /// Deployment Store - Select worker.
    ///
    /// Shows another added Worker. Its links load when the links screen sees
    /// the new selection.
    ///
    /// - Parameter workerID: Worker ID.
    ///
    /// - Since: 2.2.0
    ///
    internal func selectWorker(_ workerID: DeploymentCredentials.ID) {
        guard workerID != self.selectedWorkerID else {
            return;
        }

        guard let worker = self.workers.first(where: { worker in worker.id == workerID }) else {
            return;
        }

        self.show(worker);
    }

    ///
    /// Deployment Store - Remove worker.
    ///
    /// Takes a Worker off the list and out of the Keychain. Removing the one
    /// on screen shows the next Worker, or the Add Worker screen when none
    /// are left.
    ///
    /// - Parameter workerID: Worker ID.
    ///
    /// - Since: 2.2.0
    ///
    internal func removeWorker(_ workerID: DeploymentCredentials.ID) {
        let isRemovingSelectedWorker = workerID == self.selectedWorkerID;

        self.workers = DeploymentStore.workers(self.workers, removing: workerID);
        self.saveWorkers();

        guard isRemovingSelectedWorker else {
            return;
        }

        if let nextWorker = self.workers.first {
            self.show(nextWorker);
        } else {
            UserDefaults.standard.removeObject(forKey: DeploymentStore.selectedWorkerDefaultsKey);

            self.clear(to: .noWorker);
        }
    }

    ///
    /// Deployment Store - Start demo.
    ///
    /// Loads the built-in sample deployment on the device. Nothing is sent
    /// over the network and nothing is written to the Keychain.
    ///
    /// - Since: 2.2.0
    ///
    internal func startDemo() {
        guard self.hasNoWorker else {
            return;
        }

        self.clear(to: .demo);
        self.apply(DemoDeploymentService.response);
    }

    ///
    /// Deployment Store - Open.
    ///
    /// Handles a bsl link opened from the Camera app, a scanned QR code, or
    /// a pasted link: the demo link starts the demo, and an Add Worker link
    /// waits for the Add Worker screen to fill in its details.
    ///
    /// - Parameter appLink: App link.
    ///
    /// - Since: 2.2.0
    ///
    internal func open(_ appLink: AppLink) {
        switch appLink {
            case .demo: do {
                self.showDemo();
            }

            case .addWorker(let addWorkerLink): do {
                self.pendingAddWorkerLink = addWorkerLink;
            }
        }
    }

    ///
    /// Deployment Store - Show demo.
    ///
    /// Shows the built-in sample deployment from the demo link, even when
    /// Workers are added. They stay saved, and Exit Demo returns to the first.
    ///
    /// - Since: 2.2.0
    ///
    internal func showDemo() {
        guard !self.isDemo else {
            return;
        }

        self.clear(to: .demo);
        self.apply(DemoDeploymentService.response);
    }

    ///
    /// Deployment Store - Exit demo.
    ///
    /// Ends the demo and clears its sample links, returning to the first
    /// added Worker or, when there is none, the Add Worker screen.
    ///
    /// - Since: 2.2.0
    ///
    internal func exitDemo() {
        guard self.isDemo else {
            return;
        }

        if let firstWorker = self.workers.first {
            self.show(firstWorker);
        } else {
            self.clear(to: .noWorker);
        }
    }

    ///
    /// Deployment Store - Dismiss credential storage issue.
    ///
    /// Clears the Keychain warning once the person has read it, so the alert
    /// does not come back.
    ///
    /// - Since: 2.2.0
    ///
    internal func dismissCredentialStorageIssue() {
        self.credentialStorageIssue = nil;
    }

    ///
    /// Deployment Store - Refresh if needed.
    ///
    /// Loads links when the links screen appears or another Worker is picked
    /// and nothing is loaded yet, such as right after launch.
    ///
    /// - Since: 2.2.0
    ///
    internal func refreshIfNeeded() async {
        guard !self.hasLoadedLinks else {
            return;
        }

        await self.refresh();
    }

    ///
    /// Deployment Store - Refresh.
    ///
    /// Reloads the links. The request runs in its own task, so pull-to-refresh
    /// ending early cannot cancel it, and overlapping calls share one request.
    ///
    /// - Since: 2.2.0
    ///
    internal func refresh() async {
        if let activeRefreshTask = self.activeRefreshTask {
            await activeRefreshTask.value;

            return;
        }

        let refreshTask = Task {
            await self.performRefresh();
        };

        self.activeRefreshTask = refreshTask;

        await refreshTask.value;

        if self.activeRefreshTask == refreshTask {
            self.activeRefreshTask = nil;
        }
    }

    #if DEBUG
    ///
    /// Deployment Store - Load screenshot scene.
    ///
    /// Debug-only. Shows the given fake Workers and the selected Worker's
    /// links straight away, without the Keychain, user defaults, or network.
    ///
    /// - Parameter workers: Workers.
    /// - Parameter selectedWorker: Selected worker.
    /// - Parameter response: Response.
    ///
    /// - Since: 2.2.0
    ///
    internal func loadScreenshotScene(workers: [DeploymentCredentials], selectedWorker: DeploymentCredentials, response: DeploymentLinksResponse) {
        self.workers = workers;

        self.clear(to: .worker(selectedWorker));

        self.apply(response);
    }
    #endif

    ///
    /// Deployment Store - Workers adding.
    ///
    /// List after adding a Worker: an address already in the list is updated
    /// in place, and a new address goes at the end.
    ///
    /// - Parameter workers: Workers.
    /// - Parameter worker: Worker.
    ///
    /// - Returns: The updated Workers list.
    ///
    /// - Since: 2.2.0
    ///
    internal static func workers(_ workers: [DeploymentCredentials], adding worker: DeploymentCredentials) -> [DeploymentCredentials] {
        var updatedWorkers = workers;

        if let existingWorkerIndex = updatedWorkers.firstIndex(where: { existingWorker in existingWorker.id == worker.id }) {
            updatedWorkers[existingWorkerIndex] = worker;
        } else {
            updatedWorkers.append(worker);
        }

        return updatedWorkers;
    }

    ///
    /// Deployment Store - Workers removing.
    ///
    /// List after removing a Worker, with the others kept in their order.
    ///
    /// - Parameter workers: Workers.
    /// - Parameter workerID: Worker ID.
    ///
    /// - Returns: The updated Workers list.
    ///
    /// - Since: 2.2.0
    ///
    internal static func workers(_ workers: [DeploymentCredentials], removing workerID: DeploymentCredentials.ID) -> [DeploymentCredentials] {
        return workers.filter { worker in worker.id != workerID };
    }

    ///
    /// Deployment Store - Link summary label.
    ///
    /// Builds the stats line: the link count, then "Updating…" while a
    /// request is in flight, "Sample data" during the demo, or when the
    /// links were last loaded ("just now" within a minute, otherwise the
    /// time). Before the first load it reads "Loading links…".
    ///
    /// - Parameter linkCount: Link count.
    /// - Parameter hasLoadedLinks: Has loaded links.
    /// - Parameter isRefreshing: Is refreshing.
    /// - Parameter isDemo: Is demo.
    /// - Parameter lastRefreshDate: Last refresh date.
    /// - Parameter now: Now.
    ///
    /// - Returns: The stats line.
    ///
    /// - Since: 2.2.0
    ///
    internal static func linkSummaryLabel(linkCount: Int, hasLoadedLinks: Bool, isRefreshing: Bool, isDemo: Bool, lastRefreshDate: Date?, now: Date) -> String {
        guard hasLoadedLinks else {
            return "Loading links…";
        }

        let linkCountLabel = (linkCount == 1) ? "1 link" : "\(linkCount) links";

        if isRefreshing {
            return "\(linkCountLabel) · Updating…";
        }

        if isDemo {
            return "\(linkCountLabel) · Sample data";
        }

        guard let lastRefreshDate else {
            return linkCountLabel;
        }

        if now.timeIntervalSince(lastRefreshDate) < 60 {
            return "\(linkCountLabel) · Updated just now";
        }

        let formattedTime = lastRefreshDate.formatted(date: .omitted, time: .shortened);

        return "\(linkCountLabel) · Updated \(formattedTime)";
    }

    ///
    /// Deployment Store - Perform refresh.
    ///
    /// Reloads whatever the current session points at: the sample data for
    /// the demo, or the Worker's endpoint when a Worker is showing.
    ///
    /// - Since: 2.2.0
    ///
    private func performRefresh() async {
        switch self.session {
            case .noWorker:
                return;
            case .demo:
                self.apply(DemoDeploymentService.response);
            case .worker(let credentials):
                #if DEBUG
                if ScreenshotScene.active != nil {
                    self.apply(ScreenshotScene.response(for: credentials));

                    return;
                }
                #endif

                await self.refreshDeployment(credentials: credentials);
        }
    }

    ///
    /// Deployment Store - Refresh deployment.
    ///
    /// Fetches the shown Worker's links and applies the answer, unless the
    /// session changed while the request was in flight.
    ///
    /// - Parameter credentials: Credentials.
    ///
    /// - Since: 2.2.0
    ///
    private func refreshDeployment(credentials: DeploymentCredentials) async {
        let requestGeneration = self.sessionGeneration;

        self.isRefreshing = true;

        let response: DeploymentLinksResponse;

        do {
            response = try await DeploymentLinksService.fetchLinks(credentials: credentials);
        } catch {
            guard requestGeneration == self.sessionGeneration else {
                return;
            }

            self.isRefreshing = false;
            self.refreshIssue = error.localizedDescription;

            return;
        }

        guard requestGeneration == self.sessionGeneration else {
            return;
        }

        self.isRefreshing = false;
        self.apply(response);
    }

    ///
    /// Deployment Store - Show.
    ///
    /// Switches the session to a Worker with nothing loaded yet and remembers
    /// it as the Worker to open on next launch.
    ///
    /// - Parameter worker: Worker.
    ///
    /// - Since: 2.2.0
    ///
    private func show(_ worker: DeploymentCredentials) {
        self.clear(to: .worker(worker));

        #if DEBUG
        if ScreenshotScene.active != nil {
            return;
        }
        #endif

        UserDefaults.standard.set(worker.id, forKey: DeploymentStore.selectedWorkerDefaultsKey);
    }

    ///
    /// Deployment Store - Clear.
    ///
    /// Cancels any refresh, moves to the new session, and empties everything
    /// loaded, so the next screen starts fresh.
    ///
    /// - Parameter session: Session.
    ///
    /// - Since: 2.2.0
    ///
    private func clear(to session: DeploymentSession) {
        if let activeRefreshTask = self.activeRefreshTask {
            activeRefreshTask.cancel();
        }

        self.sessionGeneration += 1;
        self.activeRefreshTask = nil;
        self.session = session;
        self.deployment = nil;
        self.links = [];
        self.isRefreshing = false;
        self.hasLoadedLinks = false;
        self.lastRefreshDate = nil;
        self.refreshIssue = nil;
    }

    ///
    /// Deployment Store - Save workers.
    ///
    /// Writes the Workers list to the Keychain, or deletes the saved item once
    /// the list is empty. A refused write is shown once as a warning.
    ///
    /// - Since: 2.2.0
    ///
    private func saveWorkers() {
        #if DEBUG
        if ScreenshotScene.active != nil {
            return;
        }
        #endif

        guard !self.workers.isEmpty else {
            DeploymentKeychainService.delete();

            return;
        }

        do {
            try DeploymentKeychainService.save(self.workers);
        } catch {
            self.credentialStorageIssue = error.localizedDescription;
        }
    }

    ///
    /// Deployment Store - Apply.
    ///
    /// Publishes a successful response: the deployment summary, the links in
    /// shortcode order, and the time they were loaded.
    ///
    /// - Parameter response: Response.
    ///
    /// - Since: 2.2.0
    ///
    private func apply(_ response: DeploymentLinksResponse) {
        self.deployment = response.deployment;
        self.links = DeploymentLink.sortedByShortcode(response.links);
        self.hasLoadedLinks = true;
        self.lastRefreshDate = Date();
        self.refreshIssue = nil;
    }
}
