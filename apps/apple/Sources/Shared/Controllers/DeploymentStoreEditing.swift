import Foundation;

///
/// Tracker Reload.
///
/// The latest copy of a tracker after a conflict: still there with a new
/// version, gone, or unknown because the list couldn't load.
///
/// - Since: UNRELEASED
///
internal enum TrackerReload: Equatable, Sendable {
    ///
    /// Tracker Reload - Latest.
    ///
    /// The tracker's current version.
    ///
    /// - Since: UNRELEASED
    ///
    case latest(DeploymentTracker);

    ///
    /// Tracker Reload - Gone.
    ///
    /// The tracker was deleted elsewhere.
    ///
    /// - Since: UNRELEASED
    ///
    case gone;

    ///
    /// Tracker Reload - Unavailable.
    ///
    /// The trackers couldn't be loaded, so nothing is known.
    ///
    /// - Since: UNRELEASED
    ///
    case unavailable;
}

///
/// Deployment Store - Worker editing.
///
/// Changes to trackers, access tokens, and Worker settings. Each one is
/// checked right before it is sent: the form's session must still be open,
/// editing must be unlocked (or the demo), and the role must be Admin.
///
/// - Since: UNRELEASED
///
extension DeploymentStore {
    ///
    /// Deployment Store - Save tracker.
    ///
    /// Adds a tracker, or changes the one the draft was opened from.
    ///
    /// - Parameter draft: Draft.
    /// - Parameter sessionID: Session the form was opened for.
    /// - Parameter isPurchased: Whether Full App Access is active.
    ///
    /// - Returns: The saved tracker.
    ///
    /// - Throws: A deployment editing error to show on the form.
    ///
    /// - Since: UNRELEASED
    ///
    @discardableResult
    internal func saveTracker(_ draft: TrackerDraft, sessionID: DeploymentSessionID, isPurchased: Bool) async throws -> DeploymentTracker {
        let editor = try self.editor(for: sessionID, isPurchased: isPurchased, permission: .manageWorker);

        do {
            if let original = draft.original {
                return try await editor.updateTracker(id: original.id, etag: original.etag, draft: draft);
            }

            return try await editor.createTracker(draft);
        } catch {
            throw await self.handleEditingError(error, requestGeneration: sessionID.generation);
        }
    }

    ///
    /// Deployment Store - Delete tracker.
    ///
    /// Deletes a tracker at the version shown. A tracker that is already
    /// gone counts as deleted.
    ///
    /// - Parameter tracker: Tracker as last loaded.
    /// - Parameter sessionID: Session the form was opened for.
    /// - Parameter isPurchased: Whether Full App Access is active.
    ///
    /// - Throws: A deployment editing error, such as a conflict when the
    ///   tracker changed since it was loaded.
    ///
    /// - Since: UNRELEASED
    ///
    internal func deleteTracker(_ tracker: DeploymentTracker, sessionID: DeploymentSessionID, isPurchased: Bool) async throws {
        let editor = try self.editor(for: sessionID, isPurchased: isPurchased, permission: .manageWorker);

        do {
            try await editor.deleteTracker(id: tracker.id, etag: tracker.etag);
        } catch DeploymentEditingError.removed {
            // Already gone: nothing left to delete.
        } catch {
            throw await self.handleEditingError(error, requestGeneration: sessionID.generation);
        }
    }

    ///
    /// Deployment Store - Reload tracker.
    ///
    /// Reads the tracker's current version after a conflict, so a retry
    /// uses its new version.
    ///
    /// - Parameter trackerID: Tracker ID.
    /// - Parameter sessionID: Session the form was opened for.
    ///
    /// - Returns: The latest version, gone, or unavailable.
    ///
    /// - Since: UNRELEASED
    ///
    internal func reloadTracker(id trackerID: String, sessionID: DeploymentSessionID) async -> TrackerReload {
        guard sessionID == self.sessionID, let editor = self.editor else {
            return .unavailable;
        }

        guard let latestTrackers = try? await editor.trackers() else {
            return .unavailable;
        }

        guard let latestTracker = latestTrackers.first(where: { tracker in tracker.id == trackerID }) else {
            return .gone;
        }

        return .latest(latestTracker);
    }

    ///
    /// Deployment Store - Create access token.
    ///
    /// Creates a token and returns its key, shown once.
    ///
    /// - Parameter draft: Draft.
    /// - Parameter sessionID: Session the form was opened for.
    /// - Parameter isPurchased: Whether Full App Access is active.
    ///
    /// - Returns: The new token and its key.
    ///
    /// - Throws: A deployment editing error to show on the form.
    ///
    /// - Since: UNRELEASED
    ///
    internal func createAccessToken(_ draft: AccessTokenDraft, sessionID: DeploymentSessionID, isPurchased: Bool) async throws -> CreatedAccessToken {
        let editor = try self.editor(for: sessionID, isPurchased: isPurchased, permission: .manageWorker);

        do {
            return try await editor.createAccessToken(draft);
        } catch {
            throw await self.handleEditingError(error, requestGeneration: sessionID.generation);
        }
    }

    ///
    /// Deployment Store - Is this device.
    ///
    /// Whether this device signs in to the open Worker with the token.
    ///
    /// - Parameter token: Token.
    ///
    /// - Returns: Whether it is this device's token.
    ///
    /// - Since: UNRELEASED
    ///
    internal func isThisDevice(_ token: DeploymentAccessToken) -> Bool {
        guard let access = self.access else {
            return false;
        }

        return access.tokenName == token.name;
    }

    ///
    /// Deployment Store - Revoke access token.
    ///
    /// Revokes a token. Revoking this device's own token signs this device
    /// out of the Worker right away: the Worker and its dead key are taken
    /// off this device (the demo just ends). The saved entry is matched to
    /// the credentials in use when Revoke was pressed, so it is removed
    /// even if another window opened a different Worker meanwhile (which
    /// stays open), and left alone if its key was replaced meanwhile.
    ///
    /// - Parameter token: Token.
    /// - Parameter sessionID: Session the list was opened for.
    /// - Parameter isPurchased: Whether Full App Access is active.
    ///
    /// - Returns: Whether this device was signed out.
    ///
    /// - Throws: A deployment editing error, such as the last Admin token.
    ///
    /// - Since: UNRELEASED
    ///
    @discardableResult
    internal func revokeAccessToken(_ token: DeploymentAccessToken, sessionID: DeploymentSessionID, isPurchased: Bool) async throws -> Bool {
        let editor = try self.editor(for: sessionID, isPurchased: isPurchased, permission: .manageWorker);
        let isThisDevice = self.isThisDevice(token);
        let revokedCredentials = self.selectedWorker;

        do {
            try await editor.revokeAccessToken(id: token.id);
        } catch {
            throw await self.handleEditingError(error, requestGeneration: sessionID.generation);
        }

        guard isThisDevice else {
            return false;
        }

        if sessionID.isDemo {
            guard sessionID == self.sessionID else {
                return false;
            }

            self.exitDemo();

            return true;
        }

        guard let revokedCredentials, self.workers.contains(where: { worker in worker == revokedCredentials }) else {
            return false;
        }

        self.removeWorker(revokedCredentials.id);

        return true;
    }

    ///
    /// Deployment Store - Update settings.
    ///
    /// Changes the fallback URL or the root page.
    ///
    /// - Parameter change: Change.
    /// - Parameter sessionID: Session the settings were loaded for.
    /// - Parameter isPurchased: Whether Full App Access is active.
    ///
    /// - Returns: The settings after the change.
    ///
    /// - Throws: A deployment editing error to show next to the setting.
    ///
    /// - Since: UNRELEASED
    ///
    internal func updateSettings(_ change: WorkerSettingsChange, sessionID: DeploymentSessionID, isPurchased: Bool) async throws -> WorkerSettings {
        let editor = try self.editor(for: sessionID, isPurchased: isPurchased, permission: .manageWorker);

        do {
            return try await editor.updateSettings(change);
        } catch {
            throw await self.handleEditingError(error, requestGeneration: sessionID.generation);
        }
    }
}
