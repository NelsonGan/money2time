// Stateless Streamable HTTP. Each POST carries its own OAuth bearer. No
// server notifications or long-lived event stream are required.
import type { Env } from '../env';
import { json, readJson } from '../http';
import { digest, existingCloud } from './access';
import { check, describe, InputError, object, plan, readRows, tableOf, type Input } from './data';
import { READ, PROPOSE, SCOPE } from './oauth';
import { protocol } from './protocol';
import { propose, status, requestReview, resume } from './reviews';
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
  propose_changes: {
    properties: { status: text, id: text, reviewUrl: text, expiresAt: text, instructions: text },
    required: ['status', 'id'],
  },
  change_status: { properties: { status: text }, required: ['status'] },
};
function tool(
  name: keyof typeof outputs,
  description: string,
  properties: Input,
  required: string[],
  readOnlyHint = true,
) {
  const securitySchemes = [{ type: 'oauth2', scopes: readOnlyHint ? [READ] : [READ, PROPOSE] }];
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
    'List personal Cloud Sync tables, or give a table for its fields, defaults and operations. Money uses major currency units, flags use 0/1. Managed fields are automatic.',
    { table },
    [],
  ),
  tool(
    'read_rows',
    'Read personal rows with revisions. Exact field filters in where. Transactions also support inclusive YYYY-MM-DD dates. Pass next as after for more.',
    {
      table,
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
    'propose_changes',
    'Propose one atomic batch. Creates may omit id. For update, delete and restore supply id and current rev from read_rows. Send only changed values. Use describe_data first. Transaction types are expense, income or transfer. Use local YYYY-MM-DD dates, account_id or from_account_id and to_account_id. Return the review URL to the user. Never open or approve it yourself.',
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
      'SELECT g.id,g.user_id,g.can_propose,u.name FROM mcp_grants g JOIN user u ON u.id=g.user_id WHERE g.access=? AND g.access_until>? AND g.expires_at>?',
    )
      .bind(await digest(bearer[1]), Date.now(), Date.now())
      .first<{ id: string; user_id: string; can_propose: number; name: string }>());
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
      tools: tools.filter((t) => grant.can_propose || t.annotations.readOnlyHint),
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
  if (!spec.annotations.readOnlyHint && !grant.can_propose) {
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
        value = args.table === undefined ? { tables: table.enum } : describe(tableOf(args.table));
        break;
      case 'read_rows':
        value = await readRows(cloud, args);
        break;
      case 'propose_changes':
        if (params.requestState !== undefined || params.inputResponses !== undefined) {
          value = await resume(env, grant.id, params.requestState, args);
          break;
        }
        value = await propose(env, grant.id, await plan(cloud, args.changes));
        if (rpc.urlMode) return result(await requestReview(env, grant.id, value, args));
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
