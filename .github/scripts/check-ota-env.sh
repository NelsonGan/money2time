#!/usr/bin/env bash
# Checks the EAS `production` environment a store build or an OTA bundle is
# about to inline (README: OTA updates). A binary that cannot reach the update
# server could never be corrected over the air, nor could any bundle for its
# fingerprint, so both the store build and the OTA job run this first, on the
# same environment they read. RiceCal's CI / CD runs the same check.
#
#   check-ota-env.sh <dotenv file from `eas env:pull production`>
#
# Fails when the environment points the app at another server or channel, or
# when the client key is missing, malformed, or refused by the server right now,
# asked the way a phone asks.
set -euo pipefail

file="$1"
[ -f "$file" ] || { echo "::error::$file does not exist."; exit 1; }

if grep -q '^EXPO_PUBLIC_HOT_UPDATER_BASE_URL=' "$file"; then
  echo "::error::EXPO_PUBLIC_HOT_UPDATER_BASE_URL is set in the production environment; production only ever talks to https://ota.money2time.com."
  exit 1
fi
if grep -q '^HOT_UPDATER_CHANNEL=' "$file"; then
  echo "::error::HOT_UPDATER_CHANNEL is set in the production environment."
  exit 1
fi

raw=$(sed -n 's/^EXPO_PUBLIC_HOT_UPDATER_API_KEY=//p' "$file" | tail -n 1)
if [ -z "$raw" ]; then
  echo "::error::EXPO_PUBLIC_HOT_UPDATER_API_KEY is not in the production environment."
  exit 1
fi
key=$raw
if [[ $key == \"*\" ]]; then key=${key:1:${#key}-2}; fi
if ! [[ $key =~ ^[A-Za-z0-9_-]{16,}$ ]]; then
  echo "::error::EXPO_PUBLIC_HOT_UPDATER_API_KEY is not a client key HotUpdater issues (letters, digits, - and _ only)."
  exit 1
fi
echo "::add-mask::$key"

# The catalog for a fingerprint no build has, on `production` (base64url): a
# server that accepts the key answers 200, or 404 saying there is no catalog.
headers=$(mktemp)
trap 'rm -f "$headers"' EXIT
zeros=$(printf '0%.0s' $(seq 64))
if ! status=$(curl -sS --retry 3 --max-time 20 -o /dev/null -D "$headers" -w '%{http_code}' -H "x-api-key: $key" \
  "https://ota.money2time.com/release-catalogs/fingerprint/ios/cHJvZHVjdGlvbg/$zeros"); then
  echo "::error::Could not reach the update server to check the production client key."
  exit 1
fi
if [ "$status" = 200 ] || { [ "$status" = 404 ] && grep -qi '^x-hot-updater-catalog: none' "$headers"; }; then
  echo "The update server accepts the production client key."
else
  echo "::error::The update server answered $status to the production client key, so nothing built with it could ask for an update."
  exit 1
fi
