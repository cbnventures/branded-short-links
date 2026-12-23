import Foundation;

///
/// Worker Details.
///
/// What a Worker's details list shows. Every Worker has its address and
/// username; the name, link count, and last update are only known for the
/// Worker that is open, so other Workers leave them out.
///
/// - Since: UNRELEASED
///
internal struct WorkerDetails: Equatable {
    ///
    /// Worker Details - Address.
    ///
    /// The address the Worker reports once it is open and loaded, otherwise
    /// the saved one.
    ///
    /// - Since: UNRELEASED
    ///
    internal let address: String;

    ///
    /// Worker Details - Name.
    ///
    /// Name the open Worker reports, such as "Jane's Links", or nil.
    ///
    /// - Since: UNRELEASED
    ///
    internal let name: String?;

    ///
    /// Worker Details - Username.
    ///
    /// Username saved for the Worker.
    ///
    /// - Since: UNRELEASED
    ///
    internal let username: String;

    ///
    /// Worker Details - Link count label.
    ///
    /// Link count of the open Worker, such as "3 Links", or nil.
    ///
    /// - Since: UNRELEASED
    ///
    internal let linkCountLabel: String?;

    ///
    /// Worker Details - Last updated label.
    ///
    /// When the open Worker's links last loaded, such as "Updated 3:41 PM",
    /// or nil.
    ///
    /// - Since: UNRELEASED
    ///
    internal let lastUpdatedLabel: String?;

    ///
    /// Worker Details - Init.
    ///
    /// - Parameter worker: Worker.
    /// - Parameter isOpen: Whether the Worker is the one open.
    /// - Parameter displayHost: Address the open Worker reports, or nil.
    /// - Parameter deploymentName: Name the open Worker reports, or nil.
    /// - Parameter linkCountLabel: Link count label, or nil before the links
    ///   load.
    /// - Parameter lastUpdatedLabel: Last update label, or nil.
    ///
    /// - Since: UNRELEASED
    ///
    internal init(worker: DeploymentCredentials, isOpen: Bool, displayHost: String?, deploymentName: String?, linkCountLabel: String?, lastUpdatedLabel: String?) {
        self.username = worker.username;

        guard isOpen else {
            self.address = worker.deploymentHost;
            self.name = nil;
            self.linkCountLabel = nil;
            self.lastUpdatedLabel = nil;

            return;
        }

        let trimmedName = deploymentName?.trimmingCharacters(in: .whitespacesAndNewlines) ?? "";

        self.address = displayHost ?? worker.deploymentHost;
        self.name = (trimmedName.isEmpty) ? nil : trimmedName;
        self.linkCountLabel = linkCountLabel;
        self.lastUpdatedLabel = lastUpdatedLabel;
    }
}

extension DeploymentStore {
    ///
    /// Deployment Store - Worker details.
    ///
    /// Details for an added Worker, filled in from what the store has loaded
    /// when it is the open Worker.
    ///
    /// - Parameter worker: Worker.
    ///
    /// - Returns: The Worker's details.
    ///
    /// - Since: UNRELEASED
    ///
    internal func workerDetails(for worker: DeploymentCredentials) -> WorkerDetails {
        return WorkerDetails(
            worker: worker,
            isOpen: worker.id == self.selectedWorkerID,
            displayHost: self.deploymentDisplayHost,
            deploymentName: self.deployment?.name,
            linkCountLabel: (self.hasLoadedLinks) ? self.linkCountLabel : nil,
            lastUpdatedLabel: self.lastUpdatedLabel
        );
    }
}
