# Working in this repo

```
apps/mobile      Expo / React Native app
apps/web         money2time.com and the Web Dashboard (app.money2time.com)
apps/cloudflare  Workers and D1 databases
apps/app-studio  store screenshots and listing copy (runs only on this Mac)
```

This repo is a pnpm workspace (`pnpm-workspace.yaml`, single `pnpm-lock.yaml`, root `patches/`). Install with `pnpm install --frozen-lockfile` (or `--filter ./apps/<app>...`).

**Before you say a change is done, run `.github/scripts/verify.sh`.** It runs the checks CI runs for every app you changed, and a failing check says what to fix.

What no check catches:

- The Web Dashboard (`apps/web`) rebuilds the app's data from the phone's Export Database JSON. When the app stores or shows something new, make the dashboard read it in the same change, and keep accepting backups from older apps.
- A new or changed analytics event needs its trigger and properties in README.md's Analytics tables: the test checks names, not meaning.
- `apps/web` runs on vinext, not Next.js: check `node_modules/vinext/README.md` before relying on a Next.js feature. When a page changes, bump that route's `lastModified` in `src/app/sitemap.ts`.
- This repo is public. Amounts, balances, names, emails and business figures from the conversation never go into code, tests, commits or a PR: show the same case with made-up round numbers.
- Never put our pricing or revenue on GitHub, whatever the source: prices, price tests, sales and who gets them, revenue, buyer, user or install counts, running costs. That covers code comments, docs, commits, branch names, PR titles, text and screenshots, and issues. Edits and renames stay in the history.
- New UI speaks in labels of a few words, values and icons. A sentence that explains a control goes behind its info button (`info`) or is left out.
- Never commit screenshots, recordings or store credentials, and never run a store upload (`asc`, `gplay`) unless asked.
- Never push a hot update unless the user asks for it in that conversation: no `hot-updater deploy`, no change to a bundle's rollout, no enabling, promoting or force-updating a bundle, and no dispatching the release jobs (`deploy.yml` with `profile: ota` or `production`, `ota.yml`, `ota-promote.yml`). A merge to `main` sends an update to TestFlight at once and to every store install an hour later (README: OTA updates), so merging stays the user's decision.
- When the user asks for a merge, wait for green CI, then squash merge directly. Never turn on auto-merge: `main` requires neither an approval nor passing checks, so GitHub would not wait for CI. Only merge PRs opened by NelsonGan, unless the user names the PR.
