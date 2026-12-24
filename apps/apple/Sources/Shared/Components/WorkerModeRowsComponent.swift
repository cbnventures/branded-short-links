import SwiftUI;

///
/// Worker Mode Rows.
///
/// "Mode" (Database or Config, or Demo) and, in Database mode and the demo,
/// "Role".
///
/// - Since: 2.3.0
///
internal struct WorkerModeRows: View {
    ///
    /// Worker Mode Rows - Deployment store.
    ///
    /// Shared store holding the mode and role.
    ///
    /// - Since: 2.3.0
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// Worker Mode Rows - Body.
    ///
    /// The rows, or nothing before the mode is known.
    ///
    /// - Since: 2.3.0
    ///
    internal var body: some View {
        if let summary = WorkerModeSummary(isDemo: self.deploymentStore.isDemo, access: self.deploymentStore.access) {
            LabeledContent("Mode") {
                Text(verbatim: summary.modeTitle);
            };

            if let roleTitle = summary.roleTitle {
                LabeledContent("Role") {
                    Text(verbatim: roleTitle);
                };
            }
        }
    }
}
