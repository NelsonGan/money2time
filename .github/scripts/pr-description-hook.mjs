#!/usr/bin/env node
// Agent hook, run after every shell command (.claude/settings.json and
// .codex/hooks.json). After a `git push` to a branch with an open pull request,
// it checks that the PR's description describes the commit just pushed
// (check-pr-body.mjs) and, if not, tells the agent to rewrite it now, while it
// still remembers the change.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

let input;
try {
  input = JSON.parse(readFileSync(0, 'utf8'));
} catch {
  process.exit(0);
}
const raw = input?.tool_input?.command ?? input?.tool_input?.cmd ?? '';
const command = Array.isArray(raw) ? raw.join(' ') : String(raw);
// `git` as the command itself (not words inside a heredoc or a message), with
// optional global flags such as `-C <dir>`, then `push`.
const push =
  /(?:^|[;&|(]\s*)git(?:\s+-C\s+\S+|\s+-c\s+\S+|\s+--[\w-]+(?:=\S+)?)*\s+push\b(?![^\n;&|]*(?:--dry-run|--delete|\s-d\b))/m;
const pushed = push.exec(command);
if (!pushed) process.exit(0);

// The push runs where the command put it: after a `cd <dir>`, or in `git -C <dir>`.
const before = command.slice(0, pushed.index + pushed[0].length);
const dirs = [...before.matchAll(/(?:^|[;&|(]\s*)(?:cd|git\s+-C)\s+("[^"]+"|'[^']+'|\S+)/gm)];
const cwd = dirs.reduce((dir, match) => {
  const next = resolve(dir, match[1].replace(/^["']|["']$/g, '').replace(/^~(?=\/|$)/, homedir()));
  return existsSync(next) ? next : dir;
}, input.cwd || process.cwd());
const run = (file, args) =>
  execFileSync(file, args, { cwd, encoding: 'utf8', timeout: 20_000, stdio: 'pipe' }).trim();

let pr;
try {
  pr = JSON.parse(run('gh', ['pr', 'view', '--json', 'number,state,body,headRefOid']));
} catch {
  process.exit(0); // no PR for this branch, or gh/git unavailable
}
if (pr.state !== 'OPEN') process.exit(0);
// What GitHub has, not the local HEAD: a rejected push changed nothing.
const head = pr.headRefOid;

const checker = join(dirname(fileURLToPath(import.meta.url)), 'check-pr-body.mjs');
const bodyFile = join(tmpdir(), `pr-${pr.number}-body.md`);
writeFileSync(bodyFile, pr.body ?? '');
let problems;
try {
  execFileSync('node', [checker, '--file', bodyFile, '--head', head], { stdio: 'pipe' });
  process.exit(0);
} catch (error) {
  problems = String(error.stderr || error.message).trim();
}

const message = [
  `You pushed ${head.slice(0, 7)} to a branch with open PR #${pr.number}, and its description is now out of date:`,
  problems,
  '',
  'Before you go on or report back, rewrite the whole PR description with the create-pr skill so it describes the branch as it is now:',
  '- Start from the full diff against the base branch, not from the old description or only this push.',
  '- Recapture every screenshot or GIF of a screen this push changed; drop evidence of states that no longer exist.',
  '- Each Verification row gives the final result on the final code. No review rounds, "after the review fixes", "this round" or what an earlier push did.',
  `- End the body with \`<!-- describes ${head} -->\`, publish it with \`gh pr edit ${pr.number} --body-file <file>\`, then run \`node .github/scripts/check-pr-body.mjs ${pr.number}\`.`,
].join('\n');

process.stdout.write(
  JSON.stringify({
    hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: message },
  }),
);
