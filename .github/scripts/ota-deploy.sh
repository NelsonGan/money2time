#!/usr/bin/env bash
# Deploys apps/mobile's JavaScript as a signed HotUpdater bundle to the
# production channel, then uploads its Hermes source map to PostHog
# (README: OTA updates). deploy.yml's `ota` job runs it inside
# `eas env:exec production`, so the bundle inlines the store build's
# EXPO_PUBLIC_* values and POSTHOG_CLI_API_KEY / POSTHOG_CLI_PROJECT_ID are set.
#
# Environment: PLATFORM (ios|android), ROLLOUT (1-100), and the HotUpdater
# credentials hot-updater.config.ts reads. Run in apps/mobile.
#
# Agents: never run this, or anything that deploys to `production`, unless the
# user asked for that deploy in the conversation (AGENTS.md).
set -euo pipefail
: "${PLATFORM:?}" "${ROLLOUT:?}"

for name in EXPO_PUBLIC_HOT_UPDATER_API_KEY HOT_UPDATER_BUNDLE_SIGNING_KEY \
  HOT_UPDATER_CLOUDFLARE_API_TOKEN HOT_UPDATER_CLOUDFLARE_R2_ACCESS_KEY_ID \
  HOT_UPDATER_CLOUDFLARE_R2_SECRET_ACCESS_KEY; do
  if [ -z "${!name:-}" ]; then
    echo "::error::$name is not set; nothing was deployed."
    exit 1
  fi
done

message="$(git log -1 --format='%h %s' | cut -c1-200)"
pnpm exec hot-updater deploy -p "$PLATFORM" -c production -r "$ROLLOUT" -m "$message"

# The bundle is live, but a device runs it only at its next launch after it
# downloads, so maps uploaded now are in place before its first exception.
# The Expo adapter (sourcemap: true) leaves Metro's map and the map composed
# with Hermes's in dist/. PostHog matches an exception to the map by the chunk
# id posthog-react-native/metro injected, which `hermes clone` copies into the
# composed map, the same two steps the store build's upload runs.
if [ -z "${POSTHOG_CLI_API_KEY:-}" ]; then
  echo "::warning::POSTHOG_CLI_API_KEY is not set: this bundle's stack traces stay minified in PostHog."
  exit 0
fi
# Everything from here on only makes stack traces readable: a failure warns
# instead of failing a release that has already gone out (re-running the job
# would publish another one).
bundle="dist/index.$PLATFORM.bundle"
maps="$(mktemp -d)"
if ! cp "$bundle.hbc.map" "$maps/index.$PLATFORM.bundle.map" \
  || ! posthog-cli hermes clone --minified-map-path "$bundle.map" --composed-map-path "$maps/index.$PLATFORM.bundle.map" \
  || ! posthog-cli hermes upload --directory "$maps"; then
  echo "::warning::The source map upload to PostHog failed; the bundle is deployed, its stack traces stay minified."
fi
