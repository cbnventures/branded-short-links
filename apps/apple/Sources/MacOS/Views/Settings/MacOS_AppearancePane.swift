import SwiftUI;

///
/// macOS Appearance Pane.
///
/// Settings pane that picks System, Light, or Dark in a grouped form and
/// applies the choice right away.
///
/// - Since: 2.2.0
///
internal struct MacOS_AppearancePane: View {
    ///
    /// macOS Appearance Pane - Selected appearance.
    ///
    /// Choice the checkmark marks, starting from the saved one.
    ///
    /// - Since: 2.2.0
    ///
    @State private var selectedAppearance: AppAppearance = AppAppearance.current;

    ///
    /// macOS Appearance Pane - Body.
    ///
    /// Lists the three choices, each with its tinted symbol, in one section.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        Form {
            Section {
                ForEach(AppAppearance.allCases) { appearance in
                    self.appearanceRow(appearance);
                }
            }
        }
        .formStyle(.grouped)
        .navigationTitle("Appearance")
        .accessibilityIdentifier("appearance_screen");
    }

    ///
    /// macOS Appearance Pane - Appearance row.
    ///
    /// One clickable choice: the tinted symbol, the name, and a checkmark on
    /// the selected choice.
    ///
    /// - Parameter appearance: Appearance.
    ///
    /// - Returns: The row for the choice.
    ///
    /// - Since: 2.2.0
    ///
    private func appearanceRow(_ appearance: AppAppearance) -> some View {
        Button {
            self.selectedAppearance = appearance;

            appearance.apply();
        } label: {
            HStack(spacing: 12) {
                Image(systemName: appearance.symbolName)
                    .font(.system(size: 16, weight: .semibold))
                    .foregroundStyle(appearance.iconTint)
                    .frame(width: 28, alignment: .center);

                Text(LocalizedStringKey(appearance.rawValue))
                    .font(.body)
                    .foregroundStyle(.primary);

                Spacer();

                if self.selectedAppearance == appearance {
                    Image(systemName: "checkmark")
                        .font(.system(size: 13, weight: .semibold))
                        .foregroundStyle(.tint);
                }
            }
            .contentShape(Rectangle());
        }
        .buttonStyle(.plain)
        .accessibilityIdentifier("appearance_option_\(appearance.rawValue.lowercased())")
        .accessibilityValue(self.selectedAppearance == appearance ? "Selected" : "Not selected");
    }
}
