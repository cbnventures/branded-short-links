import CoreImage;
import CoreImage.CIFilterBuiltins;
import SwiftUI;

///
/// QR Code View.
///
/// A crisp QR code for a piece of text, drawn on the device.
///
/// - Since: UNRELEASED
///
internal struct QRCodeView: View {
    ///
    /// QR Code View - Text.
    ///
    /// What the code holds.
    ///
    /// - Since: UNRELEASED
    ///
    internal let text: String;

    ///
    /// QR Code View - Body.
    ///
    /// The code on white with a quiet zone, scaled without smoothing.
    ///
    /// - Since: UNRELEASED
    ///
    internal var body: some View {
        if let cgImage = QRCodeView.makeImage(self.text) {
            Image(decorative: cgImage, scale: 1)
                .interpolation(.none)
                .resizable()
                .scaledToFit()
                .padding(12)
                .background(
                    RoundedRectangle(cornerRadius: 12, style: .continuous)
                        .fill(Color.white)
                )
                .overlay(
                    RoundedRectangle(cornerRadius: 12, style: .continuous)
                        .strokeBorder(Color.primary.opacity(0.08), lineWidth: 1)
                );
        } else {
            Image(systemName: "qrcode")
                .resizable()
                .scaledToFit()
                .foregroundStyle(.secondary);
        }
    }

    ///
    /// QR Code View - Make image.
    ///
    /// Encodes the text with medium error correction.
    ///
    /// - Parameter text: Text.
    ///
    /// - Returns: The QR code image, or nil when it can't be made.
    ///
    /// - Since: UNRELEASED
    ///
    internal static func makeImage(_ text: String) -> CGImage? {
        let qrCodeFilter = CIFilter.qrCodeGenerator();

        qrCodeFilter.message = Data(text.utf8);
        qrCodeFilter.correctionLevel = "M";

        guard let outputImage = qrCodeFilter.outputImage else {
            return nil;
        }

        return CIContext().createCGImage(outputImage, from: outputImage.extent);
    }
}
