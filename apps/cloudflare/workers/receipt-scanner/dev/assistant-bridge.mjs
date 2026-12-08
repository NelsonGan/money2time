#!/usr/bin/env node
// Local stand-in for OpenRouter while developing the assistant: it answers the
// Worker's one-step requests with Claude Haiku through `claude -p`, on the
// developer's Claude subscription, so testing on a phone or running the eval
// costs no API tokens.
//
// `claude -p` runs its own tool loop, so this bridge keeps one `claude` process
// per question and turns it into steps: when the model calls a tool (through
// the MCP stub next to this file), the pending /step request returns those
// tool_use blocks; the next /step carries the phone's tool_result blocks, which
// go back to the waiting tool calls. A follow-up question resumes the same
// Claude session, so the model sees the real earlier turns.
//
//   node dev/assistant-bridge.mjs            (port 8790, or ASSISTANT_BRIDGE_PORT)
//   ASSISTANT_DEV_BRIDGE=http://127.0.0.1:8790 in .dev.vars sends the Worker here.
//
// POST /step  { conversationId, system, tools, messages, model?, effort? }
//          -> { content, stop_reason, usage, steps }
// Model: claude-haiku-5-5 (never the `haiku` alias, which is an older model).

import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PORT = Number(process.env.ASSISTANT_BRIDGE_PORT ?? 8790);
const MODEL = process.env.ASSISTANT_BRIDGE_MODEL ?? 'claude-haiku-5-5';
const BATCH_MS = Number(process.env.BRIDGE_BATCH_MS ?? 600); // wait for the rest of a message's tool calls (claude streams them one by one)
const STEP_TIMEOUT_MS = 180_000;
const SESSION_IDLE_MS = 30 * 60_000;
const STUB = join(dirname(fileURLToPath(import.meta.url)), 'assistant-bridge-mcp.mjs');
const WORK = mkdtempSync(join(tmpdir(), 'assistant-bridge-'));

/** conversationId -> session */
const sessions = new Map();

function newSession(id) {
  return {
    id,
    claudeSessionId: null,
    proc: null,
    // Every tool_use block the model wrote, from claude's stream:
    // id -> { id, name, input, key, claimed, sent, result }
    blocks: new Map(),
    // MCP calls waiting for the phone's result: blockId -> respond
    waiting: new Map(),
    batchTimer: null,
    events: [],
    waiter: null,
    usage: [],
    lastUsed: Date.now(),
  };
}

function emit(session, event) {
  if (session.waiter) {
    const resolve = session.waiter;
    session.waiter = null;
    resolve(event);
  } else {
    session.events.push(event);
  }
}

function nextEvent(session) {
  if (session.events.length) return Promise.resolve(session.events.shift());
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      session.waiter = null;
      reject(new Error('step timed out'));
    }, STEP_TIMEOUT_MS);
    session.waiter = (event) => {
      clearTimeout(timer);
      resolve(event);
    };
  });
}

function textOf(content) {
  if (typeof content === 'string') return content;
  return (content ?? [])
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('\n\n');
}

/**
 * The question as Anthropic content blocks, when it carries photos or PDFs
 * (which `claude -p` takes only as stream-json input); null for plain text.
 */
function richQuestion(content) {
  if (!Array.isArray(content) || !content.some((block) => block.type === 'image' || block.type === 'document')) {
    return null;
  }
  return content.flatMap((block) => {
    if (block.type === 'image') {
      return [{ type: 'image', source: { type: 'base64', media_type: block.media_type, data: block.data } }];
    }
    if (block.type === 'document') {
      return [
        {
          type: 'document',
          source: { type: 'base64', media_type: 'application/pdf', data: block.data },
          ...(block.name ? { title: block.name } : {}),
        },
      ];
    }
    return block.type === 'text' && block.text ? [{ type: 'text', text: block.text }] : [];
  });
}

function startQuestion(session, { system, tools, question, rich, model, effort }) {
  const dir = mkdtempSync(join(WORK, 'q-'));
  const toolsFile = join(dir, 'tools.json');
  writeFileSync(toolsFile, JSON.stringify(tools));
  const mcpConfig = join(dir, 'mcp.json');
  writeFileSync(
    mcpConfig,
    JSON.stringify({
      mcpServers: {
        m2t: {
          command: process.execPath,
          args: [STUB],
          env: {
            BRIDGE_URL: `http://127.0.0.1:${PORT}`,
            BRIDGE_CONVERSATION: session.id,
            BRIDGE_TOOLS: toolsFile,
          },
        },
      },
    }),
  );
  const args = [
    '-p',
    '--model',
    model ?? MODEL,
    '--tools',
    '',
    '--strict-mcp-config',
    '--mcp-config',
    mcpConfig,
    '--allowedTools',
    tools.map((tool) => `mcp__m2t__${tool.name}`).join(','),
    '--setting-sources',
    '',
    '--system-prompt',
    system,
    '--output-format',
    'stream-json',
    '--verbose',
  ];
  if (rich) args.push('--input-format', 'stream-json');
  // Production thinks at ASSISTANT_REASONING's effort (low); the Worker passes
  // it on. Without one, thinking is asked off (the CLI may still think a little).
  const thinking = effort && effort !== 'off';
  if (thinking) args.push('--effort', effort);
  if (session.claudeSessionId) args.push('--resume', session.claudeSessionId);
  // The Claude subscription only: an API key in the environment would bill the API.
  const env = { ...process.env };
  for (const key of ['ANTHROPIC_API_KEY', 'ANTHROPIC_AUTH_TOKEN', 'ANTHROPIC_BASE_URL']) delete env[key];
  if (!thinking) env.MAX_THINKING_TOKENS = '0';
  const proc = spawn('claude', args, { cwd: dir, stdio: ['pipe', 'pipe', 'pipe'], env });
  session.proc = proc;
  session.usage = [];
  proc.stdin.end(
    rich ? `${JSON.stringify({ type: 'user', message: { role: 'user', content: rich } })}\n` : question,
  );
  let buffer = '';
  let stderr = '';
  let result = null;
  proc.stdout.on('data', (chunk) => {
    buffer += chunk;
    let newline;
    while ((newline = buffer.indexOf('\n')) >= 0) {
      const line = buffer.slice(0, newline).trim();
      buffer = buffer.slice(newline + 1);
      if (!line) continue;
      let message;
      try {
        message = JSON.parse(line);
      } catch {
        continue;
      }
      if (message.type === 'system' && message.session_id) session.claudeSessionId = message.session_id;
      if (message.type === 'system' && message.subtype === 'init' && message.apiKeySource && message.apiKeySource !== 'none') {
        console.error(`[bridge] claude is using an API key (${message.apiKeySource}), not the subscription: stopping`);
        proc.kill();
      }
      if (message.type === 'assistant' && process.env.BRIDGE_DEBUG) {
        console.log('[stream]', message.message?.id?.slice(-6), (message.message?.content ?? []).map((b) => b.type).join(','), 'stop', message.message?.stop_reason, 'usage', JSON.stringify(message.message?.usage?.output_tokens));
      }
      if (message.type !== 'assistant' && process.env.BRIDGE_DEBUG) console.log('[stream]', message.type, message.subtype ?? '');
      if (message.type === 'assistant') {
        for (const block of message.message?.content ?? []) {
          if (block.type !== 'tool_use' || session.blocks.has(block.id)) continue;
          const name = String(block.name).replace(/^mcp__m2t__/, '');
          session.blocks.set(block.id, {
            msg: message.message.id,
            id: block.id,
            name,
            input: block.input ?? {},
            key: callKey(name, block.input ?? {}),
            claimed: false,
            sent: false,
            result: null,
          });
        }
      }
      if (message.type === 'assistant' && message.message?.usage) {
        const blocks = message.message.content ?? [];
        session.usage.push({
          id: message.message.id,
          usage: message.message.usage,
          blocks: blocks.map((block) => block.type),
        });
      }
      if (message.type === 'result') result = message;
    }
  });
  proc.stderr.on('data', (chunk) => (stderr += chunk));
  proc.on('close', (code) => {
    session.proc = null;
    for (const [, respond] of session.waiting) respond({ error: 'question ended' });
    session.waiting.clear();
    if (result && !result.is_error) {
      if (result.session_id) session.claudeSessionId = result.session_id;
      emit(session, { kind: 'done', text: result.result ?? '', result });
    } else {
      emit(session, {
        kind: 'error',
        message: result?.result || stderr.slice(-2000) || `claude exited with ${code}`,
      });
    }
  });
}

/** Sends the phone every tool call it has not seen yet, all at once. */
function flushBatch(session) {
  session.batchTimer = null;
  const calls = [...session.blocks.values()].filter((block) => !block.sent);
  for (const block of calls) block.sent = true;
  if (process.env.BRIDGE_DEBUG) {
    console.log('[flush]', calls.map((b) => `${b.name}@${(b.msg ?? 'mcp').slice(-6)}${b.claimed ? '*' : ''}`).join(' '));
  }
  if (calls.length) emit(session, { kind: 'calls', calls });
}

function callKey(name, input) {
  const sorted = (value) =>
    value && typeof value === 'object' && !Array.isArray(value)
      ? Object.fromEntries(Object.keys(value).sort().map((key) => [key, sorted(value[key])]))
      : Array.isArray(value)
        ? value.map(sorted)
        : value;
  return `${name}:${JSON.stringify(sorted(input))}`;
}

/** Merges the per-message usage Claude Code reports (one entry per model turn; a turn can repeat). */
function stepUsage(session) {
  const seen = new Map();
  for (const entry of session.usage) seen.set(entry.id, entry);
  return [...seen.values()];
}

async function handleStep(body) {
  const { conversationId, system, tools, messages, model, effort } = body;
  if (!conversationId || !Array.isArray(messages) || !messages.length) {
    return { status: 400, body: { error: 'conversationId and messages are required' } };
  }
  let session = sessions.get(conversationId);
  if (!session) {
    session = newSession(conversationId);
    sessions.set(conversationId, session);
  }
  session.lastUsed = Date.now();
  const last = messages[messages.length - 1];
  const results = Array.isArray(last.content) ? last.content.filter((block) => block.type === 'tool_result') : [];
  if (results.length) {
    for (const result of results) {
      const block = session.blocks.get(result.tool_use_id);
      if (!block) continue;
      block.result = { text: textOf(result.content), isError: Boolean(result.is_error) };
      const respond = session.waiting.get(block.id);
      if (respond) {
        session.waiting.delete(block.id);
        respond(block.result);
      }
    }
  } else {
    if (session.proc) session.proc.kill();
    session.events = [];
    session.blocks.clear();
    // A new question: the latest user message, which carries the context the
    // first time. Earlier turns live in the resumed Claude session.
    startQuestion(session, {
      system,
      tools,
      question: textOf(last.content),
      rich: richQuestion(last.content),
      model,
      effort,
    });
  }
  const event = await nextEvent(session);
  const usage = stepUsage(session);
  if (event.kind === 'calls') {
    return {
      status: 200,
      body: {
        content: event.calls.map((call) => ({ type: 'tool_use', id: call.id, name: call.name, input: call.input })),
        stop_reason: 'tool_use',
        usage,
      },
    };
  }
  if (event.kind === 'done') {
    return {
      status: 200,
      body: {
        content: [{ type: 'text', text: event.text }],
        stop_reason: 'end_turn',
        usage,
        total_usage: event.result.usage,
        cost_usd: event.result.total_cost_usd,
        duration_ms: event.result.duration_ms,
      },
    };
  }
  return { status: 502, body: { error: event.message } };
}

/**
 * The MCP stub posts each tool call here and waits for the phone's result.
 * The call is matched to the tool_use block it came from in claude's stream,
 * so all the calls in one model message reach the phone in one step even when
 * claude runs them one after another.
 */
async function handleToolCall(body, respond) {
  const session = sessions.get(body.conversationId);
  if (!session) return respond({ error: 'no such conversation' });
  const key = callKey(body.name, body.input ?? {});
  let block = null;
  for (let tries = 0; tries < 10 && !block; tries++) {
    block = [...session.blocks.values()].find((b) => !b.claimed && b.key === key) ?? null;
    if (!block) await new Promise((resolve) => setTimeout(resolve, 30));
  }
  if (!block) {
    const id = `toolu_${randomUUID().replace(/-/g, '').slice(0, 20)}`;
    block = { id, name: body.name, input: body.input ?? {}, key, claimed: false, sent: false, result: null };
    session.blocks.set(id, block);
  }
  block.claimed = true;
  if (block.result) return respond(block.result);
  session.waiting.set(block.id, respond);
  if (session.batchTimer) clearTimeout(session.batchTimer);
  session.batchTimer = setTimeout(() => flushBatch(session), BATCH_MS);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => (data += chunk));
    req.on('end', () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch (error) {
        reject(error);
      }
    });
  });
}

function send(res, status, body) {
  res.writeHead(status, { 'content-type': 'application/json' });
  res.end(JSON.stringify(body));
}

createServer(async (req, res) => {
  try {
    if (req.method === 'POST' && req.url === '/step') {
      const started = Date.now();
      const body = await readBody(req);
      const out = await handleStep(body);
      console.log(
        `[step] ${body.conversationId} ${out.body.stop_reason ?? out.status} ${Date.now() - started}ms`,
      );
      return send(res, out.status, out.body);
    }
    if (req.method === 'POST' && req.url === '/tool-call') {
      const body = await readBody(req);
      return void handleToolCall(body, (result) => send(res, 200, result));
    }
    if (req.method === 'GET' && req.url === '/health') return send(res, 200, { ok: true, model: MODEL });
    send(res, 404, { error: 'not found' });
  } catch (error) {
    send(res, 500, { error: String(error?.message ?? error) });
  }
}).listen(PORT, '127.0.0.1', () => console.log(`assistant bridge on http://127.0.0.1:${PORT} (${MODEL})`));

setInterval(() => {
  const now = Date.now();
  for (const [id, session] of sessions) {
    if (now - session.lastUsed > SESSION_IDLE_MS && !session.proc) sessions.delete(id);
  }
}, 60_000).unref();
