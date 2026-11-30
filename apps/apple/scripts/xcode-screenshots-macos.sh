#!/usr/bin/env bash
set -euo pipefail

# ====================================
# macOS App Store Screenshot Capture
# ====================================
#
# Builds Branded Short Links once, then launches that exact Debug executable
# with each of the six App Store screenshot scenes. A DEBUG-only hook inside
# the app ("MacOS_ScreenshotCapture.swift") captures its own window and
# writes the PNG to a file descriptor this script hands it, so the script
# picks the destination.
#
# Each scene seeds three fake Workers and the demo sample links in memory,
# with no network, Keychain, or saved preferences. Release builds do not
# contain the scenes.
#
# This does not photograph the desktop or drive
# "/Applications/Branded Short Links.app", and needs no Screen Recording or
# Accessibility access. Every capture includes the native title bar,
# traffic lights, rounded corners, and system window shadow. Captures use
# the Dark appearance through a launch argument, without changing the
# saved setting or the host Mac's appearance.
#
# App Store captures (en-US):
#   01_Links       - main window with the go.example.com links
#   02_LinkDetail  - main window with "/github" (301) selected
#   03_Search      - main window filtered by "git"
#   04_Workers     - main window with the Worker menu open
#   05_Welcome     - first-run welcome screen
#   06_Settings    - Settings window on the Workers pane
#
# Usage:
#   ./apps/apple/scripts/xcode-screenshots-macos.sh
#   ./apps/apple/scripts/xcode-screenshots-macos.sh --scenes "links settings"
#   ./apps/apple/scripts/xcode-screenshots-macos.sh --skip-build
#
# Output: assets/app-store-connect/apple/raw-screenshots/macos/en-US/mac/01-links.png
#         at the repository root, where the raw captures wait for Sketch to
#         turn them into the official App Store screenshots.

# ============================
# Configuration
# ============================
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APPLE_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
REPO_DIR="$(cd "${APPLE_DIR}/../.." && pwd)"

SCHEME="Apple"
PROJECT="${APPLE_DIR}/Apple.xcodeproj"
DERIVED_DATA="${APPLE_DIR}/build/DerivedData-Screenshots-MacOS"
APP_PATH="${DERIVED_DATA}/Build/Products/Debug/Branded Short Links.app"
APP_EXECUTABLE="${APP_PATH}/Contents/MacOS/Branded Short Links"
OUTPUT_DIR="${REPO_DIR}/assets/app-store-connect/apple/raw-screenshots"
PLATFORM_DIR="macos"
LOCALE="en-US"
DEVICE_DIR="mac"

CAPTURE_TIMEOUT_TICKS=120
CAPTURE_TICK_SECONDS=0.25

DEFAULT_CAPTURES=(
  "01_Links:links"
  "02_LinkDetail:linkDetail"
  "03_Search:search"
  "04_Workers:workers"
  "05_Welcome:welcome"
  "06_Settings:settings"
)

SKIP_BUILD=0
ACTIVE_CAPTURE_PID=""
RUN_TEMP_DIR=""

# ============================
# Helpers
# ============================
die() {
  echo "error: $*" >&2
  exit 1
}

show_help() {
  cat <<HELP
macOS App Store Screenshot Capture

Usage: ${0##*/} [options]

Options:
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

stop_active_capture() {
  if [ -n "${ACTIVE_CAPTURE_PID}" ] && kill -0 "${ACTIVE_CAPTURE_PID}" 2>/dev/null; then
    kill "${ACTIVE_CAPTURE_PID}" 2>/dev/null || true
    wait "${ACTIVE_CAPTURE_PID}" 2>/dev/null || true
  fi

  ACTIVE_CAPTURE_PID=""
}

cleanup() {
  stop_active_capture

  if [ -n "${RUN_TEMP_DIR}" ] && [ -d "${RUN_TEMP_DIR}" ]; then
    find "${RUN_TEMP_DIR}" -depth -type f -delete 2>/dev/null || true
    find "${RUN_TEMP_DIR}" -depth -type d -empty -delete 2>/dev/null || true
  fi
}

trap cleanup EXIT INT TERM

# Launches the Debug executable and waits for its in-process window capture
# hook to report a finished PNG. Only the child PID is stopped; an installed
# or already-running copy of the app is never touched.
capture_scene() {
  local scene="$1"
  local output_path="$2"
  local capture_token
  local log_path
  local partial_path
  local tick

  capture_token="bsl-${$}-${RANDOM}-$(basename "${output_path}")"
  log_path="${RUN_TEMP_DIR}/${capture_token}.log"
  partial_path="${output_path}.partial-${$}-${RANDOM}"

  rm -f "${partial_path}"

  "${APP_EXECUTABLE}" \
    -ScreenshotScene "${scene}" \
    -ScreenshotOutput "${capture_token}" \
    -ScreenshotFileDescriptor 3 \
    -app_appearance.preferred_scheme Dark \
    -ApplePersistenceIgnoreState YES \
    -AppleLanguages "(en)" \
    -AppleLocale "en_US" \
    >"${log_path}" 2>&1 3>"${partial_path}" &
  ACTIVE_CAPTURE_PID=$!

  # The app waits for its windows and scene content to settle. Poll for up
  # to 30 seconds so a slower host does not make capture flaky.
  for ((tick = 1; tick <= CAPTURE_TIMEOUT_TICKS; tick++)); do
    if grep -q "SCREENSHOT_written ${capture_token}" "${log_path}" 2>/dev/null \
      && [ -s "${partial_path}" ]; then
      mv -f "${partial_path}" "${output_path}"
      stop_active_capture
      return 0
    fi

    if ! kill -0 "${ACTIVE_CAPTURE_PID}" 2>/dev/null; then
      break
    fi

    sleep "${CAPTURE_TICK_SECONDS}"
  done

  echo "    Capture failed for scene '${scene}'." >&2
  sed -n '/SCREENSHOT_/p' "${log_path}" >&2 || true
  rm -f "${partial_path}"
  stop_active_capture

  return 1
}

# ============================
# Main
# ============================
main() {
  local requested_scenes=()
  local requested_scene
  local entry
  local matched
  local build_start
  local script_start
  local device_dir
  local capture_name
  local scene
  local output_path
  local failed=0
  local screenshot_count=0

  CAPTURES=("${DEFAULT_CAPTURES[@]}")

  while [[ $# -gt 0 ]]; do
    case "$1" in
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

  [ -d "${PROJECT}" ] || die "project not found at ${PROJECT}; run \"node ./scripts/run-apple.mjs generate\" first"

  RUN_TEMP_DIR="$(mktemp -d "${TMPDIR:-/tmp}/bsl-macos-screenshots.XXXXXX")"

  # Build the Debug app once; Release builds have no screenshot scenes.
  if [ "${SKIP_BUILD}" -eq 0 ]; then
    echo "Building Branded Short Links for deterministic macOS screenshots..."
    build_start="$(date +%s)"

    xcodebuild build \
      -scheme "${SCHEME}" \
      -project "${PROJECT}" \
      -configuration Debug \
      -destination "platform=macOS,arch=arm64" \
      -derivedDataPath "${DERIVED_DATA}" \
      -quiet \
      CODE_SIGNING_ALLOWED=NO \
      || die "xcodebuild build failed"

    echo "Build complete in $(format_duration "$(( $(date +%s) - build_start ))")."
  fi

  [ -x "${APP_EXECUTABLE}" ] || die "built executable not found at ${APP_EXECUTABLE}"

  device_dir="${OUTPUT_DIR}/${PLATFORM_DIR}/${LOCALE}/${DEVICE_DIR}"

  echo "Using:       ${APP_PATH}"
  echo "Appearance:  dark"
  echo "Screenshots: ${#CAPTURES[@]} macOS captures"
  echo "Output:      ${device_dir}"
  echo ""

  mkdir -p "${device_dir}"

  if [ "${#CAPTURES[@]}" -eq "${#DEFAULT_CAPTURES[@]}" ]; then
    find "${device_dir}" -maxdepth 1 -type f -name "*.png" -delete
  fi

  script_start="$(date +%s)"

  for entry in "${CAPTURES[@]}"; do
    capture_name="${entry%%:*}"
    scene="${entry##*:}"
    output_path="${device_dir}/$(raw_file_name "${capture_name}")"

    echo "  -> ${capture_name} (scene: ${scene})"

    if ! capture_scene "${scene}" "${output_path}"; then
      failed=$((failed + 1))
    fi
  done

  for entry in "${CAPTURES[@]}"; do
    if [ -s "${device_dir}/$(raw_file_name "${entry%%:*}")" ]; then
      screenshot_count=$((screenshot_count + 1))
    fi
  done

  echo ""
  echo "Done in $(format_duration "$(( $(date +%s) - script_start ))")."
  echo "Screenshots saved to: ${device_dir}"

  if [ "${failed}" -gt 0 ] || [ "${screenshot_count}" -ne "${#CAPTURES[@]}" ]; then
    die "expected ${#CAPTURES[@]} screenshot(s), found ${screenshot_count}"
  fi
}

main "$@"
