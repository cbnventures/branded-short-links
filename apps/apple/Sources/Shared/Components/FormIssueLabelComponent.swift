import SwiftUI;

///
/// Form Issue Label.
///
/// A problem under a field or at the top of a form, with a warning symbol so
/// it never depends on color alone.
///
/// - Since: 2.3.0
///
internal struct FormIssueLabel: View {
    ///
    /// Form Issue Label - Message.
    ///
    /// The problem, word for word.
    ///
    /// - Since: 2.3.0
    ///
    internal let message: String;

    ///
    /// Form Issue Label - Body.
    ///
    /// The symbol and message in red.
    ///
    /// - Since: 2.3.0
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
