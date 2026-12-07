#!/usr/bin/env node
// MCP server (stdio) that `claude -p` starts for assistant-bridge.mjs. It lists
// the assistant's tools and hands each call to the bridge, which returns the
// phone's result. Plain newline-delimited JSON-RPC, no dependencies.

import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline';

const tools = JSON.parse(readFileSync(process.env.BRIDGE_TOOLS, 'utf8'));
const bridge = process.env.BRIDGE_URL;
const conversationId = process.env.BRIDGE_CONVERSATION;

function reply(id, result) {
  process.stdout.write(`${JSON.stringify({ jsonrpc: '2.0', id, result })}\n`);
}

function fail(id, message) {
  process.stdout.write(`${JSON.stringify({ jsonrpc: '2.0', id, error: { code: -32603, message } })}\n`);
}

async function call(id, params) {
  try {
    const res = await fetch(`${bridge}/tool-call`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ conversationId, name: params.name, input: params.arguments ?? {} }),
    });
    const out = await res.json();
    if (out.error) return reply(id, { content: [{ type: 'text', text: out.error }], isError: true });
    reply(id, { content: [{ type: 'text', text: out.text }], isError: out.isError || undefined });
  } catch (error) {
    fail(id, String(error?.message ?? error));
  }
}

createInterface({ input: process.stdin }).on('line', (line) => {
  if (!line.trim()) return;
  let message;
  try {
    message = JSON.parse(line);
  } catch {
    return;
  }
  const { id, method, params } = message;
  if (method === 'initialize') {
    return reply(id, {
      protocolVersion: params?.protocolVersion ?? '2025-06-18',
      capabilities: { tools: {} },
      serverInfo: { name: 'm2t', version: '1.0.0' },
    });
  }
  if (method === 'tools/list') {
    return reply(id, {
      tools: tools.map((tool) => ({
        name: tool.name,
        description: tool.description,
        inputSchema: tool.input_schema,
        annotations: { readOnlyHint: true },
      })),
    });
  }
  if (method === 'tools/call') return void call(id, params);
  if (method === 'ping') return reply(id, {});
  if (id !== undefined) fail(id, `unknown method ${method}`);
});
