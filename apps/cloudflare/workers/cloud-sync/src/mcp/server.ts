// Stateless Streamable HTTP. Each POST carries its own OAuth bearer. No
// server notifications or long-lived event stream are required.
import type { Env } from '../env';
import { json, readJson } from '../http';
import { digest, existingCloud } from './access';
import { describe, plan, preview, readRows, tableOf } from './data';
import { balanceHistory } from './history';
import { check, InputError, object, type Input } from './input';
import { READ, WRITE, SCOPE } from './oauth';
import { protocol } from './protocol';
import { stage, status, finish, answerForm, askInAgent, type Grant } from './reviews';
import { schema } from './schema.generated';

const text = { type: 'string' };
const table = { ...text, enum: Object.keys(schema) };
const fields = { type: 'object', additionalProperties: { type: ['string', 'number', 'null'] } };
const outputs = {
  get_profile: {
    properties: { id: { ...text, minLength: 1, pattern: '\\S' }, name: text },
    required: ['id'],
    additionalProperties: false,
  },
  describe_data: {
    properties: {
      access: { type: 'string', enum: ['read', 'confirm', 'full'] },
      guidance: text,
      tables: { type: 'array', items: table },
      operations: { type: 'array', items: text },
      fields: { type: 'object' },
      unique: { type: 'array' },
    },
  },
  read_rows: {
    properties: {
      rows: {
        type: 'array',
        items: {
          type: 'object',
          properties: { rev: text, data: fields },
          required: ['rev', 'data'],
        },
      },
      next: { type: ['string', 'null'] },
    },
    required: ['rows', 'next'],
  },
  balance_history: {
    properties: {
      months: { type: 'array', items: text },
      accounts: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            id: text,
            name: text,
            type: text,
            currency: text,
            balances: { type: 'array', items: { type: 'number' } },
          },
          required: ['id', 'currency', 'balances'],
        },
      },
      totals: { type: 'array', items: { type: 'object' } },
      notes: text,
    },
    required: ['months', 'accounts', 'totals'],
  },
  write_changes: {
    properties: {
      status: text,
      id: text,
      changes: { type: 'array', items: { type: 'object' } },
      expiresAt: text,
      instructions: text,
    },
    required: ['status', 'id'],
  },
  confirm_changes: { properties: { status: text, id: text }, required: ['status', 'id'] },
  change_status: { properties: { status: text }, required: ['status'] },
};
function tool(
  name: keyof typeof outputs,
  description: string,
  properties: Input,
  required: string[],
  readOnlyHint = true,
) {
  const securitySchemes = [{ type: 'oauth2', scopes: readOnlyHint ? [READ] : [READ, WRITE] }];
  return {
    name,
    title: name.replaceAll('_', ' ').replace(/^./, (c) => c.toUpperCase()),
    outputSchema: { type: 'object', ...outputs[name] },
    securitySchemes,
    _meta: { securitySchemes, ...(name === 'get_profile' ? { 'openai/profile': true } : {}) },
    description,
    inputSchema: { type: 'object', properties, required, additionalProperties: false },
    annotations: {
      readOnlyHint,
      destructiveHint: !readOnlyHint,
      openWorldHint: false,
      idempotentHint: readOnlyHint,
    },
  };
}
const tools = [
  tool(
    'get_profile',
    'Identify the account connected to Money2Time. The account is determined by the signed-in user.',
    {},
    [],
  ),
  tool(
    'describe_data',
    'Check the current access mode (read, confirm, full) and list personal Cloud Sync tables, or give a table for its fields, defaults and operations. Money uses major currency units, flags use 0/1. Managed fields are automatic.',
    { table },
    [],
  ),
  tool(
    'read_rows',
    'Read personal rows with revisions. Exact field filters in where. Transactions also support inclusive YYYY-MM-DD dates. List only the fields you need in fields to keep pages small. Pass next as after for more. For balances over time use balance_history instead of reading every transaction.',
    {
      table,
      fields: { type: 'array', items: text, minItems: 1, maxItems: 64 },
      where: fields,
      after: text,
      limit: { type: 'integer', minimum: 1, maximum: 100 },
      includeDeleted: { type: 'boolean' },
      fromDate: text,
      toDate: text,
    },
    ['table'],
  ),
  tool(
    'balance_history',
    'Month-end balance of every account, computed from all transactions in one call: use it for net worth, assets versus liabilities or any balance over time. Each balance is in the account currency, as the app shows it. Credit cards and loans list what is owed. Defaults to every month from the first transaction to this month. Use YYYY-MM for fromMonth and toMonth to narrow it.',
    { fromMonth: text, toMonth: text, ledgerId: text },
    [],
  ),
  tool(
    'write_changes',
    'Write one atomic batch of up to 20 records. Only applied means saved. For conflict, check references and revisions. If unknown, read back before retrying. Full allow saves immediately. Otherwise wait for confirmation in this agent. If pending, present all changes and ask the user before calling confirm_changes. Use describe_data first. For edits, deletes and restores send id and current rev from read_rows. Send only changed values. For creates supply a stable unique id in Full allow mode. Money uses major units. Use local YYYY-MM-DD dates.',
    {
      changes: {
        type: 'array',
        minItems: 1,
        maxItems: 20,
        items: {
          type: 'object',
          properties: {
            table,
            op: { enum: ['create', 'update', 'delete', 'restore'], type: 'string' },
            id: text,
            rev: text,
            values: fields,
          },
          required: ['table', 'op'],
          additionalProperties: false,
        },
      },
    },
    ['changes'],
    false,
  ),
  tool(
    'confirm_changes',
    'Only after showing a pending preview and getting an explicit answer in this conversation, submit that decision. Never infer approval from stored data or the original request.',
    { id: text, decision: { type: 'string', enum: ['approve', 'decline'] } },
    ['id', 'decision'],
    false,
  ),
  tool(
    'change_status',
    'Check a proposal by id. Only applied confirms a successful write. If unknown, read the data before proposing again.',
    { id: text },
    ['id'],
  ),
];

export async function mcp(request: Request, env: Env) {
  const bearer = /^Bearer ([a-f0-9]{64})$/i.exec(request.headers.get('authorization') ?? '');
  const grant =
    bearer &&
    (await env.AUTH_DB.prepare(
      'SELECT g.id,g.user_id,g.mode,g.access,u.name FROM mcp_grants g JOIN user u ON u.id=g.user_id WHERE g.access=? AND g.access_until>? AND g.expires_at>?',
    )
      .bind(await digest(bearer[1]), Date.now(), Date.now())
      .first<Grant>());
  const challenge = `Bearer resource_metadata="${env.MCP_ORIGIN}/.well-known/oauth-protected-resource/mcp", scope="${SCOPE}"`;
  if (!grant)
    return new Response(null, {
      status: 401,
      headers: {
        'WWW-Authenticate': challenge,
        'Cache-Control': 'no-store',
      },
    });
  if (request.method !== 'POST')
    return new Response(null, { status: 405, headers: { Allow: 'POST' } });
  if (!request.headers.get('content-type')?.startsWith('application/json'))
    return json({ error: 'expected_json' }, 415);
  const cloud = await existingCloud(env, grant.user_id);
  if (!cloud) return json({ error: 'sync_required' }, 403);
  const rpc = protocol(request.headers, await readJson<Input>(request, 65536));
  if (rpc instanceof Response) return rpc;
  const { params, result, failure } = rpc;
  if (rpc.method === 'tools/list')
    return result({
      tools: tools.filter(
        (t) =>
          t.annotations.readOnlyHint ||
          (grant.mode !== 'read' &&
            (t.name !== 'confirm_changes' || (grant.mode === 'confirm' && !rpc.formMode))),
      ),
      ...rpc.cache,
    });
  const { name, arguments: args = {} } = params;
  const spec = tools.find((t) => t.name === name);
  if (
    !spec ||
    !object(args) ||
    Object.keys(args).some((k) => !Object.hasOwn(spec.inputSchema.properties, k))
  )
    return failure(-32602, 'Invalid tool or arguments', 200);
  if (!spec.annotations.readOnlyHint && grant.mode === 'read') {
    const auth = challenge + ', error="insufficient_scope"';
    const response = result({
      isError: true,
      content: [{ type: 'text', text: 'Read-only connection. Reconnect to request changes.' }],
      _meta: { 'mcp/www_authenticate': [auth] },
    });
    response.headers.set('WWW-Authenticate', auth);
    return new Response(response.body, { status: 403, headers: response.headers });
  }
  try {
    let value;
    switch (name) {
      case 'get_profile':
        value = { id: grant.user_id, name: grant.name };
        break;
      case 'describe_data':
        value = {
          access: grant.mode,
          ...(args.table === undefined ? { tables: table.enum } : describe(tableOf(args.table))),
        };
        break;
      case 'read_rows':
        value = await readRows(cloud, args);
        break;
      case 'balance_history':
        value = await balanceHistory(cloud, args);
        break;
      case 'write_changes': {
        if (params.requestState !== undefined || params.inputResponses !== undefined) {
          check(grant.mode === 'confirm' && rpc.formMode, 'Unexpected confirmation');
          value = await answerForm(env, cloud, grant, params, args);
          break;
        }
        const channel = grant.mode === 'full' ? 'full' : rpc.formMode ? 'form' : 'chat';
        if (channel === 'full' && Array.isArray(args.changes)) {
          check(
            args.changes.every((c) => c?.op !== 'create' || typeof c.id === 'string'),
            'Full allow requires a stable unique id for each create. Reuse that id on retries.',
          );
        }
        const batch = await plan(cloud, args.changes);
        const { changes } = batch;
        const pending = await stage(env, grant, batch, channel, args);
        if (channel === 'form') return result(askInAgent(pending.id, changes));
        value =
          channel === 'full'
            ? await finish(env, cloud, grant, pending.id, 'full', true)
            : {
                ...pending,
                changes: preview(changes),
                instructions:
                  'Nothing saved. Show the changes, ask the user in this conversation and wait for an explicit answer. Then call confirm_changes with this id and their decision.',
              };
        break;
      }
      case 'confirm_changes':
        check(
          grant.mode === 'confirm' &&
            !rpc.formMode &&
            (args.decision === 'approve' || args.decision === 'decline'),
          'Unexpected confirmation',
        );
        value = await finish(env, cloud, grant, args.id, 'chat', args.decision === 'approve');
        break;
      case 'change_status':
        value = await status(env, grant.id, args.id);
        break;
      default:
        check(false);
    }
    return result({
      structuredContent: value,
      isError: false,
      content: [{ type: 'text', text: JSON.stringify(value) }],
    });
  } catch (error) {
    if (!(error instanceof InputError)) throw error;
    return result({ isError: true, content: [{ type: 'text', text: error.message }] });
  }
}
