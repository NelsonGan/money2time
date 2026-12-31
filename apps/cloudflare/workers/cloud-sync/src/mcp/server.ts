// Stateless Streamable HTTP. Each POST carries its own OAuth bearer. No
// server notifications or long-lived event stream are required.
import type { Env } from '../env';
import { json, readJson } from '../http';
import { digest, existingCloud } from './access';
import { isChatGpt, MAX_CHAT_FILES, saveChatFiles } from './chatFiles';
import { appHelp } from './help';
import { agentPreview, describe, readRows, tableOf } from './data';
import { groupDetails, groupsOf } from './groupBook';
import { describeGroupTable, GROUP_TABLES, isGroupTable, planChanges } from './groupWrites';
import {
  accountBalances,
  balanceHistory,
  budgetStatus,
  directory,
  listRecurring,
  findTransactions,
  splitBalances,
  summarizeTransactions,
} from './history';
import { findIcons, iconKinds, UPLOAD_FOLDERS } from './icons';
import { check, InputError, object, type Input } from './input';
import { READ, WRITE, SCOPE } from './oauth';
import { protocol } from './protocol';
import { stage, status, finish, answerForm, askInAgent, type Grant } from './reviews';
import { schema } from './schema.generated';
import { UPLOAD_BOX_URI, uploadBoxContents, uploadBoxListing } from './uploadBox';
import {
  copyPictures,
  receiptPictures,
  releaseUploads,
  requireStored,
  reserveUploads,
} from './uploads';

const text = { type: 'string' };
const table = { ...text, enum: Object.keys(schema) };
/** With what is kept for everyone in a group (groupWrites.ts). */
const anyTable = { ...text, enum: [...table.enum, ...Object.keys(GROUP_TABLES)] };
const fields = { type: 'object', additionalProperties: { type: ['string', 'number', 'null'] } };
/** The write_changes arguments that attach the files, ready to send. */
const attach = {
  type: 'object',
  properties: { changes: { type: 'array', items: { type: 'object' } } },
};
const uploaded = {
  properties: {
    status: text,
    link: text,
    expiresAt: text,
    files: {
      type: 'array',
      items: {
        type: 'object',
        properties: { name: text, path: text, uploadUrl: text },
        required: ['name', 'path', 'uploadUrl'],
      },
    },
    attach,
    instructions: text,
  },
  required: ['link', 'files'],
};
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
      tables: { type: 'array', items: anyTable },
      operations: { type: 'array', items: text },
      fields: { type: 'object' },
      unique: { type: 'array' },
      market_assets: { type: 'array', items: text },
      directory: { type: 'object' },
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
  account_balances: {
    properties: {
      currency: text,
      as_of: text,
      net_worth: { type: 'number' },
      assets: { type: 'number' },
      liabilities: { type: 'number' },
      rates: { type: 'object' },
      accounts: { type: 'array', items: { type: 'object' } },
      notes: text,
    },
    required: ['currency', 'net_worth', 'accounts'],
  },
  balance_history: {
    properties: {
      currency: text,
      months: { type: 'array', items: text },
      month_ends: { type: 'array', items: text },
      net_worth: { type: 'array', items: { type: 'number' } },
      assets: { type: 'array', items: { type: 'number' } },
      liabilities: { type: 'array', items: { type: 'number' } },
      rates: { type: 'object' },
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
      notes: text,
    },
    required: ['months', 'accounts', 'net_worth'],
  },
  summarize_transactions: {
    properties: {
      currency: text,
      kind: text,
      total: { type: 'number' },
      count: { type: 'integer' },
      groups: { type: 'array', items: { type: 'object' } },
      largest: { type: 'array', items: { type: 'object' } },
      notes: text,
    },
    required: ['currency', 'total', 'count'],
  },
  budget_status: {
    properties: {
      month: text,
      currency: text,
      budget: { type: ['number', 'null'] },
      spent: { type: 'number' },
      remaining: { type: 'number' },
      lines: { type: 'array', items: { type: 'object' } },
      notes: text,
    },
    required: ['month', 'budget'],
  },
  list_recurring: {
    properties: {
      currency: text,
      monthly_spending: { type: 'number' },
      monthly_income: { type: 'number' },
      rules: { type: 'array', items: { type: 'object' } },
      notes: text,
    },
    required: ['currency', 'rules'],
  },
  split_balances: {
    properties: {
      currency: text,
      owed_to_you: { type: 'number' },
      you_owe: { type: 'number' },
      people: { type: 'array', items: { type: 'object' } },
      notes: text,
    },
    required: ['currency', 'people'],
  },
  group_details: {
    properties: {
      groups: { type: 'array', items: { type: 'object' } },
      group: { type: 'object' },
      you: text,
      members: { type: 'array', items: { type: 'object' } },
      categories: { type: 'array', items: { type: 'object' } },
      balances: { type: 'array', items: { type: 'object' } },
      matched: { type: 'integer' },
      bills: { type: 'array', items: { type: 'object' } },
      next_offset: { type: ['integer', 'null'] },
      payments: { type: 'array', items: { type: 'object' } },
      notes: text,
    },
  },
  find_transactions: {
    properties: {
      currency: text,
      matched: { type: 'integer' },
      transactions: { type: 'array', items: { type: 'object' } },
      next_offset: { type: ['integer', 'null'] },
    },
    required: ['matched', 'transactions', 'next_offset'],
  },
  write_changes: {
    properties: {
      status: text,
      id: text,
      changes: { type: 'array', items: { type: 'object' } },
      expiresAt: text,
      group_ids: { type: 'array', items: text },
      notes: { type: 'array', items: text },
      instructions: text,
    },
    required: ['status', 'id'],
  },
  upload_receipts: uploaded,
  upload_images: uploaded,
  upload_chat_files: {
    properties: {
      status: text,
      files: {
        type: 'array',
        items: {
          type: 'object',
          properties: { name: text, path: text },
          required: ['name', 'path'],
        },
      },
      failed: { type: 'array', items: { type: 'object' } },
      attach,
      instructions: text,
    },
    required: ['status', 'files'],
  },
  find_icons: {
    properties: {
      icons: {
        type: 'array',
        items: { type: 'object', properties: { id: text, name: text }, required: ['id', 'name'] },
      },
      uploaded: { type: 'array', items: { type: 'object' } },
      notes: text,
    },
    required: ['icons', 'uploaded'],
  },
  app_help: {
    properties: {
      results: { type: 'array', items: { type: 'object' } },
      more: { type: 'array', items: { type: 'object' } },
      topics: { type: 'array', items: { type: 'object' } },
      tutorials: { type: 'array', items: { type: 'object' } },
      notes: text,
    },
  },
  confirm_changes: {
    properties: { status: text, id: text, group_ids: { type: 'array', items: text } }, required: ['status', 'id'] },
  change_status: { properties: { status: text }, required: ['status'] },
};
const uploadTools = new Set(['upload_receipts', 'upload_images']);
function tool(
  name: keyof typeof outputs,
  description: string,
  properties: Input,
  required: string[],
  readOnlyHint = true,
  destructiveHint = !readOnlyHint,
) {
  const securitySchemes = [{ type: 'oauth2', scopes: readOnlyHint ? [READ] : [READ, WRITE] }];
  const title = name.replaceAll('_', ' ').replace(/^./, (c) => c.toUpperCase());
  return {
    name,
    title,
    outputSchema: { type: 'object', ...outputs[name] },
    securitySchemes,
    _meta: {
      securitySchemes,
      ...(name === 'get_profile' ? { 'openai/profile': true } : {}),
      // MCP Apps hosts show the upload box under the call; the slash form is
      // the extension's older spelling, which some hosts still read.
      ...(uploadTools.has(name)
        ? { ui: { resourceUri: UPLOAD_BOX_URI }, 'ui/resourceUri': UPLOAD_BOX_URI }
        : {}),
      // ChatGPT fills these arguments with files from the chat.
      ...(name === 'upload_chat_files' ? { 'openai/fileParams': ['files'] } : {}),
    },
    description,
    inputSchema: { type: 'object', properties, required, additionalProperties: false },
    // The directories read the title from the annotations too.
    annotations: {
      title,
      readOnlyHint,
      destructiveHint,
      openWorldHint: false,
      idempotentHint: readOnlyHint,
    },
  };
}
const use = {
  type: 'string',
  enum: Object.keys(UPLOAD_FOLDERS),
  description:
    'What the pictures are for: account_logo accounts.logo_id, investment_logo investment_holdings.logo_id, subscription_logo recurring_rules.logo_id, category_icon the icon of a category, trip, goal or budget, item_icon items.icon_id, trip_cover albums.cover_photo_uri, goal_cover accounts.goal_cover_uri.',
};
const transactionId = {
  ...text,
  description:
    'The existing transaction these receipts are for, from find_transactions. Leave out for a tax claim, several transactions or one not created yet.',
};
const ledger = { ...text, description: 'Ledger id. Defaults to the main ledger.' };
const day = { ...text, pattern: '^\\d{4}-\\d{2}-\\d{2}$' };
const names = { anyOf: [text, { type: 'array', items: text, minItems: 1, maxItems: 50 }] };
const filters = {
  fromDate: { ...day, description: 'Inclusive local date YYYY-MM-DD.' },
  toDate: { ...day, description: 'Inclusive local date YYYY-MM-DD.' },
  category: {
    ...names,
    description: 'Category names or ids. A parent includes its subcategories.',
  },
  account: { ...names, description: 'Account names or ids, either end of a transfer.' },
  trip: { ...names, description: 'Trip (album) names or ids.' },
  search: {
    ...text,
    description:
      'Case-insensitive text in the note, details or place. Separate alternatives with |, e.g. "starbucks|sbux".',
  },
  minAmount: { type: 'number', description: 'Smallest absolute amount in the ledger currency.' },
  maxAmount: { type: 'number' },
  reimbursable: { type: 'boolean' },
  recurring: {
    type: 'boolean',
    description: 'Only entries a recurring rule made (not instalment plans), or only the others.',
  },
  ledgerId: ledger,
};
const WRITE_CHANGES =
  'Write one atomic batch of up to 20 records. Only applied means saved. For conflict, check references and revisions. If unknown, read back before retrying. Use describe_data first. To change a group (a trip shared with friends) use the group_ tables, after group_details: everyone in it sees the change. Send those apart from other records, and each payment by itself. For edits, deletes and restores send id and current rev from read_rows. Send only changed values. Money uses major units. Use local YYYY-MM-DD dates.';
// How a write is confirmed depends on the connection, so its description only
// names what that connection has.
const CONFIRMING = {
  full: ' This connection has Full allow: changes save immediately, with no confirmation step. For creates supply a stable unique id.',
  form: ' Nothing is saved until the user approves the changes in the form this agent shows them.',
  chat: ' Nothing is saved at first: the answer is pending. Present all its changes, ask the user, then call confirm_changes with their decision.',
};
const tools = [
  tool(
    'get_profile',
    'Identify the account connected to Money2Time. The account is determined by the signed-in user.',
    {},
    [],
  ),
  tool(
    'describe_data',
    'Start here. Without a table: the access mode (read, confirm, full), the tables, and a directory of ledgers, accounts, categories and trips with their ids and names, and which trips are groups. With a table: its fields, defaults and operations. Money uses major currency units, flags use 0/1. Managed fields are automatic. The group_ tables change a group the user shares with friends.',
    { table: anyTable },
    [],
  ),
  tool(
    'read_rows',
    'Read personal rows with revisions. Exact field filters in where. Transactions also support inclusive YYYY-MM-DD dates. List only the fields you need in fields to keep pages small: one that was never set then comes as null or its default, while without fields it is left out of the row. Pass next as after for more. To answer questions, prefer summarize_transactions, find_transactions, account_balances and balance_history over reading every transaction.',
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
    'account_balances',
    'Current balance of every account with net worth, assets and liabilities converted to the ledger currency. Includes credit card statement and due days with what the last statement still bills (payable) and what was spent since (outstanding), loan details with what is left to pay, investment holdings with their gain and what was made by selling, and goals. Use it for "how much do I have or owe" and "how are my investments doing" questions.',
    {
      includeArchived: {
        type: 'boolean',
        description: 'Also list archived accounts with no balance.',
      },
      today: {
        ...day,
        description:
          "The user's local date, YYYY-MM-DD. Give it when you know it: on a card's statement day it decides which statement its spending is on. Defaults to today in UTC.",
      },
      ledgerId: ledger,
    },
    [],
  ),
  tool(
    'balance_history',
    'Month-end balance of every account and net worth for each month, from all transactions in one call. Use it for net worth or any balance over time. Defaults to every month from the first transaction or investment to this month; narrow it with fromMonth and toMonth (YYYY-MM).',
    { fromMonth: text, toMonth: text, ledgerId: ledger },
    [],
  ),
  tool(
    'summarize_transactions',
    'Totals over all matching transactions in one call, counted as the app counts them, in the ledger currency, with hours of work when wages are set. Use it for any "how much did I spend or earn" question. kind: spending (default; expenses plus transfers marked as spending), income, expense, transfer, balance_adjustment or all. groupBy takes up to two of category, subcategory, account, trip, note, type, year, month, week, day, weekday, e.g. ["month","category"]. top lists the largest matching entries.',
    {
      kind: {
        type: 'string',
        enum: ['spending', 'income', 'expense', 'transfer', 'balance_adjustment', 'all'],
      },
      groupBy: {
        anyOf: [
          {
            type: 'string',
            enum: [
              'category',
              'subcategory',
              'account',
              'trip',
              'note',
              'type',
              'year',
              'month',
              'week',
              'day',
              'weekday',
            ],
          },
          {
            type: 'array',
            maxItems: 2,
            items: {
              type: 'string',
              enum: [
                'category',
                'subcategory',
                'account',
                'trip',
                'note',
                'type',
                'year',
                'month',
                'week',
                'day',
                'weekday',
              ],
            },
          },
        ],
      },
      top: { type: 'integer', minimum: 0, maximum: 50 },
      limit: {
        type: 'integer',
        minimum: 1,
        maximum: 500,
        description: 'Most groups returned. Defaults to 100.',
      },
      ...filters,
    },
    [],
  ),
  tool(
    'find_transactions',
    'Search transactions with names resolved (account, category, trip) and amounts in the ledger currency, newest first by default, or oldest, largest or smallest. Use it to list recent entries, look something up by text, or find entries to edit: each carries the rev write_changes needs.',
    {
      kind: {
        type: 'string',
        enum: ['spending', 'income', 'expense', 'transfer', 'balance_adjustment', 'all'],
      },
      sort: { type: 'string', enum: ['newest', 'oldest', 'largest', 'smallest'] },
      limit: { type: 'integer', minimum: 1, maximum: 200, description: 'Defaults to 25.' },
      offset: { type: 'integer', minimum: 0 },
      ...filters,
    },
    [],
  ),
  tool(
    'budget_status',
    "One month's budget against spending, as the app's Budget screen: each category line with spent and remaining, unbudgeted spending, days left and pace. Defaults to the current month; month takes YYYY-MM.",
    { month: text, ledgerId: ledger },
    [],
  ),
  tool(
    'list_recurring',
    'Recurring rules (subscriptions, bills, salary, repeating transfers) with account and category names, the next date and the cost per month in the ledger currency, plus monthly totals. dueBefore (YYYY-MM-DD) lists what is coming up; includeInactive adds cancelled ones.',
    { includeInactive: { type: 'boolean' }, dueBefore: day, ledgerId: ledger },
    [],
  ),
  tool(
    'split_balances',
    "Who owes whom from split bills, per person, as the app's Settle Up: what friends still owe you and what you owe friends who paid, with the open bills. includePaid also lists settled shares. Groups are not in it: use group_details.",
    { includePaid: { type: 'boolean' }, ledgerId: ledger },
    [],
  ),
  tool(
    'group_details',
    'Groups: trips shared with friends, where everyone adds bills and sees the same balances. Without group: the groups the user is in. With one: its members, categories, who owes whom, bills with who paid and each share, and payments, with the ids and revs write_changes needs for group_bills and group_payments. search and the dates narrow the bills only.',
    {
      group: { ...text, description: 'Group id or name.' },
      search: {
        ...text,
        description: 'Text in the note of a bill. Separate alternatives with |.',
      },
      fromDate: { ...day, description: 'Inclusive local date YYYY-MM-DD.' },
      toDate: { ...day, description: 'Inclusive local date YYYY-MM-DD.' },
      limit: { type: 'integer', minimum: 1, maximum: 200, description: 'Bills. Defaults to 50.' },
      offset: { type: 'integer', minimum: 0 },
      includeDeleted: { type: 'boolean', description: 'Also list deleted bills, to restore one.' },
    },
    [],
  ),
  tool(
    'app_help',
    "How to use the Money2Time app: where a screen or setting is, the steps for a task, whether a feature exists, free plan limits against Pro, and iPhone or Android differences. Use it for any question about the app rather than the user's data, and before telling the user how to do something in the app. Ask in plain words with question, or fetch topics by ids. Without arguments it lists every topic. Answers come from the app's own guide; if no result covers the question, say the app does not appear to do it rather than guessing.",
    {
      question: {
        ...text,
        description:
          'What the user wants to do or know, in English, e.g. "split a dinner bill with friends".',
      },
      ids: {
        type: 'array',
        items: text,
        minItems: 1,
        maxItems: 10,
        description: 'Topic or tutorial ids from an earlier answer.',
      },
      limit: { type: 'integer', minimum: 1, maximum: 10, description: 'Defaults to 4.' },
    },
    [],
  ),
  tool(
    'find_icons',
    "Find a logo or icon to set with write_changes: the app's own by brand or by what it shows, and the pictures the user added before. describe_data gives the icon_kind of each field that takes one. Use it before writing any logo or icon; never guess an id.",
    {
      kind: {
        type: 'string',
        enum: iconKinds,
        description:
          'account_logo for banks, e-wallets, brokers and an account that is one investment; investment_logo for stocks, coins, metals and funds; subscription_logo for services and bills; category_icon for categories, trips, goals and budgets; item_icon for belongings; card_design for the art of an account card.',
      },
      query: {
        ...text,
        description:
          'A brand, or what it shows, in English, e.g. "maybank", "netflix", "coffee". A country narrows banks: "malaysia". Leave it out to see only the pictures the user added.',
      },
      limit: { type: 'integer', minimum: 1, maximum: 50, description: 'Defaults to 20.' },
    },
    ['kind'],
  ),
  tool(
    'write_changes',
    WRITE_CHANGES,
    {
      changes: {
        type: 'array',
        minItems: 1,
        maxItems: 20,
        items: {
          type: 'object',
          properties: {
            table: anyTable,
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
    'upload_receipts',
    'Attach receipt files (PDF invoices or photos: pdf, jpg, png, webp, heic, up to 15 MB each) to transactions or tax claims. Reserves a receipts/… path per file name and returns an upload link valid for an hour. If you can run commands, always try to upload each file to its uploadUrl with curl first, files attached to this chat included. If that is blocked or you cannot, the user picks the files in the upload box chat apps show with the result, or opens the link in a browser where no box appears. Then set receipt_uri (the first path) and extra_receipt_uris (a JSON array of the rest) with write_changes. For one existing transaction, give its transaction_id: with Full allow the files attach themselves as they arrive, otherwise the result holds the change to send. Receipts it already has are kept.',
    {
      files: {
        type: 'array',
        items: text,
        minItems: 1,
        maxItems: 20,
        description: 'File names with their extension, e.g. ["invoice-51378.pdf"].',
      },
      transaction_id: transactionId,
    },
    ['files'],
    false,
    false,
  ),
  tool(
    'upload_images',
    "Add the user's own picture as a logo, icon or cover (jpg, png or webp, up to 15 MB each). First look with find_icons: the app has most banks, brokers, subscriptions, stocks, coins and everyday icons. Works as upload_receipts does: it reserves a path per file name and returns an upload link valid for an hour. If you can run commands, always try to upload each file to its uploadUrl with curl first, files attached to this chat included. If that is blocked or you cannot, the user picks it in the upload box or opens the link. A square picture fits a logo or icon best. Then set the path with write_changes in the field it is for. Saves nothing to any record on its own.",
    {
      files: {
        type: 'array',
        items: text,
        minItems: 1,
        maxItems: 20,
        description: 'File names with their extension, e.g. ["my-bank.png"].',
      },
      use,
    },
    ['files', 'use'],
    false,
    false,
  ),
  tool(
    'upload_chat_files',
    'Save files the user attached to this chat to Money2Time, up to 15 MB each: receipts (pdf, jpg, png, webp or heic), or with use their own picture for a logo, icon or cover (jpg, png or webp). Use this first for any file in the chat. Then set the returned paths with write_changes. For receipts of one existing transaction, give its transaction_id: with Full allow they are attached at once, otherwise the result holds the change to send. If a file cannot be passed on, use upload_receipts or upload_images.',
    {
      files: {
        type: 'array',
        minItems: 1,
        maxItems: MAX_CHAT_FILES,
        description: 'The files attached to this chat.',
        items: {
          type: 'object',
          properties: { download_url: text, file_id: text, mime_type: text, file_name: text },
          required: ['download_url', 'file_id'],
          additionalProperties: false,
        },
      },
      use,
      transaction_id: transactionId,
    },
    ['files'],
    false,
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
      'SELECT g.id,g.user_id,g.mode,g.access,g.redirect,u.name FROM mcp_grants g JOIN user u ON u.id=g.user_id WHERE g.access=? AND g.access_until>? AND g.expires_at>?',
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
  const cloud = await existingCloud(env, grant.user_id, { retryReads: true });
  if (!cloud) return json({ error: 'sync_required' }, 403);
  const rpc = protocol(request.headers, await readJson<Input>(request, 65536));
  if (rpc instanceof Response) return rpc;
  const { params, result, failure } = rpc;
  if (rpc.method === 'resources/list')
    return result({ resources: [uploadBoxListing(env)], ...rpc.cache });
  if (rpc.method === 'resources/templates/list')
    return result({ resourceTemplates: [], ...rpc.cache });
  if (rpc.method === 'resources/read') {
    if (params.uri !== UPLOAD_BOX_URI) return failure(-32602, 'Resource not found', 200);
    return result({ contents: [uploadBoxContents(env)], ...rpc.cache });
  }
  const channel = grant.mode === 'full' ? 'full' : rpc.formMode ? 'form' : 'chat';
  // Only ChatGPT can fill a file argument; another client would guess at it.
  const offered = isChatGpt(grant) ? tools : tools.filter((t) => t.name !== 'upload_chat_files');
  if (rpc.method === 'tools/list')
    return result({
      tools: offered
        .filter(
          (t) =>
            t.annotations.readOnlyHint ||
            (grant.mode !== 'read' && (t.name !== 'confirm_changes' || channel === 'chat')),
        )
        .map((t) =>
          t.name === 'write_changes'
            ? { ...t, description: t.description + CONFIRMING[channel] }
            : t,
        ),
      ...rpc.cache,
    });
  const { name, arguments: args = {} } = params;
  const spec = offered.find((t) => t.name === name);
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
          ...(args.table === undefined
            ? {
                tables: anyTable.enum,
                directory: await directory(
                  cloud,
                  new Set((await groupsOf(env, cloud, grant.user_id)).map((g) => g.ledger_id)),
                ),
              }
            : isGroupTable(args.table)
              ? describeGroupTable(args.table)
              : describe(tableOf(args.table))),
        };
        break;
      case 'group_details':
        value = await groupDetails(env, cloud, grant.user_id, args);
        break;
      case 'read_rows':
        check(!isGroupTable(args.table), 'Read a group with group_details');
        value = await readRows(cloud, args);
        break;
      case 'account_balances':
        value = await accountBalances(cloud, args, { market: env.MARKET });
        break;
      case 'balance_history':
        value = await balanceHistory(cloud, args, { market: env.MARKET });
        break;
      case 'summarize_transactions':
        value = await summarizeTransactions(cloud, args);
        break;
      case 'find_transactions':
        value = await findTransactions(cloud, args);
        break;
      case 'budget_status':
        value = await budgetStatus(cloud, args);
        break;
      case 'list_recurring':
        value = await listRecurring(cloud, args);
        break;
      case 'split_balances':
        value = await splitBalances(cloud, args);
        break;
      case 'app_help':
        value = appHelp(args);
        break;
      case 'write_changes': {
        if (params.requestState !== undefined || params.inputResponses !== undefined) {
          check(grant.mode === 'confirm' && rpc.formMode, 'Unexpected confirmation');
          value = await answerForm(env, cloud, grant, params, args);
          break;
        }
        if (channel === 'full' && Array.isArray(args.changes)) {
          check(
            args.changes.every(
              (c) =>
                c?.op !== 'create' ||
                typeof c.id === 'string' ||
                // The transaction moved into a group is what a retry finds.
                (c.table === 'group_bills' && typeof c.values?.transaction_id === 'string'),
            ),
            'Full allow requires a stable unique id for each create. Reuse that id on retries.',
          );
        }
        const named = await receiptPictures(env, grant.user_id, args.changes);
        const batch = await planChanges(env, cloud, grant.user_id, named.changes);
        await copyPictures(env, grant, named.copies);
        const { changes } = batch;
        batch.locked = await requireStored(env, grant.user_id, changes);
        const pending = await stage(env, grant, batch, channel, args).catch(async (error) => {
          await releaseUploads(env, grant.user_id, batch.locked).catch(() => undefined);
          throw error;
        });
        const notes = batch.group?.notes.length ? { notes: batch.group.notes } : {};
        if (channel === 'form') return result(askInAgent(pending.id, batch));
        value =
          channel === 'full'
            ? { ...(await finish(env, cloud, grant, pending.id, 'full', true)), ...notes }
            : {
                ...pending,
                changes: agentPreview(batch),
                ...notes,
                instructions:
                  'Nothing saved. Show the changes, ask the user in this conversation and wait for an explicit answer. Then call confirm_changes with this id and their decision.',
              };
        break;
      }
      case 'find_icons':
        value = await findIcons(cloud, args);
        break;
      case 'upload_receipts':
        value = await reserveUploads(env, cloud, grant, args.files, undefined, args.transaction_id);
        break;
      case 'upload_images':
        check(args.use !== undefined, 'Say what the pictures are for in use');
        value = await reserveUploads(env, cloud, grant, args.files, args.use);
        break;
      case 'upload_chat_files':
        value = await saveChatFiles(env, cloud, grant, args.files, args.use, args.transaction_id);
        break;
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
