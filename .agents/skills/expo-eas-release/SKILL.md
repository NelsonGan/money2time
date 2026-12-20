---
name: expo-eas-release
description: "Release the money2time app via the GitHub Actions pipeline, where every app merge sends an OTA update through HotUpdater to beta (TestFlight) and an hour later to production, and store builds go out every Monday or on dispatch. Use when cutting a release, triggering or debugging the deploy workflow, submitting to TestFlight / App Store / Play, bumping the version, deciding between an update and a store build, or rolling back, promoting, changing the rollout of or disabling an OTA bundle. Releases run only through CI."
---

# Expo EAS release (money2time)

**Releases happen only through `.github/workflows/deploy.yml`** (and `ota.yml` to manage bundles). Never run `eas build`, `eas submit` or `eas update` by hand for a release; read-only `eas build:list` / `eas build:view` are fine. The workflow's header comments, `eas.json`, `apps/mobile/version.json` and README's "OTA updates" section are the reference.

**Never push a hot update unless the user asks for it in this conversation.** That means no `hot-updater deploy`, no `bundle update` (rollout), `bundle enable`, `bundle promote` or force update, and no dispatching `deploy.yml` with `profile: ota` or `profile: production`, or `ota.yml`. Read-only `hot-updater bundle list` / `bundle show` / `native-build find` are fine. A test deploy to a channel no store build uses (never `production` or `beta`) needs the same explicit ask.

**Merging to `main` is a release, and stays the user's decision.** A merge that changes the app (paths outside the workflow's `NON_APP_PATHS`):

1. `plan`: each platform whose uploaded store build has the commit's fingerprint (`.github/scripts/ota-decide.sh`) gets an update; one without (a native change) waits for the next store build.
2. `beta`: deploys a signed bundle to the `beta` channel, which TestFlight installs follow, after the checks and the Workers it calls.
3. `soak`: waits an hour (the `ota-soak` environment's wait timer).
4. `promote`: copies the same bundle to `production` at 100% (`.github/scripts/ota-promote.sh`), unless it was disabled on beta, a newer merge on the same fingerprint replaces it (so a reverted merge never reaches production, and two merges in an hour send one update), production already has it or something newer, or production was rolled back (its newest release is disabled), which stops promotion until a fix is promoted by hand.

Every step is safe to re-run.

**Store builds** run every Monday 01:00 UTC when the app changed since the last one, or on `gh workflow run deploy.yml -f profile=production -f platform=<ios|android|all>`. `plan` picks the version (`.github/scripts/store-version.sh`: the higher of `version.json` and the last recorded store version with its patch raised) and passes it as `APP_VERSION`. `deploy` uploads iOS to TestFlight and Android to Play's production track, which sends it for review (`releaseStatus: completed`); the user submits iOS for review and publishes both (Play's managed publishing holds an approved build). `register` records each build's fingerprint and version (`ota-store-builds.sh`) and imports it into HotUpdater.

## What needs a store build

The fingerprint (`apps/mobile/fingerprint.json`, checked in CI) changes with any native package, patch, local module in `modules/`, and every file `hot-updater.config.ts` lists in `fingerprint.extraSources`: `app.json`, `app.config.ts`, `eas.json`, `plugins/`, the Firebase files and the icons. The version is not in it: it lives in `version.json`. After such a change run `pnpm exec hot-updater fingerprint create` in `apps/mobile` and commit the file. For a native change the fingerprint can't see, bump `fingerprint.nativeVersion`. A native change stops updates of `main` reaching current store installs until the next store build is released, so suggest merging native pull requests just before Monday, or a store build dispatch right after.

## Version

Never touch build numbers: EAS owns them (`appVersionSource: remote` + `autoIncrement`). The patch rises with every store build by itself. For a minor or major release, raise `apps/mobile/version.json` in a pull request; never put `version` back in `app.json` (a fingerprint input).

## OTA bundles (only when asked)

- List: `gh workflow run ota.yml -f action=list -f platform=ios [-f channel=beta]`.
- Keep a beta bundle from production: `-f action=disable -f bundle_id=<id> -f channel=beta`.
- Promote a beta bundle now instead of after its hour: `-f action=promote -f bundle_id=<id or vN> -f platform=ios`.
- Roll back production: `-f action=disable -f bundle_id=<id>`. Automatic promotion then stops until the fix is promoted with `action=promote`. The server serves the change within about a minute; an app sees it at its next check (15 s after a launch, or when it comes back to the foreground, at most every 30 minutes) and runs the previous enabled bundle, or the built-in one, from its next launch. A bundle that crashes at startup needs no action: phones roll it back themselves. `action=enable` restores it. Then merge the revert, and once it is on beta, promote it with `action=promote`: automatic promotion stays stopped after a rollback until a fix is promoted by hand.
- `-f action=rollout -f percent=N` changes a bundle's rollout.

## When it fails

- `deploy` build fails: read the EAS log in the job output; signing and credentials are managed by EAS (`eas credentials`).
- Upload rejected: the version or build number is already used on the store, or the `ascAppId` / Play track in `eas.json` is wrong. `register` fails when the binary's version is not the one `plan` chose: check that `APP_VERSION` reaches `app.config.ts`.
- A store rejects an uploaded build: `register` already recorded its fingerprint, so updates target a build nobody has. Fix it and dispatch `profile: production`.
- `plan` says "no update" on a merge: no uploaded store build has the commit's fingerprint (a native change), so it ships with the next store build. On a dispatch the same fails the run. `fingerprint.json` stale: run `fingerprint create`.
- `beta` or `promote` fails in `ota-pending.sh`: its error says what phones already have and what to do. `promote` notices that it skipped are expected (see above).

The store "What's New" note comes from [update-whats-new](../update-whats-new/SKILL.md); screenshots from [work-on-app-studio](../work-on-app-studio/SKILL.md). Uploading them is a separate step the user asks for.
