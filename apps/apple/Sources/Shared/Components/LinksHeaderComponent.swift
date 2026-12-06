import SwiftUI;

///
/// Worker Identity Label.
///
/// The links header's Worker name: a small mark tile, the Worker's host (or
/// "Offline Demo"), and an accent chevron that hints it opens the Worker
/// switcher.
///
/// - Since: 2.2.0
///
internal struct WorkerIdentityLabel: View {
    ///
    /// Worker Identity Label - Title.
    ///
    /// Worker host or "Offline Demo".
    ///
    /// - Since: 2.2.0
    ///
    internal let title: String;

    ///
    /// Worker Identity Label - Mark size.
    ///
    /// Side length of the mark tile.
    ///
    /// - Since: 2.2.0
    ///
    internal var markSize: CGFloat = 30;

    ///
    /// Worker Identity Label - Title font.
    ///
    /// Font of the Worker name.
    ///
    /// - Since: 2.2.0
    ///
    internal var titleFont: Font = .title2.bold();

    ///
    /// Worker Identity Label - Body.
    ///
    /// Lines the tile, name, and chevron up in one row.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        HStack(spacing: 10) {
            BrandMarkView(size: self.markSize);

            Text(verbatim: self.title)
                .font(self.titleFont)
                .foregroundStyle(.primary)
                .lineLimit(1)
                .truncationMode(.middle);

            Image(systemName: "chevron.down")
                .font(.subheadline.weight(.bold))
                .foregroundStyle(BrandPalette.accent)
                .accessibilityHidden(true);
        };
    }
}

///
/// Links Stats Line.
///
/// Count and freshness of the links under the header, such as "9 links ·
/// Updated just now", re-checked every 30 seconds so "just now" ages.
///
/// - Since: 2.2.0
///
internal struct LinksStatsLine: View {
    ///
    /// Links Stats Line - Deployment store.
    ///
    /// Source of the count, refresh state, and last refresh time.
    ///
    /// - Since: 2.2.0
    ///
    @EnvironmentObject private var deploymentStore: DeploymentStore;

    ///
    /// Links Stats Line - Font.
    ///
    /// Font of the label, smaller inside the Workers list.
    ///
    /// - Since: 2.2.0
    ///
    internal var font: Font = .subheadline.weight(.medium);

    ///
    /// Links Stats Line - Body.
    ///
    /// Redraws the label on a 30-second timeline.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        TimelineView(.periodic(from: .now, by: 30)) { context in
            Text(verbatim: self.deploymentStore.linkSummaryLabel(now: context.date))
                .font(self.font)
                .foregroundStyle(.secondary)
                .lineLimit(1);
        };
    }
}

///
/// Link Search Field.
///
/// Rounded search card above the links list, matched against each link's
/// shortcode and destination, with a clear button once text is typed.
///
/// - Since: 2.2.0
///
internal struct LinkSearchField: View {
    ///
    /// Link Search Field - Text.
    ///
    /// Search text, owned by the links screen.
    ///
    /// - Since: 2.2.0
    ///
    @Binding internal var text: String;

    ///
    /// Link Search Field - Is focused.
    ///
    /// Focus binding the iPad and macOS Search Links command (Command-F)
    /// moves into the field, or nil where no command focuses it.
    ///
    /// - Since: 2.2.0
    ///
    internal var isFocused: FocusState<Bool>.Binding? = nil;

    ///
    /// Link Search Field - Height.
    ///
    /// Field height: 44 points on iOS and 32 points on macOS.
    ///
    /// - Since: 2.2.0
    ///
    private var height: CGFloat {
        #if os(iOS)
        return 44;
        #else
        return 32;
        #endif
    }

    ///
    /// Link Search Field - Body.
    ///
    /// Draws the magnifier, the plain text field, and the clear button on a
    /// capsule card with a hairline border.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        HStack(spacing: 10) {
            Image(systemName: "magnifyingglass")
                .foregroundStyle(.secondary)
                .accessibilityHidden(true);

            TextField("Search shortcodes or destinations", text: self.$text)
                .textFieldStyle(.plain)
                .searchInputTraits()
                .searchFieldFocus(self.isFocused)
                .tint(BrandPalette.accent)
                .accessibilityLabel("Search Links");

            if !self.text.isEmpty {
                Button {
                    self.text = "";
                } label: {
                    Image(systemName: "xmark.circle.fill")
                        .foregroundStyle(.secondary);
                }
                .buttonStyle(.plain)
                .accessibilityLabel("Clear Search");
            }
        }
        .padding(.horizontal, 14)
        .frame(height: self.height)
        .background(
            Capsule()
                .fill(BrandSurfaces.cardBackground)
        )
        .overlay(
            Capsule()
                .strokeBorder(Color.primary.opacity(0.08), lineWidth: 1)
        );
    }
}

///
/// Copied Toast View.
///
/// Small capsule near the bottom of the links screen confirming a copy,
/// such as "Copied example.com/github", with a lime checkmark.
///
/// - Since: 2.2.0
///
internal struct CopiedToastView: View {
    ///
    /// Copied Toast View - Message.
    ///
    /// Words in the toast.
    ///
    /// - Since: 2.2.0
    ///
    internal let message: String;

    ///
    /// Copied Toast View - Body.
    ///
    /// Draws the checkmark and message on a card capsule with a lime border
    /// and a soft shadow.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        HStack(spacing: 8) {
            Image(systemName: "checkmark")
                .font(.subheadline.weight(.bold))
                .foregroundStyle(BrandPalette.accent);

            Text(verbatim: self.message)
                .font(.subheadline.weight(.medium))
                .foregroundStyle(.primary)
                .lineLimit(1)
                .truncationMode(.middle);
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 10)
        .background(
            Capsule()
                .fill(BrandSurfaces.cardBackground)
        )
        .overlay(
            Capsule()
                .strokeBorder(BrandPalette.lime.opacity(0.35), lineWidth: 1)
        )
        .shadow(color: Color.black.opacity(0.18), radius: 12, y: 4)
        .accessibilityHidden(true);
    }
}

extension View {
    ///
    /// View - Search input traits.
    ///
    /// No autocapitalization or autocorrection, and a Search key on iOS.
    ///
    /// - Returns: The configured field.
    ///
    /// - Since: 2.2.0
    ///
    @ViewBuilder
    fileprivate func searchInputTraits() -> some View {
        #if os(iOS)
        self
            .textInputAutocapitalization(.never)
            .autocorrectionDisabled()
            .submitLabel(.search);
        #else
        self
            .autocorrectionDisabled();
        #endif
    }

    ///
    /// View - Search field focus.
    ///
    /// Binds the field's focus when a focus binding is given, and leaves the
    /// field untouched otherwise.
    ///
    /// - Parameter isFocused: Is focused.
    ///
    /// - Returns: The configured field.
    ///
    /// - Since: 2.2.0
    ///
    @ViewBuilder
    fileprivate func searchFieldFocus(_ isFocused: FocusState<Bool>.Binding?) -> some View {
        if let isFocused {
            self
                .focused(isFocused);
        } else {
            self;
        }
    }
}
