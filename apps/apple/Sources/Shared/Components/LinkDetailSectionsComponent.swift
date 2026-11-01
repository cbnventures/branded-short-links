import SwiftUI;

///
/// Link Detail Sections.
///
/// Sections describing one link: the branded short link with copy, share,
/// and open actions, its destination, and its redirect status code.
///
/// - Since: 2.1.2
///
internal struct LinkDetailSections: View {
    ///
    /// Link Detail Sections - Deployment store.
    ///
    /// Read to disable opening the short link during the demo, whose
    /// example.com links do not redirect anywhere.
    ///
    /// - Since: 2.1.2
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// Link Detail Sections - Open URL.
    ///
    /// System action that opens the short link or the destination in the
    /// default browser.
    ///
    /// - Since: 2.1.2
    ///
    @Environment(\.openURL) private var openURL;

    ///
    /// Link Detail Sections - Copied value.
    ///
    /// Value copied most recently, which turns its Copy button into a brief
    /// "Copied" confirmation.
    ///
    /// - Since: 2.1.2
    ///
    @State private var copiedValue: String? = nil;

    ///
    /// Link Detail Sections - Link.
    ///
    /// Link the sections describe, chosen from the list on iOS or the
    /// sidebar on macOS.
    ///
    /// - Since: 2.1.2
    ///
    internal let link: DeploymentLink;

    ///
    /// Link Detail Sections - Status code label.
    ///
    /// Redirect status code as plain digits, kept out of localization so it
    /// never picks up grouping separators.
    ///
    /// - Since: 2.1.2
    ///
    private var statusCodeLabel: String {
        return String(self.link.httpResponse);
    }

    ///
    /// Link Detail Sections - Body.
    ///
    /// Lays out the short link, destination, and redirect sections for a
    /// grouped list on iOS or a grouped form on macOS.
    ///
    /// - Since: 2.1.2
    ///
    internal var body: some View {
        Section {
            VStack(alignment: .leading, spacing: 6) {
                Text(verbatim: self.link.shortcode)
                    .font(.title2.weight(.semibold))
                    .textSelection(.enabled);

                Text(verbatim: self.link.brandedURL)
                    .font(.callout.monospaced())
                    .foregroundStyle(.secondary)
                    .textSelection(.enabled);
            }
            .padding(.vertical, 4);

            HStack(spacing: 10) {
                self.copyButton(for: self.link.brandedURL);

                if let brandedURL = self.link.openableBrandedURL {
                    ShareLink(item: brandedURL) {
                        Label("Share", systemImage: "square.and.arrow.up")
                            .frame(maxWidth: .infinity);
                    }

                    Button {
                        self.openURL(brandedURL);
                    } label: {
                        Label("Open", systemImage: "safari")
                            .frame(maxWidth: .infinity);
                    }
                    .disabled(self.deploymentStore.isDemo);
                }
            }
            .buttonStyle(.bordered);
        } header: {
            Text("Short Link");
        } footer: {
            if self.deploymentStore.isDemo {
                Text("Demo short links use example.com, so they don't redirect anywhere.");
            }
        }

        Section {
            Text(verbatim: self.link.redirectURL)
                .textSelection(.enabled);

            HStack(spacing: 10) {
                self.copyButton(for: self.link.redirectURL);

                if let redirectURL = self.link.openableRedirectURL {
                    Button {
                        self.openURL(redirectURL);
                    } label: {
                        Label("Open", systemImage: "arrow.up.right.square")
                            .frame(maxWidth: .infinity);
                    }
                }
            }
            .buttonStyle(.bordered);
        } header: {
            Text("Destination");
        }

        Section {
            LabeledContent("Status Code") {
                Text(verbatim: self.statusCodeLabel)
                    .monospacedDigit();
            }

            LabeledContent("Redirect Type", value: self.link.redirectStatusTitle);
        } header: {
            Text("Redirect");
        } footer: {
            Text(self.link.redirectStatusSummary);
        }
    }

    ///
    /// Link Detail Sections - Copy button.
    ///
    /// Builds a Copy button for one value that reads "Copied" for a moment
    /// after it is pressed.
    ///
    /// - Parameter value: Value.
    ///
    /// - Returns: The copy button.
    ///
    /// - Since: 2.1.2
    ///
    private func copyButton(for value: String) -> some View {
        let isCopied = self.copiedValue == value;
        let copyTitle: LocalizedStringKey = (isCopied) ? "Copied" : "Copy";
        let copySymbol = (isCopied) ? "checkmark" : "doc.on.doc";

        return Button {
            self.copy(value);
        } label: {
            Label(copyTitle, systemImage: copySymbol)
                .frame(maxWidth: .infinity);
        };
    }

    ///
    /// Link Detail Sections - Copy.
    ///
    /// Puts the value on the pasteboard and resets the button's confirmation
    /// after a short delay.
    ///
    /// - Parameter value: Value.
    ///
    /// - Since: 2.1.2
    ///
    private func copy(_ value: String) {
        PlatformClipboard.copy(value);

        self.copiedValue = value;

        Task {
            do {
                try await Task.sleep(for: .seconds(1.5));
            } catch {
                return;
            }

            if self.copiedValue == value {
                self.copiedValue = nil;
            }
        };
    }
}
