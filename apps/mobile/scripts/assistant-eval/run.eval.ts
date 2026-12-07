// Runs the assistant's question bank against demo data through the local
// bridge (Claude Haiku on the developer's Claude subscription), grades each
// answer and writes an HTML report.
//
//   node ../cloudflare/workers/receipt-scanner/dev/assistant-bridge.mjs &
//   pnpm assistant:eval                       # every case
//   EVAL_ONLY=budget,grab pnpm assistant:eval # some cases
//
// Env: EVAL_ONLY (ids), EVAL_PROMPT_FILE (a system prompt to try instead of
// the Worker's), EVAL_EFFORT (low|medium|high), EVAL_CONCURRENCY (default 3),
// EVAL_OUT (folder, default .github/pr-assets/ai-assistant/eval/<time>),
// EVAL_TODAY (default 2026-12-07), ASSISTANT_BRIDGE (default http://127.0.0.1:8790).

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { AssistantConversation } from '../../features/assistant/agent/loop';
import type { StepTransport } from '../../features/assistant/agent/protocol';
import { demoAssistantData } from '../../features/assistant/dev/demoAssistantData';
import { buildContextBlock } from '../../features/assistant/engine/context';
import type { Dataset } from '../../features/assistant/engine/types';
import { EVAL_CASES, type EvalCase } from './cases';
import { type Check, gradeTurn, type StepUsage, type TurnRecord } from './grade';
import { writeReport } from './report';

const WORKER_SRC = '../../../cloudflare/workers/receipt-scanner/src';
const { ASSISTANT_SYSTEM_PROMPT } = require(`${WORKER_SRC}/assistant/prompt`);
const { ASSISTANT_TOOLS } = require(`${WORKER_SRC}/assistant/tools`);

const BRIDGE = process.env.ASSISTANT_BRIDGE ?? 'http://127.0.0.1:8790';
const TODAY = process.env.EVAL_TODAY ?? '2026-12-07';
const CONCURRENCY = Number(process.env.EVAL_CONCURRENCY ?? 3);
const SYSTEM: string = process.env.EVAL_PROMPT_FILE
  ? readFileSync(process.env.EVAL_PROMPT_FILE, 'utf8')
  : ASSISTANT_SYSTEM_PROMPT;
const ONLY = process.env.EVAL_ONLY?.split(',').map((id: string) => id.trim());
const REPO = resolve(__dirname, '../../../..');
const OUT =
  process.env.EVAL_OUT ??
  join(
    REPO,
    '.github/pr-assets/ai-assistant/eval',
    new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19),
  );

export interface CaseResult {
  testCase: EvalCase;
  turns: (TurnRecord & { checks: Check[] })[];
  datasets: Record<string, Dataset>;
  context: string;
}

function bridgeTransport(usage: StepUsage[]): StepTransport {
  return async (request) => {
    const res = await fetch(`${BRIDGE}/step`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        conversationId: request.conversationId,
        system: SYSTEM,
        tools: ASSISTANT_TOOLS,
        messages: request.messages,
        effort: process.env.EVAL_EFFORT,
      }),
    });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error ?? `bridge ${res.status}`);
    usage.length = 0;
    for (const entry of body.usage ?? []) {
      const u = entry.usage;
      usage.push({
        input: u.input_tokens ?? 0,
        cacheRead: u.cache_read_input_tokens ?? 0,
        cacheWrite: u.cache_creation_input_tokens ?? 0,
        output: u.output_tokens ?? 0,
      });
    }
    if (body.total_usage && usage.length)
      usage[usage.length - 1].output = body.total_usage.output_tokens ?? 0;
    return {
      content: body.content,
      stopReason: body.stop_reason === 'tool_use' ? 'tool_use' : 'end_turn',
    };
  };
}

async function runCase(testCase: EvalCase): Promise<CaseResult> {
  const { data, demo } = demoAssistantData(testCase.profile, TODAY);
  const usage: StepUsage[] = [];
  const conversation = new AssistantConversation(bridgeTransport(usage), () => data);
  const context = buildContextBlock(data, {
    language: testCase.language ?? 'English',
    userName: demo.userName,
    screen: testCase.screen,
    groupNames: demo.groups.map((group) => group.name),
  });
  const turns: CaseResult['turns'] = [];
  for (const [index, question] of testCase.turns.entries()) {
    const started = Date.now();
    let record: TurnRecord;
    try {
      const result = await conversation.ask(question, {
        context: index === 0 ? context : undefined,
      });
      record = {
        question,
        text: result.text,
        toolCalls: result.toolCalls,
        steps: result.steps,
        ms: 0,
        usage: [...usage],
      };
    } catch (error) {
      record = {
        question,
        text: '',
        toolCalls: [],
        steps: 0,
        ms: 0,
        usage: [],
        error: String(error),
      };
    }
    record.ms = Date.now() - started;
    const checks = gradeTurn(
      testCase,
      record,
      conversation.datasets,
      index === testCase.turns.length - 1,
      data.hourlyRateForDate(TODAY),
    );
    turns.push({ ...record, checks });
    const failed = checks.filter((check) => !check.ok).map((check) => check.name);
    process.stdout.write(
      `${testCase.id}#${index + 1} ${record.ms}ms ${record.steps} steps ${failed.length ? `FAIL ${failed.join(',')}` : 'ok'}\n`,
    );
  }
  return { testCase, turns, datasets: Object.fromEntries(conversation.datasets), context };
}

test(
  'assistant eval',
  async () => {
    const cases = EVAL_CASES.filter((testCase) => !ONLY || ONLY.includes(testCase.id));
    const results: CaseResult[] = new Array(cases.length);
    let next = 0;
    await Promise.all(
      Array.from({ length: Math.min(CONCURRENCY, cases.length) }, async () => {
        while (next < cases.length) {
          const index = next++;
          results[index] = await runCase(cases[index]);
        }
      }),
    );
    mkdirSync(OUT, { recursive: true });
    writeFileSync(
      join(OUT, 'results.json'),
      JSON.stringify({ system: SYSTEM, today: TODAY, results }, null, 2),
    );
    const summary = writeReport(OUT, results, {
      system: SYSTEM,
      effort: process.env.EVAL_EFFORT ?? 'default',
    });
    process.stdout.write(`${summary}\n`);
    process.stdout.write(`report: ${join(OUT, 'report.html')}\n`);
  },
  60 * 60_000,
);
