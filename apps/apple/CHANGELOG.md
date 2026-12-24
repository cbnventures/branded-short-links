# branded-short-links-app-apple

## 2.3.0 (21) - 2026-12-23

### ADDED
- The Clicks chart shows the total at the top right, fewer date labels counting back from today, and whole-number ticks, and tapping or dragging on it (or hovering on Mac) shows one day's clicks.

## 2.2.3 (13) - 2026-12-06

### FIXED
- Searching links now matches full short URLs in addition to shortcodes and destinations.

### ADDED
- Search Links (⌘F) and Worker switching (⌘1 to ⌘9) keyboard shortcuts on Mac, matching iPad.

## 2.2.2 (12) - 2026-12-01

### UPDATED
- Nova 0.56.0, which keeps AI agent folders such as `.claude` out of the XcodeGen source folders.

### FIXED
- Remove Worker on the Couldn't Load Links screen asks for confirmation before removing the Worker, like Settings.

## 2.2.1 (11) - 2026-11-30

No changes.

## 2.2.0 (10) - 2026-11-30

### ADDED
- Native iPhone, iPad and Mac clients for Branded Short Links Workers, with "BSL" as the iPhone and iPad home screen name, that keep multiple Workers in Keychain and sync them across devices through iCloud Keychain.
- Searchable link browsing, details, copy and share controls, pull-to-refresh, and an offline demo, with a two-column layout and a Worker switcher on iPad.
- Worker setup from a `bsl://add-worker` link opened by Scan QR Code or the Camera app (iPhone and iPad) or by Paste Link (Mac), and a `bsl://demo` link that opens the offline demo.
- Platform-specific Worker management and settings, including Appearance (System, Light or Dark) and nine alternate iOS app icon themes.
- Keyboard shortcuts and menu commands on iPad and Mac.

## 2.1.1 (1) - 2026-10-18

### ADDED
- The initial native Apple application workspace with SwiftUI source, tests, and generated project configuration.
