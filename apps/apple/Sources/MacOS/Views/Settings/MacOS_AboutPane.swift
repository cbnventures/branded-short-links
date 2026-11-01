import AppKit;
import SwiftUI;

///
/// macOS About Pane.
///
/// Settings pane with the app icon, name, and credit over the version and a
/// link to the documentation site.
///
/// - Since: 2.1.2
///
internal struct MacOS_AboutPane: View {
    ///
    /// macOS About Pane - Body.
    ///
    /// Stacks the branding section above the Versions and Resources sections
    /// in a grouped form.
    ///
    /// - Since: 2.1.2
    ///
    internal var body: some View {
        Form {
            self.heroSection;

            Section("Versions") {
                LabeledContent("App Version", value: AppVersionInfo.label);
            }

            if let documentationURL = ProductLinks.documentationURL {
                Section("Resources") {
                    Link(destination: documentationURL) {
                        Label("Documentation", systemImage: "book");
                    };
                }
            }
        }
        .formStyle(.grouped)
        .navigationTitle("About");
    }

    ///
    /// macOS About Pane - Hero section.
    ///
    /// Centers the app icon as the system shows it in the Dock and Finder,
    /// then the app name and the CBN Ventures credit.
    ///
    /// - Since: 2.1.2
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
