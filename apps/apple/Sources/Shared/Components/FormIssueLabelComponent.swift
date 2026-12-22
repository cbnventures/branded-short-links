import SwiftUI;

///
/// Form Issue Label.
///
/// A problem under a field or at the top of a form, with a warning symbol so
/// it never depends on color alone.
///
/// - Since: UNRELEASED
///
internal struct FormIssueLabel: View {
    ///
    /// Form Issue Label - Message.
    ///
    /// The problem, word for word.
    ///
    /// - Since: UNRELEASED
    ///
    internal let message: String;

    ///
    /// Form Issue Label - Body.
    ///
    /// The symbol and message in red.
    ///
    /// - Since: UNRELEASED
    ///
    internal var body: some View {
        Label {
            Text(verbatim: self.message)
                .fixedSize(horizontal: false, vertical: true);
        } icon: {
            Image(systemName: "exclamationmark.triangle.fill");
        }
        .font(.footnote)
        .foregroundStyle(.red);
    }
}
