#!/usr/bin/env bash
set -euo pipefail

# =====================================
# iOS App Store Screenshot Capture
# =====================================
#
# Builds the Debug app once and captures six deterministic screenshot scenes
# directly with simctl. No XCUITest session, taps, or gesture timing is
# involved. Each scene launches the app with "-ScreenshotScene <name>",
# which only Debug builds read; it seeds three fake Workers and the demo
# sample links in memory, with no network, Keychain, or saved preferences.
# Raw screenshots are saved to the repository's
# assets/app-store-connect/apple/raw-screenshots/ios/<locale>/<device>/,
# where they wait for Sketch to turn them into the App Store screenshots.
#
# The status bar is overridden to 9:41 with full Wi-Fi, cellular, and
# battery, and the Simulator is switched to Dark appearance; both are put
# back, and a Simulator this script booted is shut down, when it ends.
#
# iPad captures compile and inject the screenshot-only helper in
# scripts/support into Simulator SpringBoard so the status bar shows 9:41 and
# the fixed January 9 date without changing either the host or Simulator
# system clock. The helper is never linked into Branded Short Links. iPad
# captures also switch the Simulator to Full Screen Apps, so the status bar
# carries no app name and the window has no resize grip.
#
# Usage:
#   ./apps/apple/scripts/xcode-screenshots-ios.sh
#   ./apps/apple/scripts/xcode-screenshots-ios.sh --devices "iPhone 18 Pro Max"
#   ./apps/apple/scripts/xcode-screenshots-ios.sh --scenes "links settings"
#   ./apps/apple/scripts/xcode-screenshots-ios.sh --skip-build
#
# Output: assets/app-store-connect/apple/raw-screenshots/ios/en-US/iphone/01-links.png
#         (and iphone-duo/01-links.png when an iPhone Duo is captured)

# ============================
# Configuration
# ============================
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APPLE_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
REPO_DIR="$(cd "${APPLE_DIR}/../.." && pwd)"

SCHEME="Apple"
PROJECT="${APPLE_DIR}/Apple.xcodeproj"
DERIVED_DATA="${APPLE_DIR}/build/DerivedData-Screenshots-iOS"
BUNDLE_ID="io.cbnventures.brandedshortlinks"
APP_BUNDLE="${DERIVED_DATA}/Build/Products/Debug-iphonesimulator/Branded Short Links.app"
OUTPUT_DIR="${REPO_DIR}/assets/app-store-connect/apple/raw-screenshots"
PLATFORM_DIR="ios"
LOCALE="en-US"

STATUS_BAR_TIME="9:41"
IPAD_STATUS_DATE_SOURCE="${SCRIPT_DIR}/support/BSLIPadStatusDate.m"
IPAD_STATUS_FORMATTER_SOURCE="${SCRIPT_DIR}/support/BSLIPadStatusFormatter.swift"
IPAD_STATUS_DATE_BUILD_DIR="${TMPDIR:-/tmp}/bsl-ipad-status-date"
IPAD_STATUS_DATE_DYLIB="${IPAD_STATUS_DATE_BUILD_DIR}/libBSLIPadStatusDate.dylib"
IPAD_STATUS_FORMATTER_BINARY="${IPAD_STATUS_DATE_BUILD_DIR}/BSLIPadStatusFormatter"
IPAD_STATUS_MODULE_CACHE_DIR="${IPAD_STATUS_DATE_BUILD_DIR}/module-cache"
IPAD_STATUS_DATE_SETTLE_SECONDS=40
FIRST_LAUNCH_SETTLE_SECONDS=8
CAPTURE_SETTLE_SECONDS=4
SHEET_CAPTURE_SETTLE_SECONDS=6
CAPTURE_RETRY_SECONDS=2
CAPTURE_MIN_BYTES=90000
CAPTURE_MAX_ATTEMPTS=6

DEFAULT_CAPTURES=(
  "01_Links:links"
  "02_LinkDetail:linkDetail"
  "03_Search:search"
  "04_Workers:workers"
  "05_Welcome:welcome"
  "06_Settings:settings"
)

DEFAULT_DEVICES=(
  "iPhone 18 Pro Max"
)

SKIP_BUILD=0
ACTIVE_DEVICE=""
ACTIVE_DEVICE_WAS_BOOTED=0
ACTIVE_ORIGINAL_APPEARANCE=""
ACTIVE_MULTITASKING_CHANGED=0
ACTIVE_ORIGINAL_MULTITASKING=""

# ============================
# Helpers
# ============================
die() {
  echo "error: $*" >&2
  exit 1
}

show_help() {
  cat <<HELP
iOS App Store Screenshot Capture

Usage: ${0##*/} [options]

Options:
  -d, --devices "Dev1,Dev2"     Comma-separated simulator names.
                                Default: ${DEFAULT_DEVICES[*]}.
  -c, --scenes "name1 name2"    Space-separated scenes to capture.
                                Default: all 6 captures.
  -o, --output PATH             Output directory.
                                Default: ${OUTPUT_DIR}.
      --skip-build              Use the existing Debug build.
  -h, --help                    Show this help and exit.

Default captures (ordered):
$(for entry in "${DEFAULT_CAPTURES[@]}"; do
  echo "  ${entry%%:*} (scene: ${entry##*:})"
done)
HELP
}

format_duration() {
  local secs="$1"

  if [ "${secs}" -ge 60 ]; then
    printf "%dm%02ds" $((secs / 60)) $((secs % 60))
  else
    printf "%ds" "${secs}"
  fi
}

# Raw capture file name in the App Store Connect layout: "02_LinkDetail"
# becomes "02-link-detail.png".
raw_file_name() {
  local capture_name="$1"
  local position="${capture_name%%_*}"
  local title="${capture_name#*_}"
  local slug

  slug="$(printf '%s' "${title}" | sed -E 's/([A-Z]+)([A-Z][a-z])/\1-\2/g; s/([a-z0-9])([A-Z])/\1-\2/g' | tr '[:upper:]' '[:lower:]')"

  echo "${position}-${slug}.png"
}

device_prefix_for() {
  local device="$1"

  case "${device}" in
    *iPhone*Duo*)
      echo "iphone-duo"
      ;;

    *iPhone*)
      echo "iphone"
      ;;

    *iPad*)
      echo "ipad"
      ;;

    *)
      echo "device"
      ;;
  esac
}

build_ipad_status_bar_date_helper() {
  local sdk_path

  [[ -f "${IPAD_STATUS_DATE_SOURCE}" ]] || die "iPad status-date helper not found at ${IPAD_STATUS_DATE_SOURCE}"
  [[ -f "${IPAD_STATUS_FORMATTER_SOURCE}" ]] || die "iPad status formatter not found at ${IPAD_STATUS_FORMATTER_SOURCE}"

  mkdir -p "${IPAD_STATUS_DATE_BUILD_DIR}"

  sdk_path="$(xcrun --sdk iphonesimulator --show-sdk-path)"

  xcrun clang \
    -dynamiclib \
    -arch arm64 \
    -arch x86_64 \
    -mios-simulator-version-min=17.0 \
    -isysroot "${sdk_path}" \
    -framework UIKit \
    -framework Foundation \
    "${IPAD_STATUS_DATE_SOURCE}" \
    -o "${IPAD_STATUS_DATE_DYLIB}"

  xcrun swiftc \
    -parse-as-library \
    -module-cache-path "${IPAD_STATUS_MODULE_CACHE_DIR}" \
    "${IPAD_STATUS_FORMATTER_SOURCE}" \
    -o "${IPAD_STATUS_FORMATTER_BINARY}"
}

# iPadOS defaults the Simulator to Windowed Apps, which adds the app name
# after the status-bar date and a resize grip at the bottom-right corner.
# Switching SpringBoard to Full Screen Apps removes both; it takes effect on
# the next SpringBoard restart.
force_full_screen_apps() {
  local device="$1"

  ACTIVE_ORIGINAL_MULTITASKING="$(xcrun simctl spawn "${device}" defaults read com.apple.springboard SBMedusaMultitaskingEnabled 2>/dev/null || true)"
  ACTIVE_MULTITASKING_CHANGED=1

  xcrun simctl spawn "${device}" defaults write com.apple.springboard SBMedusaMultitaskingEnabled -bool false
}

restore_multitasking_mode() {
  local device="$1"

  if [[ "${ACTIVE_ORIGINAL_MULTITASKING}" == "1" ]]; then
    xcrun simctl spawn "${device}" defaults write com.apple.springboard SBMedusaMultitaskingEnabled -bool true || true
  elif [[ "${ACTIVE_ORIGINAL_MULTITASKING}" == "0" ]]; then
    xcrun simctl spawn "${device}" defaults write com.apple.springboard SBMedusaMultitaskingEnabled -bool false || true
  else
    xcrun simctl spawn "${device}" defaults delete com.apple.springboard SBMedusaMultitaskingEnabled >/dev/null 2>&1 || true
  fi

  # A Simulator that stays booted restarts SpringBoard so the restored mode
  # applies and the injected status-bar helper is dropped.
  if [[ "${ACTIVE_DEVICE_WAS_BOOTED}" -eq 1 ]]; then
    xcrun simctl spawn "${device}" launchctl kickstart -k user/foreground/com.apple.SpringBoard || true
  fi

  ACTIVE_MULTITASKING_CHANGED=0
  ACTIVE_ORIGINAL_MULTITASKING=""
}

prepare_ipad_status_bar_date() {
  local device="$1"
  local locale_identifier="$2"
  local status_text
  local time_text
  local date_text

  status_text="$("${IPAD_STATUS_FORMATTER_BINARY}" "${locale_identifier}")"
  time_text="${status_text%%$'\t'*}"
  date_text="${status_text#*$'\t'}"

  xcrun simctl spawn "${device}" launchctl debug \
    user/foreground/com.apple.SpringBoard \
    --environment \
    DYLD_INSERT_LIBRARIES="${IPAD_STATUS_DATE_DYLIB}" \
    BSL_STATUS_BAR_TIME="${time_text}" \
    BSL_STATUS_BAR_DATE="${date_text}"

  xcrun simctl spawn "${device}" launchctl kickstart -k \
    user/foreground/com.apple.SpringBoard

  echo "  Applying fixed iPad status bar (${locale_identifier})..."

  sleep "${IPAD_STATUS_DATE_SETTLE_SECONDS}"
}

restore_device() {
  local device="$1"

  if [ -n "${ACTIVE_ORIGINAL_APPEARANCE}" ]; then
    xcrun simctl ui "${device}" appearance "${ACTIVE_ORIGINAL_APPEARANCE}" || true
    ACTIVE_ORIGINAL_APPEARANCE=""
  fi

  xcrun simctl status_bar "${device}" clear || true
  xcrun simctl terminate "${device}" "${BUNDLE_ID}" >/dev/null 2>&1 || true

  if [[ "${ACTIVE_MULTITASKING_CHANGED}" -eq 1 ]]; then
    restore_multitasking_mode "${device}"
  fi

  if [ "${ACTIVE_DEVICE_WAS_BOOTED}" -eq 0 ]; then
    xcrun simctl shutdown "${device}" >/dev/null 2>&1 || true
  fi

  ACTIVE_DEVICE=""
}

cleanup() {
  local exit_status=$?

  trap - EXIT

  if [ -n "${ACTIVE_DEVICE}" ]; then
    echo "Restoring Simulator..." >&2
    set +e
    restore_device "${ACTIVE_DEVICE}"
    set -e
  fi

  exit "${exit_status}"
}

trap cleanup EXIT

prepare_device() {
  local device="$1"
  local device_state

  device_state="$(xcrun simctl list devices | grep -F "${device} (" | head -1)"

  if [[ "${device_state}" == *"(Booted)"* ]]; then
    ACTIVE_DEVICE_WAS_BOOTED=1
  else
    ACTIVE_DEVICE_WAS_BOOTED=0
  fi

  ACTIVE_DEVICE="${device}"

  xcrun simctl boot "${device}" >/dev/null 2>&1 || true
  xcrun simctl bootstatus "${device}" -b >/dev/null

  ACTIVE_ORIGINAL_APPEARANCE="$(xcrun simctl ui "${device}" appearance)"

  xcrun simctl ui "${device}" appearance dark

  xcrun simctl status_bar "${device}" clear

  # iPad uses the SpringBoard helper for time, date, signal, and battery,
  # since "simctl status_bar" cannot set the iPad date.
  if [[ "$(device_prefix_for "${device}")" == "ipad" ]]; then
    build_ipad_status_bar_date_helper
    force_full_screen_apps "${device}"
    prepare_ipad_status_bar_date "${device}" "${LOCALE}"
  else
    xcrun simctl status_bar "${device}" override \
      --time "${STATUS_BAR_TIME}" \
      --dataNetwork wifi \
      --wifiMode active \
      --wifiBars 3 \
      --cellularMode active \
      --cellularBars 4 \
      --operatorName "" \
      --batteryState discharging \
      --batteryLevel 100
  fi

  xcrun simctl uninstall "${device}" "${BUNDLE_ID}" >/dev/null 2>&1 || true
  xcrun simctl install "${device}" "${APP_BUNDLE}"
}

launch_scene() {
  local device="$1"
  local scene="$2"

  xcrun simctl terminate "${device}" "${BUNDLE_ID}" >/dev/null 2>&1 || true
  sleep 1

  xcrun simctl launch \
    "${device}" \
    "${BUNDLE_ID}" \
    -ScreenshotScene "${scene}" \
    -app_appearance.preferred_scheme Dark \
    -AppleLanguages "(en)" \
    -AppleLocale "en_US" \
    >/dev/null 2>&1 || die "launch failed for scene ${scene} on ${device}"
}

capture_when_ready() {
  local device="$1"
  local device_prefix="$2"
  local output_path="$3"
  local scene="$4"
  local settle_seconds="$5"
  local attempt
  local image_bytes
  local screenshot_arguments=()

  # iPhone Duo shows CoreSimulator both its folded outer display and its
  # unfolded inner display. Always name the outer display so the capture
  # is the folded portrait screen.
  if [ "${device_prefix}" = "iphone-duo" ]; then
    screenshot_arguments=(--display primary)
  fi

  for ((attempt = 1; attempt <= CAPTURE_MAX_ATTEMPTS; attempt++)); do
    launch_scene "${device}" "${scene}"

    sleep "${settle_seconds}"

    xcrun simctl io "${device}" screenshot \
      ${screenshot_arguments[@]+"${screenshot_arguments[@]}"} \
      "${output_path}" \
      >/dev/null 2>&1 \
      || die "screenshot failed on ${device}"

    image_bytes="$(stat -f '%z' "${output_path}")"

    if [ "${image_bytes}" -ge "${CAPTURE_MIN_BYTES}" ]; then
      return 0
    fi

    if [ "${attempt}" -lt "${CAPTURE_MAX_ATTEMPTS}" ]; then
      echo "    Relaunching blank capture (${image_bytes} bytes, attempt ${attempt}/${CAPTURE_MAX_ATTEMPTS})..."
      sleep "${CAPTURE_RETRY_SECONDS}"
    fi
  done

  die "captured frame stayed below ${CAPTURE_MIN_BYTES} bytes on ${device}: ${output_path}"
}

capture_device() {
  local device="$1"
  local device_prefix
  local device_dir
  local entry
  local capture_name
  local scene
  local output_path
  local settle_seconds

  device_prefix="$(device_prefix_for "${device}")"
  device_dir="${OUTPUT_DIR}/${PLATFORM_DIR}/${LOCALE}/${device_prefix}"

  mkdir -p "${device_dir}"

  if [ "${#CAPTURES[@]}" -eq "${#DEFAULT_CAPTURES[@]}" ]; then
    find "${device_dir}" -maxdepth 1 -type f -name "*.png" -delete
  fi

  prepare_device "${device}"

  # Warm up once so the first real capture does not include a cold start.
  launch_scene "${device}" "welcome"
  sleep "${FIRST_LAUNCH_SETTLE_SECONDS}"

  for entry in "${CAPTURES[@]}"; do
    capture_name="${entry%%:*}"
    scene="${entry##*:}"
    output_path="${device_dir}/$(raw_file_name "${capture_name}")"
    settle_seconds="${CAPTURE_SETTLE_SECONDS}"

    case "${scene}" in
      "workers"|"settings")
        settle_seconds="${SHEET_CAPTURE_SETTLE_SECONDS}"
        ;;

      *)
        ;;
    esac

    rm -f "${output_path}"

    echo "  -> ${capture_name} (scene: ${scene})"

    capture_when_ready "${device}" "${device_prefix}" "${output_path}" "${scene}" "${settle_seconds}"
  done

  restore_device "${device}"
}

# ============================
# Main
# ============================
main() {
  local requested_scenes=()
  local requested_scene
  local entry
  local matched
  local device
  local device_dir
  local build_start
  local script_start
  local screenshot_count
  local failed=0

  DEVICES=("${DEFAULT_DEVICES[@]}")
  CAPTURES=("${DEFAULT_CAPTURES[@]}")

  while [[ $# -gt 0 ]]; do
    case "$1" in
      -d|--devices)
        shift
        [[ $# -gt 0 ]] || die "--devices requires a value"
        IFS=',' read -r -a DEVICES <<<"$1"
        shift
        ;;

      -c|--scenes)
        shift
        [[ $# -gt 0 ]] || die "--scenes requires a value"
        read -r -a requested_scenes <<<"$1"
        shift
        CAPTURES=()

        for requested_scene in "${requested_scenes[@]}"; do
          matched=""

          for entry in "${DEFAULT_CAPTURES[@]}"; do
            if [[ "${entry##*:}" == "${requested_scene}" ]]; then
              CAPTURES+=("${entry}")
              matched=1
              break
            fi
          done

          [[ -n "${matched}" ]] || die "unknown scene '${requested_scene}'"
        done
        ;;

      -o|--output)
        shift
        [[ $# -gt 0 ]] || die "--output requires a value"
        OUTPUT_DIR="$1"
        shift
        ;;

      --skip-build)
        SKIP_BUILD=1
        shift
        ;;

      -h|--help)
        show_help
        exit 0
        ;;

      *)
        die "unknown option: $1"
        ;;
    esac
  done

  for device in "${DEVICES[@]}"; do
    if ! xcrun simctl list devices available 2>/dev/null | grep -Fq "${device} ("; then
      die "simulator not found: ${device}. Create one in Xcode with an iOS runtime that supports it"
    fi
  done

  [ -d "${PROJECT}" ] || die "project not found at ${PROJECT}; run \"node ./scripts/run-apple.mjs generate\" first"

  # Build the Debug app once; Release builds have no screenshot scenes.
  if [ "${SKIP_BUILD}" -eq 0 ]; then
    echo "Building Branded Short Links for deterministic iOS screenshots..."
    build_start="$(date +%s)"

    xcodebuild build \
      -scheme "${SCHEME}" \
      -project "${PROJECT}" \
      -configuration Debug \
      -destination "generic/platform=iOS Simulator" \
      -derivedDataPath "${DERIVED_DATA}" \
      -quiet \
      CODE_SIGNING_ALLOWED=NO \
      || die "xcodebuild build failed"

    echo "Build complete in $(format_duration "$(( $(date +%s) - build_start ))")."
  fi

  [ -d "${APP_BUNDLE}" ] || die "expected simulator app at ${APP_BUNDLE}"

  echo "Using:       ${APP_BUNDLE}"
  echo "Devices:     ${DEVICES[*]}"
  echo "Screenshots: ${#CAPTURES[@]} per device"
  echo "Output:      ${OUTPUT_DIR}"
  echo ""

  script_start="$(date +%s)"

  for device in "${DEVICES[@]}"; do
    echo "=== ${device} ==="

    capture_device "${device}"

    device_dir="${OUTPUT_DIR}/${PLATFORM_DIR}/${LOCALE}/$(device_prefix_for "${device}")"
    screenshot_count=0

    for entry in "${CAPTURES[@]}"; do
      if [ -s "${device_dir}/$(raw_file_name "${entry%%:*}")" ]; then
        screenshot_count=$((screenshot_count + 1))
      fi
    done

    if [ "${screenshot_count}" -ne "${#CAPTURES[@]}" ]; then
      failed=$((failed + 1))
      echo "  ${device}: expected ${#CAPTURES[@]}, found ${screenshot_count}" >&2
    else
      echo "  ${device}: ${screenshot_count} screenshot(s) in ${device_dir}"
    fi
  done

  echo ""
  echo "Done in $(format_duration "$(( $(date +%s) - script_start ))")."

  if [ "${failed}" -gt 0 ]; then
    die "${failed} device(s) had an incomplete screenshot set"
  fi
}

main "$@"
