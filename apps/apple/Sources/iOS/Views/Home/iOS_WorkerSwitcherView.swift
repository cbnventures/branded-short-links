import SwiftUI;

///
/// Worker Switcher View.
///
/// Medium-height Workers sheet opened from the links header: a card of the
/// added Workers (and the demo while it is showing) with a checkmark on the
/// one on screen, then Add Worker. Removing a Worker stays in Settings.
///
/// - Since: 2.2.0
///
internal struct iOS_WorkerSwitcherView: View {
    ///
    /// Worker Switcher View - Deployment store.
    ///
    /// Supplies the Workers and switches between them.
    ///
    /// - Since: 2.2.0
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// Worker Switcher View - Dismiss.
    ///
    /// Closes the sheet after a Worker is picked. People otherwise close it by
    /// swiping down.
    ///
    /// - Since: 2.2.0
    ///
    @Environment(\.dismiss) private var dismiss;

    ///
    /// Worker Switcher View - On add worker.
    ///
    /// Closes this sheet and opens the Add Worker flow at Step 1.
    ///
    /// - Since: 2.2.0
    ///
    internal let onAddWorker: () -> Void;

    ///
    /// Worker Switcher View - Body.
    ///
    /// Scrolls the Workers card over the lime Add Worker button, titled
    /// "Workers" and closed by swiping down.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 16) {
                    BrandCard {
                        if self.deploymentStore.isDemo {
                            self.workerRow(title: self.deploymentStore.workerTitle, isCurrent: true, isDemo: true) {
                                self.dismiss();
                            };

                            if !self.deploymentStore.workers.isEmpty {
                                Divider();
                            }
                        }

                        ForEach(Array(self.deploymentStore.workers.enumerated()), id: \.element.id) { index, worker in
                            let isCurrent = worker.id == self.deploymentStore.selectedWorkerID;
                            let workerTitle = (isCurrent) ? self.deploymentStore.workerTitle : worker.deploymentHost;

                            if index > 0 {
                                Divider();
                            }

                            self.workerRow(title: workerTitle, isCurrent: isCurrent, isDemo: false) {
                                self.deploymentStore.selectWorker(worker.id);
                                self.dismiss();
                            };
                        }
                    };

                    Button {
                        self.onAddWorker();
                    } label: {
                        Label("Add Worker", systemImage: "plus");
                    }
                    .buttonStyle(BrandPrimaryButtonStyle());
                }
                .padding(.horizontal, 16)
                .padding(.top, 8)
                .padding(.bottom, 16);
            }
            .background(BrandSurfaces.pageBackground.ignoresSafeArea())
            .navigationTitle("Workers")
            .navigationBarTitleDisplayMode(.inline);
        }
        .presentationDetents([.medium, .large])
        .presentationDragIndicator(.visible);
    }

    ///
    /// Worker Switcher View - Worker row.
    ///
    /// One Worker: the mark tile (a play symbol for the demo), its name, the
    /// stats line when it is the one on screen, and a checkmark.
    ///
    /// - Parameter title: Title.
    /// - Parameter isCurrent: Is current.
    /// - Parameter isDemo: Is demo.
    /// - Parameter action: Action.
    ///
    /// - Returns: The row.
    ///
    /// - Since: 2.2.0
    ///
    private func workerRow(title: String, isCurrent: Bool, isDemo: Bool, action: @escaping () -> Void) -> some View {
        return Button(action: action) {
            HStack(spacing: 12) {
                if isDemo {
                    Image(systemName: "play.fill")
                        .font(.footnote.weight(.bold))
                        .foregroundStyle(BrandPalette.accent)
                        .frame(width: 30, height: 30)
                        .background(
                            RoundedRectangle(cornerRadius: 7.5, style: .continuous)
                                .fill(BrandPalette.tonalFill)
                        );
                } else {
                    BrandMarkView(size: 30);
                }

                VStack(alignment: .leading, spacing: 2) {
                    Text(verbatim: title)
                        .font(.body.weight(.semibold))
                        .foregroundStyle(.primary)
                        .lineLimit(1)
                        .truncationMode(.middle);

                    if isCurrent {
                        LinksStatsLine(font: .footnote);
                    }
                }
                .frame(maxWidth: .infinity, alignment: .leading);

                if isCurrent {
                    Image(systemName: "checkmark")
                        .font(.body.weight(.semibold))
                        .foregroundStyle(BrandPalette.accent);
                }
            }
            .padding(.vertical, 12)
            .contentShape(Rectangle());
        }
        .buttonStyle(.plain)
        .accessibilityAddTraits(isCurrent ? [.isSelected] : []);
    }
}
