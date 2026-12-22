import Foundation;

///
/// Tracker Editor Target.
///
/// What the tracker editor opens on.
///
/// - Since: UNRELEASED
///
internal enum TrackerEditorTarget: Identifiable {
    ///
    /// Tracker Editor Target - New tracker.
    ///
    /// An empty form, for the session it was opened in.
    ///
    /// - Since: UNRELEASED
    ///
    case newTracker(DeploymentSessionID);

    ///
    /// Tracker Editor Target - Edit.
    ///
    /// A form holding an existing tracker, for the session it was shown in.
    ///
    /// - Since: UNRELEASED
    ///
    case edit(DeploymentTracker, DeploymentSessionID);

    ///
    /// Tracker Editor Target - ID.
    ///
    /// Stable identity for the sheet.
    ///
    /// - Since: UNRELEASED
    ///
    internal var id: String {
        switch self {
            case .newTracker(let sessionID): do {
                return "new@\(sessionID.generation)";
            }

            case .edit(let tracker, let sessionID): do {
                return "edit:\(tracker.id)@\(sessionID.generation)";
            }
        }
    }

    ///
    /// Tracker Editor Target - Session ID.
    ///
    /// Session the editor was opened for. Save and Delete send nothing to
    /// any other.
    ///
    /// - Since: UNRELEASED
    ///
    internal var sessionID: DeploymentSessionID {
        switch self {
            case .newTracker(let sessionID), .edit(_, let sessionID): do {
                return sessionID;
            }
        }
    }
}
