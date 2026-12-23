import SwiftUI;

///
/// Link Editor Target.
///
/// What the link editor opens on: a new link or an existing one.
///
/// - Since: 2.3.0
///
internal enum LinkEditorTarget: Identifiable, Equatable {
    ///
    /// Link Editor Target - New link.
    ///
    /// An empty form for a new link.
    ///
    /// - Since: 2.3.0
    ///
    case newLink;

    ///
    /// Link Editor Target - Edit.
    ///
    /// A form holding an existing link.
    ///
    /// - Since: 2.3.0
    ///
    case edit(DeploymentLink);

    ///
    /// Link Editor Target - ID.
    ///
    /// Stable identity for the sheet.
    ///
    /// - Since: 2.3.0
    ///
    internal var id: String {
        switch self {
            case .newLink: do {
                return "new";
            }

            case .edit(let link): do {
                return "edit:\(link.id)";
            }
        }
    }
}

///
/// Link Editor Request.
///
/// An open link editor: what it edits and the session it was opened for,
/// so it never saves to a Worker it wasn't opened on.
///
/// - Since: 2.3.0
///
internal struct LinkEditorRequest: Identifiable, Equatable {
    ///
    /// Link Editor Request - Target.
    ///
    /// New link, or the link being edited.
    ///
    /// - Since: 2.3.0
    ///
    internal let target: LinkEditorTarget;

    ///
    /// Link Editor Request - Session ID.
    ///
    /// Session the editor was opened for.
    ///
    /// - Since: 2.3.0
    ///
    internal let sessionID: DeploymentSessionID;

    ///
    /// Link Editor Request - ID.
    ///
    /// Stable identity for the sheet.
    ///
    /// - Since: 2.3.0
    ///
    internal var id: String {
        return "\(self.target.id)@\(self.sessionID.generation)";
    }
}

///
/// Link Deletion Request.
///
/// A link the delete confirmation asks about, with the session it was
/// shown in.
///
/// - Since: 2.3.0
///
internal struct LinkDeletionRequest: Equatable {
    ///
    /// Link Deletion Request - Link.
    ///
    /// Link to delete.
    ///
    /// - Since: 2.3.0
    ///
    internal let link: DeploymentLink;

    ///
    /// Link Deletion Request - Session ID.
    ///
    /// Session the link was shown in.
    ///
    /// - Since: 2.3.0
    ///
    internal let sessionID: DeploymentSessionID;
}

///
/// Link Editing Router.
///
/// One per window. Holds which link sheet or confirmation is showing, and
/// sends people to the unlock sheet first when editing isn't unlocked.
///
/// - Since: 2.3.0
///
@MainActor
internal final class LinkEditingRouter: ObservableObject {
    ///
    /// Link Editing Router - Is showing unlock.
    ///
    /// Whether the unlock sheet is showing.
    ///
    /// - Since: 2.3.0
    ///
    @Published internal var isShowingUnlock: Bool = false;

    ///
    /// Link Editing Router - Editor request.
    ///
    /// The link editor sheet's link and session, or nil when it is closed.
    ///
    /// - Since: 2.3.0
    ///
    @Published internal var editorRequest: LinkEditorRequest? = nil;

    ///
    /// Link Editing Router - Link pending deletion.
    ///
    /// The link the delete confirmation asks about, with its session.
    ///
    /// - Since: 2.3.0
    ///
    @Published internal var linkPendingDeletion: LinkDeletionRequest? = nil;

    ///
    /// Link Editing Router - Is rescan requested.
    ///
    /// Set by Scan QR Code or Paste Link on the key changed card.
    ///
    /// - Since: 2.3.0
    ///
    @Published internal var isRescanRequested: Bool = false;

    ///
    /// Link Editing Router - Constructor.
    ///
    /// Starts with nothing showing.
    ///
    /// - Since: 2.3.0
    ///
    internal init() {}

    ///
    /// Link Editing Router - New link.
    ///
    /// Opens an empty editor, or the unlock sheet.
    ///
    /// - Parameter isUnlocked: Is unlocked.
    /// - Parameter sessionID: Session the editor is for.
    ///
    /// - Since: 2.3.0
    ///
    internal func newLink(isUnlocked: Bool, sessionID: DeploymentSessionID) {
        guard isUnlocked else {
            self.isShowingUnlock = true;

            return;
        }

        self.editorRequest = LinkEditorRequest(target: .newLink, sessionID: sessionID);
    }

    ///
    /// Link Editing Router - Edit.
    ///
    /// Opens the editor on a link, or the unlock sheet.
    ///
    /// - Parameter link: Link.
    /// - Parameter isUnlocked: Is unlocked.
    /// - Parameter sessionID: Session the link was shown in.
    ///
    /// - Since: 2.3.0
    ///
    internal func edit(_ link: DeploymentLink, isUnlocked: Bool, sessionID: DeploymentSessionID) {
        guard isUnlocked else {
            self.isShowingUnlock = true;

            return;
        }

        self.editorRequest = LinkEditorRequest(target: .edit(link), sessionID: sessionID);
    }

    ///
    /// Link Editing Router - Delete.
    ///
    /// Asks before deleting a link, or opens the unlock sheet.
    ///
    /// - Parameter link: Link.
    /// - Parameter isUnlocked: Is unlocked.
    /// - Parameter sessionID: Session the link was shown in.
    ///
    /// - Since: 2.3.0
    ///
    internal func delete(_ link: DeploymentLink, isUnlocked: Bool, sessionID: DeploymentSessionID) {
        guard isUnlocked else {
            self.isShowingUnlock = true;

            return;
        }

        self.linkPendingDeletion = LinkDeletionRequest(link: link, sessionID: sessionID);
    }
}

///
/// Link Editing Router Key.
///
/// Environment key for the window's router, so rows and menus can reach it.
///
/// - Since: 2.3.0
///
private struct LinkEditingRouterKey: EnvironmentKey {
    ///
    /// Link Editing Router Key - Default value.
    ///
    /// No router, which hides the editing items.
    ///
    /// - Since: 2.3.0
    ///
    static var defaultValue: LinkEditingRouter? {
        return nil;
    }
}

extension EnvironmentValues {
    ///
    /// Environment Values - Link editing router.
    ///
    /// The window's link editing router, or nil.
    ///
    /// - Since: 2.3.0
    ///
    internal var linkEditingRouter: LinkEditingRouter? {
        get {
            return self[LinkEditingRouterKey.self];
        }
        set {
            self[LinkEditingRouterKey.self] = newValue;
        }
    }
}
