#!/usr/bin/env node
// Checks a pull request description after `gh pr create/edit --attach`:
// every image and video is an uploaded GitHub attachment (not a local path or
// another host), and every table row has as many cells as its header.
//
//   node .github/scripts/check-pr-body.mjs <pr number>
//   node .github/scripts/check-pr-body.mjs --file body.md
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const [flag, value] = process.argv.slice(2);
const body =
  flag === '--file'
    ? readFileSync(value, 'utf8')
    : JSON.parse(execFileSync('gh', ['pr', 'view', flag, '--json', 'body'], { encoding: 'utf8' }))
        .body;

const problems = [];
// Code fences hold examples, not the description's own images or tables.
const prose = body.replace(/^(```|~~~)[\s\S]*?^\1[^\n]*$/gm, '');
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
console.log(`PR description OK (${media.length} attachments)`);
