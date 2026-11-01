import AppKit;
import SwiftUI;

///
/// macOS Add Worker View.
///
/// Worker URL, username, and access key with Add Worker as the default
/// button. As the first screen it is a centered card with the demo beside
/// it; as a sheet it has a title and a Cancel button instead.
///
/// - Since: 2.1.2
///
internal struct MacOS_AddWorkerView: View {
    ///
    /// macOS Add Worker View - Is first worker.
    ///
    /// Whether this is the main window's screen while no Worker is added,
    /// which adds the app icon and the demo. Otherwise the view is a sheet.
    ///
    /// - Since: 2.1.2
    ///
    internal let isFirstWorker: Bool;

    ///
    /// macOS Add Worker View - Deployment store.
    ///
    /// Shared store that checks the fields and adds the Worker, or starts the
    /// demo when Try the Demo is clicked.
    ///
    /// - Since: 2.1.2
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// macOS Add Worker View - Dismiss.
    ///
    /// Closes the sheet from the Cancel button, or once the Worker is added.
    ///
    /// - Since: 2.1.2
    ///
    @Environment(\.dismiss) private var dismiss;

    ///
    /// macOS Add Worker View - Deployment address.
    ///
    /// Worker URL as typed. A bare domain such as example.com is enough,
    /// because the store adds HTTPS and drops any path.
    ///
    /// - Since: 2.1.2
    ///
    @State private var deploymentAddress: String = "";

    ///
    /// macOS Add Worker View - Username.
    ///
    /// Username as typed, one of the Worker's app access users. Whitespace
    /// and capitals are normalized when the Worker is added.
    ///
    /// - Since: 2.1.2
    ///
    @State private var username: String = "";

    ///
    /// macOS Add Worker View - Access key.
    ///
    /// Access key as typed or pasted. It is entered in a secure field and
    /// only kept once the Worker is added.
    ///
    /// - Since: 2.1.2
    ///
    @State private var accessKey: String = "";

    ///
    /// macOS Add Worker View - Is adding worker.
    ///
    /// Whether the request that checks the Worker is in flight, which shows
    /// a spinner and blocks a second submit.
    ///
    /// - Since: 2.1.2
    ///
    @State private var isAddingWorker: Bool = false;

    ///
    /// macOS Add Worker View - Add worker issue.
    ///
    /// Message from the latest failed attempt, shown under the fields until
    /// the next attempt.
    ///
    /// - Since: 2.1.2
    ///
    @State private var addWorkerIssue: String? = nil;

    ///
    /// macOS Add Worker View - Can submit.
    ///
    /// Whether every field has text and no request is in flight, which
    /// enables the Add Worker button.
    ///
    /// - Since: 2.1.2
    ///
    private var canSubmit: Bool {
        guard !self.isAddingWorker else {
            return false;
        }

        let fieldValues = [
            self.deploymentAddress,
            self.username,
            self.accessKey,
        ];

        return fieldValues.allSatisfy { fieldValue in !fieldValue.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty };
    }

    ///
    /// macOS Add Worker View - Body.
    ///
    /// The centered card for the first Worker, scrolling when the window is
    /// too short, or the compact sheet layout.
    ///
    /// - Since: 2.1.2
    ///
    internal var body: some View {
        if self.isFirstWorker {
            ScrollView {
                VStack(spacing: 24) {
                    self.heroSection;
                    self.fieldsSection;
                    self.firstWorkerActionsSection;
                }
                .frame(maxWidth: 440)
                .padding(32)
                .frame(maxWidth: .infinity);
            }
            .defaultScrollAnchor(.center)
            .navigationTitle("Branded Short Links");
        } else {
            VStack(alignment: .leading, spacing: 20) {
                Text("Add Worker")
                    .font(.title2.bold());

                self.fieldsSection;
                self.sheetActionsSection;
            }
            .padding(24)
            .frame(width: 480);
        }
    }

    ///
    /// macOS Add Worker View - Hero section.
    ///
    /// App icon as the system shows it, the app name, and a line saying what
    /// adding a Worker shows.
    ///
    /// - Since: 2.1.2
    ///
    @ViewBuilder
    private var heroSection: some View {
        VStack(spacing: 10) {
            if let applicationIcon = NSApplication.shared.applicationIconImage {
                Image(nsImage: applicationIcon)
                    .resizable()
                    .interpolation(.high)
                    .frame(width: 96, height: 96)
                    .accessibilityHidden(true);
            }

            Text("Branded Short Links")
                .font(.title.bold());

            Text("Add your Worker to see its short links.")
                .foregroundStyle(.secondary);
        }
        .multilineTextAlignment(.center);
    }

    ///
    /// macOS Add Worker View - Fields section.
    ///
    /// Labeled Worker URL, username, and access key fields in a grid,
    /// followed by any problem adding the Worker.
    ///
    /// - Since: 2.1.2
    ///
    @ViewBuilder
    private var fieldsSection: some View {
        VStack(alignment: .leading, spacing: 12) {
            Grid(alignment: .leadingFirstTextBaseline, horizontalSpacing: 12, verticalSpacing: 10) {
                GridRow {
                    Text("Worker URL")
                        .gridColumnAlignment(.trailing);

                    TextField("Worker URL", text: self.$deploymentAddress, prompt: Text(verbatim: "example.com"))
                        .textContentType(.URL)
                        .autocorrectionDisabled()
                        .labelsHidden();
                }

                GridRow {
                    Text("Username");

                    TextField("Username", text: self.$username)
                        .textContentType(.username)
                        .autocorrectionDisabled()
                        .labelsHidden();
                }

                GridRow {
                    Text("Access Key");

                    SecureField("Access Key", text: self.$accessKey)
                        .textContentType(.password)
                        .labelsHidden()
                        .onSubmit {
                            self.submitWorker();
                        };
                }
            }
            .textFieldStyle(.roundedBorder);

            if let addWorkerIssue = self.addWorkerIssue {
                Label {
                    Text(verbatim: addWorkerIssue)
                        .fixedSize(horizontal: false, vertical: true);
                } icon: {
                    Image(systemName: "exclamationmark.triangle.fill");
                }
                .foregroundStyle(.red);
            }

            Text("Use the domain your short links use, plus a username and access key from the Worker's app access settings.")
                .font(.footnote)
                .foregroundStyle(.secondary)
                .fixedSize(horizontal: false, vertical: true);
        }
    }

    ///
    /// macOS Add Worker View - First worker actions section.
    ///
    /// Try the Demo and the app access guide on the leading side, with Add
    /// Worker as the default button on the trailing side.
    ///
    /// - Since: 2.1.2
    ///
    @ViewBuilder
    private var firstWorkerActionsSection: some View {
        VStack(spacing: 16) {
            HStack(spacing: 12) {
                Button("Try the Demo") {
                    self.deploymentStore.startDemo();
                }
                .disabled(self.isAddingWorker);

                Spacer();

                if self.isAddingWorker {
                    ProgressView()
                        .controlSize(.small);
                }

                Button("Add Worker") {
                    self.submitWorker();
                }
                .keyboardShortcut(.defaultAction)
                .disabled(!self.canSubmit);
            }
            .controlSize(.large);

            HStack {
                Text("The demo shows sample links on this Mac. Nothing is sent over the network.")
                    .font(.footnote)
                    .foregroundStyle(.secondary)
                    .fixedSize(horizontal: false, vertical: true);

                Spacer(minLength: 12);

                if let appAccessGuideURL = ProductLinks.appAccessGuideURL {
                    Link("Set Up App Access", destination: appAccessGuideURL)
                        .font(.footnote);
                }
            }
        }
    }

    ///
    /// macOS Add Worker View - Sheet actions section.
    ///
    /// The app access guide on the leading side, with Cancel and Add Worker
    /// on the trailing side.
    ///
    /// - Since: 2.1.2
    ///
    @ViewBuilder
    private var sheetActionsSection: some View {
        HStack(spacing: 12) {
            if let appAccessGuideURL = ProductLinks.appAccessGuideURL {
                Link("Set Up App Access", destination: appAccessGuideURL)
                    .font(.footnote);
            }

            Spacer();

            if self.isAddingWorker {
                ProgressView()
                    .controlSize(.small);
            }

            Button("Cancel", role: .cancel) {
                self.dismiss();
            }
            .keyboardShortcut(.cancelAction)
            .disabled(self.isAddingWorker);

            Button("Add Worker") {
                self.submitWorker();
            }
            .keyboardShortcut(.defaultAction)
            .disabled(!self.canSubmit);
        }
    }

    ///
    /// macOS Add Worker View - Submit worker.
    ///
    /// Sends the fields to the store and shows any validation or connection
    /// problem it reports. Success shows the Worker's links and closes the
    /// sheet.
    ///
    /// - Since: 2.1.2
    ///
    private func submitWorker() {
        guard self.canSubmit else {
            return;
        }

        self.isAddingWorker = true;
        self.addWorkerIssue = nil;

        Task {
            do {
                try await self.deploymentStore.addWorker(
                    deploymentAddress: self.deploymentAddress,
                    username: self.username,
                    accessKey: self.accessKey
                );

                if !self.isFirstWorker {
                    self.dismiss();
                }
            } catch {
                self.addWorkerIssue = error.localizedDescription;
            }

            self.isAddingWorker = false;
        };
    }
}
