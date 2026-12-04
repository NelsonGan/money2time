---
name: source-command-cleanup
description: "Review and fix dead code, bugs, and convention violations in changed files before merging. Use when asked to run cleanup or a pre-merge cleanup pass."
---

You are doing a pre-merge code cleanup pass. Your job is to find and fix real problems — dead code, bugs, convention violations — without changing behavior or adding features.

## Step 1: Discover changed files

Run `git diff main...HEAD --name-only` to get the list of files changed in this branch. If on main with no branch, use `git diff HEAD~5...HEAD --name-only` to get recently touched files. Focus your review on these files only.

Judge each file by its own app's conventions, and skip generated files (`*.generated.ts`, `public/dashboard-assets/`, `media/`). Unused code, hook dependencies, `console.log`, type imports and formatting are linted: leave them to the checks.

## Step 2: Read and audit each file

For each changed file, read it fully and flag issues in these categories:

**Dead / unused code**

- Commented-out code blocks left behind

**Bugs**

- Missing `await` on async calls
- Off-by-one errors or incorrect conditions
- Null/undefined dereferences that are not guarded
- Incorrect logic that contradicts the surrounding code's intent

**Convention violations** (the app's patterns; for `apps/web` and `apps/app-studio` use the rules in the `work-on-website` and `work-on-app-studio` skills: copy in all 32 `messages/*.json`, typed analytics events, `.ts` value imports in tested modules, no imports across apps)

- Raw date logic instead of `dayKeyFromDateLocal()` / `monthKeyFromIsoLocal()` etc.
- Raw currency/hour display instead of `formatAmount()` / `formatHours()`
- Missing `void` on fire-and-forget `triggerHaptic()` calls
- Direct DB access outside of `lib/repositories/`
- State mutations outside of `AppContext` / `useApp()`
- Tracking or tracked-flow changes without matching updates to the authoritative Analytics tables in `README.md` (follow `.agents/skills/maintain-analytics-tracking/SKILL.md`; review payloads, triggers, frequency, sources and destinations even if event names did not change)

**Code quality**

- Duplicate logic that already exists elsewhere in the codebase
- Overly complex logic that can be simplified without changing behavior
- Inconsistent naming relative to the surrounding file

## Step 3: Fix issues

Fix every issue you found. Edits must be surgical — change only the lines needed. Do not:

- Add comments to self-documenting code
- Refactor files that had no issues
- Add new features or error handling for hypothetical cases
- Change behavior

## Step 4: Run checks

Run `.github/scripts/verify.sh` and fix what it reports that your changes caused. If analytics is affected, reconcile the README's tables with the implementation before completing the cleanup.

## Step 5: Report

After all fixes are done, output a concise summary grouped by file:

```
### path/to/file.ts
- Removed unused `foo` import
- Fixed missing `await` on updateSettings call
- Replaced raw date math with dayKeyFromDateLocal()
```

If a file had no issues, omit it from the report. If no issues were found anywhere, say so.
