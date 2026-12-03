---
name: update-whats-new
description: "Write the store \"What's New\" release note for money2time in App Studio's listing copy (apps/app-studio) and open a PR. Use when someone asks to update the What's New / release notes / store listing copy, after a batch of user-facing commits has landed, or before cutting a release to the App Store or Play."
---

# Writing the next What's New

The store note lives in App Studio, `apps/app-studio/src/data/appDescriptions.ts`, as a
`whatsNew` field on each of **23 locale entries**. Paths below are relative to the
repository root unless a step `cd`s into `apps/app-studio`.
That file is the single source for both stores. Uploading is a separate act (the
Descriptions view, or `npm run upload:*`); this skill only writes the copy and opens the PR.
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
- **No em or en dashes**, here or in any translation. Commas, colons, parentheses. This is
  the app's copywriting rule and the store note is app copy.
- Blank line, then **one finance or time quote**, one sentence, **no attribution**.

The quote rotates and **must not repeat**. Every quote used up to the move into this
repository (2026-11-09):

```text
A budget is telling your money where to go instead of wondering where it went.
A stitch in time saves nine.
A little planning today saves time and money tomorrow.
A penny saved is a penny earned.
A place for everything, and everything in its place.
An investment in knowledge pays the best interest.
Before borrowing money from a friend, decide which you need most.
Clear accounts make good friends.
Beware of little expenses; a small leak will sink a great ship.
Do not save what is left after spending, but spend what is left after saving.
Don't put all your eggs in one basket.
Frugal living isn't about choosing poverty; it's about choosing to spend your life energy on what truly matters to you.
Frugality can make a poor person rich.
Frugality is enjoying the virtue of getting good value for every minute of your life energy and from everything you have the use of.
He who has little is not poor, but he who wants more.
I have learned to seek my happiness by limiting my desires, rather than in attempting to satisfy them.
I'm not really frugal or thrifty. I just don't waste money on little things that don't matter, but spend on big things that do.
Know what you own, and know why you own it.
Little by little, a little becomes a lot.
Lost time is never found again.
Many hands make light work.
Money is a good servant but a bad master.
Never spend your money before you have it.
Rather go to bed without supper than rise in debt.
Saving today gives you more choices tomorrow.
Short reckonings make long friends.
Slow and steady wins the race.
Take care of the pennies and the pounds will take care of themselves.
The art is not in making money, but in keeping it.
The greatest wealth is to live content with little.
The price of anything is the amount of life you exchange for it.
Time is money.
Time is more valuable than money; you can get more money, but you cannot get more time.
Time is the coin of your life. Only you can determine how it will be spent.
Time is the most valuable thing a person can spend.
Time spent together is time well spent.
Too many people spend money they haven't earned, to buy things they don't want, to impress people they don't like.
Waste not, want not.
Watch where your money goes, for it carries the hours you worked to earn it.
Wealth consists not in having great possessions, but in having few wants.
What you call saving is just making a deal for the future.
You may delay, but time will not.
```

Then add the ones used since, from this repository's history:

```bash
F=apps/app-studio/src/data/appDescriptions.ts
for c in $(git log --format=%h origin/main -- $F); do
  git show "${c}:${F}" 2>/dev/null |
    python3 -c "import sys,re;m=re.search(r'whatsNew: \`(.*?)\`,',sys.stdin.read(),re.S);print(m.group(1).rsplit(chr(10),1)[-1] if m else '')"
done | sort -u
```

Note the **braces**: in zsh, `$c:path` is parsed as a substitution modifier and you get a
diff instead of the file, silently comparing against the wrong text. Use `"${c}:${F}"`.
When you write a note, add its quote to the list above in the same PR, so the list stays
whole. Reach for something that fits the release rather than the most famous quote left.

## 4. Translate all 22 others

Do it yourself, inline, in the same edit. (`/api/translate` exists but wants
`ANTHROPIC_API_KEY` and a running Next server; every past note was translated inline.)

The locales, in file order: `en zh de fr es pt it nl ru ja ko hi id tr vi th pl uk sv nb
da ms fil`. Match with `^  [a-z]{2,3}: {` — **`fil` is three letters** and a `{2}` regex
drops it.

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

```bash
cd apps/app-studio && npm ci && npx tsc --noEmit
```

Then check three things that `tsc` cannot see:

1. **All 23 entries changed**, and each has the same bullet count as English plus a quote
   line. `git diff --stat` is roughly symmetric; it is exactly N/N only when the bullet
   count matches the previous release.
2. **No em or en dash** anywhere in the diff: `git diff -U0 | grep -n '[–—]'`.
3. **Every locale's note is under 500 characters.** Play's release note cap is 500 and
   `uploadAndroidReleaseNotes` in `src/data/storeUpload.mjs` **silently truncates** with
   `.slice(0, 500)` rather than failing, so an overrun ships a note cut off mid-word with
   the quote gone. Russian, Hindi, Thai and German run longest. The App Store's 4000 never
   binds.

```bash
python3 - <<'PY'
import re
src = open('src/data/appDescriptions.ts').read()
for loc, note in re.findall(r"\n  ([a-z]{2,3}): \{.*?whatsNew: `(.*?)`,", src, re.S):
    flag = '  <-- OVER 500' if len(note) > 500 else ''
    print(f"{loc:4} {len(note):4}{flag}")
PY
```

## 6. Branch, commit, PR

Name the release after its headline feature (the slug the PR title uses too):

```bash
cd "$(git rev-parse --show-toplevel)"
git add apps/app-studio/src/data/appDescriptions.ts .claude/skills/update-whats-new/SKILL.md .agents/skills/update-whats-new/SKILL.md
git commit -m "Update What's New for the <slug> release across all locales"
git push -u origin HEAD
gh pr create --title "Update What's New for the <slug> release across all locales" --body "..."
```

A change confined to `apps/app-studio` and the skills runs only the `App Studio` workflow and
cuts no store build. Body: one opening line ("Two lines this release, in all 23 locales:"),
the **English note in a fenced block**, then a sentence per line saying which app PR it came
from as `#NNN`, with the *why* for anything a reader would not guess from the bullet. Close
with the rotating-quote note and that `npx tsc --noEmit` passes. Append this session's own
attribution block, the one the system prompt gives you, rather than copying a previous PR's
session URL.

Open the PR and stop. Do not merge, and do not upload to either store: an upload writes to a
live listing and is the user's call.
