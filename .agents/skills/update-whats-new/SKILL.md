---
name: update-whats-new
description: "Write the store \"What's New\" release note for money2time in App Studio's listing copy (apps/app-studio) and open a PR. Use when someone asks to update the What's New / release notes / store listing copy, after a batch of user-facing commits has landed, or before cutting a release to the App Store or Play."
---

# Writing the next What's New

The store note lives in App Studio, `apps/app-studio/src/data/appDescriptions.ts`, as a
`whatsNew` field on each of **23 locale entries**. Paths below are relative to the
repository root unless a step `cd`s into `apps/app-studio`.
That file is the single source for both stores. Uploading is a separate act (the
Descriptions view, or `pnpm run upload:*`); this skill only writes the copy and opens the PR.
For anything else in App Studio (running it, scenes, uploads) see
[work-on-app-studio](../work-on-app-studio/SKILL.md).

Two things about the shape of the change, both easy to get wrong:

- **The note is replaced, not appended.** A What's New is what changed in *this* release,
  not a changelog that grows. `git diff --stat` is roughly symmetric, exactly so when the
  bullet count is unchanged.
- **All 23 locales move together.** English is the source; the other 22 are translated in
  the same commit. A locale left on the previous release ships last month's note to those
  users, and nothing in CI catches it.

## 1. Find the boundary

Everything already described is off the table. Two signals, and you need both:

```bash
git status --porcelain          # must be empty; stop and ask if it is not
git fetch origin && git switch -c whats-new-<slug>-release origin/main   # or your worktree's branch
F=apps/app-studio/src/data/appDescriptions.ts
git log -1 --format='%h %ad %s' --date=iso origin/main -- $F   # when the last note landed
sed -n '/^  en: {/,/^  },/p' $F | sed -n '/whatsNew/,/`,$/p'    # what it said
```

App Studio moved into this repository on 2026-11-09 without its history. If the last
commit touching the file is that move (its subject starts "Move the website and App Studio"), the
note it holds is the batch-receipts release, written 2026-11-09 08:37 +0800: count from that
date instead.

Then list the app commits since that date, with a day of overlap because a note is usually
written a day or two after the commits it covers:

```bash
git log --format="%h %ad %s" --date=short --since=<date minus 1 day> origin/main
```

Read the previous English note and strike anything it already announced. What is left is
the candidate set.

## 2. Keep only what a user would notice

Drop version bumps, CI and tooling, docs and `CLAUDE.md`, refactors, analytics volume
changes, test-only work, and internal cleanups. Drop commits confined to `apps/web` or
`apps/app-studio` as well: the website and the store assets are not in the app release
(`git log -- apps/mobile apps/cloudflare` lists only what can be). Judgment calls are real here: "Redraw
alternate app icon artwork" is not news if the previous note already announced alternate
icons, and a fix nobody could have hit is not worth a line.

Read the PR body or the diff when a commit title is ambiguous. A line has to be something
a user can recognise having wanted.

**Measure any quantitative claim against the last shipped release, not against the PR's own
baseline.** A PR reports the delta it is responsible for, which is often the delta from an
intermediate state that never shipped. The currencies release nearly announced "Reduced app
size" on #481's "76.51 MiB to 23.53 MiB", which is the saving against #480 in the same
release; against the previous store build the same imagery went from 2.8 MiB to 23.5 MiB,
so the app in fact grew by 20 MiB. Compare the release tag or version-bump commit to `main`:

```bash
# The app moved to apps/mobile; a commit from before the move keeps it at the root.
for r in <last version-bump commit> main; do printf "%s  " $r
  d=apps/mobile/assets; git cat-file -e "$r:$d" 2>/dev/null || d=assets
  git ls-tree -r -l $r -- "$d" | awk '{s+=$4} END{printf "%.1f MiB\n", s/1048576}'; done
```

Narrow the path to what actually ships. Assets under `assets/` are only bundled when some
`require()` reaches them, so a directory of source art (`icon-source-sheets`, the raw
`icon-packs` behind the atlases) inflates the repo without touching the binary; grep the
generated registry to see which directory the app really loads.

**If nothing user-facing is left, stop and say so.** Do not open an empty PR.

## 3. Write the English

**Match the June and July notes, not the Aug 28 to Sep 3 ones.** Those three were written by
Claude and read like it; the earlier ones are the user's own voice and are the register to
copy. Both are in [references/past-notes.md](references/past-notes.md), in all 23 locales.
The English of one of them:

```
- Fixed slowness on some devices
- Added the ability to bulk create transactions
- Added Singapore bank/e-wallet logos

Do not save what is left after spending, but spend what is left after saving.
```

- **At most five bullets.** Features first, then fixes.
- **One bare clause per bullet**, opening `Added` / `Fixed` / `Reduced` / `Revamped`.
  Roughly ten words, and **no comma**. A bullet that wants a comma is doing too much: drop
  the qualifier, or split it in two.
- **Four tics to avoid**, all of which crept into the Claude-written notes:
  - the contrast: "on its own day, **not just** the same day every month"
  - the trailing qualifier: "over 2,000 **to pick from**", "**up from 39**", "in a smaller app"
  - the example list: "for currencies with big numbers, **like the rupiah and won**"
  - the second-person imperative: "**Hold** a transaction to duplicate it onto any day you pick"
- **Name what changed, not how it was built.** "Added the ability to bulk create
  transactions", not "Added a hold-to-select toolbar with a bulk create action".
- **Round numbers down and hedge them.** "Added over 100 more currencies", not "39 to 159".
  A precise count invites a mismatch with the PR, ages badly, and means nothing to a reader.
- **Do not mention platform names in release notes**, including Android, iPhone, or iOS.
  Omit platform labels even for a single-platform fix or feature, in English and every translation.
- **Never tag a feature as Pro**, however much of it sits behind the paywall. The Aug 28
  note's "Added alternate app icons for Pro" is the one exception in the history and is not
  the pattern to follow; albums, budgets and loans all shipped untagged. Announce what is in
  the release and let the paywall speak for itself. Do not ask about this per release.
- Blank line, then **one finance or time quote**, one sentence, **no attribution**.

The quote rotates and **must not repeat**: pick one that is not in
`apps/app-studio/src/data/whatsNewQuotes.json` and append it there (the test checks the
note's English quote is that file's last entry and that none repeats). Reach for
something that fits the release rather than the most famous quote left.

## 4. Translate all 22 others

Do it yourself, inline, in the same edit. (`/api/translate` exists but wants
`ANTHROPIC_API_KEY` and a running Next server; every past note was translated inline.)

- Read that locale's June/July note in [references/past-notes.md](references/past-notes.md) for its register (verb form and
  formality differ per language: `Lade till` in sv, `Nagdagdag ng` in fil, `...しました` in ja).
- **Stay as terse as the English.** A translation is not the place to add back the qualifier
  the English bullet dropped; the target-language bullet is one clause too.
- Keep **Money2Time** untranslated.
- Translate the quote **idiomatically**. If the language has its own proverb saying the same
  thing, use it; a literal rendering of an English aphorism reads like a machine.
- Keep the bullet structure identical, one bullet per English bullet, `- ` prefix.
- The `description` field above it is not part of this change. Leave it alone.

## 5. Verify before the PR

From `apps/app-studio`: `pnpm test` (every locale has a note with English's bullet count, none
over Play's 500 characters, which the upload truncates silently, no long dashes, a new quote)
and `pnpm exec tsc --noEmit`.

## 6. Branch, commit, PR

Name the release after its headline feature (the slug the PR title uses too):

```bash
cd "$(git rev-parse --show-toplevel)"
git add apps/app-studio/src/data/appDescriptions.ts apps/app-studio/src/data/whatsNewQuotes.json
git commit -m "Update What's New for the <slug> release across all locales"
git push -u origin HEAD
gh pr create --title "Update What's New for the <slug> release across all locales" \
  --body "...<!-- describes $(git rev-parse HEAD) -->"
```

A change confined to `apps/app-studio` and the skills runs only the `App Studio` workflow and
cuts no store build. Body: one opening line ("Two lines this release, in all 23 locales:"),
the **English note in a fenced block**, then a sentence per line saying which app PR it came
from as `#NNN`, with the *why* for anything a reader would not guess from the bullet. Close
with the rotating-quote note and that `pnpm exec tsc --noEmit` passes. Append this session's own
attribution block, the one the system prompt gives you, rather than copying a previous PR's
session URL.

Open the PR and stop. Do not merge, and do not upload to either store: an upload writes to a
live listing and is the user's call.
