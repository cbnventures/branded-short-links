import AVFoundation;
import SwiftUI;
import VisionKit;

///
/// QR Code Scanner View.
///
/// Camera sheet behind Scan QR Code in Add Worker. It reads the QR code that
/// bsl access prints and hands its bsl link back; nothing is stored or sent.
///
/// - Since: 2.2.0
///
internal struct iOS_QRCodeScannerView: View {
    ///
    /// QR Code Scanner View - On scan.
    ///
    /// Runs once with the first bsl link the camera reads.
    ///
    /// - Since: 2.2.0
    ///
    internal let onScan: (AppLink) -> Void;

    ///
    /// QR Code Scanner View - Dismiss.
    ///
    /// Closes the sheet from Cancel. Swiping the sheet down closes it too.
    ///
    /// - Since: 2.2.0
    ///
    @Environment(\.dismiss) private var dismiss;

    ///
    /// QR Code Scanner View - Issue.
    ///
    /// Problem shown over the camera, such as a QR code that isn't a setup
    /// code or camera access that is turned off.
    ///
    /// - Since: 2.2.0
    ///
    @State private var issue: String? = nil;

    ///
    /// QR Code Scanner View - Can scan.
    ///
    /// Whether the device has a camera that can read QR codes and camera
    /// access isn't turned off or restricted. Scan QR Code is hidden when not.
    ///
    /// - Since: 2.2.0
    ///
    @MainActor
    internal static var canScan: Bool {
        guard DataScannerViewController.isSupported else {
            return false;
        }

        if DataScannerViewController.isAvailable {
            return true;
        }

        return AVCaptureDevice.authorizationStatus(for: .video) == .notDetermined;
    }

    ///
    /// QR Code Scanner View - Body.
    ///
    /// The live camera filling the sheet, with a hint or the current problem
    /// on a card at the bottom and Cancel in the navigation bar.
    ///
    /// - Since: 2.2.0
    ///
    internal var body: some View {
        NavigationStack {
            iOS_QRCodeScannerCamera(
                onPayload: { payload in
                    self.handle(payload);
                },
                onFailure: {
                    self.issue = "Camera access is off. Allow it in Settings, or type the details instead.";
                }
            )
            .ignoresSafeArea()
            .overlay(alignment: .bottom) {
                self.messageCard
                    .padding(.horizontal, 20)
                    .padding(.bottom, 24);
            }
            .navigationTitle("Scan QR Code")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") {
                        self.dismiss();
                    };
                }
            };
        }
        .tint(BrandPalette.accent);
    }

    ///
    /// QR Code Scanner View - Message card.
    ///
    /// Tells the person what to point the camera at, or shows the problem
    /// with a warning symbol so it never depends on color alone.
    ///
    /// - Since: 2.2.0
    ///
    private var messageCard: some View {
        Group {
            if let issue = self.issue {
                Label {
                    Text(verbatim: issue);
                } icon: {
                    Image(systemName: "exclamationmark.triangle.fill")
                        .foregroundStyle(.red);
                };
            } else {
                Label("Point the camera at the QR code from your Worker's app access setup.", systemImage: "qrcode");
            }
        }
        .font(.subheadline.weight(.medium))
        .padding(.horizontal, 16)
        .padding(.vertical, 12)
        .frame(maxWidth: 520)
        .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 16, style: .continuous));
    }

    ///
    /// QR Code Scanner View - Handle.
    ///
    /// Passes a bsl link on and closes the sheet, or explains that the code
    /// read isn't a Branded Short Links setup code and keeps scanning.
    ///
    /// - Parameter payload: Payload.
    ///
    /// - Since: 2.2.0
    ///
    private func handle(_ payload: String) {
        guard let appLink = AppLink.parse(text: payload) else {
            self.issue = "This QR code isn't a Branded Short Links setup code.";

            return;
        }

        self.onScan(appLink);
    }
}

///
/// QR Code Scanner Camera.
///
/// VisionKit's data scanner set to read QR codes only, wrapped for SwiftUI.
/// It starts when shown and reports each new code's text.
///
/// - Since: 2.2.0
///
private struct iOS_QRCodeScannerCamera: UIViewControllerRepresentable {
    ///
    /// QR Code Scanner Camera - On payload.
    ///
    /// Runs with the text of each newly read QR code.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let onPayload: (String) -> Void;

    ///
    /// QR Code Scanner Camera - On failure.
    ///
    /// Runs when scanning can't start, such as when camera access is off.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate let onFailure: () -> Void;

    ///
    /// QR Code Scanner Camera - Make coordinator.
    ///
    /// Creates the delegate that reads recognized codes.
    ///
    /// - Returns: The coordinator.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate func makeCoordinator() -> iOS_QRCodeScannerCoordinator {
        return iOS_QRCodeScannerCoordinator(onPayload: self.onPayload);
    }

    ///
    /// QR Code Scanner Camera - Make UI view controller.
    ///
    /// Builds a scanner for QR codes only, one at a time, with the system
    /// highlight around the code it found.
    ///
    /// - Parameter context: Context.
    ///
    /// - Returns: The scanner.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate func makeUIViewController(context: Context) -> DataScannerViewController {
        let dataScanner = DataScannerViewController(
            recognizedDataTypes: [
                .barcode(symbologies: [.qr]),
            ],
            qualityLevel: .balanced,
            recognizesMultipleItems: false,
            isHighFrameRateTrackingEnabled: false,
            isPinchToZoomEnabled: true,
            isGuidanceEnabled: true,
            isHighlightingEnabled: true
        );

        dataScanner.delegate = context.coordinator;

        return dataScanner;
    }

    ///
    /// QR Code Scanner Camera - Update UI view controller.
    ///
    /// Starts scanning once the scanner is on screen, reporting a failure
    /// when the camera can't be used.
    ///
    /// - Parameter dataScanner: Data scanner.
    /// - Parameter context: Context.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate func updateUIViewController(_ dataScanner: DataScannerViewController, context: Context) {
        guard !dataScanner.isScanning else {
            return;
        }

        do {
            try dataScanner.startScanning();
        } catch {
            self.onFailure();
        }
    }

    ///
    /// QR Code Scanner Camera - Dismantle UI view controller.
    ///
    /// Stops the camera when the sheet closes.
    ///
    /// - Parameter dataScanner: Data scanner.
    /// - Parameter coordinator: Coordinator.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate static func dismantleUIViewController(_ dataScanner: DataScannerViewController, coordinator: iOS_QRCodeScannerCoordinator) {
        dataScanner.stopScanning();
    }
}

///
/// QR Code Scanner Coordinator.
///
/// Data scanner delegate that passes on each new QR code's text once, so a
/// code held in view is not reported again and again.
///
/// - Since: 2.2.0
///
@MainActor
private final class iOS_QRCodeScannerCoordinator: NSObject, DataScannerViewControllerDelegate {
    ///
    /// QR Code Scanner Coordinator - On payload.
    ///
    /// Runs with the text of each newly read QR code.
    ///
    /// - Since: 2.2.0
    ///
    private let onPayload: (String) -> Void;

    ///
    /// QR Code Scanner Coordinator - Last payload.
    ///
    /// Text of the code reported last, skipped if it is read again.
    ///
    /// - Since: 2.2.0
    ///
    private var lastPayload: String? = nil;

    ///
    /// QR Code Scanner Coordinator - Constructor.
    ///
    /// Keeps the callback that receives each new code.
    ///
    /// - Parameter onPayload: On payload.
    ///
    /// - Since: 2.2.0
    ///
    fileprivate init(onPayload: @escaping (String) -> Void) {
        self.onPayload = onPayload;
    }

    ///
    /// QR Code Scanner Coordinator - Data scanner did add.
    ///
    /// Reports the text of the first QR code among the newly recognized
    /// items.
    ///
    /// - Parameter dataScanner: Data scanner.
    /// - Parameter addedItems: Added items.
    /// - Parameter allItems: All items.
    ///
    /// - Since: 2.2.0
    ///
    internal func dataScanner(_ dataScanner: DataScannerViewController, didAdd addedItems: [RecognizedItem], allItems: [RecognizedItem]) {
        for addedItem in addedItems {
            switch addedItem {
                case .barcode(let barcode): do {
                    guard let payload = barcode.payloadStringValue, payload != self.lastPayload else {
                        continue;
                    }

                    self.lastPayload = payload;

                    self.onPayload(payload);

                    return;
                }

                default: do {
                    continue;
                }
            }
        }
    }
}
