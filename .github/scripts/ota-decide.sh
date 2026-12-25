#!/usr/bin/env bash
# Decides whether an update (deploy.yml's `beta`, on a merge or a `profile: ota`
# dispatch) can ship on one platform (README: OTA updates).
#
#   ota    an uploaded store build has this commit's fingerprint (recorded by
#          deploy.yml's `register`), so installed apps can take the bundle;
#   store  nothing registered has this fingerprint (a native change, or no
#          store build on HotUpdater yet), so only a store build can ship this
#          commit: a merge sends no update for the platform, and a dispatch
#          fails;
#   error  the OTA database could not be asked, or fingerprint.json is stale:
#          the run fails, so a re-run decides, rather than skip an update.
#
# Usage: .github/scripts/ota-decide.sh <ios|android>   (run in apps/mobile)
# Prints the decision on stdout and the reason on stderr. Needs
# HOT_UPDATER_CLOUDFLARE_API_TOKEN (D1 read), jq and the app's node_modules.
#
# Never answers `ota` unless the lookup said so: a deploy against the wrong
# fingerprint is never safe. A recorded build was uploaded, not necessarily
# released: if a store rejects it, cut a new one (deploy.yml, profile
# production).
set -uo pipefail
platform="$1"
case "$platform" in ios | android) ;; *) echo "usage: $0 <ios|android>" >&2; exit 2 ;; esac

# The fingerprint as the current configuration computes it. fingerprint.json is
# what every store build embeds and what an OTA targets, so a stale file (the
# Fingerprint job should have stopped it) means no OTA.
before=$(mktemp)
cp fingerprint.json "$before"
if ! pnpm exec hot-updater fingerprint create > /dev/null 2>&1 || ! cmp -s "$before" fingerprint.json; then
  echo "fingerprint.json is stale or could not be regenerated: no OTA." >&2
  cp "$before" fingerprint.json
  echo error
  exit 0
fi
current=$(jq -r ".${platform}.hash // empty" fingerprint.json)

# The record of submitted store builds (ota-store-builds.sh). Only it counts:
# HotUpdater's own registry also holds imported test and QA builds, and a
# failed patch-base import does not undo a successful store submission.
"$(dirname "$0")/ota-store-builds.sh" has "$platform" "$current"
case $? in
  0) echo "Fingerprint $current shipped in that store build: OTA." >&2; echo ota ;;
  1) echo "No submitted store build has fingerprint $current: no OTA." >&2; echo store ;;
  *) echo "Could not ask the OTA database about fingerprint $current: no OTA." >&2; echo error ;;
esac
