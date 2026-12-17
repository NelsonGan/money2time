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

# POSTHOG_CLI_API_KEY too: without it this bundle's crash stacks would stay
# unreadable for as long as phones run it (RiceCal's update job refuses the
# same way).
for name in EXPO_PUBLIC_HOT_UPDATER_API_KEY HOT_UPDATER_BUNDLE_SIGNING_KEY POSTHOG_CLI_API_KEY POSTHOG_CLI_PROJECT_ID \
  HOT_UPDATER_CLOUDFLARE_API_TOKEN HOT_UPDATER_CLOUDFLARE_R2_ACCESS_KEY_ID \
  HOT_UPDATER_CLOUDFLARE_R2_SECRET_ACCESS_KEY; do
  if [ -z "${!name:-}" ]; then
    echo "::error::$name is not set; nothing was deployed."
    exit 1
  fi
done

# Ends in the commit as "(<sha7>)": ota-pending.sh reads it back to tell
# whether a bundle is this commit's, an older one's or a newer one's. RiceCal
# writes the same message.
message="$(git log -1 --format=%s | cut -c1-180) (${GITHUB_SHA::7})"
pnpm exec hot-updater deploy -p "$PLATFORM" -c production -r "$ROLLOUT" -m "$message"

# The bundle is live, but a device runs it only at its next launch after it
# downloads, so maps uploaded now are in place before its first exception.
# The Expo adapter (sourcemap: true) leaves Metro's map and the map composed
# with Hermes's in dist/. PostHog matches an exception to the map by the chunk
# id posthog-react-native/metro injected, which `hermes clone` copies into the
# composed map, the same two steps the store build's upload runs.
# Everything from here on only makes stack traces readable: a failure warns
# instead of failing a release that has already gone out. Re-running the job
# would not retry it: the bundle is out, so ota-pending.sh skips the deploy.
# Upload the maps from a local `hot-updater` build of that commit instead.
bundle="dist/index.$PLATFORM.bundle"
maps="$(mktemp -d)"
if ! cp "$bundle.hbc.map" "$maps/index.$PLATFORM.bundle.map" \
  || ! posthog-cli hermes clone --minified-map-path "$bundle.map" --composed-map-path "$maps/index.$PLATFORM.bundle.map" \
  || ! posthog-cli hermes upload --directory "$maps"; then
  echo "::warning::The source map upload to PostHog failed; the bundle is deployed, its stack traces stay minified."
fi
