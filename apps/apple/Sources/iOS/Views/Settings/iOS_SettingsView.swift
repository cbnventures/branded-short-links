import SwiftUI;
import UIKit;

///
/// Settings View.
///
/// Settings sheet opened from the gear button: Full App Access at the top,
/// the Workers list with Add
/// Worker and Remove Worker, the app icon and appearance pickers, the
/// documentation and legal links, the app version and channel, and the
/// branding mark.
///
/// - Since: 2.2.0
///
internal struct iOS_SettingsView: View {
    ///
    /// Settings View - Deployment store.
    ///
    /// Shared store that supplies the Workers and removes them or ends the
    /// demo.
    ///
    /// - Since: 2.2.0
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// Settings View - Dismiss.
    ///
    /// Closes the sheet before the last Worker goes, so the Add Worker screen
    /// appears without the sheet on top, and after Exit Demo. People
    /// otherwise close it by swiping down.
    ///
    /// - Since: 2.2.0
    ///
    @Environment(\.dismiss) private var dismiss;

    ///
    /// Settings View - Is showing add worker.
    ///
    /// Whether the Add Worker sheet is open, toggled by the Add Worker row.
    ///
    /// - Since: 2.2.0
    ///
    @State private var isShowingAddWorker: Bool = false;

    ///
    /// Settings View - Worker pending removal.
    ///
    /// Worker a row's Remove Worker long-press action asks about. Nothing is
    /// removed until the person confirms.
    ///
    /// - Since: 2.3.0
    ///
    @State private var workerPendingRemoval: DeploymentCredentials? = nil;

    ///
    /// Settings View - Removal confirmation binding.
    ///
    /// Presents the removal confirmation while a Worker is pending and clears
    /// it when the confirmation closes.
    ///
    /// - Since: 2.3.0
    ///
    private var removalConfirmationBinding: Binding<Bool> {
        return Binding(
            get: {
                return self.workerPendingRemoval != nil;
            },
            set: { isPresented in
                if !isPresented {
                    self.workerPendingRemoval = nil;
                }
            }
        );
    }

    ///
    /// Settings View - Removal confirmation title.
    ///
    /// "Remove links.example.com?"
    ///
    /// - Since: 2.3.0
    ///
    private var removalConfirmationTitle: String {
        guard let workerPendingRemoval = self.workerPendingRemoval else {
            return "Remove Worker?";
        }

        return "Remove \(workerPendingRemoval.deploymentHost)?";
    }

    ///
    /// Settings View - Boot particles.
    ///
    /// Emoji particles bursting from the branding mark after it is tapped.
    ///
    /// - Since: 2.2.0
    ///
    @State private var bootParticles: [BootParticle] = [];

    ///
    /// Settings View - Icon center.
    ///
    /// Center of the branding mark in global coordinates, where the particles
    /// start.
    ///
    /// - Since: 2.2.0
    ///
    @State private var iconCenter: CGPoint = .zero;

    #if DEBUG
    ///
    /// Settings View - Screenshot worker screen.
    ///
    /// Debug-only. Trackers or Access Tokens screen a screenshot scene pushes
    /// once Settings is on screen.
    ///
    /// - Since: 2.3.0
    ///
    @State private var screenshotWorkerScreen: ScreenshotWorkerScreen? = nil;

    ///
    /// Settings View - Has pushed screenshot worker screen.
    ///
    /// Debug-only. Whether the scene's screen was pushed already, so going
    /// back to Settings doesn't push it again.
    ///
    /// - Since: 2.3.0
    ///
    @State private var hasPushedScreenshotWorkerScreen: Bool = false;
    #endif

    ///
    /// Settings View - Has alternate icons.
    ///
    /// Whether the build declares at least one alternate icon, which decides
    /// if the App Icon row is shown at all.
    ///
    /// - Since: 2.2.0
    ///
    private var hasAlternateIcons: Bool {
        return AppIconTheme.allCases.contains(where: { theme in theme.isAvailable && theme != .default });
    }

    ///
    /// Settings View - Body.
    ///
    /// Lists the Workers, customization, help, legal, version, and branding
    /// sections in a sheet that closes by swiping down. Tapping the branding
    /// mark bounces it and bursts emoji particles over the list.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        List {
            iOS_FullAppAccessSettingsSection();

            self.workersSection;

            Section("App Customization") {
                if self.hasAlternateIcons {
                    NavigationLink {
                        iOS_AppIconView();
                    } label: {
                        Label("App Icon", systemImage: "app.dashed");
                    }
                }

                NavigationLink {
                    iOS_AppAppearanceView();
                } label: {
                    Label("Appearance", systemImage: "paintbrush");
                }
            }

            if let documentationURL = ProductLinks.documentationURL {
                Section("Help") {
                    Link(destination: documentationURL) {
                        Label("Documentation", systemImage: "book");
                    };
                }
            }

            Section("Legal") {
                if let termsOfUseURL = ProductLinks.termsOfUseURL {
                    Link(destination: termsOfUseURL) {
                        Label("Terms of Use", systemImage: "newspaper");
                    }
                    .accessibilityIdentifier("legal_link_terms");
                }

                if let privacyPolicyURL = ProductLinks.privacyPolicyURL {
                    Link(destination: privacyPolicyURL) {
                        Label("Privacy Policy", systemImage: "lock.shield");
                    }
                    .accessibilityIdentifier("legal_link_privacy");
                }
            }

            Section("Versions") {
                SettingsVersionRow(title: "App Version", value: AppVersionInfo.label, accessibilityIdentifier: "settings_app_version");

                SettingsVersionRow(title: "Channel", value: AppVersionInfo.channelLabel, accessibilityIdentifier: "settings_channel");
            }

            Section {
                AboutBrandingView { center in
                    self.iconCenter = center;

                    self.spawnBootParticles();
                };
            }
        }
        .overlay {
            GeometryReader { overlayGeometry in
                let overlayOrigin = overlayGeometry.frame(in: .global).origin;

                ZStack {
                    ForEach(self.bootParticles) { particle in
                        Text(verbatim: particle.emoji)
                            .font(.system(size: particle.size))
                            .rotationEffect(.degrees(particle.rotation))
                            .modifier(BootBurstEffect(time: particle.time, speed: particle.speed, angle: particle.angle))
                            .opacity(particle.opacity);
                    }
                }
                .position(x: self.iconCenter.x - overlayOrigin.x, y: self.iconCenter.y - overlayOrigin.y)
                .allowsHitTesting(false);
            }
            .allowsHitTesting(false);
        }
        .listStyle(.insetGrouped)
        .navigationTitle("Settings")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .principal) {
                Text("Settings")
                    .font(.headline);
            }
        }
        .sheet(isPresented: self.$isShowingAddWorker) {
            iOS_AddWorkerView(isFirstWorker: false)
                .environmentObject(self.deploymentStore);
        }
        .confirmationDialog(self.removalConfirmationTitle, isPresented: self.removalConfirmationBinding, titleVisibility: .visible, presenting: self.workerPendingRemoval) { worker in
            Button("Remove Worker", role: .destructive) {
                self.removeWorker(worker);
            };

            Button("Cancel", role: .cancel) {};
        } message: { _ in
            Text("Its access key will be deleted from iCloud Keychain on all your Apple devices. Your Worker and short links won't be affected.");
        }
        #if DEBUG
        .navigationDestination(item: self.$screenshotWorkerScreen) { screenshotWorkerScreen in
            switch screenshotWorkerScreen {
                case .trackers: do {
                    iOS_TrackersView();
                }

                case .accessTokens: do {
                    iOS_AccessTokensView();
                }
            }
        }
        .task {
            guard !self.hasPushedScreenshotWorkerScreen, let initialWorkerScreen = ScreenshotScene.active?.initialWorkerScreen else {
                return;
            }

            // Wait for the Settings sheet to finish presenting, so the push
            // isn't dropped.
            do {
                try await Task.sleep(for: .milliseconds(700));
            } catch {
                return;
            }

            self.hasPushedScreenshotWorkerScreen = true;
            self.screenshotWorkerScreen = initialWorkerScreen;
        }
        #endif
    }

    ///
    /// Settings View - Workers section.
    ///
    /// Each added Worker, opening its Worker page and removable with a long
    /// press after a confirmation, followed by Add Worker, or the demo
    /// followed by Exit Demo.
    ///
    /// - Since: 2.2.0
    ///
    @ViewBuilder
    private var workersSection: some View {
        if self.deploymentStore.isDemo {
            Section {
                WorkerModeRows();

                if self.deploymentStore.hasLoadedLinks {
                    LabeledContent("Links", value: self.deploymentStore.linkCountLabel);
                }

                Button("Exit Demo", role: .destructive) {
                    self.exitDemo();
                };
            } header: {
                Text("Workers");
            } footer: {
                Text("The demo uses sample links on this device and never connects to a Worker.");
            }

            iOS_WorkerManagementSections();
        } else {
            Section {
                ForEach(self.deploymentStore.workers) { worker in
                    NavigationLink {
                        iOS_WorkerDetailView(
                            worker: worker,
                            onRemove: {
                                self.removeWorker(worker);
                            }
                        );
                    } label: {
                        WorkerRowView(worker: worker);
                    }
                    .contextMenu {
                        Button(role: .destructive) {
                            self.workerPendingRemoval = worker;
                        } label: {
                            Label("Remove Worker", systemImage: "trash");
                        };
                    };
                }

                Button {
                    self.isShowingAddWorker = true;
                } label: {
                    Label("Add Worker", systemImage: "plus");
                };
            } header: {
                Text("Workers");
            } footer: {
                Text("Tap a Worker to see its details or remove it. Removing a Worker deletes its access key from all your Apple devices through iCloud Keychain.");
            }
        }
    }

    ///
    /// Settings View - Remove worker.
    ///
    /// Removes the confirmed Worker, closing the sheet first when it is the
    /// last one so the Add Worker screen appears without the sheet on top.
    ///
    /// - Parameter worker: Worker.
    ///
    /// - Since: 2.2.0
    ///
    private func removeWorker(_ worker: DeploymentCredentials) {
        if self.deploymentStore.workers.count == 1 {
            self.dismiss();
        }

        self.deploymentStore.removeWorker(worker.id);
    }

    ///
    /// Settings View - Exit demo.
    ///
    /// Closes the sheet, then ends the demo, which returns the app to the Add
    /// Worker screen.
    ///
    /// - Since: 2.2.0
    ///
    private func exitDemo() {
        self.dismiss();

        self.deploymentStore.exitDemo();
    }

    ///
    /// Settings View - Spawn boot particles.
    ///
    /// Fires three waves of particles from the branding mark, each wider than
    /// the last with a heavy haptic, then clears them once they fade.
    ///
    /// - Since: 2.2.0
    ///
    private func spawnBootParticles() {
        let impactGenerator = UIImpactFeedbackGenerator(style: .heavy);
        var spawnedIDs: [UUID] = [];

        impactGenerator.prepare();

        spawnedIDs.append(contentsOf: self.spawnWave(count: 14, angleMin: 70, angleMax: 110, speedMin: 500, speedMax: 800));

        impactGenerator.impactOccurred();

        DispatchQueue.main.asyncAfter(deadline: .now() + 0.18) {
            spawnedIDs.append(contentsOf: self.spawnWave(count: 18, angleMin: 40, angleMax: 140, speedMin: 550, speedMax: 900));

            impactGenerator.impactOccurred();
        };

        DispatchQueue.main.asyncAfter(deadline: .now() + 0.36) {
            spawnedIDs.append(contentsOf: self.spawnWave(count: 24, angleMin: 15, angleMax: 165, speedMin: 600, speedMax: 1_000));

            impactGenerator.impactOccurred();
        };

        DispatchQueue.main.asyncAfter(deadline: .now() + 3.5) {
            self.bootParticles.removeAll { particle in spawnedIDs.contains(particle.id) };
        };
    }

    ///
    /// Settings View - Spawn wave.
    ///
    /// Adds one wave of particles launched within the angle and speed ranges,
    /// animates them along their arcs, and fades them out after the peak.
    ///
    /// - Parameter count: Count.
    /// - Parameter angleMin: Angle min, in degrees, where 0 is right and 90 is up.
    /// - Parameter angleMax: Angle max, in degrees.
    /// - Parameter speedMin: Speed min.
    /// - Parameter speedMax: Speed max.
    ///
    /// - Returns: The IDs of the particles this wave added.
    ///
    /// - Since: 2.2.0
    ///
    @discardableResult
    private func spawnWave(count: Int, angleMin: Double, angleMax: Double, speedMin: Double, speedMax: Double) -> [UUID] {
        let duration: Double = 2.0;
        var newParticles: [BootParticle] = [];

        for _ in 0..<count {
            let angleDegrees = Double.random(in: angleMin...angleMax);
            let speed = Double.random(in: speedMin...speedMax);

            newParticles.append(BootParticle(speed: speed, angle: angleDegrees * .pi / 180));
        }

        let newIDs = newParticles.map(\.id);

        self.bootParticles.append(contentsOf: newParticles);

        withAnimation(.linear(duration: duration)) {
            for index in self.bootParticles.indices where newIDs.contains(self.bootParticles[index].id) {
                self.bootParticles[index].time = duration;
                self.bootParticles[index].rotation = Double.random(in: -360...360);
            }
        }

        DispatchQueue.main.asyncAfter(deadline: .now() + duration * 0.4) {
            withAnimation(.easeIn(duration: duration * 0.6)) {
                for index in self.bootParticles.indices where newIDs.contains(self.bootParticles[index].id) {
                    self.bootParticles[index].opacity = 0;
                }
            }
        };

        return newIDs;
    }
}

///
/// Settings Version Row.
///
/// One row of the Versions section: the title on the leading side and the
/// value in a monospaced font on the trailing side, read as one element.
///
/// - Since: 2.2.0
///
private struct SettingsVersionRow: View {
    ///
    /// Settings Version Row - Title.
    ///
    /// Name of the value, such as App Version.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let title: LocalizedStringKey;

    ///
    /// Settings Version Row - Value.
    ///
    /// Value shown on the trailing side.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let value: String;

    ///
    /// Settings Version Row - Accessibility identifier.
    ///
    /// Identifier UI tests use to find the row, such as settings_app_version.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let accessibilityIdentifier: String;

    ///
    /// Settings Version Row - Body.
    ///
    /// Places the title and value on one line, truncating a long value in
    /// the middle.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate var body: some View {
        HStack {
            Text(self.title);

            Spacer();

            Text(verbatim: self.value)
                .font(.system(.footnote, design: .monospaced))
                .foregroundStyle(.secondary)
                .lineLimit(1)
                .truncationMode(.middle);
        }
        .accessibilityElement(children: .combine)
        .accessibilityIdentifier(self.accessibilityIdentifier);
    }
}

///
/// Worker Row View.
///
/// One row of the Workers list: the Worker's host over its username. The
/// Worker name menu in the links header shows which Worker is open.
///
/// - Since: 2.2.0
///
private struct WorkerRowView: View {
    ///
    /// Worker Row View - Worker.
    ///
    /// Added Worker the row names.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let worker: DeploymentCredentials;

    ///
    /// Worker Row View - Body.
    ///
    /// Stacks the host over the username on the leading side.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate var body: some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(verbatim: self.worker.deploymentHost)
                .foregroundStyle(Color.primary);

            Text(verbatim: self.worker.username)
                .font(.caption)
                .foregroundStyle(Color.secondary);
        }
    }
}

///
/// About Branding View.
///
/// Closing section of the settings list: the app's circle mark above its
/// name and the CBN Ventures credit. Tapping the mark bounces it and reports
/// its center so the list can burst particles from it.
///
/// - Since: 2.2.0
///
private struct AboutBrandingView: View {
    ///
    /// About Branding View - On tap.
    ///
    /// Runs when the mark is tapped, with the mark's center in global
    /// coordinates.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let onTap: (CGPoint) -> Void;

    ///
    /// About Branding View - Bounce scale.
    ///
    /// Scale of the mark, raised briefly by a tap.
    ///
    /// - Since: 2.2.0
    ///
    @State private var bounceScale: CGFloat = 1.0;

    ///
    /// About Branding View - Stored center.
    ///
    /// Center of the mark in global coordinates, kept current as the list
    /// scrolls.
    ///
    /// - Since: 2.2.0
    ///
    @State private var storedCenter: CGPoint = .zero;

    ///
    /// About Branding View - Body.
    ///
    /// Centers the 72-point mark over the name and credit on a clear row
    /// without a separator.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate var body: some View {
        VStack(spacing: 14) {
            Image("BrandedShortLinksIcon")
                .resizable()
                .scaledToFit()
                .frame(width: 72, height: 72)
                .scaleEffect(self.bounceScale)
                .accessibilityHidden(true)
                .background(
                    GeometryReader { geometry in
                        Color.clear
                            .onAppear {
                                self.storedCenter = CGPoint(x: geometry.frame(in: .global).midX, y: geometry.frame(in: .global).midY);
                            }
                            .onChange(of: geometry.frame(in: .global).midY) {
                                self.storedCenter = CGPoint(x: geometry.frame(in: .global).midX, y: geometry.frame(in: .global).midY);
                            };
                    }
                )
                .padding(.top, 16)
                .onTapGesture {
                    self.triggerBounce();

                    self.onTap(self.storedCenter);
                };

            Text("Branded Short Links")
                .font(.headline);

            Text("A CBN Ventures Creation")
                .font(.footnote)
                .foregroundStyle(.secondary);
        }
        .frame(maxWidth: .infinity)
        .multilineTextAlignment(.center)
        .listRowInsets(EdgeInsets(top: 23, leading: 0, bottom: 12, trailing: 0))
        .listRowBackground(Color.clear)
        .listRowSeparator(.hidden)
        .accessibilityElement(children: .combine)
        .accessibilityIdentifier("settings_about");
    }

    ///
    /// About Branding View - Trigger bounce.
    ///
    /// Springs the mark up to 125 percent, then back to its normal size.
    ///
    /// - Since: 2.2.0
    ///
    private func triggerBounce() {
        withAnimation(.interpolatingSpring(stiffness: 400, damping: 8)) {
            self.bounceScale = 1.25;
        }

        DispatchQueue.main.asyncAfter(deadline: .now() + 0.15) {
            withAnimation(.interpolatingSpring(stiffness: 300, damping: 10)) {
                self.bounceScale = 1.0;
            }
        };
    }
}

///
/// Boot Burst Effect.
///
/// Moves a particle along a thrown arc: launched at its speed and angle, then
/// pulled down by gravity as time advances.
///
/// - Since: 2.2.0
///
private struct BootBurstEffect: GeometryEffect {
    ///
    /// Boot Burst Effect - Time.
    ///
    /// Seconds since launch, animated from 0 to the wave's duration.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate var time: Double;

    ///
    /// Boot Burst Effect - Speed.
    ///
    /// Launch speed in points per second.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let speed: Double;

    ///
    /// Boot Burst Effect - Angle.
    ///
    /// Launch angle in radians, where 0 is right and pi / 2 is up.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let angle: Double;

    ///
    /// Boot Burst Effect - Gravity.
    ///
    /// Downward pull in points per second squared.
    ///
    /// - Since: 2.2.0
    ///
    private let gravity: Double = 400;

    ///
    /// Boot Burst Effect - Animatable data.
    ///
    /// Lets SwiftUI animate the time value.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate var animatableData: Double {
        get {
            return self.time;
        }
        set {
            self.time = newValue;
        }
    }

    ///
    /// Boot Burst Effect - Effect value.
    ///
    /// Offsets the particle to its point on the arc at the current time.
    ///
    /// - Parameter size: Size.
    ///
    /// - Returns: The translation for the current time.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate func effectValue(size: CGSize) -> ProjectionTransform {
        let x = self.speed * cos(self.angle) * self.time;
        let y = -(self.speed * sin(self.angle) * self.time) + 0.5 * self.gravity * self.time * self.time;

        return ProjectionTransform(CGAffineTransform(translationX: x, y: y));
    }
}

///
/// Boot Particle.
///
/// One emoji particle in the branding burst.
///
/// - Since: 2.2.0
///
private struct BootParticle: Identifiable {
    ///
    /// Boot Particle - ID.
    ///
    /// Identifies the particle so its wave can animate and remove it.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let id: UUID = UUID();

    ///
    /// Boot Particle - Time.
    ///
    /// Seconds along its arc, driven by the burst effect.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate var time: Double = 0;

    ///
    /// Boot Particle - Speed.
    ///
    /// Launch speed in points per second.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let speed: Double;

    ///
    /// Boot Particle - Angle.
    ///
    /// Launch angle in radians.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let angle: Double;

    ///
    /// Boot Particle - Opacity.
    ///
    /// Fades to 0 after the arc's peak.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate var opacity: Double = 1.0;

    ///
    /// Boot Particle - Rotation.
    ///
    /// Spin in degrees, picked at random when the wave launches.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate var rotation: Double = 0;

    ///
    /// Boot Particle - Size.
    ///
    /// Font size of the emoji, between 16 and 26 points.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let size: CGFloat = CGFloat.random(in: 16...26);

    ///
    /// Boot Particle - Emoji.
    ///
    /// Emoji the particle draws, picked at random.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let emoji: String = ["👢", "🥾", "✨", "🌺", "💎", "🧸", "🎀"].randomElement() ?? "✨";
}
