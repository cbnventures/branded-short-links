import AppKit;
import SwiftUI;

///
/// macOS About Pane.
///
/// Settings pane with the app icon, name, and credit over the version,
/// channel, a link to the documentation site, and the legal pages.
///
/// - Since: 2.2.0
///
internal struct MacOS_AboutPane: View {
    ///
    /// macOS About Pane - Body.
    ///
    /// Stacks the branding section above the Versions, Help, and Legal
    /// sections in a grouped form.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        Form {
            self.heroSection;

            Section("Versions") {
                LabeledContent("App Version", value: AppVersionInfo.label);

                LabeledContent("Channel", value: AppVersionInfo.channelLabel);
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
                    };
                }

                if let privacyPolicyURL = ProductLinks.privacyPolicyURL {
                    Link(destination: privacyPolicyURL) {
                        Label("Privacy Policy", systemImage: "lock.shield");
                    };
                }
            }
        }
        .formStyle(.grouped)
        .tint(BrandPalette.accent)
        .navigationTitle("About");
    }

    ///
    /// macOS About Pane - Hero section.
    ///
    /// Centers the app icon as the system shows it in the Dock and Finder,
    /// then the app name and the CBN Ventures credit.
    ///
    /// - Since: 2.2.0
    ///
    @ViewBuilder
    private var heroSection: some View {
        Section {
            VStack(spacing: 12) {
                if let applicationIcon = NSApplication.shared.applicationIconImage {
                    Image(nsImage: applicationIcon)
                        .resizable()
                        .interpolation(.high)
                        .frame(width: 96, height: 96)
                        .accessibilityHidden(true);
                }

                VStack(spacing: 8) {
                    Text("Branded Short Links")
                        .font(.title2.bold());

                    Text("A CBN Ventures Creation")
                        .font(.footnote)
                        .foregroundStyle(.secondary);
                }
            }
            .frame(maxWidth: .infinity)
            .multilineTextAlignment(.center)
            .padding(.vertical, 16);
        }
    }
}
