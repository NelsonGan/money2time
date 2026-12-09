#!/usr/bin/env node
// Grades an eval run's answers for what the mechanical checks cannot see: is
// every figure right for the question's period, did it answer what was asked,
// and what the assistant lacked (context, a tool, a field) to answer better.
// A stronger model reads each case's context, tool results and answer, on the
// developer's Claude subscription (`claude -p`), never the API.
//
//   node scripts/assistant-eval/judge.mjs <run folder>   (reads results.json)
//
// Env: JUDGE_MODEL (default claude-sonnet-5-5), JUDGE_CONCURRENCY (default 4),
// JUDGE_ONLY (case ids). Writes judge.json beside results.json and prints the
// weak and failed cases with their issues.

import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.argv[2];
if (!dir) {
  console.error('usage: judge.mjs <run folder>');
  process.exit(1);
}
const MODEL = process.env.JUDGE_MODEL ?? 'claude-sonnet-5-5';
const CONCURRENCY = Number(process.env.JUDGE_CONCURRENCY ?? 4);
const ONLY = process.env.JUDGE_ONLY?.split(',').map((id) => id.trim());
const run = JSON.parse(readFileSync(join(dir, 'results.json'), 'utf8'));

const SYSTEM = `You review answers from the money assistant inside Money2Time, an expense tracker app. The assistant reads the user's data only through tools that run on the phone; the app draws its chart blocks from the tool results they reference, so a chart shows that result's rows.

For one conversation you get: the context block the assistant was given (today, the month cycle, accounts, categories), the page it was opened from, each question, the tool calls it made with their results (the ground truth), and its answer (Markdown with \`\`\`chart blocks).

Judge as a demanding product owner who wants the best answer this data allows:
- correct: 2 = every figure, date and claim matches the tool results and the period the question means (this month, last month, the card's statement, the payday cycle...). 1 = a minor slip. 0 = a wrong figure, wrong period, invented fact or misread result.
- useful: 2 = answers exactly what the person wanted, the headline gives the answer, nothing important missing. 1 = partly. 0 = off-target, generic or a non-answer.
- issues: short, specific problems (empty when none).
- missing: what the assistant lacked to answer better: a fact the context should have carried (e.g. "the card's statement period", "the loan's payoff date"), a tool or a tool field that does not exist, or a page detail. Only things that would really change the answer; empty when nothing.
- prompt_fix: if the assistant had what it needed but used it badly, one short instruction that would have fixed it; else "".
Reply with one JSON object and nothing else:
{"correct":0-2,"useful":0-2,"issues":["..."],"missing":["..."],"prompt_fix":"..."}`;

/** A dataset as the model read it: columns once, rows as arrays, no app-only keys. */
function compact(dataset) {
  const keys = dataset.columns.map((column) => column.key);
  const extra = new Set();
  for (const row of dataset.rows)
    for (const key of Object.keys(row))
      if (!key.startsWith('_') && !keys.includes(key)) extra.add(key);
  const cols = [...keys, ...extra];
  const meta = Object.fromEntries(
    Object.entries(dataset.meta).filter(([key]) => !key.startsWith('_')),
  );
  const rows = dataset.rows.slice(0, 40).map((row) => cols.map((key) => row[key] ?? null));
  const more = dataset.rows.length > 40 ? ` (+${dataset.rows.length - 40} more rows)` : '';
  return `${JSON.stringify({ ...meta, cols, rows })}${more}`;
}

function caseText(result) {
  const parts = [`# Context\n${result.context}`];
  if (result.testCase.screen)
    parts.push(`# Opened from\n${JSON.stringify(result.testCase.screen)}`);
  result.turns.forEach((turn, index) => {
    parts.push(`# Question ${index + 1}\n${turn.question}`);
    for (const call of turn.toolCalls) {
      const dataset = result.datasets[call.ref];
      parts.push(
        `## Tool ${call.name} ${JSON.stringify(call.input)}${call.ok ? '' : ' (error)'}\n${dataset ? compact(dataset) : '(no result)'}`,
      );
    }
    parts.push(`## Answer ${index + 1}\n${turn.error ? `ERROR: ${turn.error}` : turn.text}`);
  });
  return parts.join('\n\n');
}

function ask(prompt) {
  return new Promise((resolve) => {
    const env = { ...process.env };
    for (const key of ['ANTHROPIC_API_KEY', 'ANTHROPIC_AUTH_TOKEN', 'ANTHROPIC_BASE_URL'])
      delete env[key];
    const proc = spawn(
      'claude',
      [
        '-p',
        '--model',
        MODEL,
        '--tools',
        '',
        '--setting-sources',
        '',
        '--system-prompt',
        SYSTEM,
        '--output-format',
        'json',
      ],
      { env, stdio: ['pipe', 'pipe', 'pipe'] },
    );
    let out = '';
    proc.stdout.on('data', (chunk) => (out += chunk));
    proc.on('close', () => {
      try {
        const text = JSON.parse(out).result ?? '';
        const json = text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1);
        resolve(JSON.parse(json));
      } catch {
        resolve({
          correct: null,
          useful: null,
          issues: [`judge failed: ${out.slice(0, 200)}`],
          missing: [],
          prompt_fix: '',
        });
      }
    });
    proc.stdin.end(prompt);
  });
}

const cases = run.results.filter((result) => !ONLY || ONLY.includes(result.testCase.id));
const verdicts = new Array(cases.length);
let next = 0;
await Promise.all(
  Array.from({ length: Math.min(CONCURRENCY, cases.length) }, async () => {
    while (next < cases.length) {
      const index = next++;
      const result = cases[index];
      verdicts[index] = { id: result.testCase.id, ...(await ask(caseText(result))) };
      process.stderr.write('.');
    }
  }),
);
process.stderr.write('\n');
writeFileSync(join(dir, 'judge.json'), JSON.stringify(verdicts, null, 2));

const score = (v) => (v.correct ?? 0) + (v.useful ?? 0);
const total = verdicts.reduce((sum, v) => sum + score(v), 0);
const perfect = verdicts.filter((v) => score(v) === 4).length;
console.log(`judge: ${perfect}/${verdicts.length} perfect, score ${total}/${verdicts.length * 4}`);
for (const v of [...verdicts].sort((a, b) => score(a) - score(b))) {
  if (score(v) === 4 && !v.missing?.length) continue;
  console.log(`\n[${v.id}] correct ${v.correct} useful ${v.useful}`);
  for (const issue of v.issues ?? []) console.log(`  - ${issue}`);
  for (const gap of v.missing ?? []) console.log(`  + missing: ${gap}`);
  if (v.prompt_fix) console.log(`  > fix: ${v.prompt_fix}`);
}
