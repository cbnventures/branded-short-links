import SwiftUI;
import UIKit;

///
/// Worker Detail View.
///
/// Page opened from a Worker row in Settings, laid out like the system's own
/// account and network pages: the Worker's mark and name, a Show Links row
/// when another Worker is on screen, its domain and username, its status
/// when it is the one shown, and Remove Worker as red text in its own group.
///
/// - Since: 2.2.0
///
internal struct iOS_WorkerDetailView: View {
    ///
    /// Worker Detail View - Deployment store.
    ///
    /// Tells the page whether this Worker is the one shown, and supplies its
    /// name, link count, and last update when it is.
    ///
    /// - Since: 2.2.0
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// Worker Detail View - Dismiss.
    ///
    /// Returns to Settings before the Worker is removed, so the page never
    /// shows a Worker that no longer exists.
    ///
    /// - Since: 2.2.0
    ///
    @Environment(\.dismiss) private var dismiss;

    ///
    /// Worker Detail View - Open URL.
    ///
    /// Opens the Worker's domain in the browser from the Domain row.
    ///
    /// - Since: 2.2.0
    ///
    @Environment(\.openURL) private var openURL;

    ///
    /// Worker Detail View - Is showing removal confirmation.
    ///
    /// Whether the removal confirmation is open. Nothing is removed until the
    /// person picks Remove Worker in it.
    ///
    /// - Since: 2.2.0
    ///
    @State private var isShowingRemovalConfirmation: Bool = false;

    ///
    /// Worker Detail View - Is username copied.
    ///
    /// Swaps the Username row's copy symbol for a lime check for a moment
    /// after copying.
    ///
    /// - Since: 2.2.0
    ///
    @State private var isUsernameCopied: Bool = false;

    ///
    /// Worker Detail View - Worker.
    ///
    /// Added Worker the page describes.
    ///
    /// - Since: 2.2.0
    ///
    internal let worker: DeploymentCredentials;

    ///
    /// Worker Detail View - On show links.
    ///
    /// Switches the links screen to this Worker and closes Settings.
    ///
    /// - Since: 2.2.0
    ///
    internal let onShowLinks: () -> Void;

    ///
    /// Worker Detail View - On remove.
    ///
    /// Removes this Worker, called only after the person confirms.
    ///
    /// - Since: 2.2.0
    ///
    internal let onRemove: () -> Void;

    ///
    /// Worker Detail View - Is current.
    ///
    /// Whether this Worker is the one on the links screen.
    ///
    /// - Since: 2.2.0
    ///
    private var isCurrent: Bool {
        return self.worker.id == self.deploymentStore.selectedWorkerID;
    }

    ///
    /// Worker Detail View - Deployment name.
    ///
    /// Name the Worker reports, such as "Jane's Links", known only for the
    /// Worker on screen once its links have loaded.
    ///
    /// - Since: 2.2.0
    ///
    private var deploymentName: String? {
        guard self.isCurrent, let deployment = self.deploymentStore.deployment else {
            return nil;
        }

        let trimmedName = deployment.name.trimmingCharacters(in: .whitespacesAndNewlines);

        return (trimmedName.isEmpty) ? nil : trimmedName;
    }

    ///
    /// Worker Detail View - Domain URL.
    ///
    /// HTTPS address of the Worker's domain, opened from the Domain row.
    ///
    /// - Since: 2.2.0
    ///
    private var domainURL: URL? {
        return URL(string: "https://\(self.worker.deploymentHost)");
    }

    ///
    /// Worker Detail View - Body.
    ///
    /// Header, then the groups described on the view, titled "Worker" in the
    /// bar so the header owns the Worker's name.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        List {
            Section {
                self.header;
            }
            .listRowBackground(Color.clear)
            .listRowInsets(EdgeInsets(top: 4, leading: 0, bottom: 4, trailing: 0));

            if !self.isCurrent {
                Section {
                    Button {
                        self.onShowLinks();
                    } label: {
                        Label("Show Links", systemImage: "link")
                            .foregroundStyle(BrandPalette.accent);
                    }
                    .accessibilityIdentifier("worker_detail_show_links");
                }
            }

            Section {
                self.domainRow;

                self.usernameRow;

                if self.isCurrent {
                    WorkerModeRows();
                }
            }

            if self.isCurrent {
                iOS_WorkerManagementSections();
            }

            if self.isCurrent {
                Section("Status") {
                    if self.deploymentStore.hasLoadedLinks {
                        LabeledContent("Links") {
                            Text(verbatim: String(self.deploymentStore.links.count))
                                .monospacedDigit();
                        };
                    }

                    LabeledContent("Last Updated", value: self.lastUpdatedValue);
                }
            }

            Section {
                Button("Remove Worker", role: .destructive) {
                    self.isShowingRemovalConfirmation = true;
                }
                .accessibilityIdentifier("worker_detail_remove");
            } footer: {
                Text("Removes this Worker and deletes its access key from iCloud Keychain on all your Apple devices.");
            }
        }
        .listStyle(.insetGrouped)
        .navigationTitle("Worker")
        .navigationBarTitleDisplayMode(.inline)
        .confirmationDialog("Remove \(self.worker.deploymentHost)?", isPresented: self.$isShowingRemovalConfirmation, titleVisibility: .visible) {
            Button("Remove Worker", role: .destructive) {
                self.confirmRemoval();
            };

            Button("Cancel", role: .cancel) {};
        } message: {
            Text("Its access key will be deleted from iCloud Keychain on all your Apple devices. Your Worker and short links won't be affected.");
        };
    }

    ///
    /// Worker Detail View - Header.
    ///
    /// The app's mark over the Worker's name, with the domain under it when
    /// the name came from the Worker, and a "Currently Shown" pill on the
    /// Worker on screen.
    ///
    /// - Since: 2.2.0
    ///
    private var header: some View {
        VStack(spacing: 0) {
            BrandMarkView(size: 56)
                .padding(.bottom, 10);

            Text(verbatim: self.deploymentName ?? self.worker.deploymentHost)
                .font(.title3.weight(.semibold))
                .lineLimit(1)
                .truncationMode(.middle);

            if self.deploymentName != nil {
                Text(verbatim: self.worker.deploymentHost)
                    .font(.subheadline)
                    .foregroundStyle(Color.secondary)
                    .padding(.top, 2);
            }

            if self.isCurrent {
                HStack(spacing: 5) {
                    Image(systemName: "checkmark.circle.fill");

                    Text("Currently Shown");
                }
                .font(.footnote.weight(.medium))
                .foregroundStyle(BrandPalette.accent)
                .padding(.horizontal, 10)
                .padding(.vertical, 4)
                .background(Capsule().fill(BrandPalette.tonalFill))
                .padding(.top, 10);
            }
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 8)
        .accessibilityElement(children: .combine);
    }

    ///
    /// Worker Detail View - Domain row.
    ///
    /// The Worker's domain, opened in the browser on tap.
    ///
    /// - Since: 2.2.0
    ///
    private var domainRow: some View {
        Button {
            if let domainURL = self.domainURL {
                self.openURL(domainURL);
            }
        } label: {
            LabeledContent {
                HStack(spacing: 6) {
                    Text(verbatim: self.worker.deploymentHost)
                        .lineLimit(1)
                        .truncationMode(.middle);

                    Image(systemName: "arrow.up.right")
                        .font(.footnote.weight(.semibold))
                        .foregroundStyle(Color(uiColor: .tertiaryLabel));
                };
            } label: {
                Text("Domain")
                    .foregroundStyle(Color.primary);
            };
        }
        .accessibilityHint("Opens in your browser")
        .accessibilityIdentifier("worker_detail_domain");
    }

    ///
    /// Worker Detail View - Username row.
    ///
    /// The Worker's username, copied on tap with a short lime check.
    ///
    /// - Since: 2.2.0
    ///
    private var usernameRow: some View {
        Button {
            self.copyUsername();
        } label: {
            LabeledContent {
                HStack(spacing: 6) {
                    Text(verbatim: self.worker.username)
                        .lineLimit(1);

                    Image(systemName: (self.isUsernameCopied) ? "checkmark" : "doc.on.doc")
                        .font(.footnote.weight(.semibold))
                        .foregroundStyle((self.isUsernameCopied) ? AnyShapeStyle(BrandPalette.accent) : AnyShapeStyle(Color(uiColor: .tertiaryLabel)))
                        .contentTransition(.symbolEffect(.replace));
                };
            } label: {
                Text("Username")
                    .foregroundStyle(Color.primary);
            };
        }
        .accessibilityHint("Copies the username")
        .accessibilityIdentifier("worker_detail_username");
    }

    ///
    /// Worker Detail View - Last updated value.
    ///
    /// Time the links last loaded, such as "3:41 PM", or "Never" before the
    /// first load.
    ///
    /// - Since: 2.2.0
    ///
    private var lastUpdatedValue: String {
        guard let lastRefreshDate = self.deploymentStore.lastRefreshDate else {
            return "Never";
        }

        return lastRefreshDate.formatted(date: .omitted, time: .shortened);
    }

    ///
    /// Worker Detail View - Copy username.
    ///
    /// Puts the username on the clipboard, shows the check, announces it,
    /// and puts the copy symbol back after a moment.
    ///
    /// - Since: 2.2.0
    ///
    private func copyUsername() {
        UIPasteboard.general.string = self.worker.username;

        UINotificationFeedbackGenerator().notificationOccurred(.success);
        UIAccessibility.post(notification: .announcement, argument: "Copied");

        withAnimation {
            self.isUsernameCopied = true;
        }

        Task { @MainActor in
            try? await Task.sleep(for: .seconds(1.5));

            withAnimation {
                self.isUsernameCopied = false;
            }
        };
    }

    ///
    /// Worker Detail View - Confirm removal.
    ///
    /// Leaves the page first, then removes the Worker once the page is gone,
    /// so the list never redraws under a page that is still on screen.
    ///
    /// - Since: 2.2.0
    ///
    private func confirmRemoval() {
        let onRemove = self.onRemove;

        self.dismiss();

        Task { @MainActor in
            try? await Task.sleep(for: .milliseconds(400));

            onRemove();
        };
    }
}
