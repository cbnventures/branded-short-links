import Foundation;

///
/// Link Selection.
///
/// Rules for the selected link in the iPad split view, kept apart from the
/// view so they can be tested: keep a link that still exists, otherwise
/// fall back to the first one, and start over when the Worker changes.
///
/// - Since: 2.2.0
///
internal enum LinkSelection {
    ///
    /// Link Selection - Resolved.
    ///
    /// Selection after the links change: the current shortcode while it is
    /// still loaded, else the first link, else nil when there are no links.
    ///
    /// - Parameter selectedLinkID: Selected link ID.
    /// - Parameter links: Links.
    ///
    /// - Returns: The link ID to select, or nil.
    ///
    /// - Since: 2.2.0
    ///
    internal static func resolved(_ selectedLinkID: DeploymentLink.ID?, in links: [DeploymentLink]) -> DeploymentLink.ID? {
        if let selectedLinkID = selectedLinkID, links.contains(where: { link in link.id == selectedLinkID }) {
            return selectedLinkID;
        }

        guard let firstLink = links.first else {
            return nil;
        }

        return firstLink.id;
    }

    ///
    /// Link Selection - Resolved for search.
    ///
    /// Selection while a search narrows the list: a link the search hides
    /// gives way to the first match, and no matches keeps the selection.
    ///
    /// - Parameter selectedLinkID: Selected link ID.
    /// - Parameter links: Links.
    /// - Parameter visibleLinks: Visible links.
    ///
    /// - Returns: The link ID to select, or nil.
    ///
    /// - Since: 2.2.0
    ///
    internal static func resolved(_ selectedLinkID: DeploymentLink.ID?, in links: [DeploymentLink], visibleLinks: [DeploymentLink]) -> DeploymentLink.ID? {
        if visibleLinks.isEmpty {
            return LinkSelection.resolved(selectedLinkID, in: links);
        }

        return LinkSelection.resolved(selectedLinkID, in: visibleLinks);
    }

    ///
    /// Link Selection - After worker switch.
    ///
    /// Selection right after another Worker is picked. The old shortcode is
    /// dropped even when the new Worker has one with the same name.
    ///
    /// - Parameter links: Links.
    ///
    /// - Returns: The link ID to select, or nil.
    ///
    /// - Since: 2.2.0
    ///
    internal static func afterWorkerSwitch(links: [DeploymentLink]) -> DeploymentLink.ID? {
        return LinkSelection.resolved(nil, in: links);
    }

    ///
    /// Link Selection - Copy payload.
    ///
    /// Items handed to the system Copy command: the selected short link, or
    /// nothing when no link is selected.
    ///
    /// - Parameter brandedURL: Branded URL.
    ///
    /// - Returns: The strings to copy.
    ///
    /// - Since: 2.2.0
    ///
    internal static func copyPayload(brandedURL: String?) -> [String] {
        guard let brandedURL = brandedURL else {
            return [];
        }

        return [brandedURL];
    }

    ///
    /// Link Selection - Worker shortcut index.
    ///
    /// Worker picked by ⌘1 through ⌘9, counted from 1, or nil when the number
    /// is out of range or past the added Workers.
    ///
    /// - Parameter number: Number.
    /// - Parameter workerCount: Worker count.
    ///
    /// - Returns: The zero-based Worker index, or nil.
    ///
    /// - Since: 2.2.0
    ///
    internal static func workerShortcutIndex(number: Int, workerCount: Int) -> Int? {
        guard (1...9).contains(number) else {
            return nil;
        }

        let workerIndex = number - 1;

        guard workerIndex < workerCount else {
            return nil;
        }

        return workerIndex;
    }
}
