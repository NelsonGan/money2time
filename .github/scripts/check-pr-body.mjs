#!/usr/bin/env node
// Checks a pull request description:
// - it describes the branch as it is now: a `<!-- describes <sha> -->` line
//   names the PR's head commit, so any later push fails until the description
//   is rewritten for it;
// - it reads as one final state, not a log of rounds ("after the review fixes");
// - every image and video is an uploaded GitHub attachment (not a local path or
//   another host), and every table row has as many cells as its header.
//
//   node .github/scripts/check-pr-body.mjs <pr number>
//   node .github/scripts/check-pr-body.mjs --file body.md [--head <sha>]
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const args = process.argv.slice(2);
const option = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
let body;
let head = option('--head');
if (option('--file')) body = readFileSync(option('--file'), 'utf8');
else {
  const pr = JSON.parse(
    execFileSync('gh', ['pr', 'view', args[0], '--json', 'body,headRefOid'], { encoding: 'utf8' }),
  );
  body = pr.body;
  head = pr.headRefOid;
}

const problems = [];

// The description must have been written for the branch's latest commit.
const REWRITE =
  'Rewrite the whole description for the branch as it is now (create-pr skill): ' +
  'from the full diff against the base, with screenshots of screens that changed recaptured ' +
  'and anything that no longer applies removed, then end it with `<!-- describes <head sha> -->`.';
const sameCommit = (a, b) =>
  a.toLowerCase().startsWith(b.toLowerCase()) || b.toLowerCase().startsWith(a.toLowerCase());
// The last one counts: an earlier one may be an example quoted in the text.
const describes = [...body.matchAll(/<!--\s*describes\s+([0-9a-f]{7,40})\s*-->/gi)].at(-1)?.[1];
if (head && !describes) problems.push(`no \`<!-- describes ${head} -->\` line. ${REWRITE}`);
else if (head && !sameCommit(head, describes))
  problems.push(
    `the description was written for ${describes}, the branch is now at ${head}. ${REWRITE}`,
  );

// Code fences hold examples, not the description's own images or tables.
const prose = body.replace(/^(```|~~~)[\s\S]*?^\1[^\n]*$/gm, '').replace(/<!--[\s\S]*?-->/g, '');

// A description says what the branch does and how it was checked, as of now.
// How it got there (review rounds, fixes after a review, what an earlier push
// did) belongs in commits and comments, not in the description.
const HISTORY = [
  /\b(?:this|that|last|previous|earlier|first|second|third|another|later|latest) (?:round|iteration)\b/i,
  /\bround (?:\d+|one|two|three)\b/i,
  /\breview (?:fix(?:es)?|feedback|rounds?)\b/i,
  /\b[Aa]fter (?:the |a |an )?(?:\w+ )?(?:code )?review\b/,
  /\bfrom (?:the |a |code )(?:\w+ )?review\b(?! of #)/,
  /\b(?:since|in|than|before|after) (?:the )?(?:last|previous|earlier|prior|first) (?:commit|push|draft|description)\b/i,
  /^(?:#{1,6} |\*\*)?(?:Update[sd]?|Addendum)\b[^|\n]{0,30}:/,
];
for (const line of prose.split('\n')) {
  // Inline code quotes words rather than using them.
  const words = line.replace(/!\[[^\]]*\]\([^)]*\)|`[^`]*`/g, '');
  const match = HISTORY.map((pattern) => pattern.exec(words)).find(Boolean);
  if (match)
    problems.push(
      `"${match[0]}" narrates how the PR got here: describe the final change and the final ` +
        `result of each check instead (${words.trim().slice(0, 100)})`,
    );
}

const media = [
  // ![alt](url), ![alt](<path with spaces>), ![alt](url "title")
  ...prose.matchAll(/!\[[^\]]*\]\(\s*(?:<([^>]+)>|([^)\s]+))(?:\s+["'(][^)]*)?\s*\)/g),
  ...prose.matchAll(/<(?:img|video|source)\b[^>]*\ssrc\s*=\s*(?:"([^"]+)"|'([^']+)')/gi),
].map((match) => match[1] ?? match[2]);
for (const url of media) {
  if (!url.startsWith('https://github.com/user-attachments/'))
    problems.push(`not an uploaded attachment: ${url}`);
}
// An image whose path has a space and no <...> is not an image to Markdown:
// flag it rather than let it pass unseen.
for (const match of prose.matchAll(/!\[[^\]]*\]\(([^)<]*\s[^)]*)\)/g)) {
  if (!/^\S+\s+["'(]/.test(match[1].trim())) problems.push(`image path with a space: ${match[1]}`);
}

const cells = (line) =>
  line
    .trim()
    .replace(/^\||\|$/g, '')
    .split(/(?<!\\)\|/).length;
let header = null;
let inFence = false;
for (const [index, line] of body.split('\n').entries()) {
  if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
  if (inFence || !line.trim().startsWith('|')) {
    header = null;
    continue;
  }
  if (header === null) header = cells(line);
  else if (cells(line) !== header)
    problems.push(`line ${index + 1}: ${cells(line)} cells, the table's header has ${header}`);
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(
  `PR description OK (${media.length} attachments${head ? `, describes ${head.slice(0, 7)}` : ''})`,
);
