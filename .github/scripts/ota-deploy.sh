#!/usr/bin/env bash
# Deploys apps/mobile's JavaScript as a signed HotUpdater bundle to CHANNEL
# (`beta`, which TestFlight installs follow; ota-promote.sh copies it to
# production an hour later), for every platform in PLATFORMS at once (README:
# OTA updates). deploy.yml's `beta` job loads the checked production snapshot, so
# the bundle inlines the store build's EXPO_PUBLIC_* values and
# POSTHOG_CLI_API_KEY / POSTHOG_CLI_PROJECT_ID are set for the source maps
# hot-updater.config.ts uploads.
#
# Environment: PLATFORMS ("ios android", "ios" or "android"), CHANNEL, ROLLOUT
# (1-100), and the HotUpdater credentials hot-updater.config.ts reads. Run in
# apps/mobile. The bundle is built with the production environment's values
# whatever the channel: beta and production run the same store binary.
#
# Agents: never run this unless the user asked for that deploy in the
# conversation (AGENTS.md).
set -euo pipefail
: "${PLATFORMS:?}" "${CHANNEL:?}" "${ROLLOUT:?}"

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
# Every platform in one call, so HotUpdater publishes them together or not at
# all. It uploads each platform's source map to PostHog as it builds it, before
# publishing anything (hot-updater.config.ts).
if [ "$PLATFORMS" = "ios android" ]; then platform_args=(); else platform_args=(-p "$PLATFORMS"); fi
node --import ../../.github/scripts/ota-store-base.mjs --import ../../.github/scripts/ota-compression.mjs ./node_modules/hot-updater/dist/index.mjs deploy ${platform_args[@]+"${platform_args[@]}"} -c "$CHANNEL" -r "$ROLLOUT" -m "$message"
