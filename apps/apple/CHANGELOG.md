# branded-short-links-app-apple

## 2.3.3 (32) - 2027-01-02

### FIXED
- Open the Unlock sheet when pressing Command-N on macOS before editing is unlocked.

## 2.3.2 (30) - 2027-01-01

No changes.

## 2.3.1 (29) - 2026-12-26

### UPDATED
- Privacy Policy and Terms of Use links.

## 2.3.0 (24) - 2026-12-23

### UPDATED
- Nova 0.70.1.
- The Demo Worker card says in one line that sample links stay on this device and changes reset when you exit the demo.

### FIXED
- The Copy button keeps the same size when it reads Copied.

### ADDED
- The link page shows a Clicks chart for the last 7, 30 or 90 days on Workers in Database mode. Tap or drag on it, or hover on Mac, to see one day's clicks.
- Create, edit and delete links, trackers and access tokens in the app on Workers in Database mode.
- Full App Access, a one-time in-app purchase that unlocks editing on all your Workers. Viewing links, the CLI and the demo stay free.
- Workers in Config mode explain that editing needs Database mode and show the terminal command to turn it on.
- The links list warns when Cloudflare's security rules block a request before it reaches the Worker.
- Tapping a Worker in Settings opens its details instead of switching to it.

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
