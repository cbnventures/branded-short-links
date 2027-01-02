# branded-short-links-app-android

## 2.3.3 (32) - 2027-01-02

### FIXED
- Cap HTTP response reads at 10 MiB to prevent unbounded memory use on large or chunked responses.
- Preserve stored Worker credentials in Android Keystore when a transient Keystore or I/O error occurs.

## 2.3.2 (30) - 2027-01-01

No changes.

## 2.3.1 (29) - 2026-12-26

### UPDATED
- Edit links, trackers and access tokens in smaller windows on tablets.
- Privacy Policy and Terms of Use links.
- Switch Workers from a menu next to the current Worker's name.

### ADDED
- Browse Settings and see the selected section side by side on larger screens.
- On tablets, hide the links list to give link details more room, then bring it back whenever you need it.

## 2.3.0 (24) - 2026-12-23

### UPDATED
- Android Gradle Plugin 9.1.1, Gradle 9.3.1 and compile SDK 37.
- Nova 0.70.1.
- In light mode, cards are white on a light grey background, like the Apple app.
- The Appearance check mark uses the brand lime colour.
- Settings shows the Mode and Links values in the regular font.
- The Demo Worker card says in one line that sample links stay on this device and changes reset when you exit the demo.

### FIXED
- Long shortcodes on the link page end with "…" instead of being cut off mid-word.
- The welcome screen shows 302 and 307 badges in orange, like the links list.

### ADDED
- The links list warns when Cloudflare's security rules block the session check before it reaches the Worker, like the Apple app does.
- The link page shows a Clicks chart for the last 7, 30 or 90 days on Workers in Database mode, after the short link card and with the key changed card on top, like the Apple app does. Tap or drag on the chart to see one day's clicks.
- Create, edit and delete links, trackers and access tokens in the app on Workers in Database mode.
- Full App Access, a one-time in-app purchase that unlocks editing on all your Workers. Viewing links, the CLI and the demo stay free.
- Workers in Config mode explain that editing needs Database mode and show the terminal command to turn it on.
- Tapping a Worker in Settings opens its details instead of switching to it.

## 2.2.3 (13) - 2026-12-06

### FIXED
- Searching links now matches full short URLs in addition to shortcodes and destinations.

## 2.2.2 (12) - 2026-12-01

### FIXED
- Remove Worker on the Couldn't Load Links screen asks for confirmation before removing the Worker, like Settings.
- Add Worker closes once the Worker is added, even when the device is rotated, folded or resized while the Worker is being checked.
- Add Worker opened from Settings comes back on Step 1 instead of the Welcome screen after Android closes the app in the background.
- Scanning a `bsl://demo` code in Add Worker opened from Settings closes Add Worker and shows the demo.

## 2.2.1 (11) - 2026-11-30

No changes.

## 2.2.0 (10) - 2026-11-30

### ADDED
- The Branded Short Links app, with a searchable list of a Worker's short links, link details that explain each redirect type, and copy, share and open actions for short links and destinations.
- Worker setup from a Welcome screen in two steps (Worker URL, then username and access key), from a `bsl://add-worker` link, or from Scan QR Code, which uses Google Play services and needs no camera permission, plus a `bsl://demo` link and an offline demo with sample links.
- Multiple Workers with a switcher, access keys kept in the Android Keystore, and removing a Worker deletes its key.
- Settings with Workers, Appearance (System, Light or Dark), documentation, Terms of Use, Privacy Policy, open source licenses, and the app version.
- BSL branding with its own colors and launcher icons, and "BSL" as the home screen name.

## 2.1.1 (1) - 2026-10-18

### ADDED
- The initial native Android application workspace with Compose source, tests, and Gradle configuration.
