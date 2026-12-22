import Foundation;

///
/// Edited Item.
///
/// What a change was about, which picks the words of a conflict or a
/// removed-item message.
///
/// - Since: UNRELEASED
///
internal enum EditedItem: Equatable, Sendable {
    ///
    /// Edited Item - Link.
    ///
    /// A short link.
    ///
    /// - Since: UNRELEASED
    ///
    case link;

    ///
    /// Edited Item - Tracker.
    ///
    /// A tracker.
    ///
    /// - Since: UNRELEASED
    ///
    case tracker;

    ///
    /// Edited Item - Access token.
    ///
    /// An access token.
    ///
    /// - Since: UNRELEASED
    ///
    case accessToken;

    ///
    /// Edited Item - Settings.
    ///
    /// The Worker settings, or anything read without a change.
    ///
    /// - Since: UNRELEASED
    ///
    case settings;
}

///
/// Deployment Editing Error.
///
/// Why a v2 read or change failed, in the words the app shows. The Worker's
/// own messages are for logs, so the app picks its words from the code.
///
/// - Since: UNRELEASED
///
internal enum DeploymentEditingError: LocalizedError, Equatable {
    ///
    /// Deployment Editing Error - Conflict.
    ///
    /// 412: the item changed since it was loaded, on another device or by a
    /// restore.
    ///
    /// - Since: UNRELEASED
    ///
    case conflict(EditedItem);

    ///
    /// Deployment Editing Error - Removed.
    ///
    /// 404 not_found: the item was deleted since it was loaded.
    ///
    /// - Since: UNRELEASED
    ///
    case removed(EditedItem);

    ///
    /// Deployment Editing Error - Writes paused.
    ///
    /// 409 content_writes_paused, with the reason: "restore" or "disable".
    ///
    /// - Since: UNRELEASED
    ///
    case writesPaused(String);

    ///
    /// Deployment Editing Error - Daily limit.
    ///
    /// 503 daily_limit: the Free plan's daily D1 limit was reached, until the
    /// given reset time.
    ///
    /// - Since: UNRELEASED
    ///
    case dailyLimit(Date);

    ///
    /// Deployment Editing Error - Forbidden role.
    ///
    /// 403 forbidden_role: the access token's role can't make this change.
    ///
    /// - Since: UNRELEASED
    ///
    case forbiddenRole;

    ///
    /// Deployment Editing Error - Locked.
    ///
    /// 409 locked: a CLI command is changing the Worker right now.
    ///
    /// - Since: UNRELEASED
    ///
    case locked;

    ///
    /// Deployment Editing Error - Last admin.
    ///
    /// 409 last_admin: the last Admin token can't be revoked.
    ///
    /// - Since: UNRELEASED
    ///
    case lastAdmin;

    ///
    /// Deployment Editing Error - Shortcode taken.
    ///
    /// 409 shortcode_taken: another link uses the shortcode.
    ///
    /// - Since: UNRELEASED
    ///
    case shortcodeTaken;

    ///
    /// Deployment Editing Error - Name taken.
    ///
    /// 409 name_taken: another tracker or access token uses the name.
    ///
    /// - Since: UNRELEASED
    ///
    case nameTaken(EditedItem, String);

    ///
    /// Deployment Editing Error - Reserved shortcode.
    ///
    /// 400 reserved_shortcode: the shortcode is under /__bsl.
    ///
    /// - Since: UNRELEASED
    ///
    case reservedShortcode;

    ///
    /// Deployment Editing Error - Invalid request.
    ///
    /// 400: the Worker refused the fields.
    ///
    /// - Since: UNRELEASED
    ///
    case invalidRequest;

    ///
    /// Deployment Editing Error - Config mode.
    ///
    /// 409 config_mode: the Worker is switching to Config mode or already
    /// uses it.
    ///
    /// - Since: UNRELEASED
    ///
    case configMode;

    ///
    /// Deployment Editing Error - Outdated worker.
    ///
    /// The Worker or its database is older than this app needs: a missing v2
    /// route, a newer session version, or 503 schema_outdated.
    ///
    /// - Since: UNRELEASED
    ///
    case outdatedWorker;

    ///
    /// Deployment Editing Error - Invalid credentials.
    ///
    /// 401 invalid_credentials.
    ///
    /// - Since: UNRELEASED
    ///
    case invalidCredentials;

    ///
    /// Deployment Editing Error - Key changed.
    ///
    /// 401 key_changed: a deploy replaced the access key.
    ///
    /// - Since: UNRELEASED
    ///
    case keyChanged;

    ///
    /// Deployment Editing Error - Blocked by security rules.
    ///
    /// 403 from a Cloudflare security page, before the Worker saw it.
    ///
    /// - Since: UNRELEASED
    ///
    case blockedBySecurityRules;

    ///
    /// Deployment Editing Error - Connection failed.
    ///
    /// The request never got an HTTP answer.
    ///
    /// - Since: UNRELEASED
    ///
    case connectionFailed(URLError.Code);

    ///
    /// Deployment Editing Error - Unexpected status.
    ///
    /// Any other HTTP status.
    ///
    /// - Since: UNRELEASED
    ///
    case unexpectedStatus(Int);

    ///
    /// Deployment Editing Error - Unreadable response.
    ///
    /// The body didn't have the expected shape.
    ///
    /// - Since: UNRELEASED
    ///
    case unreadableResponse;

    ///
    /// Deployment Editing Error - Session changed.
    ///
    /// The form was opened for another Worker, or for the demo, than the one
    /// open now, so nothing was sent.
    ///
    /// - Since: UNRELEASED
    ///
    case sessionChanged;

    ///
    /// Deployment Editing Error - Editing locked.
    ///
    /// Full App Access isn't active on this device anymore, such as after a
    /// refund, so nothing was sent.
    ///
    /// - Since: UNRELEASED
    ///
    case editingLocked;

    ///
    /// Deployment Editing Error - Error description.
    ///
    /// The sentence shown in the form, the warning card, or an alert.
    ///
    /// - Since: UNRELEASED
    ///
    internal var errorDescription: String? {
        switch self {
            case .conflict(let editedItem): do {
                if editedItem == .tracker {
                    return "This tracker changed since you opened it. Review the latest version, then save again.";
                }

                return "This link changed since you opened it. Review the latest version, then save again.";
            }

            case .removed(let editedItem): do {
                if editedItem == .tracker {
                    return "This tracker was removed since you opened it.";
                }

                return "This link was removed since you opened it.";
            }

            case .writesPaused(let reason): do {
                if reason == "disable" {
                    return "This Worker is switching to Config mode, so changes can't be saved in the app.";
                }

                return "This Worker is being restored. Try again in a minute.";
            }

            case .dailyLimit(let resetsAt): do {
                let resetTime = resetsAt.formatted(date: .omitted, time: .shortened);

                return "Cloudflare's daily database limit was reached. Changes can be saved again after \(resetTime). Short links keep working.";
            }

            case .forbiddenRole: do {
                return "Your access token can view this Worker but not change it.";
            }

            case .locked: do {
                return "This Worker is being changed from the terminal. Try again in a minute.";
            }

            case .lastAdmin: do {
                return "This is the last Admin token, so it can't be revoked.";
            }

            case .shortcodeTaken: do {
                return "Another link already uses this shortcode.";
            }

            case .nameTaken(let editedItem, let name): do {
                if editedItem == .accessToken {
                    return "Access token \"\(name)\" already exists.";
                }

                return "Another tracker already uses the name \"\(name)\".";
            }

            case .reservedShortcode: do {
                return "Shortcodes can't start with /__bsl/. That path is reserved for the app.";
            }

            case .invalidRequest: do {
                return "The Worker didn't accept this change. Check the fields, then try again.";
            }

            case .configMode: do {
                return "This Worker is switching to Config mode, so changes can't be saved in the app.";
            }

            case .outdatedWorker: do {
                return "Update this Worker to manage it from the app.";
            }

            case .invalidCredentials: do {
                return DeploymentLinksServiceError.invalidCredentials.errorDescription;
            }

            case .keyChanged: do {
                return DeploymentLinksServiceError.keyChanged.errorDescription;
            }

            case .blockedBySecurityRules: do {
                return "Cloudflare's security rules blocked this request before it reached the Worker. If you use a WAF or allow-list rule, allow every path that starts with /__bsl/.";
            }

            case .connectionFailed(let errorCode): do {
                return DeploymentLinksServiceError.connectionMessage(for: errorCode);
            }

            case .unexpectedStatus(let statusCode): do {
                return DeploymentLinksServiceError.unexpectedStatus(statusCode).errorDescription;
            }

            case .unreadableResponse: do {
                return DeploymentLinksServiceError.unreadableResponse.errorDescription;
            }

            case .sessionChanged: do {
                return "A different Worker is open now, so this change wasn't sent.";
            }

            case .editingLocked: do {
                return "Unlock Editing to save changes.";
            }
        }
    }

    ///
    /// Deployment Editing Error - Is offline.
    ///
    /// Whether the change failed because the device has no connection.
    ///
    /// - Since: UNRELEASED
    ///
    internal var isOffline: Bool {
        guard case .connectionFailed(let errorCode) = self else {
            return false;
        }

        return DeploymentLinksServiceError.isOfflineCode(errorCode);
    }

    ///
    /// Deployment Editing Error - Needs refresh.
    ///
    /// Whether the list on screen is out of date after this error, so the
    /// app reloads it: a conflict, a removed item, or a changed role.
    ///
    /// - Since: UNRELEASED
    ///
    internal var needsRefresh: Bool {
        switch self {
            case .conflict, .removed, .forbiddenRole, .configMode, .keyChanged, .invalidCredentials: do {
                return true;
            }

            default: do {
                return false;
            }
        }
    }

    ///
    /// Deployment Editing Error - From a links service error.
    ///
    /// Carries a transport or v1 error over into the editing error the forms
    /// show.
    ///
    /// - Parameter error: Error.
    ///
    /// - Returns: The matching editing error.
    ///
    /// - Since: UNRELEASED
    ///
    internal static func from(_ error: Error) -> DeploymentEditingError {
        if let editingError = error as? DeploymentEditingError {
            return editingError;
        }

        guard let linksServiceError = error as? DeploymentLinksServiceError else {
            return .connectionFailed(.unknown);
        }

        switch linksServiceError {
            case .invalidCredentials: do {
                return .invalidCredentials;
            }

            case .keyChanged: do {
                return .keyChanged;
            }

            case .connectionFailed(let errorCode): do {
                return .connectionFailed(errorCode);
            }

            case .unexpectedStatus(let statusCode), .redirected(let statusCode): do {
                return .unexpectedStatus(statusCode);
            }

            case .appAccessUnavailable, .unsupportedAPIVersion: do {
                return .outdatedWorker;
            }

            case .unreadableResponse: do {
                return .unreadableResponse;
            }
        }
    }
}

///
/// Deployment Worker Load.
///
/// What one refresh of a Worker found: its links, its mode and the role of
/// the token in use, and, when editing is off, why.
///
/// - Since: UNRELEASED
///
internal struct DeploymentWorkerLoad: Sendable {
    ///
    /// Deployment Worker Load - Response.
    ///
    /// The links to show. In Database mode they come from v2, with IDs,
    /// ETags, and seven-day clicks.
    ///
    /// - Since: UNRELEASED
    ///
    internal let response: DeploymentLinksResponse;

    ///
    /// Deployment Worker Load - Access.
    ///
    /// Mode and role from the v2 session, or nil when the Worker doesn't
    /// answer v2.
    ///
    /// - Since: UNRELEASED
    ///
    internal let access: DeploymentAccess?;

    ///
    /// Deployment Worker Load - Editing notice.
    ///
    /// Why a Database-mode Worker can't be edited from the app, such as an
    /// older Worker, or nil.
    ///
    /// - Since: UNRELEASED
    ///
    internal let editingNotice: String?;

    ///
    /// Deployment Worker Load - Unavailable reason.
    ///
    /// Set when the v1 links loaded but the v2 session failed (such as
    /// schema_outdated during an update, or a 5xx). The role is then
    /// unknown, not verified as none, so the app keeps what it knew and
    /// only blocks changes until the Worker answers again. Nil when the
    /// access above is a verified answer.
    ///
    /// - Since: UNRELEASED
    ///
    internal var unavailableReason: DeploymentEditingError? = nil;

    ///
    /// Deployment Worker Load - Links unavailable reason.
    ///
    /// Set when the v2 session answered (so the access above is verified)
    /// but the v2 links read after it failed. The links shown are the v1
    /// ones, without IDs or versions, so changes are blocked until the
    /// links load again. Nil when the links loaded.
    ///
    /// - Since: UNRELEASED
    ///
    internal var linksUnavailableReason: DeploymentEditingError? = nil;

    ///
    /// Deployment Worker Load - Is access verified.
    ///
    /// Whether the access above is the Worker's own answer (including a
    /// verified Config mode or no v2 at all), rather than unknown.
    ///
    /// - Since: UNRELEASED
    ///
    internal var isAccessVerified: Bool {
        return self.unavailableReason == nil;
    }
}

///
/// Deployment Editing.
///
/// Everything the editing screens read and change on a Database-mode
/// Worker. The Worker's v2 API and the on-device demo both provide it.
///
/// - Since: UNRELEASED
///
internal protocol DeploymentEditing: Sendable {
    ///
    /// Deployment Editing - Links.
    ///
    /// Every link with its ID, ETag, and seven-day clicks.
    ///
    /// - Returns: The links.
    ///
    /// - Throws: A deployment editing error.
    ///
    /// - Since: UNRELEASED
    ///
    func links() async throws -> [DeploymentLink];

    ///
    /// Deployment Editing - Create link.
    ///
    /// Adds a link.
    ///
    /// - Parameter draft: Draft.
    ///
    /// - Returns: The new link.
    ///
    /// - Throws: A deployment editing error.
    ///
    /// - Since: UNRELEASED
    ///
    func createLink(_ draft: LinkDraft) async throws -> DeploymentLink;

    ///
    /// Deployment Editing - Update link.
    ///
    /// Changes a link, only if it still has the given ETag.
    ///
    /// - Parameter id: ID.
    /// - Parameter etag: ETag.
    /// - Parameter draft: Draft.
    ///
    /// - Returns: The changed link.
    ///
    /// - Throws: A deployment editing error.
    ///
    /// - Since: UNRELEASED
    ///
    func updateLink(id: String, etag: String, draft: LinkDraft) async throws -> DeploymentLink;

    ///
    /// Deployment Editing - Delete link.
    ///
    /// Deletes a link and its clicks, only if it still has the given ETag.
    ///
    /// - Parameter id: ID.
    /// - Parameter etag: ETag.
    ///
    /// - Throws: A deployment editing error.
    ///
    /// - Since: UNRELEASED
    ///
    func deleteLink(id: String, etag: String) async throws;

    ///
    /// Deployment Editing - Clicks.
    ///
    /// A link's clicks per UTC day over the range.
    ///
    /// - Parameter linkID: Link ID.
    /// - Parameter range: Range.
    ///
    /// - Returns: The clicks.
    ///
    /// - Throws: A deployment editing error.
    ///
    /// - Since: UNRELEASED
    ///
    func clicks(linkID: String, range: ClickRange) async throws -> LinkClicks;

    ///
    /// Deployment Editing - Trackers.
    ///
    /// Every tracker, secrets masked.
    ///
    /// - Returns: The trackers.
    ///
    /// - Throws: A deployment editing error.
    ///
    /// - Since: UNRELEASED
    ///
    func trackers() async throws -> [DeploymentTracker];

    ///
    /// Deployment Editing - Create tracker.
    ///
    /// Adds a tracker.
    ///
    /// - Parameter draft: Draft.
    ///
    /// - Returns: The new tracker.
    ///
    /// - Throws: A deployment editing error.
    ///
    /// - Since: UNRELEASED
    ///
    func createTracker(_ draft: TrackerDraft) async throws -> DeploymentTracker;

    ///
    /// Deployment Editing - Update tracker.
    ///
    /// Changes a tracker, only if it still has the given ETag.
    ///
    /// - Parameter id: ID.
    /// - Parameter etag: ETag.
    /// - Parameter draft: Draft.
    ///
    /// - Returns: The changed tracker.
    ///
    /// - Throws: A deployment editing error.
    ///
    /// - Since: UNRELEASED
    ///
    func updateTracker(id: String, etag: String, draft: TrackerDraft) async throws -> DeploymentTracker;

    ///
    /// Deployment Editing - Delete tracker.
    ///
    /// Deletes a tracker, only if it still has the given ETag.
    ///
    /// - Parameter id: ID.
    /// - Parameter etag: ETag.
    ///
    /// - Throws: A deployment editing error.
    ///
    /// - Since: UNRELEASED
    ///
    func deleteTracker(id: String, etag: String) async throws;

    ///
    /// Deployment Editing - Access tokens.
    ///
    /// Every active access token, without keys.
    ///
    /// - Returns: The access tokens.
    ///
    /// - Throws: A deployment editing error.
    ///
    /// - Since: UNRELEASED
    ///
    func accessTokens() async throws -> [DeploymentAccessToken];

    ///
    /// Deployment Editing - Create access token.
    ///
    /// Creates an access token. Its key is returned this once.
    ///
    /// - Parameter draft: Draft.
    ///
    /// - Returns: The token and its key.
    ///
    /// - Throws: A deployment editing error.
    ///
    /// - Since: UNRELEASED
    ///
    func createAccessToken(_ draft: AccessTokenDraft) async throws -> CreatedAccessToken;

    ///
    /// Deployment Editing - Revoke access token.
    ///
    /// Revokes an access token at once.
    ///
    /// - Parameter id: ID.
    ///
    /// - Throws: A deployment editing error.
    ///
    /// - Since: UNRELEASED
    ///
    func revokeAccessToken(id: String) async throws;

    ///
    /// Deployment Editing - Settings.
    ///
    /// The fallback URL and root page.
    ///
    /// - Returns: The settings.
    ///
    /// - Throws: A deployment editing error.
    ///
    /// - Since: UNRELEASED
    ///
    func settings() async throws -> WorkerSettings;

    ///
    /// Deployment Editing - Update settings.
    ///
    /// Changes one Worker setting.
    ///
    /// - Parameter change: Change.
    ///
    /// - Returns: The settings after the change.
    ///
    /// - Throws: A deployment editing error.
    ///
    /// - Since: UNRELEASED
    ///
    func updateSettings(_ change: WorkerSettingsChange) async throws -> WorkerSettings;
}

///
/// Deployment API Client.
///
/// Talks to a Worker's v2 app API with the same Basic credentials, session,
/// and redirect rules as the v1 links request.
///
/// - Since: UNRELEASED
///
internal struct DeploymentAPIClient: DeploymentEditing {
    ///
    /// Deployment API Client - Supported API version.
    ///
    /// Session api_version this build understands.
    ///
    /// - Since: UNRELEASED
    ///
    internal static let supportedAPIVersion: Int = 2;

    ///
    /// Deployment API Client - Request timeout.
    ///
    /// Seconds to wait for the Worker, as the v1 request does.
    ///
    /// - Since: UNRELEASED
    ///
    private static let requestTimeout: TimeInterval = 20;

    ///
    /// Deployment API Client - Credentials.
    ///
    /// Worker URL, token name, and key sent with every request.
    ///
    /// - Since: UNRELEASED
    ///
    internal let credentials: DeploymentCredentials;

    ///
    /// Deployment API Client - Transport.
    ///
    /// Sends each request. The shared ephemeral session outside tests.
    ///
    /// - Since: UNRELEASED
    ///
    internal let transport: DeploymentHTTPTransport;

    ///
    /// Deployment API Client - Constructor.
    ///
    /// Builds a client for one Worker.
    ///
    /// - Parameter credentials: Credentials.
    /// - Parameter transport: Transport.
    ///
    /// - Since: UNRELEASED
    ///
    internal init(credentials: DeploymentCredentials, transport: @escaping DeploymentHTTPTransport = DeploymentLinksService.send) {
        self.credentials = credentials;
        self.transport = transport;
    }

    ///
    /// Deployment API Client - Session.
    ///
    /// Asks who is signed in, with which role, on a Worker in which mode.
    ///
    /// - Returns: The session.
    ///
    /// - Throws: A deployment editing error.
    ///
    /// - Since: UNRELEASED
    ///
    internal func session() async throws -> DeploymentSessionResponse {
        let request = self.makeRequest(method: "GET", path: ["session"]);
        let responseData = try await self.perform(request, item: .settings);
        let versionEnvelope = try DeploymentAPIClient.decode(DeploymentSessionVersionEnvelope.self, from: responseData);

        guard versionEnvelope.apiVersion == DeploymentAPIClient.supportedAPIVersion else {
            throw DeploymentEditingError.outdatedWorker;
        }

        return try DeploymentAPIClient.decode(DeploymentSessionResponse.self, from: responseData);
    }

    ///
    /// Deployment API Client - Load worker.
    ///
    /// Runs mode detection: the v1 links request first, then, only when the
    /// Worker says it answers v2, the session and the v2 links with their IDs,
    /// ETags, and clicks. Old Workers never see a v2 path.
    ///
    /// - Returns: The links, the mode and role, and why editing is off. Each
    ///   successful answer is kept even when a later read fails: a v1 answer
    ///   of Config mode stays verified when v2 fails; a v2 session (mode and
    ///   role) stays verified when the v2 links read after it fails, which
    ///   is marked separately. Only a failed v2 session with no verified
    ///   mode leaves the access unknown.
    ///
    /// - Throws: A links service error when the v1 request fails, or when
    ///   v2 says the key changed or is wrong.
    ///
    /// - Since: UNRELEASED
    ///
    internal func loadWorker() async throws -> DeploymentWorkerLoad {
        let response = try await DeploymentLinksService.fetchLinks(credentials: self.credentials, transport: self.transport);
        let deployment = response.deployment;

        guard deployment.apiV2 == true else {
            if deployment.mode == DeploymentMode.database.rawValue {
                return DeploymentWorkerLoad(response: response, access: nil, editingNotice: DeploymentEditingError.outdatedWorker.errorDescription);
            }

            return DeploymentWorkerLoad(response: response, access: nil, editingNotice: nil);
        }

        let session: DeploymentSessionResponse;

        do {
            session = try await self.session();
        } catch let editingError as DeploymentEditingError {
            try DeploymentAPIClient.rethrowCredentialError(editingError);

            // v1 already verified Config mode: that answer stands.
            if deployment.mode == DeploymentMode.config.rawValue {
                return DeploymentWorkerLoad(response: response, access: nil, editingNotice: nil);
            }

            if case .connectionFailed(let errorCode) = editingError {
                throw DeploymentLinksServiceError.connectionFailed(errorCode);
            }

            // The links loaded, but the v2 session didn't answer this time:
            // the role is unknown, not verified as none.
            return DeploymentWorkerLoad(response: response, access: nil, editingNotice: editingError.errorDescription, unavailableReason: editingError);
        }

        guard session.mode == .database else {
            return DeploymentWorkerLoad(response: response, access: session.access, editingNotice: nil);
        }

        do {
            let databaseLinks = try await self.links();
            let databaseResponse = DeploymentLinksResponse(
                apiVersion: response.apiVersion,
                deployment: deployment,
                links: databaseLinks
            );

            return DeploymentWorkerLoad(response: databaseResponse, access: session.access, editingNotice: nil);
        } catch let editingError as DeploymentEditingError {
            try DeploymentAPIClient.rethrowCredentialError(editingError);

            // The session answered, so its mode and role are verified; only
            // the v2 links are missing, and the v1 ones are shown instead.
            return DeploymentWorkerLoad(response: response, access: session.access, editingNotice: editingError.errorDescription, linksUnavailableReason: editingError);
        }
    }

    ///
    /// Deployment API Client - Rethrow credential error.
    ///
    /// A changed or wrong key from v2 fails the whole load, as it does on v1.
    ///
    /// - Parameter editingError: Editing error.
    ///
    /// - Throws: The matching links service error for a key problem.
    ///
    /// - Since: UNRELEASED
    ///
    private static func rethrowCredentialError(_ editingError: DeploymentEditingError) throws {
        if editingError == .keyChanged {
            throw DeploymentLinksServiceError.keyChanged;
        }

        if editingError == .invalidCredentials {
            throw DeploymentLinksServiceError.invalidCredentials;
        }
    }

    ///
    /// Deployment API Client - Links.
    ///
    /// Reads GET /__bsl/v2/links.
    ///
    /// - Returns: The links.
    ///
    /// - Throws: A deployment editing error.
    ///
    /// - Since: UNRELEASED
    ///
    internal func links() async throws -> [DeploymentLink] {
        let request = self.makeRequest(method: "GET", path: ["links"]);
        let responseData = try await self.perform(request, item: .link);

        return try DeploymentAPIClient.decode(DeploymentLinkListEnvelope.self, from: responseData).links;
    }

    ///
    /// Deployment API Client - Create link.
    ///
    /// Sends POST /__bsl/v2/links.
    ///
    /// - Parameter draft: Draft.
    ///
    /// - Returns: The new link.
    ///
    /// - Throws: A deployment editing error.
    ///
    /// - Since: UNRELEASED
    ///
    internal func createLink(_ draft: LinkDraft) async throws -> DeploymentLink {
        let request = self.makeRequest(method: "POST", path: ["links"], body: draft.requestBody);
        let responseData = try await self.perform(request, item: .link);

        return try DeploymentAPIClient.decode(DeploymentLinkEnvelope.self, from: responseData).link;
    }

    ///
    /// Deployment API Client - Update link.
    ///
    /// Sends PATCH /__bsl/v2/links/{id} with If-Match.
    ///
    /// - Parameter id: ID.
    /// - Parameter etag: ETag.
    /// - Parameter draft: Draft.
    ///
    /// - Returns: The changed link.
    ///
    /// - Throws: A deployment editing error.
    ///
    /// - Since: UNRELEASED
    ///
    internal func updateLink(id: String, etag: String, draft: LinkDraft) async throws -> DeploymentLink {
        let request = self.makeRequest(method: "PATCH", path: ["links", id], etag: etag, body: draft.requestBody);
        let responseData = try await self.perform(request, item: .link);

        return try DeploymentAPIClient.decode(DeploymentLinkEnvelope.self, from: responseData).link;
    }

    ///
    /// Deployment API Client - Delete link.
    ///
    /// Sends DELETE /__bsl/v2/links/{id} with If-Match.
    ///
    /// - Parameter id: ID.
    /// - Parameter etag: ETag.
    ///
    /// - Throws: A deployment editing error.
    ///
    /// - Since: UNRELEASED
    ///
    internal func deleteLink(id: String, etag: String) async throws {
        let request = self.makeRequest(method: "DELETE", path: ["links", id], etag: etag);

        _ = try await self.perform(request, item: .link);
    }

    ///
    /// Deployment API Client - Clicks.
    ///
    /// Reads GET /__bsl/v2/links/{id}/clicks?days=N.
    ///
    /// - Parameter linkID: Link ID.
    /// - Parameter range: Range.
    ///
    /// - Returns: The clicks.
    ///
    /// - Throws: A deployment editing error.
    ///
    /// - Since: UNRELEASED
    ///
    internal func clicks(linkID: String, range: ClickRange) async throws -> LinkClicks {
        let daysQueryItem = URLQueryItem(name: "days", value: String(range.rawValue));
        let request = self.makeRequest(method: "GET", path: ["links", linkID, "clicks"], queryItems: [daysQueryItem]);
        let responseData = try await self.perform(request, item: .link);

        return try DeploymentAPIClient.decode(LinkClicks.self, from: responseData);
    }

    ///
    /// Deployment API Client - Trackers.
    ///
    /// Reads GET /__bsl/v2/trackers.
    ///
    /// - Returns: The trackers.
    ///
    /// - Throws: A deployment editing error.
    ///
    /// - Since: UNRELEASED
    ///
    internal func trackers() async throws -> [DeploymentTracker] {
        let request = self.makeRequest(method: "GET", path: ["trackers"]);
        let responseData = try await self.perform(request, item: .tracker);

        return try DeploymentAPIClient.decode(DeploymentTrackerListEnvelope.self, from: responseData).trackers;
    }

    ///
    /// Deployment API Client - Create tracker.
    ///
    /// Sends POST /__bsl/v2/trackers.
    ///
    /// - Parameter draft: Draft.
    ///
    /// - Returns: The new tracker.
    ///
    /// - Throws: A deployment editing error.
    ///
    /// - Since: UNRELEASED
    ///
    internal func createTracker(_ draft: TrackerDraft) async throws -> DeploymentTracker {
        let request = self.makeRequest(method: "POST", path: ["trackers"], body: draft.requestBody);
        let responseData = try await self.perform(request, item: .tracker, takenName: draft.name);

        return try DeploymentAPIClient.decode(DeploymentTrackerEnvelope.self, from: responseData).tracker;
    }

    ///
    /// Deployment API Client - Update tracker.
    ///
    /// Sends PATCH /__bsl/v2/trackers/{id} with If-Match.
    ///
    /// - Parameter id: ID.
    /// - Parameter etag: ETag.
    /// - Parameter draft: Draft.
    ///
    /// - Returns: The changed tracker.
    ///
    /// - Throws: A deployment editing error.
    ///
    /// - Since: UNRELEASED
    ///
    internal func updateTracker(id: String, etag: String, draft: TrackerDraft) async throws -> DeploymentTracker {
        let request = self.makeRequest(method: "PATCH", path: ["trackers", id], etag: etag, body: draft.requestBody);
        let responseData = try await self.perform(request, item: .tracker, takenName: draft.name);

        return try DeploymentAPIClient.decode(DeploymentTrackerEnvelope.self, from: responseData).tracker;
    }

    ///
    /// Deployment API Client - Delete tracker.
    ///
    /// Sends DELETE /__bsl/v2/trackers/{id} with If-Match.
    ///
    /// - Parameter id: ID.
    /// - Parameter etag: ETag.
    ///
    /// - Throws: A deployment editing error.
    ///
    /// - Since: UNRELEASED
    ///
    internal func deleteTracker(id: String, etag: String) async throws {
        let request = self.makeRequest(method: "DELETE", path: ["trackers", id], etag: etag);

        _ = try await self.perform(request, item: .tracker);
    }

    ///
    /// Deployment API Client - Access tokens.
    ///
    /// Reads GET /__bsl/v2/tokens.
    ///
    /// - Returns: The access tokens.
    ///
    /// - Throws: A deployment editing error.
    ///
    /// - Since: UNRELEASED
    ///
    internal func accessTokens() async throws -> [DeploymentAccessToken] {
        let request = self.makeRequest(method: "GET", path: ["tokens"]);
        let responseData = try await self.perform(request, item: .accessToken);

        return try DeploymentAPIClient.decode(DeploymentAccessTokenListEnvelope.self, from: responseData).tokens;
    }

    ///
    /// Deployment API Client - Create access token.
    ///
    /// Sends POST /__bsl/v2/tokens.
    ///
    /// - Parameter draft: Draft.
    ///
    /// - Returns: The token and its key.
    ///
    /// - Throws: A deployment editing error.
    ///
    /// - Since: UNRELEASED
    ///
    internal func createAccessToken(_ draft: AccessTokenDraft) async throws -> CreatedAccessToken {
        let body: [String: Any] = [
            "name": draft.normalizedName,
            "role": draft.role.rawValue,
        ];
        let request = self.makeRequest(method: "POST", path: ["tokens"], body: body);
        let responseData = try await self.perform(request, item: .accessToken, takenName: draft.normalizedName);

        return try DeploymentAPIClient.decode(CreatedAccessToken.self, from: responseData);
    }

    ///
    /// Deployment API Client - Revoke access token.
    ///
    /// Sends DELETE /__bsl/v2/tokens/{id}. A token that is already gone
    /// counts as revoked.
    ///
    /// - Parameter id: ID.
    ///
    /// - Throws: A deployment editing error.
    ///
    /// - Since: UNRELEASED
    ///
    internal func revokeAccessToken(id: String) async throws {
        let request = self.makeRequest(method: "DELETE", path: ["tokens", id]);

        do {
            _ = try await self.perform(request, item: .accessToken);
        } catch DeploymentEditingError.removed {
            return;
        }
    }

    ///
    /// Deployment API Client - Settings.
    ///
    /// Reads GET /__bsl/v2/settings.
    ///
    /// - Returns: The settings.
    ///
    /// - Throws: A deployment editing error.
    ///
    /// - Since: UNRELEASED
    ///
    internal func settings() async throws -> WorkerSettings {
        let request = self.makeRequest(method: "GET", path: ["settings"]);
        let responseData = try await self.perform(request, item: .settings);

        return try DeploymentAPIClient.decode(WorkerSettingsEnvelope.self, from: responseData).settings;
    }

    ///
    /// Deployment API Client - Update settings.
    ///
    /// Sends PATCH /__bsl/v2/settings with only the changed field.
    ///
    /// - Parameter change: Change.
    ///
    /// - Returns: The settings after the change.
    ///
    /// - Throws: A deployment editing error.
    ///
    /// - Since: UNRELEASED
    ///
    internal func updateSettings(_ change: WorkerSettingsChange) async throws -> WorkerSettings {
        let request = self.makeRequest(method: "PATCH", path: ["settings"], body: change.requestBody);
        let responseData = try await self.perform(request, item: .settings);

        return try DeploymentAPIClient.decode(WorkerSettingsEnvelope.self, from: responseData).settings;
    }

    ///
    /// Deployment API Client - Make request.
    ///
    /// Builds a v2 request: Basic authorization, JSON accepted, caching off,
    /// a quoted strong ETag in If-Match, and a JSON body when given.
    ///
    /// - Parameter method: Method.
    /// - Parameter path: Path.
    /// - Parameter queryItems: Query items.
    /// - Parameter etag: ETag.
    /// - Parameter body: Body.
    ///
    /// - Returns: The request to send.
    ///
    /// - Since: UNRELEASED
    ///
    internal func makeRequest(method: String, path: [String], queryItems: [URLQueryItem] = [], etag: String? = nil, body: [String: Any]? = nil) -> URLRequest {
        var endpointURL = self.credentials.deploymentURL.appending(path: "__bsl/v2");

        for pathComponent in path {
            endpointURL = endpointURL.appending(path: pathComponent);
        }

        if !queryItems.isEmpty {
            endpointURL = endpointURL.appending(queryItems: queryItems);
        }

        var request = URLRequest(
            url: endpointURL,
            cachePolicy: .reloadIgnoringLocalAndRemoteCacheData,
            timeoutInterval: DeploymentAPIClient.requestTimeout
        );

        request.httpMethod = method;
        request.setValue(self.credentials.authorizationHeaderValue, forHTTPHeaderField: "Authorization");
        request.setValue("application/json", forHTTPHeaderField: "Accept");

        if let etag {
            request.setValue("\"\(etag)\"", forHTTPHeaderField: "If-Match");
        }

        if let body, let bodyData = try? JSONSerialization.data(withJSONObject: body, options: [.sortedKeys]) {
            request.httpBody = bodyData;
            request.setValue("application/json", forHTTPHeaderField: "Content-Type");
        }

        return request;
    }

    ///
    /// Deployment API Client - Perform.
    ///
    /// Sends a request and returns the body of a 2xx answer, or throws the
    /// error the status and body describe.
    ///
    /// - Parameter request: Request.
    /// - Parameter item: Item.
    /// - Parameter takenName: Taken name.
    ///
    /// - Returns: The body.
    ///
    /// - Throws: A deployment editing error.
    ///
    /// - Since: UNRELEASED
    ///
    private func perform(_ request: URLRequest, item: EditedItem, takenName: String = "") async throws -> Data {
        let responseData: Data;
        let httpResponse: HTTPURLResponse;

        do {
            (responseData, httpResponse) = try await self.transport(request);
        } catch {
            throw DeploymentEditingError.from(error);
        }

        if (200...299).contains(httpResponse.statusCode) {
            return responseData;
        }

        throw DeploymentAPIClient.error(
            statusCode: httpResponse.statusCode,
            data: responseData,
            contentType: httpResponse.value(forHTTPHeaderField: "Content-Type"),
            isMitigated: httpResponse.value(forHTTPHeaderField: "cf-mitigated") != nil,
            item: item,
            takenName: takenName
        );
    }

    ///
    /// Deployment API Client - Error.
    ///
    /// Maps a failed answer to the error the app shows, from its status and
    /// the machine-readable code in its body.
    ///
    /// - Parameter statusCode: Status code.
    /// - Parameter data: Data.
    /// - Parameter contentType: Content type.
    /// - Parameter isMitigated: Is mitigated.
    /// - Parameter item: Item.
    /// - Parameter takenName: Taken name.
    ///
    /// - Returns: The matching error.
    ///
    /// - Since: UNRELEASED
    ///
    internal static func error(statusCode: Int, data: Data, contentType: String?, isMitigated: Bool, item: EditedItem, takenName: String = "") -> DeploymentEditingError {
        let errorEnvelope = (try? JSONDecoder().decode(DeploymentErrorEnvelope.self, from: data)) ?? DeploymentErrorEnvelope(error: nil, reason: nil, resetsAt: nil);
        let errorCode = errorEnvelope.error ?? "";
        let errorReason = errorEnvelope.reason ?? "";
        let lowercasedContentType = (contentType ?? "").lowercased();

        switch statusCode {
            case 300...399: do {
                return .unexpectedStatus(statusCode);
            }

            case 400: do {
                return (errorCode == "reserved_shortcode") ? .reservedShortcode : .invalidRequest;
            }

            case 401: do {
                return (errorReason == "key_changed") ? .keyChanged : .invalidCredentials;
            }

            case 403: do {
                if isMitigated || lowercasedContentType.contains("text/html") {
                    return .blockedBySecurityRules;
                }

                return .forbiddenRole;
            }

            case 404: do {
                return (errorCode == "not_found") ? .removed(item) : .outdatedWorker;
            }

            case 405: do {
                return .outdatedWorker;
            }

            case 409: do {
                return DeploymentAPIClient.conflictError(code: errorCode, reason: errorReason, item: item, takenName: takenName);
            }

            case 412: do {
                return .conflict(item);
            }

            case 503: do {
                if errorCode == "daily_limit" {
                    let resetsAt = errorEnvelope.resetsAt ?? "";

                    return .dailyLimit(DatabaseModeFormat.isoDate(resetsAt) ?? Date());
                }

                if errorCode == "schema_outdated" {
                    return .outdatedWorker;
                }

                return .unexpectedStatus(statusCode);
            }

            default: do {
                return .unexpectedStatus(statusCode);
            }
        }
    }

    ///
    /// Deployment API Client - Conflict error.
    ///
    /// Maps a 409 code to its error.
    ///
    /// - Parameter code: Code.
    /// - Parameter reason: Reason.
    /// - Parameter item: Item.
    /// - Parameter takenName: Taken name.
    ///
    /// - Returns: The matching error.
    ///
    /// - Since: UNRELEASED
    ///
    private static func conflictError(code: String, reason: String, item: EditedItem, takenName: String) -> DeploymentEditingError {
        switch code {
            case "content_writes_paused": do {
                return .writesPaused((reason.isEmpty) ? "restore" : reason);
            }

            case "shortcode_taken": do {
                return .shortcodeTaken;
            }

            case "name_taken": do {
                return .nameTaken(item, takenName);
            }

            case "last_admin": do {
                return .lastAdmin;
            }

            case "locked": do {
                return .locked;
            }

            case "config_mode": do {
                return .configMode;
            }

            default: do {
                return .unexpectedStatus(409);
            }
        }
    }

    ///
    /// Deployment API Client - Decode.
    ///
    /// Decodes a body, reporting a shape problem as an unreadable response.
    ///
    /// - Parameter type: Type.
    /// - Parameter data: Data.
    ///
    /// - Returns: The decoded value.
    ///
    /// - Throws: An unreadable response error.
    ///
    /// - Since: UNRELEASED
    ///
    private static func decode<Value: Decodable>(_ type: Value.Type, from data: Data) throws -> Value {
        do {
            return try JSONDecoder().decode(type, from: data);
        } catch {
            throw DeploymentEditingError.unreadableResponse;
        }
    }
}

///
/// Deployment Error Envelope.
///
/// The fields of a v2 error body the app reads.
///
/// - Since: UNRELEASED
///
private struct DeploymentErrorEnvelope: Decodable {
    ///
    /// Deployment Error Envelope - Error.
    ///
    /// Machine-readable code, such as precondition_failed.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate let error: String?;

    ///
    /// Deployment Error Envelope - Reason.
    ///
    /// Why writes are paused, or why a sign-in failed.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate let reason: String?;

    ///
    /// Deployment Error Envelope - Resets at.
    ///
    /// When the daily limit resets, as ISO 8601 UTC.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate let resetsAt: String?;

    ///
    /// Deployment Error Envelope.Coding Keys.
    ///
    /// Maps the properties to the error body's keys.
    ///
    /// - Since: UNRELEASED
    ///
    private enum CodingKeys: String, CodingKey {
        ///
        /// Deployment Error Envelope.Coding Keys - Error.
        ///
        /// Reads the "error" key.
        ///
        /// - Since: UNRELEASED
        ///
        case error = "error";

        ///
        /// Deployment Error Envelope.Coding Keys - Reason.
        ///
        /// Reads the "reason" key.
        ///
        /// - Since: UNRELEASED
        ///
        case reason = "reason";

        ///
        /// Deployment Error Envelope.Coding Keys - Resets at.
        ///
        /// Reads the "resets_at" key.
        ///
        /// - Since: UNRELEASED
        ///
        case resetsAt = "resets_at";
    }
}

///
/// Deployment Session Version Envelope.
///
/// Reads only the session's api_version, so a newer shape is reported as an
/// outdated app or Worker rather than an unreadable body.
///
/// - Since: UNRELEASED
///
private struct DeploymentSessionVersionEnvelope: Decodable {
    ///
    /// Deployment Session Version Envelope - API version.
    ///
    /// Version of the app API that shaped the body.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate let apiVersion: Int;

    ///
    /// Deployment Session Version Envelope.Coding Keys.
    ///
    /// Maps the version to the "api_version" key.
    ///
    /// - Since: UNRELEASED
    ///
    private enum CodingKeys: String, CodingKey {
        ///
        /// Deployment Session Version Envelope.Coding Keys - API version.
        ///
        /// Reads the "api_version" key.
        ///
        /// - Since: UNRELEASED
        ///
        case apiVersion = "api_version";
    }
}

///
/// Deployment Link List Envelope.
///
/// Body of GET /__bsl/v2/links.
///
/// - Since: UNRELEASED
///
private struct DeploymentLinkListEnvelope: Decodable {
    ///
    /// Deployment Link List Envelope - Links.
    ///
    /// Every link.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate let links: [DeploymentLink];
}

///
/// Deployment Link Envelope.
///
/// Body of a link create or change.
///
/// - Since: UNRELEASED
///
private struct DeploymentLinkEnvelope: Decodable {
    ///
    /// Deployment Link Envelope - Link.
    ///
    /// The link as saved.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate let link: DeploymentLink;
}

///
/// Deployment Tracker List Envelope.
///
/// Body of GET /__bsl/v2/trackers.
///
/// - Since: UNRELEASED
///
private struct DeploymentTrackerListEnvelope: Decodable {
    ///
    /// Deployment Tracker List Envelope - Trackers.
    ///
    /// Every tracker, in firing order.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate let trackers: [DeploymentTracker];
}

///
/// Deployment Tracker Envelope.
///
/// Body of a tracker create or change.
///
/// - Since: UNRELEASED
///
private struct DeploymentTrackerEnvelope: Decodable {
    ///
    /// Deployment Tracker Envelope - Tracker.
    ///
    /// The tracker as saved.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate let tracker: DeploymentTracker;
}

///
/// Deployment Access Token List Envelope.
///
/// Body of GET /__bsl/v2/tokens.
///
/// - Since: UNRELEASED
///
private struct DeploymentAccessTokenListEnvelope: Decodable {
    ///
    /// Deployment Access Token List Envelope - Tokens.
    ///
    /// Every active access token.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate let tokens: [DeploymentAccessToken];
}

///
/// Worker Settings Envelope.
///
/// Body of a settings read or change.
///
/// - Since: UNRELEASED
///
private struct WorkerSettingsEnvelope: Decodable {
    ///
    /// Worker Settings Envelope - Settings.
    ///
    /// The fallback URL and root page.
    ///
    /// - Since: UNRELEASED
    ///
    fileprivate let settings: WorkerSettings;
}
