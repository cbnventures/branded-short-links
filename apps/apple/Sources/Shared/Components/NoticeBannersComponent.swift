import SwiftUI;

///
/// Demo Mode Banner.
///
/// Marks the links screen as the built-in demo and offers the way back to
/// Add Worker, on the iOS list and at the foot of the macOS sidebar.
///
/// - Since: 2.1.2
///
internal struct DemoModeBanner: View {
    ///
    /// Demo Mode Banner - On exit.
    ///
    /// Action run by the Exit Demo button, which ends the demo and returns
    /// to the Add Worker screen.
    ///
    /// - Since: 2.1.2
    ///
    internal let onExit: () -> Void;

    ///
    /// Demo Mode Banner - Body.
    ///
    /// Shows the demo label and a short explanation, with the Exit Demo
    /// button on the trailing side.
    ///
    /// - Since: 2.1.2
    ///
    internal var body: some View {
        HStack(alignment: .center, spacing: 12) {
            Image(systemName: "play.rectangle.on.rectangle")
                .font(.title3)
                .foregroundStyle(.tint)
                .accessibilityHidden(true);

            VStack(alignment: .leading, spacing: 2) {
                Text("Demo Worker")
                    .font(.subheadline.weight(.semibold));

                Text("Sample links on this device. Nothing is sent over the network.")
                    .font(.caption)
                    .foregroundStyle(.secondary)
                    .fixedSize(horizontal: false, vertical: true);
            }

            Spacer(minLength: 8);

            Button("Exit Demo", action: self.onExit)
                .buttonStyle(.bordered)
                .controlSize(.small);
        }
        .padding(.vertical, 4);
    }
}

///
/// Refresh Issue Banner.
///
/// Explains why the latest refresh failed while older links stay on screen,
/// with a button to try again.
///
/// - Since: 2.1.2
///
internal struct RefreshIssueBanner: View {
    ///
    /// Refresh Issue Banner - Message.
    ///
    /// Plain sentence from the failed request, such as an offline notice or
    /// rejected credentials.
    ///
    /// - Since: 2.1.2
    ///
    internal let message: String;

    ///
    /// Refresh Issue Banner - On retry.
    ///
    /// Action run by the Try Again button, which asks the store to load the
    /// deployment's links again.
    ///
    /// - Since: 2.1.2
    ///
    internal let onRetry: () -> Void;

    ///
    /// Refresh Issue Banner - Body.
    ///
    /// Shows a warning symbol and the message, with the Try Again button on
    /// the trailing side.
    ///
    /// - Since: 2.1.2
    ///
    internal var body: some View {
        HStack(alignment: .center, spacing: 12) {
            Image(systemName: "exclamationmark.triangle.fill")
                .font(.title3)
                .foregroundStyle(.orange)
                .accessibilityHidden(true);

            VStack(alignment: .leading, spacing: 2) {
                Text("Couldn't Refresh")
                    .font(.subheadline.weight(.semibold));

                Text(verbatim: self.message)
                    .font(.caption)
                    .foregroundStyle(.secondary)
                    .fixedSize(horizontal: false, vertical: true);
            }

            Spacer(minLength: 8);

            Button("Try Again", action: self.onRetry)
                .buttonStyle(.bordered)
                .controlSize(.small);
        }
        .padding(.vertical, 4);
    }
}
