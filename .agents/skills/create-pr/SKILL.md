---
name: create-pr
description: "Create a pull request or rewrite an existing PR description with a one-line summary, plain-language changes, a verification table, evidence tables of screenshots, GIFs or video, and possible regression risks. Use when asked to open a PR or improve its title or description, and after every push to a branch with an open PR."
---

# Create a PR

Write for a reviewer who has not seen the conversation. Describe the final change in plain English, with short sentences and no jargon in the summary or change bullets.

The description is a snapshot of the branch as it is now, never a changelog. After every push to an open PR, rewrite the whole body with this skill:

- Start again from the full diff against the base. Do not patch the old body or describe only the latest push.
- Recapture each screenshot, GIF or video of a screen the push changed, and drop evidence of states that no longer exist.
- Each Verification row gives the final result on the final code: rerun the checks the push affects. No review rounds, "after the review fixes", "this round" or what an earlier version did; that history lives in commits.

## Prepare

- Read the repository instructions and any PR template. Inspect the branch, working tree, full diff against the target branch, and existing PR before writing.
- Assess analytics impact for every change. If tracking or a tracked flow changes, update the [Analytics](../../../README.md#analytics) tables in `README.md` in the same change, and explain any PostHog volume change (against the README event budget) in the PR.
- Assess Web Dashboard impact for every change: does `apps/web` show, edit or parse what changed? Its website change (`apps/web`) goes in the same PR; give it a row in the Verification table: what was checked on the dashboard, or "No impact" and why.
- For a change to visible UI, find the mockup it was built from (the [ui-mockups](../ui-mockups/SKILL.md) skill saves it in `.github/pr-assets/<topic>/`) and the notes on what was taken from it. If there is none and the change alters how a screen looks, make one and check the UI against it before opening the PR. A UI change without a mockup says why (no visible design change, the user supplied the design, or no image backend worked).
- This repository holds the app (`apps/mobile`), the Workers (`apps/cloudflare`), the website (`apps/web`) and App Studio (`apps/app-studio`). Work that spans them goes in one PR. Name the apps it changes, run `.github/scripts/verify.sh`, and say what merging does: `apps/web` deploys the website at once, `apps/mobile` sends an update (native ones wait for Monday), a Worker change deploys that Worker, and App Studio deploys nothing.
- Run the repository's checks for code changes; when only rewriting a description, reuse results verified on the same commit and name any gaps.
- Commit only the intended changes, preserve unrelated work, and push the branch before writing. When rewriting a PR, update that PR instead of opening a duplicate.

## Description

Start with one sentence explaining what the PR achieves. No Summary heading is needed. Then use these sections, with a blank line before each list and table:

### What changed

- Describe each meaningful change or fix as a straightforward bullet about behavior or outcome.
- Group related work. Avoid a file-by-file inventory, implementation names, acronyms, and narration of the development process.

### Verification

- Report checks in one table, one row per check: what was checked, where, and the result. Lead each result with ✅ passed, ❌ failed, ⚠️ not tested or partial, or ➖ no impact, then say what happened in a few words.

  ```markdown
  | Check                           | Where                                                | Result                                        |
  | ------------------------------- | ---------------------------------------------------- | --------------------------------------------- |
  | Swipe back from November to May | Android, Pixel 10 emulator (Android 16), local Metro | ✅ Every month shows its own budget           |
  | Same swipes, both directions    | iOS, iPhone 18 Pro simulator (iOS 27.0)              | ✅ Matches the header, layout unchanged       |
  | `pnpm run check`, `pnpm test`   | Local                                                | ✅ 283 suites, 3,901 tests                    |
  | Household page                  | Not run: needs a signed-in shared ledger             | ⚠️ Same change as Budget, covered by the test |
  | Against the mockup              | iOS, iPhone 18 Pro simulator, light and dark         | ✅ Same hierarchy; theme tokens, not its pink |
  | Web Dashboard                   |                                                      | ➖ No impact: native page layout only         |
  | Analytics                       |                                                      | ➖ No impact: no events or screens changed    |
  ```

- A UI change has an "Against the mockup" row: what matched the mockup, and each deliberate difference and why (a project rule, an existing primitive, real data). Without a mockup, the row says why there is none.
- Name the platform, device or simulator, and whether the backend was local, staging, or production when relevant. Distinguish manual checks, automated checks, and pending CI. Keep untested platforms or paths, the Web Dashboard row, and the Analytics row in the table instead of in loose paragraphs.
- A setup worth knowing (seeded data, an account state, the build used) goes in one sentence above the table. After the table, one line says what merging does, such as "**Merging** sends an update."
- For instructions-only changes without UI testing, the table has the documentation checks and a row saying no app behavior changed. Leave out the Evidence section; screenshots of unchanged app screens are not required.

### Evidence

After UI testing, always show the final UI here. Evidence goes in tables, never scattered between paragraphs:

- **Group by device.** Start each group with one bold line naming the device, such as `**Android · Pixel 10 emulator (Android 16)**`, then its table. One table per group; do not repeat the setup already given under Verification.
- **Every image and GIF sits in a table cell, with a header that says what it shows.** Never put an image alone between paragraphs or several images on one line. Center the columns (`| :---: |`). Captions go in the header or the first column, not only in alt text, and alt text never contains `|`.
- **Mockup and result** (when a mockup guided the change): `| | Mockup | Result |` with one row per screen or state, the mockup beside a screenshot of the built UI in the same state and theme. Add a Before column when a before was captured. The mockup is an attachment like any screenshot, never committed.
- **Before and after** (only when both were captured): `| | Before | After |` with one row per state, the first column naming the state. Without a before: one column per platform, screen, or theme (`| iOS | Android |`, `| Light | Dark |`). Use up to four phone screenshots per row, and one or two for iPad, web, or other wide captures.
- **Numbers and observations** (measurements, a step-by-step result) go in a table of their own, like `| Swipe | Header | Old code | With the fix |`. Long logs or test output go in a collapsed `<details>` block.

```markdown
**Android · Pixel 10 emulator (Android 16)**

|              |                                          Before                                           |                                           After                                            |
| :----------- | :---------------------------------------------------------------------------------------: | :----------------------------------------------------------------------------------------: |
| July         |            ![Blank July page](.github/pr-assets/budget-pager/before-july.png)             |     ![July budget ring and categories](.github/pr-assets/budget-pager/after-july.png)      |
| Swiping back | ![Old code swiping from November to May](.github/pr-assets/budget-pager/before-swipe.gif) | ![Fixed code swiping from November to May](.github/pr-assets/budget-pager/after-swipe.gif) |
```

Pick the medium that shows the change, and record motion only when a still cannot show it:

- **Screenshot** by default, for any state a still image shows: a layout, a label, a value, an error, an empty state.
- **GIF** when the change is the motion itself: an animation, a gesture, a transition, swiping or scrolling, a loading-to-loaded step, or a bug that appears over time. Keep it under about 10 seconds and 10 MB, cropped to the action. GIFs autoplay and loop inside a table cell, so a before and after play side by side. Record with the `agent-device` command from `device_open` (its help lists the recording command), then convert:

  ```bash
  ffmpeg -y -ss 1 -t 8 -i recording.mp4 \
    -vf "fps=12,scale=360:-1:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=5" \
    -loop 0 .github/pr-assets/<topic>/after-swipe.gif
  ```

- **Video (MP4)** only for a flow too long for a GIF (more than about 15 seconds) or one that needs full frame rate. Keep it under 10 MB. GitHub plays a video only when it is alone on its own line, and shows a bare link inside a table, so put it under the group's table after a bold caption line, as `![Caption](.github/pr-assets/<topic>/flow.mp4)` alone on its line: `--attach` rewrites it to the bare URL that GitHub plays.

**Upload images and videos as GitHub attachments with `gh`'s `--attach`; never commit them.**

- Save captures in `.github/pr-assets/<topic>/` (one kebab-case folder per PR, ignored by git) or anywhere outside the repository. Reference each one in the description by its local path, `![Split bill after the fix](.github/pr-assets/split-bill-name-typing/after.png)`, inside its table cell, and pass the same path to `--attach` on `gh pr create`, `gh pr edit` or `gh pr comment`: `gh` uploads the file and rewrites the reference to its GitHub URL. Repeat `--attach` per file (up to 50 per command). A file the description does not reference is appended at the end, outside any table, so reference every file you attach.
- To add evidence to an existing PR, run `gh pr edit <number> --body-file <file> --attach <path> …` with the full new description; without `--body-file`, `gh pr edit --attach` appends the files to the current one. If some uploads fail, `gh` still updates the PR with the ones that worked and exits non-zero.
- Then run `node .github/scripts/check-pr-body.mjs <number>`: it fails on an out-of-date `describes` line, on wording about review rounds, on any image or video that is not an uploaded attachment, and on a table row with the wrong number of cells.
- Never commit PR evidence. Do not invent attachments, expose private account data, or claim unrun checks passed.

### Possible regression risks

- Name concrete existing behavior that could break because of this diff, plus the checks that reduce the risk or any remaining gap. Use plain language.
- Keep this proportional. For instructions-only work, say no app behavior changes. Never claim zero risk for an app change or list unrelated hypothetical problems.

Add another section only when a reviewer needs it to decide, such as a required app rebuild, release order, data change, or follow-up, in everyday language.

## Publish and verify

Use a concise title about the result. End the body with `<!-- describes <sha> -->`, the full SHA of the commit you just pushed: the check below and the PR description CI check fail while it names an older commit. Write the body to a temporary file and use `gh pr create --body-file` or `gh pr edit --body-file`. The skill does not authorize merging or deploying.

Read the published title and body back to verify formatting, links, and accuracy. Return the PR link.
