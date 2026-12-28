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
    /// Deployment Store - Access.
    ///
    /// Mode of the Worker on screen and the role of the access token in use,
    /// from the v2 session, or nil for a Worker that doesn't answer v2.
    ///
    /// - Since: 2.3.0
    ///
    @Published internal private(set) var access: DeploymentAccess? = nil;

    ///
    /// Deployment Store - Editing notice.
    ///
    /// Why a Database-mode Worker can't be edited from the app, such as an
    /// older Worker, shown in the warning card.
    ///
    /// - Since: 2.3.0
    ///
    @Published internal private(set) var editingNotice: String? = nil;

    ///
    /// Deployment Store - Worker unavailable reason.
    ///
    /// Why the last refresh couldn't read the Worker's mode and role (the
    /// v1 links loaded, v2 didn't answer), or nil. The last known access is
    /// kept while it is set, and changes are blocked.
    ///
    /// - Since: 2.3.0
    ///
    @Published internal private(set) var workerUnavailableReason: DeploymentEditingError? = nil;

    ///
    /// Deployment Store - Links unavailable reason.
    ///
    /// Why the last refresh couldn't read the v2 links after the session
    /// answered, or nil. The verified mode and role still apply; the v1
    /// links are shown and changes are blocked.
    ///
    /// - Since: 2.3.0
    ///
    @Published internal private(set) var linksUnavailableReason: DeploymentEditingError? = nil;

    ///
    /// Deployment Store - Is offline.
    ///
    /// Whether the latest request failed for lack of a connection. The list
    /// stays read-only until a refresh succeeds.
    ///
    /// - Since: 2.3.0
    ///
    @Published internal private(set) var isOffline: Bool = false;

    ///
    /// Deployment Store - Is key changed.
    ///
    /// Whether the Worker said its access key changed, which shows the
    /// re-scan state.
    ///
    /// - Since: 2.3.0
    ///
    @Published internal private(set) var isKeyChanged: Bool = false;

    ///
    /// Deployment Store - Editing issue.
    ///
    /// Message from a change made outside a form, such as Delete from a
    /// context menu, shown as an alert and cleared when read.
    ///
    /// - Since: 2.3.0
    ///
    @Published internal var editingIssue: String? = nil;

    ///
    /// Deployment Store - Transport.
    ///
    /// Sends every request to a Worker. Tests swap in a fake.
    ///
    /// - Since: 2.3.0
    ///
    internal var transport: DeploymentHTTPTransport = DeploymentLinksService.send;

    ///
    /// Deployment Store - Demo editor.
    ///
    /// The demo's in-memory backend, made fresh each time the demo starts so
    /// changes reset when it ends.
    ///
    /// - Since: 2.3.0
    ///
    private var demoEditor: DemoEditingService? = nil;

    #if DEBUG
    ///
    /// Deployment Store - Screenshot editor.
    ///
    /// Debug-only. In-memory backend a screenshot scene's main Worker uses
    /// instead of its v2 API, so nothing goes over the network. Cleared when
    /// the session changes.
    ///
    /// - Since: 2.3.0
    ///
    private var screenshotEditor: DemoEditingService? = nil;
    #endif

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
    /// Deployment Store - Persists workers.
    ///
    /// Whether Worker changes are written to the Keychain and the last
    /// selection to user defaults. Tests turn it off.
    ///
    /// - Since: 2.3.0
    ///
    internal var persistsWorkers: Bool = true;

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
    /// Deployment Store - Is database mode.
    ///
    /// Whether the Worker on screen, or the demo, keeps its links in a
    /// database, which brings the Clicks card and the editing screens.
    ///
    /// - Since: 2.3.0
    ///
    internal var isDatabaseMode: Bool {
        guard let access = self.access else {
            return false;
        }

        return access.mode == .database;
    }

    ///
    /// Deployment Store - Role.
    ///
    /// Role of the access token in use on a Database-mode Worker, or nil.
    ///
    /// - Since: 2.3.0
    ///
    internal var role: DeploymentRole? {
        guard self.isDatabaseMode, let access = self.access else {
            return nil;
        }

        return access.role;
    }

    ///
    /// Deployment Store - Can reach editing.
    ///
    /// Whether the Worker can take changes right now: Database mode, online,
    /// the access key still works, and the Worker is new enough.
    ///
    /// - Since: 2.3.0
    ///
    internal var canReachEditing: Bool {
        return self.isDatabaseMode && !self.isOffline && !self.isKeyChanged && self.editingNotice == nil;
    }

    ///
    /// Deployment Store - Can edit links.
    ///
    /// Whether the add, edit, and delete controls for links show: an Editor
    /// or Admin on a reachable Database-mode Worker. A Viewer never sees them.
    ///
    /// - Since: 2.3.0
    ///
    internal var canEditLinks: Bool {
        guard self.canReachEditing, let role = self.role else {
            return false;
        }

        return role.canEditLinks;
    }

    ///
    /// Deployment Store - Can manage worker.
    ///
    /// Whether Trackers, Access Tokens, and editable Worker settings show:
    /// an Admin on a reachable Database-mode Worker.
    ///
    /// - Since: 2.3.0
    ///
    internal var canManageWorker: Bool {
        guard self.canReachEditing, let role = self.role else {
            return false;
        }

        return role.canManageWorker;
    }

    ///
    /// Deployment Store - Editor.
    ///
    /// Backend the editing screens talk to: the demo's in-memory one, or the
    /// Worker's v2 API in Database mode. Nil when nothing can be edited.
    ///
    /// - Since: 2.3.0
    ///
    internal var editor: (any DeploymentEditing)? {
        switch self.session {
            case .noWorker: do {
                return nil;
            }

            case .demo: do {
                return self.demoEditor;
            }

            case .worker(let credentials): do {
                guard self.isDatabaseMode else {
                    return nil;
                }

                #if DEBUG
                if let screenshotEditor = self.screenshotEditor {
                    return screenshotEditor;
                }
                #endif

                return DeploymentAPIClient(credentials: credentials, transport: self.transport);
            }
        }
    }

    ///
    /// Deployment Store - Has admin role.
    ///
    /// Whether the last verified role is Admin, whatever the Worker's
    /// reachability right now. Decides whether the Trackers, Access Tokens,
    /// and Worker Settings screens exist, so they (and any form open on
    /// them) stay put while the Worker is offline or briefly unavailable.
    ///
    /// - Since: 2.3.0
    ///
    internal var hasAdminRole: Bool {
        guard let role = self.role else {
            return false;
        }

        return role.canManageWorker;
    }

    ///
    /// Deployment Store - Session ID.
    ///
    /// Which session is open: the Worker or the demo, and the generation
    /// that changes each time the session does. A form keeps the ID it was
    /// opened with and sends nothing once it no longer matches.
    ///
    /// - Since: 2.3.0
    ///
    internal var sessionID: DeploymentSessionID {
        return DeploymentSessionID(generation: self.sessionGeneration, workerID: self.selectedWorkerID, isDemo: self.isDemo);
    }

    ///
    /// Deployment Store - Editor for a session.
    ///
    /// The backend for a change, checked right before it is sent: the form's
    /// session must still be open, editing must be unlocked (or the demo),
    /// and the token's role must allow the change.
    ///
    /// - Parameter sessionID: Session the form was opened for.
    /// - Parameter isPurchased: Whether Full App Access is active.
    /// - Parameter permission: What the change needs.
    ///
    /// - Returns: The backend to send the change to.
    ///
    /// - Throws: A deployment editing error when the change can't be sent.
    ///
    /// - Since: 2.3.0
    ///
    internal func editor(for sessionID: DeploymentSessionID, isPurchased: Bool, permission: EditingPermission) throws -> any DeploymentEditing {
        guard sessionID == self.sessionID else {
            throw DeploymentEditingError.sessionChanged;
        }

        guard EditingGate.isUnlocked(isPurchased: isPurchased, isDemo: self.isDemo) else {
            throw DeploymentEditingError.editingLocked;
        }

        guard let editor = self.editor, let role = self.role else {
            throw DeploymentEditingError.configMode;
        }

        guard permission.isAllowed(for: role) else {
            throw DeploymentEditingError.forbiddenRole;
        }

        if let unreachableReason = self.editingUnreachableReason {
            throw unreachableReason;
        }

        return editor;
    }

    ///
    /// Deployment Store - Editing unreachable reason.
    ///
    /// Why changes can't reach the open Worker right now even though the form
    /// may stay open: the device is offline, the access key changed, or the
    /// Worker needs an update. Nil when changes can be sent. Save and menu
    /// commands are refused while it is set; open forms keep their drafts.
    ///
    /// - Since: 2.3.0
    ///
    internal var editingUnreachableReason: DeploymentEditingError? {
        guard !self.isDemo else {
            return nil;
        }

        if self.isKeyChanged {
            return DeploymentEditingError.keyChanged;
        }

        if self.isOffline {
            return DeploymentEditingError.connectionFailed(.notConnectedToInternet);
        }

        if let workerUnavailableReason = self.workerUnavailableReason {
            return workerUnavailableReason;
        }

        if let linksUnavailableReason = self.linksUnavailableReason {
            return linksUnavailableReason;
        }

        if self.editingNotice != nil {
            return DeploymentEditingError.outdatedWorker;
        }

        return nil;
    }

    ///
    /// Deployment Store - Editing unreachable message.
    ///
    /// The line an open form shows while its change can't be sent, such as
    /// "Changes can't be saved right now. You're offline. …".
    ///
    /// - Since: 2.3.0
    ///
    internal var editingUnreachableMessage: String? {
        guard let editingUnreachableReason = self.editingUnreachableReason, let reasonDescription = editingUnreachableReason.errorDescription else {
            return nil;
        }

        return "Changes can't be saved right now. \(reasonDescription)";
    }

    ///
    /// Deployment Store - Allows editing.
    ///
    /// Whether a form opened for the given session may stay open, so open
    /// forms close as soon as the session, purchase, or role changes. Being
    /// offline or a changed key doesn't close a form: it keeps its draft and
    /// shows why it can't save until the Worker is reachable again.
    ///
    /// - Parameter sessionID: Session the form was opened for.
    /// - Parameter isPurchased: Whether Full App Access is active.
    /// - Parameter permission: What the change needs.
    ///
    /// - Returns: Whether the form may stay open.
    ///
    /// - Since: 2.3.0
    ///
    internal func allowsEditing(for sessionID: DeploymentSessionID, isPurchased: Bool, permission: EditingPermission) -> Bool {
        do {
            _ = try self.editor(for: sessionID, isPurchased: isPurchased, permission: permission);

            return true;
        } catch let editingError as DeploymentEditingError where editingError == self.editingUnreachableReason {
            // Every other check passed; only reachability is missing.
            return true;
        } catch {
            return false;
        }
    }

    ///
    /// Deployment Store - Can edit.
    ///
    /// Whether a change could be started on the open session right now. Uses
    /// the same check as Save, so menus such as New Link can't disagree with
    /// what a form may send. Config mode, a locked purchase, a role that
    /// doesn't allow it, being offline, or a changed key answer false; the
    /// demo never needs the purchase.
    ///
    /// - Parameter permission: What the change needs.
    /// - Parameter isPurchased: Whether Full App Access is active.
    ///
    /// - Returns: Whether the change could be started.
    ///
    /// - Since: 2.3.0
    ///
    internal func canEdit(_ permission: EditingPermission, isPurchased: Bool) -> Bool {
        do {
            _ = try self.editor(for: self.sessionID, isPurchased: isPurchased, permission: permission);

            return true;
        } catch {
            return false;
        }
    }

    ///
    /// Deployment Store - Empty links message.
    ///
    /// Message under "No links yet": in Database mode, an invitation to add
    /// one; otherwise the existing CLI instruction.
    ///
    /// - Since: 2.3.0
    ///
    internal var emptyLinksMessage: String {
        if self.isDatabaseMode {
            return "Add your first short link.";
        }

        return "Add one with the CLI, then redeploy.";
    }

    ///
    /// Deployment Store - Save link.
    ///
    /// Creates a link, or changes the given one, and puts the saved version
    /// in the list. Nothing is sent when the form's session is no longer
    /// open, editing is locked, or the role can't change links.
    ///
    /// - Parameter draft: Draft.
    /// - Parameter link: Link being edited, or nil for a new link.
    /// - Parameter sessionID: Session the form was opened for.
    /// - Parameter isPurchased: Whether Full App Access is active.
    ///
    /// - Returns: The saved link.
    ///
    /// - Throws: A deployment editing error to show on the form.
    ///
    /// - Since: 2.3.0
    ///
    @discardableResult
    internal func saveLink(_ draft: LinkDraft, editing link: DeploymentLink?, sessionID: DeploymentSessionID, isPurchased: Bool) async throws -> DeploymentLink {
        let editor = try self.editor(for: sessionID, isPurchased: isPurchased, permission: .editLinks);
        let requestGeneration = self.sessionGeneration;

        do {
            let savedLink: DeploymentLink;

            if let link, let linkID = link.databaseID, let linkETag = link.etag {
                savedLink = try await editor.updateLink(id: linkID, etag: linkETag, draft: draft);
            } else {
                savedLink = try await editor.createLink(draft);
            }

            if requestGeneration == self.sessionGeneration {
                self.replaceLink(savedLink);
            }

            return savedLink;
        } catch {
            throw await self.handleEditingError(error, requestGeneration: requestGeneration);
        }
    }

    ///
    /// Deployment Store - Delete link.
    ///
    /// Deletes a link and takes it off the list, with the same checks as
    /// Save.
    ///
    /// - Parameter link: Link.
    /// - Parameter sessionID: Session the link was shown in.
    /// - Parameter isPurchased: Whether Full App Access is active.
    ///
    /// - Throws: A deployment editing error.
    ///
    /// - Since: 2.3.0
    ///
    internal func deleteLink(_ link: DeploymentLink, sessionID: DeploymentSessionID, isPurchased: Bool) async throws {
        let editor = try self.editor(for: sessionID, isPurchased: isPurchased, permission: .editLinks);

        guard let linkID = link.databaseID, let linkETag = link.etag else {
            throw DeploymentEditingError.configMode;
        }

        let requestGeneration = self.sessionGeneration;

        do {
            try await editor.deleteLink(id: linkID, etag: linkETag);
        } catch DeploymentEditingError.removed {
            // Already gone: the list just catches up.
        } catch {
            throw await self.handleEditingError(error, requestGeneration: requestGeneration);
        }

        if requestGeneration == self.sessionGeneration {
            self.links.removeAll { existingLink in existingLink.id == link.id };
        }
    }

    ///
    /// Deployment Store - Delete link showing issues.
    ///
    /// Deletes a link from a list action and shows a failure as an alert.
    /// A deletion refused because the session changed says nothing, since
    /// the list it came from is gone.
    ///
    /// - Parameter link: Link.
    /// - Parameter sessionID: Session the link was shown in.
    /// - Parameter isPurchased: Whether Full App Access is active.
    ///
    /// - Since: 2.3.0
    ///
    internal func deleteLinkShowingIssues(_ link: DeploymentLink, sessionID: DeploymentSessionID, isPurchased: Bool) async {
        do {
            try await self.deleteLink(link, sessionID: sessionID, isPurchased: isPurchased);
        } catch DeploymentEditingError.sessionChanged {
            return;
        } catch {
            self.editingIssue = error.localizedDescription;
        }
    }

    ///
    /// Deployment Store - Link with ID.
    ///
    /// The loaded link with the given ID, such as the latest version of a
    /// link after a conflict.
    ///
    /// - Parameter linkID: Link ID.
    ///
    /// - Returns: The link, or nil when it is gone.
    ///
    /// - Since: 2.3.0
    ///
    internal func link(withID linkID: DeploymentLink.ID) -> DeploymentLink? {
        return self.links.first { link in link.id == linkID };
    }

    ///
    /// Deployment Store - Handle editing error.
    ///
    /// Notes what an editing error says about the Worker (offline, key
    /// changed) and reloads the list when it is out of date.
    ///
    /// - Parameter error: Error.
    /// - Parameter requestGeneration: Request generation.
    ///
    /// - Returns: The error to show.
    ///
    /// - Since: 2.3.0
    ///
    internal func handleEditingError(_ error: Error, requestGeneration: Int? = nil) async -> DeploymentEditingError {
        let editingError = DeploymentEditingError.from(error);

        guard requestGeneration == nil || requestGeneration == self.sessionGeneration else {
            return editingError;
        }

        if editingError.isOffline {
            self.isOffline = true;
        }

        if editingError == .keyChanged {
            self.isKeyChanged = true;
            self.refreshIssue = editingError.errorDescription;
        }

        if editingError.needsRefresh && editingError != .keyChanged {
            await self.refresh();
        }

        return editingError;
    }

    ///
    /// Deployment Store - Replace access key.
    ///
    /// Puts the key from a scanned or pasted setup link on the Worker whose
    /// key changed, after checking it works. A link for another Worker is
    /// refused. Checking takes a moment, so the key is saved for that
    /// Worker whatever is open by then, but only while its saved entry is
    /// still the one the re-scan started from; newer credentials win. The
    /// screen only switches to the new key when that Worker is still open.
    ///
    /// - Parameter addWorkerLink: Add worker link.
    ///
    /// - Throws: A key change error or a links service error.
    ///
    /// - Since: 2.3.0
    ///
    internal func replaceAccessKey(with addWorkerLink: AddWorkerLink) async throws {
        guard let selectedWorker = self.selectedWorker else {
            throw AccessKeyReplacementError.differentWorker;
        }

        guard DeploymentStore.isSameWorker(addWorkerLink, as: selectedWorker) else {
            throw AccessKeyReplacementError.differentWorker;
        }

        let credentials = DeploymentCredentials(
            deploymentURL: selectedWorker.deploymentURL,
            username: addWorkerLink.username,
            accessKey: addWorkerLink.accessKey
        );
        let load = try await DeploymentAPIClient(credentials: credentials, transport: self.transport).loadWorker();

        // Only replace the exact entry the re-scan started from. Removed, or
        // re-added or re-keyed elsewhere while this key was being checked:
        // keep what is saved now.
        guard self.workers.contains(where: { worker in worker == selectedWorker }) else {
            return;
        }

        self.workers = DeploymentStore.workers(self.workers, adding: credentials);
        self.saveWorkers();

        guard self.selectedWorkerID == credentials.id else {
            return;
        }

        self.show(credentials);
        self.apply(load);
    }

    ///
    /// Deployment Store - Is same worker.
    ///
    /// Whether a setup link points at the given Worker's address.
    ///
    /// - Parameter addWorkerLink: Add worker link.
    /// - Parameter worker: Worker.
    ///
    /// - Returns: Whether they match.
    ///
    /// - Since: 2.3.0
    ///
    internal static func isSameWorker(_ addWorkerLink: AddWorkerLink, as worker: DeploymentCredentials) -> Bool {
        guard let linkURL = try? DeploymentCredentials.normalizedDeploymentURL(from: addWorkerLink.deploymentAddress) else {
            return false;
        }

        return linkURL == worker.deploymentURL;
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
        let load = try await DeploymentAPIClient(credentials: credentials, transport: self.transport).loadWorker();

        self.workers = DeploymentStore.workers(self.workers, adding: credentials);
        self.show(credentials);
        self.apply(load);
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
            if self.persistsWorkers {
                UserDefaults.standard.removeObject(forKey: DeploymentStore.selectedWorkerDefaultsKey);
            }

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

        self.beginDemo();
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

        self.beginDemo();
    }

    ///
    /// Deployment Store - Begin demo.
    ///
    /// Moves to the demo with fresh sample data and a fresh in-memory editing
    /// backend, signed in as an Admin of a Database-mode Worker.
    ///
    /// - Since: 2.3.0
    ///
    private func beginDemo() {
        self.clear(to: .demo);
        self.demoEditor = DemoEditingService();
        self.apply(DemoDeploymentService.response);
        self.access = DemoEditingService.access;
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
    /// With an access and an editor, the selected Worker acts as a verified
    /// Database-mode Worker whose changes and clicks go to that editor.
    ///
    /// - Parameter workers: Workers.
    /// - Parameter selectedWorker: Selected worker.
    /// - Parameter response: Response.
    /// - Parameter access: Access.
    /// - Parameter editor: Editor.
    ///
    /// - Since: 2.2.0
    ///
    internal func loadScreenshotScene(
        workers: [DeploymentCredentials],
        selectedWorker: DeploymentCredentials,
        response: DeploymentLinksResponse,
        access: DeploymentAccess? = nil,
        editor: DemoEditingService? = nil
    ) {
        self.workers = workers;

        self.clear(to: .worker(selectedWorker));

        self.apply(response);

        self.access = access;
        self.screenshotEditor = editor;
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
                await self.refreshDemo();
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

        let load: DeploymentWorkerLoad;

        do {
            load = try await DeploymentAPIClient(credentials: credentials, transport: self.transport).loadWorker();
        } catch {
            guard requestGeneration == self.sessionGeneration else {
                return;
            }

            self.isRefreshing = false;
            self.refreshIssue = error.localizedDescription;
            self.isOffline = DeploymentEditingError.from(error).isOffline;
            self.isKeyChanged = DeploymentEditingError.from(error) == .keyChanged;

            return;
        }

        guard requestGeneration == self.sessionGeneration else {
            return;
        }

        self.isRefreshing = false;
        self.apply(load);
    }

    ///
    /// Deployment Store - Refresh demo.
    ///
    /// Reloads the demo's links from its in-memory backend, so changes made
    /// in the demo stay until it ends.
    ///
    /// - Since: 2.3.0
    ///
    private func refreshDemo() async {
        guard let demoEditor = self.demoEditor else {
            self.apply(DemoDeploymentService.response);

            return;
        }

        let requestGeneration = self.sessionGeneration;
        let demoLinks = (try? await demoEditor.links()) ?? [];

        guard requestGeneration == self.sessionGeneration else {
            return;
        }

        self.apply(DemoDeploymentService.response(links: demoLinks));
        self.access = DemoEditingService.access;
    }

    ///
    /// Deployment Store - Replace link.
    ///
    /// Puts a saved link in the list, replacing the version with the same ID
    /// or adding it, in shortcode order.
    ///
    /// - Parameter link: Link.
    ///
    /// - Since: 2.3.0
    ///
    private func replaceLink(_ link: DeploymentLink) {
        var updatedLinks = self.links.filter { existingLink in existingLink.id != link.id };

        updatedLinks.append(link);

        self.links = DeploymentLink.sortedByShortcode(updatedLinks);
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

        guard self.persistsWorkers else {
            return;
        }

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
        self.access = nil;
        self.editingNotice = nil;
        self.workerUnavailableReason = nil;
        self.linksUnavailableReason = nil;
        self.isOffline = false;
        self.isKeyChanged = false;
        self.editingIssue = nil;
        self.demoEditor = nil;

        #if DEBUG
        self.screenshotEditor = nil;
        #endif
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

        guard self.persistsWorkers else {
            return;
        }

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
        self.isOffline = false;
        self.isKeyChanged = false;
    }

    ///
    /// Deployment Store - Apply load.
    ///
    /// Publishes a Worker load: its links, plus the mode, role, and any
    /// reason editing is off.
    ///
    /// - Parameter load: Load.
    ///
    /// - Since: 2.3.0
    ///
    private func apply(_ load: DeploymentWorkerLoad) {
        self.apply(load.response);

        // Only a verified answer changes the mode and role, and a verified
        // one always does, even when a later read failed. When the v2 session
        // was unavailable this time, the last known access stays, so open
        // forms keep their drafts while changes are blocked.
        if load.isAccessVerified {
            self.access = load.access;
        }

        self.editingNotice = load.editingNotice;
        self.workerUnavailableReason = load.unavailableReason;
        self.linksUnavailableReason = load.linksUnavailableReason;

        if let linksUnavailableReason = load.linksUnavailableReason, linksUnavailableReason.isOffline {
            self.isOffline = true;
        }
    }
}

///
/// Deployment Session ID.
///
/// Identifies one open session: the Worker (or the demo) and the store's
/// generation, which changes on every switch, even back to the same Worker.
///
/// - Since: 2.3.0
///
internal struct DeploymentSessionID: Hashable, Identifiable, Sendable {
    ///
    /// Deployment Session ID - ID.
    ///
    /// Itself, so a sheet can be presented for a session.
    ///
    /// - Since: 2.3.0
    ///
    internal var id: DeploymentSessionID {
        return self;
    }

    ///
    /// Deployment Session ID - Generation.
    ///
    /// The store's session counter when the session opened.
    ///
    /// - Since: 2.3.0
    ///
    internal let generation: Int;

    ///
    /// Deployment Session ID - Worker ID.
    ///
    /// The open Worker, or nil for the demo or no Worker.
    ///
    /// - Since: 2.3.0
    ///
    internal let workerID: DeploymentCredentials.ID?;

    ///
    /// Deployment Session ID - Is demo.
    ///
    /// Whether the demo is open.
    ///
    /// - Since: 2.3.0
    ///
    internal let isDemo: Bool;
}

///
/// Editing Permission.
///
/// What a change needs from the access token's role.
///
/// - Since: 2.3.0
///
internal enum EditingPermission: Sendable {
    ///
    /// Editing Permission - Edit links.
    ///
    /// Add, edit, or delete links: Editor or Admin.
    ///
    /// - Since: 2.3.0
    ///
    case editLinks;

    ///
    /// Editing Permission - Manage worker.
    ///
    /// Trackers, access tokens, and Worker settings: Admin only.
    ///
    /// - Since: 2.3.0
    ///
    case manageWorker;

    ///
    /// Editing Permission - Is allowed.
    ///
    /// Whether the role may make this kind of change.
    ///
    /// - Parameter role: Role.
    ///
    /// - Returns: Whether it is allowed.
    ///
    /// - Since: 2.3.0
    ///
    internal func isAllowed(for role: DeploymentRole) -> Bool {
        switch self {
            case .editLinks: do {
                return role.canEditLinks;
            }

            case .manageWorker: do {
                return role.canManageWorker;
            }
        }
    }
}

///
/// Access Key Replacement Error.
///
/// Why a scanned or pasted link can't replace a changed access key.
///
/// - Since: 2.3.0
///
internal enum AccessKeyReplacementError: LocalizedError, Equatable {
    ///
    /// Access Key Replacement Error - Different worker.
    ///
    /// The link is for another Worker.
    ///
    /// - Since: 2.3.0
    ///
    case differentWorker;

    ///
    /// Access Key Replacement Error - Error description.
    ///
    /// The sentence shown under the re-scan button.
    ///
    /// - Since: 2.3.0
    ///
    internal var errorDescription: String? {
        switch self {
            case .differentWorker: do {
                return "This QR code is for a different Worker.";
            }
        }
    }
}
