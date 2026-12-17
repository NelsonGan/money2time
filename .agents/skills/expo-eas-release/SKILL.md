---
name: expo-eas-release
description: "Release the money2time app via the GitHub Actions pipeline, with EAS Build → EAS Submit on every app merge and an OTA bundle through HotUpdater only when dispatched by hand. Use when cutting a release, triggering or debugging the deploy workflow, submitting to TestFlight / App Store / Play, bumping the version, deciding between OTA and a store build, or rolling back, changing the rollout of or disabling an OTA bundle. Releases run only through CI."
---

# Expo EAS release (money2time)

**Releases happen only through `.github/workflows/deploy.yml`** (and `ota.yml` to manage bundles). Never run `eas build`, `eas submit` or `eas update` by hand for a release; read-only `eas build:list` / `eas build:view` are fine. The workflow's header comments, `eas.json`, `app.json` and README's "OTA updates" section are the reference.

**Never push a hot update unless the user asks for it in this conversation.** That means no `hot-updater deploy`, no `bundle update` (rollout), `bundle enable`, `bundle promote` or force update, and no dispatching `deploy.yml` with `profile: ota` or `ota.yml`. Read-only `hot-updater bundle list` / `bundle show` / `native-build find` are fine. A test deploy to a channel no store build uses (never `production`) needs the same explicit ask.

**Merging to `main` is a release, and stays the user's decision.** Any app change (paths outside the workflow's `NON_APP_PATHS`) cuts and submits iOS and Android store builds (`deploy`), then `register` records each build's fingerprint (`ota-store-builds.sh`) and imports it into HotUpdater.

**An OTA never ships on a merge.** Only a dispatch of `deploy.yml` with `profile: ota` deploys the current `main` to one platform or `all`, and only when a submitted store build has its fingerprint on each (`.github/scripts/ota-decide.sh`); otherwise the run fails and nothing ships. It waits for the Workers this commit ships with, sends nothing for a platform that already has this commit's bundle at that rollout, and refuses one whose newest bundle is from a commit this one does not include (`.github/scripts/ota-pending.sh`), so a repeat dispatch or re-run is safe. The bundle goes to `production` at the dispatch's `rollout`, 100% by default. Devices download it in the background and run it at their next launch.

## What needs a store build

The fingerprint (`apps/mobile/fingerprint.json`, checked in CI) changes with any native package, patch, local module in `modules/`, and every file `hot-updater.config.ts` lists in `fingerprint.extraSources`: `app.json` (so the version too), `app.config.ts`, `eas.json`, `plugins/`, the Firebase files and the icons. After such a change run `pnpm exec hot-updater fingerprint create` in `apps/mobile` and commit the file. For a native change the fingerprint can't see, bump `fingerprint.nativeVersion`.

## How to release

1. Bump `app.json` `expo.version` for a user-facing store release (it changes the fingerprint, so no OTA of the new code reaches the old version). Never touch build numbers: EAS owns them (`appVersionSource: remote` + `autoIncrement`).
2. Merge to `main`. For one platform's store build, dispatch `deploy.yml` with `platform` and `profile: production`. To try a store build without releasing: `gh workflow run deploy.yml --ref <branch> -f platform=ios -f profile=production -f submit=false` (it still takes a build number).
3. Watch the run until `deploy` and `register` are green.
4. Only when the user asks: ship `main`'s JavaScript to the current store version with `gh workflow run deploy.yml -f profile=ota -f platform=<ios|android|all> [-f rollout=N]`, and watch `plan` and `ota`.

## OTA bundles (only when asked)

- Raise a rollout: `gh workflow run ota.yml -f action=rollout -f bundle_id=<id or vN> -f platform=ios -f percent=100`.
- Roll back: `-f action=disable -f bundle_id=<id>`. The server serves the change within about a minute; an app sees it at its next check (15 s after a launch, or when it comes back to the foreground, at most every 30 minutes) and runs the previous enabled bundle, or the built-in one, from its next launch. So a phone that stays open keeps the bad bundle until it is reopened. A bundle that crashes at startup needs no action: phones roll it back themselves. `action=enable` restores it.
- `-f action=list` shows the bundles and their ids.

## When it fails

- `deploy` build fails: read the EAS log in the job output; signing and credentials are managed by EAS (`eas credentials`).
- Submit rejected: the version or build number is already used on the store, or the `ascAppId` / Play track in `eas.json` is wrong.
- A store rejects a submitted build: `register` already recorded its fingerprint, so an OTA dispatch would target a build nobody has. Fix it and dispatch `deploy.yml` with `profile: production` for each platform before any OTA.
- `plan` fails on an OTA dispatch with "An OTA of this commit cannot ship": the line above it says why. No submitted store build has the fingerprint (`main` changed native code since the last store build, so it needs a store build), `fingerprint.json` is stale, or the OTA database could not be reached (re-run). `plan` or `ota` fails in `ota-pending.sh`: its error says what phones already have and what to do (change the rollout with `ota.yml`, or dispatch the newest `main`). `ota` fails before upload: nothing shipped. `Check that fingerprint.json is current` red on a PR: run `fingerprint create`.

The store "What's New" note comes from [update-whats-new](../update-whats-new/SKILL.md); screenshots from [work-on-app-studio](../work-on-app-studio/SKILL.md). Uploading them is a separate step the user asks for.
