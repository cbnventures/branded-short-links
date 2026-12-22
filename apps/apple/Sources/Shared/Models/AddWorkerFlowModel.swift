import Combine;
import Foundation;

///
/// Add Worker Step.
///
/// Screens pushed after the welcome screen, or after Step 1 when adding
/// another Worker.
///
/// - Since: 2.2.0
///
internal enum AddWorkerStep: Hashable {
    ///
    /// Add Worker Step - Address.
    ///
    /// Step 1: the Worker URL.
    ///
    /// - Since: 2.2.0
    ///
    case address;

    ///
    /// Add Worker Step - Access.
    ///
    /// Step 2: the username and access key.
    ///
    /// - Since: 2.2.0
    ///
    case access;
}

///
/// Add Worker Flow Model.
///
/// Fields, navigation path, and request state shared by the welcome screen
/// and both steps, so going back never loses what was typed.
///
/// - Since: 2.2.0
///
@MainActor
internal final class AddWorkerFlowModel: ObservableObject {
    ///
    /// Add Worker Flow Model - Path.
    ///
    /// Steps pushed on the navigation stack.
    ///
    /// - Since: 2.2.0
    ///
    @Published internal var path: [AddWorkerStep] = [];

    ///
    /// Add Worker Flow Model - Deployment address.
    ///
    /// Worker URL as typed. A bare domain such as example.com is enough,
    /// because the store adds HTTPS and drops any path.
    ///
    /// - Since: 2.2.0
    ///
    @Published internal var deploymentAddress: String = "";

    ///
    /// Add Worker Flow Model - Username.
    ///
    /// Username as typed, one of the Worker's app access users.
    ///
    /// - Since: 2.2.0
    ///
    @Published internal var username: String = "";

    ///
    /// Add Worker Flow Model - Access key.
    ///
    /// Access key as typed or pasted. It is only kept once the Worker is
    /// added.
    ///
    /// - Since: 2.2.0
    ///
    @Published internal var accessKey: String = "";

    ///
    /// Add Worker Flow Model - Address issue.
    ///
    /// Problem with the Worker URL, shown under the field on Step 1.
    ///
    /// - Since: 2.2.0
    ///
    @Published internal var addressIssue: String? = nil;

    ///
    /// Add Worker Flow Model - Access issue.
    ///
    /// Problem from the last attempt to add the Worker, shown on Step 2.
    ///
    /// - Since: 2.2.0
    ///
    @Published internal var accessIssue: String? = nil;

    ///
    /// Add Worker Flow Model - Is address related issue.
    ///
    /// Whether the Step 2 problem points at the Worker URL rather than the
    /// username or key, which adds a Change Worker URL button.
    ///
    /// - Since: 2.2.0
    ///
    @Published internal var isAddressRelatedIssue: Bool = false;

    ///
    /// Add Worker Flow Model - Is adding worker.
    ///
    /// Whether the request that checks the Worker is in flight.
    ///
    /// - Since: 2.2.0
    ///
    @Published internal var isAddingWorker: Bool = false;

    ///
    /// Add Worker Flow Model - Success count.
    ///
    /// Raised each time a Worker is added, which plays the success haptic.
    ///
    /// - Since: 2.2.0
    ///
    @Published internal var successCount: Int = 0;

    ///
    /// Add Worker Flow Model - Address host.
    ///
    /// Host of the normalized Worker URL, shown in the Step 2 summary row,
    /// or the address as typed when it can't be normalized.
    ///
    /// - Since: 2.2.0
    ///
    internal var addressHost: String {
        guard let deploymentURL = try? DeploymentCredentials.normalizedDeploymentURL(from: self.deploymentAddress), let host = deploymentURL.host else {
            return self.deploymentAddress.trimmingCharacters(in: .whitespacesAndNewlines);
        }

        return host;
    }

    ///
    /// Add Worker Flow Model - Can continue.
    ///
    /// Whether Step 1 has text to check.
    ///
    /// - Since: 2.2.0
    ///
    internal var canContinue: Bool {
        return !self.deploymentAddress.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty;
    }

    ///
    /// Add Worker Flow Model - Has input.
    ///
    /// Whether any field holds typed text, which keeps the iPad form sheet
    /// from closing on a stray swipe or tap outside.
    ///
    /// - Since: 2.2.0
    ///
    internal var hasInput: Bool {
        let fieldValues = [
            self.deploymentAddress,
            self.username,
            self.accessKey,
        ];

        return fieldValues.contains { fieldValue in !fieldValue.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty };
    }

    ///
    /// Add Worker Flow Model - Can submit.
    ///
    /// Whether Step 2 has both fields filled and no request is in flight.
    ///
    /// - Since: 2.2.0
    ///
    internal var canSubmit: Bool {
        guard !self.isAddingWorker else {
            return false;
        }

        let fieldValues = [self.username, self.accessKey];

        return fieldValues.allSatisfy { fieldValue in !fieldValue.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty };
    }

    ///
    /// Add Worker Flow Model - Continue to access.
    ///
    /// Checks the Worker URL and moves on to Step 2, or shows why the URL
    /// can't be used.
    ///
    /// - Since: 2.2.0
    ///
    internal func continueToAccess() {
        do {
            _ = try DeploymentCredentials.normalizedDeploymentURL(from: self.deploymentAddress);
        } catch {
            self.addressIssue = error.localizedDescription;

            return;
        }

        self.addressIssue = nil;

        if self.path.last != .access {
            self.path.append(.access);
        }
    }

    ///
    /// Add Worker Flow Model - Apply.
    ///
    /// Fills every field from a bsl://add-worker link and moves on to Step 2,
    /// where the person still taps Add Worker so the key is checked first.
    ///
    /// - Parameter addWorkerLink: Add worker link.
    /// - Parameter opensAddressFirst: Whether Step 1 goes under Step 2, so
    ///   Back from Step 2 lands on the Worker URL instead of the welcome.
    ///
    /// - Since: 2.2.0
    ///
    internal func apply(_ addWorkerLink: AddWorkerLink, opensAddressFirst: Bool) {
        guard !self.isAddingWorker else {
            return;
        }

        self.deploymentAddress = addWorkerLink.deploymentAddress;
        self.username = addWorkerLink.username;
        self.accessKey = addWorkerLink.accessKey;
        self.addressIssue = nil;
        self.accessIssue = nil;
        self.isAddressRelatedIssue = false;

        if self.path.last == .access {
            return;
        }

        if opensAddressFirst, self.path.isEmpty {
            self.path.append(.address);
        }

        self.path.append(.access);
    }

    ///
    /// Add Worker Flow Model - Change address.
    ///
    /// Goes back from Step 2 to the Worker URL, keeping the problem that sent
    /// the person there.
    ///
    /// - Since: 2.2.0
    ///
    internal func changeAddress() {
        if self.path.last == .access {
            self.path.removeLast();
        }

        if self.isAddressRelatedIssue {
            self.addressIssue = self.accessIssue;
        }

        self.accessIssue = nil;
        self.isAddressRelatedIssue = false;
    }

    ///
    /// Add Worker Flow Model - Submit.
    ///
    /// Adds the Worker through the store. A problem with the URL is shown
    /// with a way back to Step 1; a problem with the username or key stays
    /// on Step 2. Every field keeps its text either way.
    ///
    /// - Parameter deploymentStore: Deployment store.
    ///
    /// - Returns: Whether the Worker was added.
    ///
    /// - Since: 2.2.0
    ///
    internal func submit(to deploymentStore: DeploymentStore) async -> Bool {
        guard self.canSubmit else {
            return false;
        }

        self.isAddingWorker = true;
        self.accessIssue = nil;
        self.isAddressRelatedIssue = false;

        defer {
            self.isAddingWorker = false;
        }

        do {
            try await deploymentStore.addWorker(deploymentAddress: self.deploymentAddress, username: self.username, accessKey: self.accessKey);

            self.successCount += 1;

            return true;
        } catch {
            self.accessIssue = error.localizedDescription;
            self.isAddressRelatedIssue = AddWorkerFlowModel.isAddressRelated(error);

            return false;
        }
    }

    ///
    /// Add Worker Flow Model - Is address related.
    ///
    /// Whether an error from adding a Worker points at the Worker URL: an
    /// invalid address, a redirect, app access missing on that host, or a
    /// connection failure. Wrong credentials and missing fields do not.
    ///
    /// - Parameter error: Error.
    ///
    /// - Returns: Whether the URL is the likely problem.
    ///
    /// - Since: 2.2.0
    ///
    internal static func isAddressRelated(_ error: Error) -> Bool {
        if let validationError = error as? WorkerValidationError {
            switch validationError {
                case .missingDeploymentAddress, .insecureDeploymentAddress, .invalidDeploymentAddress:
                    return true;
                case .missingUsername, .missingAccessKey:
                    return false;
            }
        }

        if let serviceError = error as? DeploymentLinksServiceError {
            switch serviceError {
                case .invalidCredentials, .keyChanged:
                    return false;
                case .appAccessUnavailable, .redirected, .unexpectedStatus, .unreadableResponse, .unsupportedAPIVersion, .connectionFailed:
                    return true;
            }
        }

        return false;
    }
}
