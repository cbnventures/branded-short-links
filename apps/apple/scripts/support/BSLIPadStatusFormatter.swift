import Foundation;

///
/// BSL iPad Status Formatter.
///
/// Produces deterministic localized time and date text for the App Store
/// screenshot helper without changing the host or Simulator system clock.
///
/// - Since: 2.2.0
///
@main
internal enum BSLIPadStatusFormatter {
    ///
    /// BSL iPad Status Formatter - Main.
    ///
    /// Formats January 9, 2024 at 9:41 AM using the requested locale while
    /// retaining the Gregorian calendar date used throughout the catalog.
    ///
    /// - Since: 2.2.0
    ///
    internal static func main() {
        let arguments = CommandLine.arguments;
        let localeIdentifier = (arguments.count > 1) ? arguments[1] : "en-US";
        let locale = Locale(identifier: localeIdentifier);
        let timeZone = TimeZone(secondsFromGMT: 0)!;
        var calendar = Calendar(identifier: .gregorian);
        calendar.timeZone = timeZone;

        var components = DateComponents();
        components.calendar = calendar;
        components.timeZone = timeZone;
        components.year = 2024;
        components.month = 1;
        components.day = 9;
        components.hour = 9;
        components.minute = 41;

        guard let date = calendar.date(from: components) else {
            return;
        }

        let timeFormatter = DateFormatter();
        timeFormatter.locale = locale;
        timeFormatter.calendar = calendar;
        timeFormatter.timeZone = timeZone;
        timeFormatter.setLocalizedDateFormatFromTemplate("jm");

        let dateFormatter = DateFormatter();
        dateFormatter.locale = locale;
        dateFormatter.calendar = calendar;
        dateFormatter.timeZone = timeZone;
        let localizedDateFormat = DateFormatter.dateFormat(
            fromTemplate: "EEE MMM d",
            options: 0,
            locale: locale,
        )?.replacingOccurrences(of: ",", with: "");
        dateFormatter.dateFormat = localizedDateFormat;

        let timeText = timeFormatter.string(from: date);
        let dateText = dateFormatter.string(from: date);
        print("\(timeText)\t\(dateText)");
    }
}
