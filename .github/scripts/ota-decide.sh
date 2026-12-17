#!/usr/bin/env bash
# Decides how a push to main ships the app on one platform (README: OTA updates):
#
#   ota    a store build with this commit's fingerprint is registered on the
#          production channel, so the JavaScript goes out as an OTA bundle;
#   store  nothing registered has this fingerprint (a native change, a version
#          bump in app.json, or the first release on HotUpdater), so the
#          platform needs a store build, as every app push got before OTA.
#
# Usage: .github/scripts/ota-decide.sh <ios|android>   (run in apps/mobile)
# Prints the decision on stdout and the reason on stderr. Needs
# HOT_UPDATER_CLOUDFLARE_API_TOKEN (D1 read) and the app's node_modules.
#
# Fails toward a store build: when fingerprint.json is stale or the lookup
# fails, a store build ships the same JavaScript inside a binary, which is
# always correct. A deploy against the wrong fingerprint never is.
set -uo pipefail
platform="$1"
case "$platform" in ios | android) ;; *) echo "usage: $0 <ios|android>" >&2; exit 2 ;; esac

committed=$(jq -r ".${platform}.hash // empty" fingerprint.json 2>/dev/null)
current=$(pnpm exec hot-updater fingerprint hash -p "$platform" 2>/dev/null | tail -n 1 | tr -d '[:space:]')
if [ -z "$committed" ] || [ "$current" != "$committed" ]; then
  echo "fingerprint.json ($committed) does not match the project ($current): store build." >&2
  echo store
  exit 0
fi

if ! found=$(pnpm exec hot-updater native-build find -p "$platform" -c production --json 2>/dev/null); then
  echo "Could not ask the OTA database for a store build with fingerprint $current: store build." >&2
  echo store
  exit 0
fi
# --json prints the result as the last JSON document of its output.
build=$(printf '%s\n' "$found" | sed -n '/^{/,$p' | jq -c '.nativeBuild' 2>/dev/null)
if [ -z "$build" ]; then
  echo "Unreadable answer from native-build find: store build." >&2
  echo store
  exit 0
fi
if [ "$build" = "null" ]; then
  echo "No store build registered with fingerprint $current: store build." >&2
  echo store
  exit 0
fi
version=$(jq -r '.native_app_version // .app_version // "?"' <<<"$build")
number=$(jq -r '.build_number // "?"' <<<"$build")
echo "Store build $version ($number) has fingerprint $current: OTA." >&2
echo ota
