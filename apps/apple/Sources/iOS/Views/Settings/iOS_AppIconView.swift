import SwiftUI;
import UIKit;

///
/// App Icon View.
///
/// - Since: 2.2.0
///
internal struct iOS_AppIconView: View {
    ///
    /// App Icon View - Selected theme.
    ///
    /// - Since: 2.2.0
    ///
    @State private var selectedTheme: AppIconTheme = AppIconTheme.current;

    ///
    /// App Icon View - Body.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        List {
            Section {
                ForEach(AppIconTheme.allCases.filter(\.isAvailable)) { theme in
                    AppIconThemeRow(
                        theme: theme,
                        isSelected: selectedTheme == theme,
                        onSelect: {
                            applyIconTheme(theme);
                        }
                    );
                }
            }
        }
        .accessibilityIdentifier("app_icon_screen")
        .navigationTitle("App Icon")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .principal) {
                Text("App Icon")
                    .font(.headline);
            }
        }
        .onAppear {
            selectedTheme = AppIconTheme.current;
        };
    }

    ///
    /// App Icon View - Apply icon theme.
    ///
    /// - Parameter theme: Icon theme to apply.
    ///
    /// - Since: 2.2.0
    ///
    private func applyIconTheme(_ theme: AppIconTheme) {
        theme.apply { error in
            guard error == nil else {
                return;
            }

            selectedTheme = theme;
        };
    }
}

///
/// App Icon Theme Row.
///
/// - Since: 2.2.0
///
private struct AppIconThemeRow: View {
    ///
    /// App Icon Theme Row - Theme.
    ///
    /// - Since: 2.2.0
    ///
    internal let theme: AppIconTheme;

    ///
    /// App Icon Theme Row - Is selected.
    ///
    /// - Since: 2.2.0
    ///
    internal let isSelected: Bool;

    ///
    /// App Icon Theme Row - On select.
    ///
    /// - Since: 2.2.0
    ///
    internal let onSelect: () -> Void;

    ///
    /// App Icon Theme Row - Body.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        Button(action: onSelect) {
            HStack(spacing: 12) {
                iconPreview
                    .frame(width: 44, height: 44)
                    .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
                    .overlay(
                        RoundedRectangle(cornerRadius: 10, style: .continuous)
                            .stroke(Color.secondary.opacity(0.2), lineWidth: 0.5)
                    );

                Text(LocalizedStringKey(theme.rawValue))
                    .font(.body)
                    .foregroundColor(.primary);

                Spacer();

                if isSelected {
                    Image(systemName: "checkmark.circle.fill")
                        .foregroundColor(.accentColor);
                }
            }
            .contentShape(Rectangle())
            .padding(.vertical, 2)
        }
        .accessibilityIdentifier("app_icon_option_\(theme.rawValue.lowercased())")
        .accessibilityValue(isSelected ? "Selected" : "Not selected")
    }

    ///
    /// App Icon Theme Row - Icon preview.
    ///
    /// - Since: 2.2.0
    ///
    @ViewBuilder
    private var iconPreview: some View {
        if let uiImage = loadIconImage(for: theme.alternateIconName ?? "AppIcon") {
            Image(uiImage: uiImage)
                .resizable();
        } else {
            Image(systemName: "app.fill")
                .resizable()
                .foregroundStyle(.secondary);
        }
    }

    ///
    /// App Icon Theme Row - Load icon image.
    ///
    /// - Parameter name: Icon asset name.
    ///
    /// - Returns: Icon image.
    ///
    /// - Since: 2.2.0
    ///
    private func loadIconImage(for name: String) -> UIImage? {
        return UIImage(named: "\(name)Preview") ?? UIImage(named: name);
    }
}
