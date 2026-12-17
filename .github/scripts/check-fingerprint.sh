#!/usr/bin/env bash
# Fails when apps/mobile/fingerprint.json no longer matches the project: a
# native package, a patch, a local module, the app config or a config plugin
# changed (hot-updater.config.ts lists what counts). Run in apps/mobile; the
# fix is `pnpm exec hot-updater fingerprint create`, then commit the file.
set -euo pipefail
status=0
for platform in ios android; do
  committed=$(jq -r ".${platform}.hash // empty" fingerprint.json)
  current=$(pnpm exec hot-updater fingerprint hash -p "$platform" | tail -n 1 | tr -d '[:space:]')
  if [ "$committed" != "$current" ]; then
    echo "::error file=apps/mobile/fingerprint.json::The $platform fingerprint changed ($committed → $current). Run \`pnpm exec hot-updater fingerprint create\` in apps/mobile and commit fingerprint.json: this change needs a store build, not an OTA."
    status=1
  else
    echo "$platform fingerprint $current matches fingerprint.json."
  fi
done
exit $status
