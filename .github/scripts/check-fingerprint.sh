#!/usr/bin/env bash
# Fails when apps/mobile/fingerprint.json no longer matches the project: a
# native package, a patch, a local module, the app config, a config plugin or
# the fingerprint settings in hot-updater.config.ts changed. It regenerates the
# file from the current configuration (`hot-updater fingerprint create`, which
# rewrites it only when what it records changed) and fails on any difference,
# so new fingerprint inputs count too, not only new hashes. Run in apps/mobile;
# the fix is the same command, then commit fingerprint.json.
set -euo pipefail
before=$(mktemp)
cp fingerprint.json "$before"
pnpm exec hot-updater fingerprint create > /dev/null
if ! cmp -s "$before" fingerprint.json; then
  diff <(jq -S . "$before") <(jq -S . fingerprint.json) | head -20 || true
  cp "$before" fingerprint.json
  echo "::error file=apps/mobile/fingerprint.json::fingerprint.json is stale. Run \`pnpm exec hot-updater fingerprint create\` in apps/mobile and commit it: this change needs a store build, not an OTA."
  exit 1
fi
echo "fingerprint.json matches the project (ios $(jq -r .ios.hash fingerprint.json | cut -c1-12), android $(jq -r .android.hash fingerprint.json | cut -c1-12))."
