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
const media = [
  ...body.matchAll(/!\[[^\]]*\]\(([^)\s]+)\)/g),
  ...body.matchAll(/<(?:img|video|source)[^>]*\ssrc="([^"]+)"/g),
].map((match) => match[1]);
for (const url of media) {
  if (!url.startsWith('https://github.com/user-attachments/'))
    problems.push(`not an uploaded attachment: ${url}`);
}

const cells = (line) =>
  line
    .trim()
    .replace(/^\||\|$/g, '')
    .split(/(?<!\\)\|/).length;
let header = null;
for (const [index, line] of body.split('\n').entries()) {
  if (!line.trim().startsWith('|')) {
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
