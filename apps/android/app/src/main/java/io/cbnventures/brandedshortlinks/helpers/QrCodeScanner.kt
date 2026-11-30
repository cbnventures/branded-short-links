package io.cbnventures.brandedshortlinks.helpers

import android.content.Context
import com.google.android.gms.common.ConnectionResult
import com.google.android.gms.common.GoogleApiAvailability
import com.google.mlkit.vision.barcode.common.Barcode
import com.google.mlkit.vision.codescanner.GmsBarcodeScannerOptions
import com.google.mlkit.vision.codescanner.GmsBarcodeScanning

/**
 * QR Code Scanner.
 *
 * Wraps Google's code scanner from Google Play services, which shows its own
 * camera screen, so the app reads setup QR codes without a camera permission.
 *
 * @since 2.2.0
 */
public object QrCodeScanner {
    /**
     * QR Code Scanner - Can Scan.
     *
     * Whether Google Play services is on the device, which the scanner needs.
     * Scan QR Code is hidden when it isn't.
     *
     * @param context - Context.
     *
     * @return Boolean
     *
     * @since 2.2.0
     */
    public fun canScan(context: Context): Boolean {
        val availability = GoogleApiAvailability.getInstance().isGooglePlayServicesAvailable(context)

        return availability == ConnectionResult.SUCCESS
    }

    /**
     * QR Code Scanner - Scan.
     *
     * Opens the scanner for QR codes only and passes on the text of the code
     * it reads. Cancelling, or a scanner that can't start, passes nothing.
     *
     * @param context - Context.
     * @param onScanned - On scanned.
     *
     * @since 2.2.0
     */
    public fun scan(context: Context, onScanned: (String) -> Unit) {
        val options = GmsBarcodeScannerOptions.Builder()
            .setBarcodeFormats(Barcode.FORMAT_QR_CODE)
            .build()
        val scanner = GmsBarcodeScanning.getClient(context, options)

        scanner.startScan().addOnSuccessListener { barcode ->
            val rawValue = barcode.rawValue

            if (rawValue != null) {
                onScanned(rawValue)
            }
        }
    }
}
