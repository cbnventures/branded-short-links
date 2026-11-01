import SwiftUI;

///
/// Add Worker View.
///
/// Collects the Worker URL, username, and access key and adds the Worker by
/// loading its links. As the first screen it also offers the built-in demo;
/// as a sheet it has a Cancel button instead.
///
/// - Since: 2.1.2
///
internal struct iOS_AddWorkerView: View {
    ///
    /// Add Worker View - Is first worker.
    ///
    /// Whether this is the screen shown while no Worker is added, which adds
    /// the branding and the demo. Otherwise the view is a sheet over the
    /// links screen or Settings.
    ///
    /// - Since: 2.1.2
    ///
    internal let isFirstWorker: Bool;

    ///
    /// Add Worker View - Deployment store.
    ///
    /// Shared store that checks the fields and adds the Worker, or starts the
    /// demo when Try the Demo is tapped.
    ///
    /// - Since: 2.1.2
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// Add Worker View - Dismiss.
    ///
    /// Closes the sheet from the Cancel button, or once the Worker is added.
    ///
    /// - Since: 2.1.2
    ///
    @Environment(\.dismiss) private var dismiss;

    ///
    /// Add Worker View - Deployment address.
    ///
    /// Worker URL as typed. A bare domain such as example.com is enough,
    /// because the store adds HTTPS and drops any path.
    ///
    /// - Since: 2.1.2
    ///
    @State private var deploymentAddress: String = "";

    ///
    /// Add Worker View - Username.
    ///
    /// Username as typed, one of the Worker's app access users. Whitespace
    /// and capitals are normalized when the Worker is added.
    ///
    /// - Since: 2.1.2
    ///
    @State private var username: String = "";

    ///
    /// Add Worker View - Access key.
    ///
    /// Access key as typed or pasted. It is entered in a secure field and
    /// only kept once the Worker is added.
    ///
    /// - Since: 2.1.2
    ///
    @State private var accessKey: String = "";

    ///
    /// Add Worker View - Is adding worker.
    ///
    /// Whether the request that checks the Worker is in flight, which swaps
    /// the button title for a spinner and blocks a second submit.
    ///
    /// - Since: 2.1.2
    ///
    @State private var isAddingWorker: Bool = false;

    ///
    /// Add Worker View - Add worker issue.
    ///
    /// Message from the latest failed attempt, shown above the Add Worker
    /// button until the next attempt.
    ///
    /// - Since: 2.1.2
    ///
    @State private var addWorkerIssue: String? = nil;

    ///
    /// Add Worker View - Focused field.
    ///
    /// Field holding the keyboard, moved forward by the Next key so the form
    /// can be filled without tapping each field.
    ///
    /// - Since: 2.1.2
    ///
    @FocusState private var focusedField: AddWorkerField?;

    ///
    /// Add Worker View - Can submit.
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
    /// Add Worker View - Body.
    ///
    /// Lays out the branding, the three fields, the Add Worker button, and
    /// the demo option in a grouped form, keeping the branding and demo for
    /// the first Worker.
    ///
    /// - Since: 2.1.2
    ///
    internal var body: some View {
        NavigationStack {
            Form {
                if self.isFirstWorker {
                    Section {
                        AddWorkerBrandingView();
                    }
                }

                Section {
                    TextField("Worker URL", text: self.$deploymentAddress)
                        .keyboardType(.URL)
                        .textContentType(.URL)
                        .textInputAutocapitalization(.never)
                        .autocorrectionDisabled()
                        .submitLabel(.next)
                        .focused(self.$focusedField, equals: .deploymentAddress)
                        .onSubmit {
                            self.focusedField = .username;
                        };

                    TextField("Username", text: self.$username)
                        .textContentType(.username)
                        .textInputAutocapitalization(.never)
                        .autocorrectionDisabled()
                        .submitLabel(.next)
                        .focused(self.$focusedField, equals: .username)
                        .onSubmit {
                            self.focusedField = .accessKey;
                        };

                    SecureField("Access Key", text: self.$accessKey)
                        .textContentType(.password)
                        .submitLabel(.go)
                        .focused(self.$focusedField, equals: .accessKey)
                        .onSubmit {
                            self.submitWorker();
                        };
                } header: {
                    Text("Worker");
                } footer: {
                    Text("Enter the domain your short links use, such as example.com, plus a username and access key from the Worker's app access settings.");
                }

                if let addWorkerIssue = self.addWorkerIssue {
                    Section {
                        Label {
                            Text(verbatim: addWorkerIssue);
                        } icon: {
                            Image(systemName: "exclamationmark.triangle.fill");
                        }
                        .foregroundStyle(.red);
                    }
                }

                Section {
                    Button {
                        self.submitWorker();
                    } label: {
                        HStack {
                            Spacer();

                            if self.isAddingWorker {
                                ProgressView();
                            } else {
                                Text("Add Worker")
                                    .fontWeight(.semibold);
                            }

                            Spacer();
                        }
                    }
                    .disabled(!self.canSubmit);
                }

                if self.isFirstWorker {
                    Section {
                        Button {
                            self.deploymentStore.startDemo();
                        } label: {
                            Label("Try the Demo", systemImage: "play.rectangle.on.rectangle");
                        }
                        .disabled(self.isAddingWorker);

                        if let appAccessGuideURL = ProductLinks.appAccessGuideURL {
                            Link(destination: appAccessGuideURL) {
                                Label("Set Up App Access", systemImage: "book");
                            };
                        }
                    } footer: {
                        Text("The demo shows sample links on this device. Nothing is sent over the network.");
                    }
                } else if let appAccessGuideURL = ProductLinks.appAccessGuideURL {
                    Section {
                        Link(destination: appAccessGuideURL) {
                            Label("Set Up App Access", systemImage: "book");
                        };
                    }
                }
            }
            .navigationTitle("Add Worker")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                if !self.isFirstWorker {
                    ToolbarItem(placement: .cancellationAction) {
                        Button("Cancel") {
                            self.dismiss();
                        }
                        .disabled(self.isAddingWorker);
                    }
                }
            };
        }
    }

    ///
    /// Add Worker View - Submit worker.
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

        self.focusedField = nil;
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

///
/// Add Worker Field.
///
/// Fields on the Add Worker form, used to move keyboard focus down the form
/// as each field is submitted.
///
/// - Since: 2.1.2
///
private enum AddWorkerField: Hashable {
    ///
    /// Add Worker Field - Deployment address.
    ///
    /// Worker URL field, the first on the form, whose Next key moves on to
    /// the username.
    ///
    /// - Since: 2.1.2
    ///
    case deploymentAddress;

    ///
    /// Add Worker Field - Username.
    ///
    /// Username field, between the Worker URL and the access key, whose Next
    /// key moves on to the key.
    ///
    /// - Since: 2.1.2
    ///
    case username;

    ///
    /// Add Worker Field - Access key.
    ///
    /// Access key field, the last on the form, whose Go key adds the Worker
    /// right away.
    ///
    /// - Since: 2.1.2
    ///
    case accessKey;
}

///
/// Add Worker Branding View.
///
/// Opening lines of the first Add Worker screen: the app's name and a line
/// saying what adding a Worker shows.
///
/// - Since: 2.1.2
///
private struct AddWorkerBrandingView: View {
    ///
    /// Add Worker Branding View - Body.
    ///
    /// Centers the name above the one-line summary on a clear row at the top
    /// of the form.
    ///
    /// - Since: 2.1.2
    ///
    fileprivate var body: some View {
        VStack(spacing: 8) {
            Text("Branded Short Links")
                .font(.title2.weight(.semibold));

            Text("Add your Worker to see its short links.")
                .font(.subheadline)
                .foregroundStyle(.secondary);
        }
        .frame(maxWidth: .infinity)
        .multilineTextAlignment(.center)
        .listRowInsets(EdgeInsets(top: 16, leading: 0, bottom: 8, trailing: 0))
        .listRowBackground(Color.clear)
        .accessibilityElement(children: .combine);
    }
}
