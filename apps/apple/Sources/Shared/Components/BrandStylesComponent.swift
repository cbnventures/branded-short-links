import SwiftUI;

///
/// Brand Mark View.
///
/// The link mark on a lime rounded tile, sized by its side length, with a
/// soft lime shadow.
///
/// - Since: 2.2.0
///
internal struct BrandMarkView: View {
    ///
    /// Brand Mark View - Size.
    ///
    /// Side length of the tile in points.
    ///
    /// - Since: 2.2.0
    ///
    internal let size: CGFloat;

    ///
    /// Brand Mark View - Body.
    ///
    /// Draws the tile with corners at a quarter of its size and the mark at
    /// three quarters.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        RoundedRectangle(cornerRadius: self.size / 4, style: .continuous)
            .fill(BrandPalette.lime)
            .frame(width: self.size, height: self.size)
            .overlay {
                Image("BrandedShortLinksMark")
                    .resizable()
                    .scaledToFit()
                    .frame(width: self.size * 0.75, height: self.size * 0.75);
            }
            .shadow(color: BrandPalette.lime.opacity(0.35), radius: 16, y: 6)
            .accessibilityHidden(true);
    }
}

///
/// Brand Bottom Bar Background.
///
/// Background for the pinned button area at the bottom of a screen: the
/// page color that fades in over the content above it, so scrolling content
/// and the brand glow never meet a hard edge.
///
/// - Since: 2.2.0
///
internal struct BrandBottomBarBackground: View {
    ///
    /// Brand Bottom Bar Background - Fade height.
    ///
    /// Height of the fade drawn above the button area.
    ///
    /// - Since: 2.2.0
    ///
    private static let fadeHeight: CGFloat = 40;

    ///
    /// Brand Bottom Bar Background - Body.
    ///
    /// A transparent-to-page-color fade above the area, then the page color
    /// behind the buttons themselves.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        VStack(spacing: 0) {
            LinearGradient(
                colors: [BrandSurfaces.pageBackground.opacity(0), BrandSurfaces.pageBackground.opacity(0.94)],
                startPoint: .top,
                endPoint: .bottom
            )
            .frame(height: BrandBottomBarBackground.fadeHeight);

            BrandSurfaces.pageBackground.opacity(0.94);
        }
        .padding(.top, -BrandBottomBarBackground.fadeHeight)
        .allowsHitTesting(false);
    }
}

///
/// Brand Glow Background.
///
/// Page background: the system background with a soft lime glow behind the
/// top of the screen.
///
/// - Since: 2.2.0
///
internal struct BrandGlowBackground: View {
    ///
    /// Brand Glow Background - Body.
    ///
    /// Layers a radial lime gradient near the top over the system background,
    /// sized to its whole circle so it fades out on every side instead of
    /// ending in a straight edge, and ignoring safe areas so it reaches the
    /// screen edges.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        GeometryReader { geometry in
            let glowRadius = max(geometry.size.width, 320) * 0.55;

            ZStack(alignment: .top) {
                BrandSurfaces.pageBackground;

                RadialGradient(
                    colors: [BrandPalette.lime.opacity(0.2), BrandPalette.lime.opacity(0)],
                    center: .center,
                    startRadius: 0,
                    endRadius: glowRadius
                )
                .frame(width: glowRadius * 2, height: glowRadius * 2)
                .offset(y: 140 - glowRadius);
            }
            .frame(width: geometry.size.width, height: geometry.size.height, alignment: .top)
            .clipped();
        }
        .ignoresSafeArea();
    }
}

///
/// Brand Surfaces.
///
/// System surface colors for the page and the cards on it, so both follow
/// light and dark mode on each platform.
///
/// - Since: 2.2.0
///
internal enum BrandSurfaces {
    ///
    /// Brand Surfaces - Page background.
    ///
    /// Background behind the whole screen.
    ///
    /// - Since: 2.2.0
    ///
    internal static var pageBackground: Color {
        #if os(iOS)
        return Color(uiColor: .systemGroupedBackground);
        #else
        return Color(nsColor: .windowBackgroundColor);
        #endif
    }

    ///
    /// Brand Surfaces - Card background.
    ///
    /// Background of the cards that hold fields and preview rows.
    ///
    /// - Since: 2.2.0
    ///
    internal static var cardBackground: Color {
        #if os(iOS)
        return Color(uiColor: .secondarySystemGroupedBackground);
        #else
        return Color(nsColor: .controlBackgroundColor);
        #endif
    }
}

///
/// Brand Primary Button Style.
///
/// Full-width lime capsule with dark ink text, used for the one main action
/// on each screen. Dims while disabled and presses in slightly.
///
/// - Since: 2.2.0
///
internal struct BrandPrimaryButtonStyle: ButtonStyle {
    ///
    /// Brand Primary Button Style - Is enabled.
    ///
    /// Whether the button can be pressed, read from the environment.
    ///
    /// - Since: 2.2.0
    ///
    @Environment(\.isEnabled) private var isEnabled: Bool;

    ///
    /// Brand Primary Button Style - Make body.
    ///
    /// Lays the label out at full width on the lime capsule.
    ///
    /// - Parameter configuration: Configuration.
    ///
    /// - Returns: The styled button.
    ///
    /// - Since: 2.2.0
    ///
    internal func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.headline)
            .foregroundStyle(BrandPalette.ink)
            .frame(maxWidth: .infinity, minHeight: 52)
            .background(Capsule().fill(BrandPalette.lime))
            .opacity(self.isEnabled ? 1 : 0.4)
            .scaleEffect(configuration.isPressed ? 0.98 : 1)
            .animation(.easeOut(duration: 0.12), value: configuration.isPressed)
            .contentShape(Capsule());
    }
}

///
/// Brand Tonal Button Style.
///
/// Full-width translucent lime capsule with lime text, used for the second
/// action on a screen.
///
/// - Since: 2.2.0
///
internal struct BrandTonalButtonStyle: ButtonStyle {
    ///
    /// Brand Tonal Button Style - Make body.
    ///
    /// Lays the label out at full width on the tonal capsule.
    ///
    /// - Parameter configuration: Configuration.
    ///
    /// - Returns: The styled button.
    ///
    /// - Since: 2.2.0
    ///
    internal func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.headline)
            .foregroundStyle(BrandPalette.accent)
            .frame(maxWidth: .infinity, minHeight: 48)
            .background(Capsule().fill(BrandPalette.tonalFill))
            .scaleEffect(configuration.isPressed ? 0.98 : 1)
            .animation(.easeOut(duration: 0.12), value: configuration.isPressed)
            .contentShape(Capsule());
    }
}

///
/// Brand Pill View.
///
/// Small tonal capsule with lime text, used for the step badge and the
/// HTTPS prefix.
///
/// - Since: 2.2.0
///
internal struct BrandPillView: View {
    ///
    /// Brand Pill View - Text.
    ///
    /// Words inside the pill.
    ///
    /// - Since: 2.2.0
    ///
    internal let text: LocalizedStringKey;

    ///
    /// Brand Pill View - Body.
    ///
    /// Pads the text inside the tonal capsule.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        Text(self.text)
            .font(.footnote.weight(.semibold))
            .foregroundStyle(BrandPalette.accent)
            .padding(.horizontal, 10)
            .padding(.vertical, 4)
            .background(Capsule().fill(BrandPalette.tonalFill));
    }
}

///
/// Brand Field Row.
///
/// One labeled field: a small symbol and label that stay visible above the
/// input, and an optional trailing accessory such as the show button.
///
/// - Since: 2.2.0
///
internal struct BrandFieldRow<Field: View, Accessory: View>: View {
    ///
    /// Brand Field Row - Title.
    ///
    /// Label shown above the input.
    ///
    /// - Since: 2.2.0
    ///
    internal let title: LocalizedStringKey;

    ///
    /// Brand Field Row - System image.
    ///
    /// SF Symbol drawn beside the label.
    ///
    /// - Since: 2.2.0
    ///
    internal let systemImage: String;

    ///
    /// Brand Field Row - Field.
    ///
    /// The text input.
    ///
    /// - Since: 2.2.0
    ///
    @ViewBuilder internal let field: () -> Field;

    ///
    /// Brand Field Row - Accessory.
    ///
    /// View on the trailing side of the input.
    ///
    /// - Since: 2.2.0
    ///
    @ViewBuilder internal let accessory: () -> Accessory;

    ///
    /// Brand Field Row - Body.
    ///
    /// Stacks the label row above the input and its accessory.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            Label(self.title, systemImage: self.systemImage)
                .font(.footnote.weight(.medium))
                .foregroundStyle(.secondary);

            HStack(spacing: 8) {
                self.field()
                    .textFieldStyle(.plain)
                    .font(.body);

                self.accessory();
            }
        }
        .padding(.vertical, 12);
    }
}

extension BrandFieldRow where Accessory == EmptyView {
    ///
    /// Brand Field Row - Constructor.
    ///
    /// Builds a field row without a trailing accessory.
    ///
    /// - Parameter title: Title.
    /// - Parameter systemImage: System image.
    /// - Parameter field: Field.
    ///
    /// - Since: 2.2.0
    ///
    internal init(title: LocalizedStringKey, systemImage: String, @ViewBuilder field: @escaping () -> Field) {
        self.title = title;
        self.systemImage = systemImage;
        self.field = field;
        self.accessory = {
            EmptyView();
        };
    }
}

///
/// Brand Card.
///
/// Rounded card on the page that holds field rows or preview rows, with
/// dividers between its rows.
///
/// - Since: 2.2.0
///
internal struct BrandCard<Content: View>: View {
    ///
    /// Brand Card - Content.
    ///
    /// Rows inside the card.
    ///
    /// - Since: 2.2.0
    ///
    @ViewBuilder internal let content: () -> Content;

    ///
    /// Brand Card - Body.
    ///
    /// Pads the rows on the card surface with large rounded corners.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            self.content();
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 4)
        .background(
            RoundedRectangle(cornerRadius: 20, style: .continuous)
                .fill(BrandSurfaces.cardBackground)
        );
    }
}
