#!/usr/bin/env bash
# Decides how a push to main ships the app on one platform (README: OTA updates):
#
#   ota    a submitted store build has this commit's fingerprint (recorded by
#          deploy.yml's `register`), so the JavaScript goes out as an OTA bundle;
#   store  nothing registered has this fingerprint (a native change, a version
#          bump in app.json, or the first release on HotUpdater), so the
#          platform needs a store build, as every app push got before OTA.
#
# Usage: .github/scripts/ota-decide.sh <ios|android>   (run in apps/mobile)
# Prints the decision on stdout and the reason on stderr. Needs
# HOT_UPDATER_CLOUDFLARE_API_TOKEN (D1 read), jq and the app's node_modules.
#
# Fails toward a store build: when fingerprint.json is stale or the lookup
# fails, a store build ships the same JavaScript inside a binary, which is
# always correct. A deploy against the wrong fingerprint never is. A recorded
# build was submitted, not necessarily approved: if a store rejects it, cut a
# new one by hand (deploy.yml, profile production).
set -uo pipefail
platform="$1"
case "$platform" in ios | android) ;; *) echo "usage: $0 <ios|android>" >&2; exit 2 ;; esac

# The fingerprint as the current configuration computes it. fingerprint.json is
# what every store build embeds and what `deploy` targets, so a stale file (the
# Checks job should have stopped it) means a store build.
before=$(mktemp)
cp fingerprint.json "$before"
if ! pnpm exec hot-updater fingerprint create > /dev/null 2>&1 || ! cmp -s "$before" fingerprint.json; then
  echo "fingerprint.json is stale or could not be regenerated: store build." >&2
  cp "$before" fingerprint.json
  echo store
  exit 0
fi
current=$(jq -r ".${platform}.hash // empty" fingerprint.json)

# The record of submitted store builds (ota-store-builds.sh). Only it counts:
# HotUpdater's own registry also holds imported test and QA builds, and cannot
# import this app's Android builds at all.
"$(dirname "$0")/ota-store-builds.sh" has "$platform" "$current"
case $? in
  0) echo "Fingerprint $current shipped in that store build: OTA." >&2; echo ota ;;
  1) echo "No submitted store build has fingerprint $current: store build." >&2; echo store ;;
  *) echo "Could not ask the OTA database about fingerprint $current: store build." >&2; echo store ;;
esac
