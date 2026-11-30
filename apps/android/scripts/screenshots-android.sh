#!/usr/bin/env bash
set -euo pipefail

# =====================================
# Google Play Phone Screenshot Capture
# =====================================
#
# Builds the debug app once and captures six deterministic screenshot
# scenes directly with adb. Each scene launches the app with the
# "bsl.screenshotScene" extra, which only the debug build reads; it seeds
# fake Workers and sample links in memory, with no network or Keystore use.
# Raw screenshots are saved to the repository's
# assets/google-play-console/android/raw-screenshots/android/<locale>/phoneScreenshots/,
# where they wait for Sketch to turn them into the Google Play screenshots.
#
# The status bar is cleaned with SystemUI demo mode (9:41, full Wi-Fi and
# battery, no notifications), which is turned off again when the script ends.
#
# Usage:
#   ./apps/android/scripts/screenshots-android.sh
#   ./apps/android/scripts/screenshots-android.sh --serial emulator-5554
#   ./apps/android/scripts/screenshots-android.sh --scenes "links settings"
#   ./apps/android/scripts/screenshots-android.sh --skip-build
#
# Output: assets/google-play-console/android/raw-screenshots/android/en-US/phoneScreenshots/01-links.png

# ============================
# Configuration
# ============================
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ANDROID_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
REPO_DIR="$(cd "${ANDROID_DIR}/../.." && pwd)"

PACKAGE_NAME="io.cbnventures.brandedshortlinks"
ACTIVITY_NAME="${PACKAGE_NAME}/.MainActivity"
SCENE_EXTRA="bsl.screenshotScene"
APK_PATH="${ANDROID_DIR}/app/build/outputs/apk/debug/app-debug.apk"
OUTPUT_DIR="${REPO_DIR}/assets/google-play-console/android/raw-screenshots"
PLATFORM_DIR="android"
LOCALE="en-US"
DEVICE_DIR_NAME="phoneScreenshots"
ADB="${ANDROID_HOME:-${HOME}/Library/Android/sdk}/platform-tools/adb"

STATUS_BAR_CLOCK="0941"
EXPECTED_WIDTH=1080
EXPECTED_HEIGHT=2400
FIRST_LAUNCH_SETTLE_SECONDS=8
CAPTURE_SETTLE_SECONDS=5
SHEET_CAPTURE_SETTLE_SECONDS=7
CAPTURE_MIN_BYTES=40000
CAPTURE_MAX_ATTEMPTS=4

DEFAULT_CAPTURES=(
  "01_Links:links"
  "02_LinkDetail:linkDetail"
  "03_Search:search"
  "04_Workers:workers"
  "05_Welcome:welcome"
  "06_Settings:settings"
)

SERIAL=""
SKIP_BUILD=0
ORIGINAL_NIGHT_MODE=""
DEMO_MODE_ACTIVE=0

# ============================
# Helpers
# ============================
die() {
  echo "error: $*" >&2
  exit 1
}

show_help() {
  cat <<HELP
Google Play Phone Screenshot Capture

Usage: ${0##*/} [options]

Options:
  -s, --serial SERIAL           adb device serial. Default: the only device.
  -c, --scenes "name1 name2"    Space-separated scenes to capture.
                                Default: all 6 captures.
  -o, --output PATH             Output directory.
                                Default: ${OUTPUT_DIR}.
      --skip-build              Install the existing debug APK without building.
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

# Raw capture file name in the Google Play layout: "02_LinkDetail"
# becomes "02-link-detail.png".
raw_file_name() {
  local capture_name="$1"
  local position="${capture_name%%_*}"
  local title="${capture_name#*_}"
  local slug

  slug="$(printf '%s' "${title}" | sed -E 's/([A-Z]+)([A-Z][a-z])/\1-\2/g; s/([a-z0-9])([A-Z])/\1-\2/g' | tr '[:upper:]' '[:lower:]')"

  echo "${position}-${slug}.png"
}

adb_device() {
  "${ADB}" -s "${SERIAL}" "$@"
}

resolve_serial() {
  local device_serials=()
  local device_line

  if [ -n "${SERIAL}" ]; then
    return
  fi

  while IFS= read -r device_line; do
    if [[ "${device_line}" == *$'\tdevice' ]]; then
      device_serials+=("${device_line%%$'\t'*}")
    fi
  done < <("${ADB}" devices)

  [ "${#device_serials[@]}" -eq 1 ] \
    || die "expected exactly one adb device, found ${#device_serials[@]}; pass --serial"

  SERIAL="${device_serials[0]}"
}

demo_command() {
  adb_device shell am broadcast -a com.android.systemui.demo -e command "$@" >/dev/null
}

enter_status_bar_demo_mode() {
  adb_device shell settings put global sysui_demo_allowed 1

  demo_command enter
  DEMO_MODE_ACTIVE=1

  demo_command clock -e hhmm "${STATUS_BAR_CLOCK}"

  # SystemUI only draws the demo Wi-Fi icon once a mobile network has been
  # shown, so show mobile first, then Wi-Fi, then hide mobile again.
  demo_command network -e mobile show -e level 4 -e fully true
  demo_command network -e wifi show -e level 4 -e fully true
  demo_command network -e mobile hide
  demo_command battery -e level 100 -e plugged false -e powersave false
  demo_command notifications -e visible false
}

exit_status_bar_demo_mode() {
  if [ "${DEMO_MODE_ACTIVE}" -eq 0 ]; then
    return
  fi

  demo_command exit
  adb_device shell settings put global sysui_demo_allowed 0
  DEMO_MODE_ACTIVE=0
}

force_dark_mode() {
  ORIGINAL_NIGHT_MODE="$(adb_device shell cmd uimode night | tr -d '\r' | awk -F': ' '{ print $2 }')"

  adb_device shell cmd uimode night yes >/dev/null
}

restore_night_mode() {
  if [ -z "${ORIGINAL_NIGHT_MODE}" ]; then
    return
  fi

  adb_device shell cmd uimode night "${ORIGINAL_NIGHT_MODE}" >/dev/null
  ORIGINAL_NIGHT_MODE=""
}

cleanup() {
  local exit_status=$?

  trap - EXIT

  if [ -n "${SERIAL}" ]; then
    set +e
    adb_device shell am force-stop "${PACKAGE_NAME}" >/dev/null 2>&1
    exit_status_bar_demo_mode
    restore_night_mode
    set -e
  fi

  exit "${exit_status}"
}

trap cleanup EXIT

launch_scene() {
  local scene="$1"

  adb_device shell am force-stop "${PACKAGE_NAME}"
  sleep 1

  adb_device shell am start -W -n "${ACTIVITY_NAME}" --es "${SCENE_EXTRA}" "${scene}" >/dev/null \
    || die "launch failed for scene ${scene}"
}

capture_when_ready() {
  local output_path="$1"
  local scene="$2"
  local settle_seconds="$3"
  local attempt
  local image_bytes
  local image_width
  local image_height

  for ((attempt = 1; attempt <= CAPTURE_MAX_ATTEMPTS; attempt++)); do
    launch_scene "${scene}"

    sleep "${settle_seconds}"

    adb_device exec-out screencap -p >"${output_path}" \
      || die "screencap failed for scene ${scene}"

    image_width="$(sips -g pixelWidth "${output_path}" 2>/dev/null | awk '/pixelWidth:/ { print $2 }')"
    image_height="$(sips -g pixelHeight "${output_path}" 2>/dev/null | awk '/pixelHeight:/ { print $2 }')"

    if [ "${image_width}" != "${EXPECTED_WIDTH}" ] \
      || [ "${image_height}" != "${EXPECTED_HEIGHT}" ]; then
      die "capture must be ${EXPECTED_WIDTH}x${EXPECTED_HEIGHT} portrait; got ${image_width:-unknown}x${image_height:-unknown}"
    fi

    image_bytes="$(stat -f '%z' "${output_path}")"

    if [ "${image_bytes}" -ge "${CAPTURE_MIN_BYTES}" ]; then
      return 0
    fi

    echo "    Relaunching blank capture (${image_bytes} bytes, attempt ${attempt}/${CAPTURE_MAX_ATTEMPTS})..."
  done

  die "captured frame stayed below ${CAPTURE_MIN_BYTES} bytes: ${output_path}"
}

capture_scenes() {
  local device_dir="${OUTPUT_DIR}/${PLATFORM_DIR}/${LOCALE}/${DEVICE_DIR_NAME}"
  local entry
  local capture_name
  local scene
  local output_path
  local settle_seconds

  mkdir -p "${device_dir}"

  if [ "${#CAPTURES[@]}" -eq "${#DEFAULT_CAPTURES[@]}" ]; then
    find "${device_dir}" -maxdepth 1 -type f -name "*.png" -delete
  fi

  for entry in "${CAPTURES[@]}"; do
    capture_name="${entry%%:*}"
    scene="${entry##*:}"
    output_path="${device_dir}/$(raw_file_name "${capture_name}")"
    settle_seconds="${CAPTURE_SETTLE_SECONDS}"

    if [ "${scene}" = "workers" ]; then
      settle_seconds="${SHEET_CAPTURE_SETTLE_SECONDS}"
    fi

    rm -f "${output_path}"

    echo "  -> ${capture_name} (scene: ${scene})"

    capture_when_ready "${output_path}" "${scene}" "${settle_seconds}"
  done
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
  local screenshot_count=0

  CAPTURES=("${DEFAULT_CAPTURES[@]}")

  while [[ $# -gt 0 ]]; do
    case "$1" in
      -s|--serial)
        shift
        [[ $# -gt 0 ]] || die "--serial requires a value"
        SERIAL="$1"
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

          [[ -n "${matched}" ]] || echo "warning: scene '${requested_scene}' is not in the default capture set; skipping" >&2
        done

        [[ ${#CAPTURES[@]} -gt 0 ]] || die "no matching scenes after --scenes filter"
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

  [ -x "${ADB}" ] || die "adb not found at ${ADB}"

  resolve_serial

  # Build the debug APK once; release builds have no screenshot scenes.
  if [ "${SKIP_BUILD}" -eq 0 ]; then
    echo "Building the debug app for deterministic screenshots..."
    build_start="$(date +%s)"

    (cd "${ANDROID_DIR}" && node "${SCRIPT_DIR}/run-gradle.mjs" assembleDebug --quiet) \
      || die "gradle assembleDebug failed"

    echo "Build complete in $(format_duration "$(( $(date +%s) - build_start ))")."
  fi

  [ -f "${APK_PATH}" ] || die "expected debug APK at ${APK_PATH}"

  echo "Using:   ${APK_PATH}"
  echo "Device:  ${SERIAL}"
  echo "Output:  ${OUTPUT_DIR}"
  echo ""

  script_start="$(date +%s)"

  adb_device wait-for-device
  adb_device install -r "${APK_PATH}" >/dev/null || die "install failed"

  force_dark_mode
  enter_status_bar_demo_mode

  # Warm up once so the first real capture does not include a cold start.
  launch_scene "welcome"
  sleep "${FIRST_LAUNCH_SETTLE_SECONDS}"

  echo "=== ${LOCALE} ==="

  capture_scenes

  device_dir="${OUTPUT_DIR}/${PLATFORM_DIR}/${LOCALE}/${DEVICE_DIR_NAME}"

  for entry in "${CAPTURES[@]}"; do
    if [ -s "${device_dir}/$(raw_file_name "${entry%%:*}")" ]; then
      screenshot_count=$((screenshot_count + 1))
    fi
  done

  echo ""
  echo "Done in $(format_duration "$(( $(date +%s) - script_start ))")."
  echo "Screenshots saved to: ${device_dir}"

  if [ "${screenshot_count}" -ne "${#CAPTURES[@]}" ]; then
    die "expected ${#CAPTURES[@]} screenshot(s), found ${screenshot_count}"
  fi
}

main "$@"
