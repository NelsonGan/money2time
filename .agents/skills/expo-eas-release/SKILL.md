---
name: expo-eas-release
description: "Release the money2time app via the GitHub Actions pipeline (EAS Build → EAS Submit). Use when cutting a release, triggering or debugging the deploy workflow, submitting to TestFlight / App Store / Play, bumping the version, or choosing a build profile. Releases run only through CI — there is no manual local-build or OTA path."
---

# Expo EAS release (money2time)

**Releases happen only through `.github/workflows/deploy.yml`.** Never run `eas build`, `eas submit` or `eas update` by hand for a release; read-only `eas build:list` / `eas build:view` are fine. The workflow's header comments, `eas.json` and `app.json` are the reference for jobs, profiles and store targets.

**Merging to `main` is a release.** Any change under `apps/mobile` (even a test or a script) cuts iOS and Android production builds and submits them; a newer app push cancels an in-flight store build. Paths the workflow's `NON_APP_PATHS` lists never build.

## How to release

1. Bump `app.json` `expo.version` for a user-facing release. Never touch build numbers: EAS owns them (`appVersionSource: remote` + `autoIncrement`).
2. Merge to `main` for a normal two-platform release. For one platform or a non-production profile, dispatch `deploy.yml` with `platform` and `profile`. To try a store build without releasing: `gh workflow run deploy.yml --ref <branch> -f platform=ios -f profile=production -f submit=false` (it still takes a build number).
3. Watch the run until `deploy` is green and the build reached the store track.

## When it fails

- `deploy` build fails: read the EAS log in the job output; signing and credentials are managed by EAS (`eas credentials`).
- Submit rejected: the version or build number is already used on the store, or the `ascAppId` / Play track in `eas.json` is wrong.

The store "What's New" note comes from [update-whats-new](../update-whats-new/SKILL.md); screenshots from [work-on-app-studio](../work-on-app-studio/SKILL.md). Uploading them is a separate step the user asks for.
