import SwiftUI;

///
/// App Appearance View.
///
/// Settings screen that picks System, Light, or Dark and applies the choice
/// right away.
///
/// - Since: 2.2.0
///
internal struct iOS_AppAppearanceView: View {
    ///
    /// App Appearance View - Selected appearance.
    ///
    /// Choice the checkmark marks, starting from the saved one.
    ///
    /// - Since: 2.2.0
    ///
    @State private var selectedAppearance: AppAppearance = AppAppearance.current;

    ///
    /// App Appearance View - Body.
    ///
    /// Lists the three choices, each with its tinted symbol.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        List {
            Section {
                ForEach(AppAppearance.allCases) { appearance in
                    AppAppearanceRow(appearance: appearance, isSelected: self.selectedAppearance == appearance) {
                        self.selectedAppearance = appearance;

                        appearance.apply();
                    };
                }
            }
        }
        .listStyle(.insetGrouped)
        .navigationTitle("Appearance")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .principal) {
                Text("Appearance")
                    .font(.headline);
            }
        }
        .accessibilityIdentifier("appearance_screen");
    }
}

///
/// App Appearance Row.
///
/// One choice in the Appearance list: a tinted symbol tile, the name, and a
/// checkmark on the selected choice.
///
/// - Since: 2.2.0
///
private struct AppAppearanceRow: View {
    ///
    /// App Appearance Row - Appearance.
    ///
    /// Choice the row shows.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let appearance: AppAppearance;

    ///
    /// App Appearance Row - Is selected.
    ///
    /// Whether this choice is the selected one, which adds the checkmark.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let isSelected: Bool;

    ///
    /// App Appearance Row - On select.
    ///
    /// Runs when the row is tapped.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let onSelect: () -> Void;

    ///
    /// App Appearance Row - Body.
    ///
    /// Lays out the symbol tile, the name, and the checkmark in one tappable
    /// row.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate var body: some View {
        Button(action: self.onSelect) {
            HStack(spacing: 12) {
                ZStack {
                    RoundedRectangle(cornerRadius: 10, style: .continuous)
                        .fill(self.appearance.iconTint.opacity(0.14))
                        .frame(width: 34, height: 34);

                    Image(systemName: self.appearance.symbolName)
                        .font(.system(size: 16, weight: .semibold))
                        .foregroundStyle(self.appearance.iconTint);
                }

                Text(LocalizedStringKey(self.appearance.rawValue))
                    .font(.body)
                    .foregroundStyle(Color.primary);

                Spacer();

                if self.isSelected {
                    Image(systemName: "checkmark.circle.fill")
                        .foregroundStyle(.tint);
                }
            }
            .contentShape(Rectangle())
            .padding(.vertical, 2);
        }
        .accessibilityIdentifier("appearance_option_\(self.appearance.rawValue.lowercased())")
        .accessibilityValue(self.isSelected ? "Selected" : "Not selected");
    }
}
