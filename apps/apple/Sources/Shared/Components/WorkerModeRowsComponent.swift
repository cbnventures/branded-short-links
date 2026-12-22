import SwiftUI;

///
/// Worker Mode Rows.
///
/// "Mode" (Database or Config, or Demo) and, in Database mode, "Role".
///
/// - Since: UNRELEASED
///
internal struct WorkerModeRows: View {
    ///
    /// Worker Mode Rows - Deployment store.
    ///
    /// Shared store holding the mode and role.
    ///
    /// - Since: UNRELEASED
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// Worker Mode Rows - Body.
    ///
    /// The rows, or nothing before the mode is known.
    ///
    /// - Since: UNRELEASED
    ///
    internal var body: some View {
        if self.deploymentStore.isDemo {
            LabeledContent("Mode", value: "Demo");
        } else if let access = self.deploymentStore.access {
            LabeledContent("Mode") {
                Text(verbatim: access.mode.title);
            };

            if access.mode == .database {
                LabeledContent("Role") {
                    Text(verbatim: access.role.title);
                };
            }
        }
    }
}
