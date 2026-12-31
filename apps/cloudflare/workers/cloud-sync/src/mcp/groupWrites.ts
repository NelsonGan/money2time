// Changes an assistant makes to a group (an album shared with friends).
//
// A group is one set of bills and payments for everyone in it, in a database
// of its own; what each person keeps to themselves (the account a bill was
// paid from, its receipts) is in their own copy. Phones write a user's own
// entries for a group again from the group after every sync
// (apps/mobile/features/albums/services/albumGroupSync.ts), so a change to a
// bill is only real once it is in the group.
//
// So a proposal has two halves. `GroupPlan` goes to the group's database,
// planned by the app's own rules (`planWrite`), with its line in the activity
// log and its notification. Beside it, `Change`s marked `follows` put in the
// user's own copy what only they know, in the shape their phone writes it, so
// the phone finds nothing to put right: the entry of a bill they paid, on its
// account, and the account a payment of theirs went through. The rest of
// their side (a share they owe, a payback's transfer) their phone works out.
//
// `applyPlan` saves the group's half first. Stopped in between, everyone sees
// the right bill and the user is asked for an account; the other way round
// they would hold a bill nobody else has.
import {
  type GroupDb,
  GroupWriteError,
  planWrite,
  takeBack,
  type WriteRequest,
  writeGroup,
  type Written,
  type WrittenRow,
} from '../albumGroups';
import type { Env } from '../env';
import { cents, localBill } from '../albumGroup.generated';
import {
  evenBatchId,
  evenPayments,
  type GroupDebt,
  matchesGroupDebt,
  openShares,
  paidFrom,
  recordPaymentRows,
  settleDebt,
  simplifyDebts,
} from '../groupDebts.generated';
import {
  ALBUM_CATEGORY_ICON,
  ALBUM_CATEGORY_OTHER,
  type AlbumCategoryDef,
  categoryRowId,
  CUSTOM_ALBUM_CATEGORY_KEY,
  GROUP_BILL_ID,
  GROUP_CURRENCY,
  isDefaultAlbumCategoryKey,
  MAX_ALBUM_CATEGORIES,
  MAX_WRITE_ROWS,
  type Row as GroupRow,
  rowKey,
} from '../groupPlan.generated';
import { groupRecordings, RECORDING_BATCH_PREFIX } from '../groupRecordings.generated';
import type { AlbumExpense, AlbumShare } from '../groupTypes';
import {
  announceAlbumWrite,
  groupContext,
  openAlbum,
  type SharedLedgerRow,
  albumsOf,
} from '../ledgers';
import { notifyUsers } from '../live';
import { apply, plan, TIED_ENTRY } from './data';
import { type Groups, refuseGroupAlbums } from './groupRows';
import {
  billOf,
  categoryLook,
  categoryName,
  findGroup,
  type GroupBook,
  groupDebtsOf,
  groupsOf,
  isCurrent,
  loadGroup,
  memberName,
  paymentOf,
} from './groupBook';
import { iconValue } from './icons';
import { schema } from './schema.generated';
import {
  type Change,
  check,
  type GroupChange,
  type GroupPlan,
  type Input,
  InputError,
  naming,
  object,
  type Plan,
  type Row,
  type Value,
} from './input';

// ---------------------------------------------------------------------------
// What write_changes takes

type Field = readonly [type: 'text' | 'real' | 'integer', on: string, about: string];
const GROUP_ID: Field = ['text', 'every operation', 'The group, by the id of the trip.'];

/** Each table's operations and fields, for describe_data and the checks here. */
export const GROUP_TABLES = {
  group_bills: {
    operations: ['create', 'update', 'delete', 'restore'],
    guidance:
      'Bills of a group: an album shared with friends. Everyone in the group sees each change, and it is told to the people on the bill, so be sure of it first. Never guess who shares a bill or how: ask the user when they have not said. Read group_details first for the members, categories, bills and their rev. To move an expense the user already has into a group, create a bill with transaction_id: the entry itself becomes the bill, keeps its account, receipts, details and tags, and leaves the album it was in, so do not delete or recreate it. The album it came from can be deleted in the same batch, in albums. Its note and day become visible to the group; its account never is. For a new bill the user paid, give account_id. A bill someone else paid is on no account of the user until they pay their share. Every operation has group_id in values, delete and restore too. Editing or deleting a bill leaves the payments on it standing. Receipts, details, tags and the account of a bill the user paid are their own: change them on the row of transactions with the same id.',
    fields: {
      group_id: GROUP_ID,
      transaction_id: ['text', 'create', 'An expense of the user to move into the group.'],
      date: ['text', 'create, update', 'YYYY-MM-DD. Taken from the transaction when moving one.'],
      note: [
        'text',
        'create, update',
        'The title everyone sees. Taken from the transaction when moving one.',
      ],
      amount: ['real', 'create, update', 'The whole bill. Send shares with a new amount.'],
      currency: ['text', 'create, update', 'Three letters.'],
      category: [
        'text',
        'create, update',
        'An id from categories in group_details. Left out when moving an expense, the one its own category matches.',
      ],
      paid_by: ['text', 'create, update', 'Member id or name. Defaults to the user on a new bill.'],
      shares: [
        'text',
        'create, update',
        'Who it is split between. "equal" for everyone in the group now, "me" for the user alone, or a JSON object of member id or name to amount that adds up to the bill, such as {"Aisha":20,"me":10}. Give each share to at most two decimals.',
      ],
      account_id: [
        'text',
        'create',
        'The account of the user that paid a new bill. null leaves it open for the user to pick in the app.',
      ],
      account_amount: ['real', 'create', 'As in transactions, for an account in another currency.'],
      reporting_amount: [
        'real',
        'create',
        'As in transactions, for a bill in another currency than the ledger.',
      ],
      fx_rate: ['real', 'create', 'As in transactions.'],
    },
  },
  group_payments: {
    operations: ['create', 'delete'],
    guidance:
      'Payments between two members of a group, to settle what balances in group_details says. Recording one moves no money. It pays the bills between the two, the oldest first; anything past what is owed is then owed back. A payment cannot be edited: delete it and record it again, in one batch if you like. Otherwise send each payment by itself. Deleting takes id and rev from payments in group_details, and undoes it for everyone. To mark a share of a bill as paid, record a payment of that amount.',
    fields: {
      group_id: GROUP_ID,
      from: ['text', 'create', 'Who paid: member id or name, or me.'],
      to: ['text', 'create', 'Who got it: member id or name, or me.'],
      amount: ['real', 'create', 'In major units.'],
      currency: ['text', 'create', 'Three letters. Bills are paid in their own currency.'],
      date: ['text', 'create', 'YYYY-MM-DD.'],
      account_id: [
        'text',
        'create',
        'The account of the user the money left or reached, when they are one of the two. Required when the user paid; null then leaves it open for them to pick in the app. Money they got goes where paybacks go by default when this is left out.',
      ],
    },
  },
  group_categories: {
    operations: ['create', 'update', 'delete'],
    guidance:
      'The categories of a group, the same for everyone in it. ids are in group_details; no rev is needed. Bills of a deleted one become Other, which itself stays.',
    fields: {
      group_id: GROUP_ID,
      name: ['text', 'create, update', 'Up to 40 characters.'],
      icon: [
        'text',
        'create, update',
        'An id from find_icons (kind category_icon) without a slash, or an emoji.',
      ],
    },
  },
  group_settings: {
    operations: ['update'],
    guidance:
      'One row per group, whose id is the group; no rev is needed. Starting, leaving or ending a group, its invite link and removing someone are done in the app.',
    fields: {
      group_id: GROUP_ID,
      simplify_debts: [
        'integer',
        'update',
        '1 or 0: Simplify group debts, for everyone in the group.',
      ],
      my_name: ['text', 'update', 'What the user is called in this group.'],
      hide_own_spending: [
        'integer',
        'update',
        '1 keeps the bills only the user is on out of what the others see.',
      ],
    },
  },
} as const satisfies Record<
  string,
  { operations: readonly string[]; guidance: string; fields: Record<string, Field> }
>;
export type GroupTable = keyof typeof GROUP_TABLES;
export const isGroupTable = (table: unknown): table is GroupTable =>
  typeof table === 'string' && Object.hasOwn(GROUP_TABLES, table);

export function describeGroupTable(table: GroupTable) {
  const { guidance, operations, fields } = GROUP_TABLES[table];
  return {
    guidance,
    operations: [...operations],
    fields: Object.fromEntries(
      Object.entries(fields).map(([name, [type, on, about]]: [string, Field]) => [
        name,
        { type, on, about },
      ]),
    ),
  };
}

/** An edit reaches the group at once; what is worked out from it waits for the user's phone. */
const LATER =
  'The user’s own entries, and so their account balances, follow the change once their phone syncs. Until then they read as before: do not correct or delete them.';

/**
 * When the row that says where a payment went was made (`placePayment`): before
 * anything a phone makes, whatever its clock, so it stands over the copy a
 * phone made with a guess (`groupEntryStands` in the app's rowCodec.ts).
 */
const SAID_AT = '2000-01-01T00:00:00.000Z';

/** A group's rows in one proposal at most: a payment writes one for each bill it runs along. */
const MAX_PAYMENT_ROWS = 100;

/** Why the album's rules refused a change, in words the assistant can act on. */
const REFUSED: Record<string, string> = {
  not_member: 'The user is no longer in this group',
  not_a_member: 'Someone named is no longer in this group, so they cannot be put on a bill',
  name_taken: 'Someone else in this group already has that name',
  forbidden: 'The group does not allow this change. Its Other category always stays',
  bad_row: 'The group cannot hold these values. Check them with describe_data',
};
function refusal(error: unknown): never {
  if (error instanceof GroupWriteError)
    throw new InputError(REFUSED[error.code] ?? `The group refused the change (${error.code})`);
  throw error;
}

// ---------------------------------------------------------------------------
// Planning

interface Item {
  /** Its place in the batch, for errors. */
  label: string;
  table: GroupTable;
  op: string;
  id: string | null;
  rev: unknown;
  values: Input;
}

/** The group's half of a proposal while it is worked out, change by change. */
interface Draft {
  book: GroupBook;
  cloud: GroupDb;
  rows: { table: string; row: GroupRow }[];
  base: { table: string; id: string; base: string | null }[];
  /** Whether a bill in another currency than the user's own is among them. */
  foreign: boolean;
  shown: GroupChange[];
  notes: Set<string>;
  /** The user's own entries for new bills, as rows `plan` checks and prices. */
  entries: {
    change: Input;
    bill: AlbumExpense;
    label: string;
    /** Its preview, which is told what it comes to once that is worked out. */
    shown: Row;
    reporting: string;
  }[];
  /** The rest of the user's own side, ready as it is. */
  follows: Change[];
  /** What it read of the user's own copy, which must not change before it is saved. */
  read: Map<string, Plan['dependencies'][number]>;
}

function readItem(input: Input, index: number): Item {
  const { table, op, id = null, rev = null, values: sent = {} } = input;
  const label = `Change ${index + 1} (${String(table)}${typeof id === 'string' ? ` ${id}` : ''})`;
  return naming(label, () => {
    check(isGroupTable(table));
    const spec = GROUP_TABLES[table];
    check(
      Object.keys(input).every((key) => ['id', 'table', 'op', 'rev', 'values'].includes(key)),
      'Unknown change property',
    );
    check(
      typeof op === 'string' && (spec.operations as readonly string[]).includes(op),
      `Unsupported operation. ${table} takes ${spec.operations.join(', ')}` +
        (table === 'group_payments' ? '. To correct one, delete it and record it again' : ''),
    );
    check(object(sent), 'values must be an object');
    check(id === null || (typeof id === 'string' && id.length <= 256), 'Invalid id');
    const fields: Record<string, Field> = spec.fields;
    // The amounts of members may come as the object itself, not as its text.
    const values =
      sent.shares && typeof sent.shares === 'object'
        ? { ...sent, shares: JSON.stringify(sent.shares) }
        : sent;
    for (const [field, value] of Object.entries(values)) {
      check(
        Object.hasOwn(fields, field),
        `Unknown field: ${field}. Fields of ${table}: ${Object.keys(fields).join(', ')}`,
      );
      const [type, on] = fields[field];
      check(
        on === 'every operation' || on.includes(op),
        op === 'update'
          ? `${field} is only for a new one. ${table === 'group_bills' ? `What is the user's own is on the row of transactions with the same id` : ''}`
          : `${op} takes only group_id`,
      );
      if (value === null) continue;
      check(
        type === 'text'
          ? typeof value === 'string' && value.length <= 16384 && !value.includes('\0')
          : typeof value === 'number' && Number.isFinite(value),
        `Expected ${type === 'text' ? 'text' : 'a number'} for ${field}`,
      );
      if (type === 'integer') check(value === 0 || value === 1, `${field} is 1 or 0`);
    }
    return { label, table, op, id, rev, values };
  });
}

const money = (value: number) => cents(value) / 100;

/** A member by id or name; "me" is the user. */
function memberId(book: GroupBook, ref: unknown, field: string): string {
  const people = book.members.map((member) => `${member.name} (${member.id})`).join(', ');
  check(typeof ref === 'string' && ref.trim(), `Say who in ${field}: ${people}`);
  const known = book.members.find((member) => member.id === ref);
  if (known) return known.id;
  const wanted = ref.trim().toLocaleLowerCase();
  // Before the names: anyone can call themselves Me.
  if (wanted === 'me') return book.self.id;
  const named = book.members.filter((member) => member.name.toLocaleLowerCase() === wanted);
  const now = named.filter(isCurrent);
  if (now.length === 1) return now[0].id;
  if (named.length === 1) return named[0].id;
  throw new InputError(
    `${named.length ? 'Several members are called' : 'Nobody in this group is'} ${JSON.stringify(ref)}. Members: ${people}`,
  );
}

/** The total over people in cents, the first ones a cent more, as the app's Split evenly does. */
function evenly(total: number, people: string[]): AlbumShare[] {
  const base = Math.floor(cents(total) / people.length);
  const rest = cents(total) - base * people.length;
  return people
    .map((id, index) => ({ memberId: id, amount: (base + (index < rest ? 1 : 0)) / 100 }))
    .filter((share) => share.amount > 0);
}

const ADD_UP = 'Shares must add up to the bill';
/** `shares` as amounts, and the bill's total: `amount`, or what the shares come to. */
function readShares(
  book: GroupBook,
  value: unknown,
  amount: number | null,
): { shares: AlbumShare[]; amount: number } {
  check(
    typeof value === 'string' && value.trim(),
    'Say how the bill is split in shares: "equal", "me", or a JSON object of member to amount. Ask the user if they have not said',
  );
  const how = value.trim();
  if (how === 'equal' || how === 'me') {
    check(amount !== null, 'Supply amount');
    // The user first, then the others as the group lists them.
    const people = [
      book.self.id,
      ...book.members.filter(isCurrent).flatMap((m) => (m.id === book.self.id ? [] : [m.id])),
    ];
    return { shares: evenly(amount, how === 'me' ? [book.self.id] : people), amount };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(how);
  } catch {
    parsed = null;
  }
  check(object(parsed), 'shares is "equal", "me", or a JSON object of member to amount');
  const byMember = new Map<string, number>();
  for (const [ref, share] of Object.entries(parsed)) {
    const id = memberId(book, ref, 'shares');
    check(
      typeof share === 'number' && Number.isFinite(share) && share >= 0,
      `Invalid share for ${JSON.stringify(ref)}`,
    );
    check(!byMember.has(id), `${memberName(book, id)} is in shares twice`);
    // Only an equal split lets us decide where a leftover cent goes.
    const amount =
      share === 0 ? 0 : naming(`Share for ${JSON.stringify(ref)}`, () => readAmount(share));
    byMember.set(id, cents(amount));
  }
  const total = [...byMember.values()].reduce((sum, share) => sum + share, 0);
  check(total > 0, 'Shares must be above zero');
  check(
    amount === null || total === cents(amount),
    `${ADD_UP}: they come to ${total / 100}, the bill is ${amount}`,
  );
  return {
    shares: [...byMember].flatMap(([id, share]) =>
      share > 0 ? [{ memberId: id, amount: share / 100 }] : [],
    ),
    amount: readAmount(total / 100),
  };
}

function readDay(value: unknown): string {
  check(
    typeof value === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(value) &&
      Number.isFinite(Date.parse(value)) &&
      new Date(value).toISOString().startsWith(value) &&
      value >= '1970' &&
      value < '2201',
    'Supply date as YYYY-MM-DD',
  );
  return value;
}
function readAmount(value: unknown): number {
  check(typeof value === 'number' && value > 0, 'Supply an amount above zero');
  check(
    cents(value) > 0 && Math.abs(value - money(value)) < 1e-6,
    'An amount has at most two decimals',
  );
  check(value <= 1e12, 'That amount is too large');
  return money(value);
}
function readCurrency(value: unknown): string {
  check(typeof value === 'string' && GROUP_CURRENCY.test(value), 'Use a three-letter currency');
  return value;
}
function readCategory(book: GroupBook, value: unknown): string {
  const listed = book.categories
    .map((entry) => `${entry.key} (${categoryLook(entry).name})`)
    .join(', ');
  const wanted = typeof value === 'string' ? value.trim().toLocaleLowerCase() : '';
  const found =
    book.categories.find((entry) => entry.key === value) ??
    book.categories.find((entry) => categoryLook(entry).name.toLocaleLowerCase() === wanted);
  check(found && wanted, `Choose a category of the group: ${listed}`);
  return found.key;
}
const readNote = (value: unknown) =>
  typeof value === 'string' ? value.trim().slice(0, 500).trim() || null : null;

/** The bill as the group's planner takes it (the app's `billRow`). */
function billRow(book: GroupBook, bill: AlbumExpense): GroupRow {
  const category = book.categories.find((entry) => entry.key === bill.category);
  return {
    id: bill.id,
    date: bill.date,
    note: bill.note,
    currency: bill.currency,
    category_key: bill.category,
    ...(category && !isDefaultAlbumCategoryKey(category.key)
      ? { category_name: category.name, category_icon: category.icon }
      : null),
    paid_by: bill.paidBy,
    shares_json: JSON.stringify(bill.shares),
  };
}

/** What the user's entry keeps of its bill's category (the app's `albumCategoryLook`). */
function entryCategory(book: GroupBook, key: string) {
  const found = book.categories.find((category) => category.key === key);
  return {
    album_category: key,
    album_category_name: found?.name ?? null,
    album_category_icon: found?.icon ?? null,
  };
}

function shownBill(book: GroupBook, bill: AlbumExpense): Row {
  return {
    group: book.name,
    date: bill.date,
    note: bill.note,
    amount: bill.amount,
    currency: bill.currency,
    category: categoryName(book, bill.category),
    paid_by: memberName(book, bill.paidBy),
    shares: bill.shares
      .map((share) => `${memberName(book, share.memberId)} ${share.amount.toFixed(2)}`)
      .join(', '),
  };
}

/** What an entry in another currency came to, which the user approves too. */
function charged(entry: Row, reporting: string): Row {
  return {
    ...(entry.account_amount != null && entry.account_amount !== entry.amount
      ? { account_amount: entry.account_amount }
      : {}),
    ...(entry.currency !== reporting && entry.reporting_amount != null
      ? { [`amount_in_${reporting}`]: entry.reporting_amount }
      : {}),
  };
}

const live = "json_extract(data,'$.deleted_at') IS NULL";
type Stored = { row: Row; rev: string };
const stored = (rows: Record<string, unknown>[]): Stored[] =>
  rows.map((row) => ({ row: JSON.parse(String(row.data)) as Row, rev: String(row.rev) }));

const words = (value: Value | undefined) =>
  String(value ?? '')
    .trim()
    .toLocaleLowerCase();
/** An icon's drawing, whichever style it is in: `clay/meal` is `meal`. */
const drawing = (value: Value | undefined) =>
  String(value ?? '')
    .split('/')
    .pop() ?? '';

/** Whether a category of the user's own is what a group's category stands for. */
function sameCategory(own: Row, category: AlbumCategoryDef): boolean {
  const { name, icon } = categoryLook(category);
  return words(own.name) === words(name) || (!!own.icon && drawing(own.icon) === icon);
}

/** The user's own copy of the group's album, which their entries for its bills are in. */
async function ownAlbum(draft: Draft): Promise<Row | null> {
  const [rows] = await draft.cloud.queryAll([
    {
      sql: `SELECT data,rev FROM sync_rows WHERE table_name='albums' AND row_id=? AND ${live}`,
      args: [draft.book.id],
    },
  ]);
  const album = stored(rows)[0];
  if (!album || (album.row.ledger_id ?? 'default') !== 'default') return null;
  // Its own exchange rates price a bill in another currency.
  if (draft.foreign) {
    draft.read.set(`albums:${draft.book.id}`, {
      table: 'albums',
      id: draft.book.id,
      rev: album.rev,
    });
  }
  return album.row;
}
async function requireAlbum(draft: Draft): Promise<Row> {
  const album = await ownAlbum(draft);
  check(
    album,
    'This group has not reached the user’s Cloud Sync copy yet. Ask them to open Money2Time so it syncs, then try again',
  );
  return album;
}

/** The user's own category for one of the group's; their phone has the last word. */
async function ownCategory(draft: Draft, key: string): Promise<Value> {
  const look = draft.book.categories.find((category) => category.key === key);
  const [rows] = await draft.cloud.queryAll([
    {
      sql: `SELECT data,rev FROM sync_rows WHERE table_name='categories' AND ${live}
        AND json_extract(data,'$.type')='expense' AND json_extract(data,'$.parent_id') IS NULL
        AND COALESCE(json_extract(data,'$.ledger_id'),'default')='default'
        ORDER BY json_extract(data,'$.sort_order')`,
      args: [],
    },
  ]);
  return (look && stored(rows).find(({ row }) => sameCategory(row, look))?.row.id) ?? null;
}

/** Puts an entry in the group's album, in the user's own copy. One id per entry, as on a phone. */
function linkEntry(draft: Draft, entryId: string, old: Stored | null = null) {
  const id = `${draft.book.id}:${entryId}`;
  draft.follows.push({
    table: 'album_transactions',
    id,
    op: old ? 'restore' : 'create',
    rev: old?.rev ?? null,
    before: old?.row ?? null,
    after: {
      ...old?.row,
      id,
      album_id: draft.book.id,
      transaction_id: entryId,
      sort_order: 0,
      deleted_at: null,
    },
    follows: true,
  });
}

/**
 * The user's own entry for a bill that waits on no account: their share of one
 * someone else paid, or one of theirs they pick the account of later. Their
 * phone would make it from the group; made here it can say at once where a
 * payment on it went. Nothing converted is on it, so the phone prices it.
 */
async function waitingEntry(draft: Draft, bill: AlbumExpense): Promise<boolean> {
  const { book } = draft;
  const share = bill.shares.find((item) => item.memberId === book.self.id)?.amount ?? 0;
  const amount = bill.paidBy === book.self.id ? bill.amount : share;
  if (!(amount > 0) || bill.deletedAt || !(await ownAlbum(draft))) return false;
  const [taken] = await draft.cloud.queryAll([
    {
      sql: `SELECT 1 FROM sync_rows WHERE (table_name='transactions' AND row_id=?)
        OR (table_name='album_transactions' AND row_id=?)`,
      args: [bill.id, `${book.id}:${bill.id}`],
    },
  ]);
  if (taken.length) return false;
  const defaults = Object.entries(schema.transactions.fields).flatMap(([field, spec]) =>
    spec.length > 2 ? [[field, spec[2] as Value]] : [],
  );
  draft.follows.push({
    table: 'transactions',
    id: bill.id,
    op: 'create',
    rev: null,
    before: null,
    after: {
      ...Object.fromEntries(defaults),
      id: bill.id,
      type: 'expense',
      amount,
      currency: bill.currency,
      date: bill.date,
      note: bill.note,
      account_id: null,
      category_id: await ownCategory(draft, bill.category),
      album_group_id: book.id,
      ...entryCategory(book, bill.category),
      deleted_at: null,
    },
    follows: true,
  });
  linkEntry(draft, bill.id);
  // Someone else paid: with that on it, it can be put on no account but by paying them.
  if (bill.paidBy !== book.self.id) {
    const others = bill.shares.filter((item) => item.memberId !== book.self.id);
    const at = others.findIndex((item) => item.memberId === bill.paidBy);
    draft.follows.push({
      table: 'transaction_splits',
      id: `${bill.id}:${bill.paidBy}`,
      op: 'create',
      rev: null,
      before: null,
      after: {
        id: `${bill.id}:${bill.paidBy}`,
        transaction_id: bill.id,
        person_name: memberName(book, bill.paidBy),
        amount: 0,
        share_amount: others[at]?.amount ?? 0,
        is_self: 0,
        is_payer: 1,
        album_member_id: bill.paidBy,
        sort_order: at < 0 ? bill.shares.length + 1 : at + 1,
        deleted_at: null,
      },
      follows: true,
    });
  }
  return true;
}

/**
 * An expense of the user's becoming a bill of the group: the same entry, under
 * the same id, as the app makes one when it is split in a shared album
 * (EditTransactionScreen), so everything the user kept on it stays.
 */
async function moveEntry(draft: Draft, id: string) {
  const { book, cloud } = draft;
  const [entries, links, tied, categories] = await cloud.queryAll([
    {
      sql: "SELECT data,rev FROM sync_rows WHERE table_name='transactions' AND row_id=?",
      args: [id],
    },
    {
      sql: `SELECT data,rev FROM sync_rows WHERE table_name='album_transactions'
        AND (row_id=? OR (json_extract(data,'$.transaction_id')=? AND ${live}))`,
      args: [`${book.id}:${id}`, id],
    },
    {
      sql: TIED_ENTRY,
      args: [id, id, id],
    },
    {
      sql: `SELECT data,rev FROM sync_rows WHERE table_name='categories' AND ${live}`,
      args: [],
    },
  ]);
  const entry = stored(entries)[0];
  check(
    entry && entry.row.deleted_at == null,
    'No transaction has this transaction_id. Find it with find_transactions',
  );
  const { row } = entry;
  check(
    row.album_group_id !== book.id,
    'This transaction is already a bill of this group. Update that bill instead',
  );
  check(
    row.album_group_id == null && row.album_category == null,
    'This transaction is a bill of another group, and stays there',
  );
  check(row.type === 'expense', 'Only an expense can become a bill of a group');
  check(
    (row.ledger_id ?? 'default') === 'default',
    'Groups are in the main ledger. A transaction of another ledger cannot move into one',
  );
  check(Number(row.amount) > 0, 'A bill needs an amount above zero');
  check(
    row.instalment_rule_id == null,
    'A payment of an instalment plan stays with its plan and cannot become a bill',
  );
  check(row.fee_of_id == null, 'The fee of a transfer stays with it and cannot become a bill');
  check(
    !tied.length,
    'This transaction is already split with others outside the group, or is a payment of a split bill, which the group cannot take over. Settle or remove that split first',
  );
  check(GROUP_BILL_ID.test(id), 'This transaction cannot become a bill of a group');
  const from = stored(links).find((link) => link.row.deleted_at == null)?.row.album_id;
  const [ended] = await cloud.queryAll([
    {
      sql: `SELECT 1 FROM sync_rows WHERE table_name='albums' AND row_id=?
        AND json_extract(data,'$.share_ended_at') IS NOT NULL`,
      args: [from ?? ''],
    },
  ]);
  check(!ended.length, 'This transaction is in a group that ended, and stays there');
  const own = new Map(stored(categories).map((item) => [item.row.id, item.row]));
  let category: string | null = null;
  for (
    let at = own.get(row.category_id), depth = 0;
    at && !category && depth < 3;
    at = own.get(at.parent_id), depth += 1
  )
    category = book.categories.find((entry) => sameCategory(at!, entry))?.key ?? null;
  const albumLinks = stored(links);
  return {
    entry,
    category,
    link: albumLinks.find((link) => link.row.deleted_at == null) ?? null,
    /** The link the app would make, left deleted from an earlier time in the group. */
    old: albumLinks.find((link) => link.row.deleted_at != null) ?? null,
  };
}

/** The user's own rate for a currency in this album, which their phone converts its bills at. */
function tripRate(album: Row, currency: string, reporting: string): number | null {
  try {
    const { base, rates } = JSON.parse(String(album.fx_rates_json)) as {
      base?: unknown;
      rates?: Record<string, unknown>;
    };
    const rate = base === reporting ? Number(rates?.[currency]) : NaN;
    return rate > 0 && Number.isFinite(rate) ? 1 / rate : null;
  } catch {
    return null;
  }
}

async function reportingCurrency(cloud: GroupDb): Promise<string> {
  const [rows] = await cloud.queryAll([
    {
      sql: "SELECT data,rev FROM sync_rows WHERE table_name='settings' AND row_id='primary'",
      args: [],
    },
  ]);
  return String(stored(rows)[0]?.row.currency_code ?? '');
}

/** An account of the user's in the main ledger, as it is now. */
async function requireAccount(draft: Draft, id: unknown): Promise<Row> {
  const [rows] = await draft.cloud.queryAll([
    {
      sql: `SELECT data,rev FROM sync_rows WHERE table_name='accounts' AND row_id=? AND ${live}`,
      args: [typeof id === 'string' ? id : ''],
    },
  ]);
  const account = stored(rows)[0];
  check(
    account && (account.row.ledger_id ?? 'default') === 'default',
    'account_id is not an account of the main ledger. describe_data lists them',
  );
  draft.read.set(`accounts:${String(id)}`, { table: 'accounts', id: String(id), rev: account.rev });
  return account.row;
}

/**
 * An id given for something new, unique to its group. A phone keeps every
 * group's bills and payments in one table, so "dinner" in two groups would be
 * one row there. Said again, with or without the ending, it is the same id.
 */
function scopedId(book: GroupBook, id: string | null): string {
  if (id === null) return crypto.randomUUID();
  check(/^[a-zA-Z0-9_-]{1,50}$/.test(id), 'Invalid new id: up to 50 letters, digits, - and _');
  check(!/^(even|rec)-/i.test(id), 'Invalid new id: even- and rec- are the app’s own');
  const ending = `-${book.id.replace(/[^A-Za-z0-9]/g, '').slice(0, 12)}`;
  const unique = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id) || id.endsWith(ending);
  return unique ? id : id + ending;
}

const sameBill = (book: GroupBook, a: AlbumExpense, b: AlbumExpense) =>
  JSON.stringify(shownBill(book, a)) === JSON.stringify(shownBill(book, b));

async function createBill(draft: Draft, item: Item) {
  const { book } = draft;
  const { values } = item;
  const moving = values.transaction_id != null;
  const id = moving ? String(values.transaction_id) : scopedId(book, item.id);
  check(item.rev === null, 'A new bill has no rev');
  const there = draft.book.bills.find((bill) => bill.id === id) ?? null;
  // One with no amount was taken back as it was saved: it can be sent again.
  const takenBack = !!there?.deletedAt && !(there.amount > 0);
  const before = takenBack ? null : there;
  const rev = book.revs.get(rowKey('album_expenses', id)) ?? null;
  const paidBy = values.paid_by == null ? book.self.id : memberId(book, values.paid_by, 'paid_by');
  const mine = paidBy === book.self.id;
  let bill: AlbumExpense;
  if (moving) {
    for (const field of [
      'amount',
      'currency',
      'account_id',
      'account_amount',
      'reporting_amount',
      'fx_rate',
    ])
      check(
        values[field] === undefined,
        `${field} comes from the transaction. To change it, update the transaction first`,
      );
    check(mine, 'The user paid this transaction, so they are its payer');
    const { entry, category, link, old } = await moveEntry(draft, id);
    const { row } = entry;
    const reporting = await reportingCurrency(draft.cloud);
    draft.foreign ||= row.currency !== reporting;
    const album = await requireAlbum(draft);
    const amount = money(Number(row.amount));
    check(
      values.date != null || !/(?:Z|[+-]\d\d:?\d\d)$/.test(String(row.date).slice(10)),
      'This old transaction has no local day of its own. Give the day it shows in the app as date',
    );
    bill = {
      id,
      date: values.date == null ? String(row.date).slice(0, 10) : readDay(values.date),
      note: values.note === undefined ? readNote(row.note) : readNote(values.note),
      currency: readCurrency(row.currency),
      category:
        values.category == null && category ? category : readCategory(book, values.category),
      paidBy,
      ...readShares(book, values.shares, amount),
      deletedAt: null,
    };
    if (before) {
      check(
        before.paidBy === book.self.id,
        'Someone else’s bill in this group already has the id of this transaction, so it cannot move there',
      );
      if (!before.deletedAt) {
        // The bill of a move whose other half was not saved: joined as the group has it by now.
        check(
          before.amount === bill.amount && before.currency === bill.currency,
          'This transaction is already a bill of the group, for another amount. Read group_details and update that bill',
        );
        bill = before;
        draft.notes.add('The bill is already in the group, and stays as it is there.');
      }
    }
    const after: Row = {
      ...row,
      date: bill.date,
      note: bill.note,
      amount: bill.amount,
      album_group_id: book.id,
      ...entryCategory(book, bill.category),
    };
    const rate =
      row.currency !== reporting && row.reporting_currency === reporting
        ? tripRate(album, bill.currency, reporting)
        : null;
    if (rate !== null && Math.abs(rate - Number(row.fx_rate)) > rate * 1e-9) {
      // As the phone would: the user set this rate for everything on the trip.
      after.fx_rate = rate;
      after.reporting_amount = money(bill.amount * rate);
      if (row.account_id && row.account_amount != null) {
        const account = await requireAccount(draft, row.account_id);
        if (account.currency === reporting) after.account_amount = after.reporting_amount;
      }
      draft.notes.add('Converted at the exchange rate the user set for this trip.');
    }
    draft.follows.push({
      table: 'transactions',
      id,
      op: 'update',
      rev: entry.rev,
      before: row,
      after,
      follows: true,
    });
    if (link && link.row.album_id !== book.id)
      // The link it has moves with it: an entry is in one album.
      draft.follows.push({
        table: 'album_transactions',
        id: String(link.row.id),
        op: 'update',
        rev: link.rev,
        before: link.row,
        after: { ...link.row, album_id: book.id },
        follows: true,
      });
    else if (!link) linkEntry(draft, id, old);
    draft.shown.push({
      table: item.table,
      id,
      op: 'create',
      before: null,
      after: {
        ...shownBill(book, bill),
        ...charged(after, reporting),
        moved_from_transaction: id,
      },
    });
    draft.notes.add(
      'A moved transaction keeps its account, receipts, details and tags, which only the user sees. Its category follows the group’s.',
    );
  } else {
    check(/^[a-zA-Z0-9_-]{1,64}$/.test(id), 'Invalid new id');
    const [taken] = await draft.cloud.queryAll([
      {
        // The id as it was given too: a transaction's own means that one is to move.
        sql: `SELECT 1 FROM sync_rows WHERE table_name='transactions' AND row_id IN (?,?)
          AND json_extract(data,'$.album_group_id') IS NOT ?`,
        args: [id, item.id ?? id, book.id],
      },
    ]);
    check(
      !taken.length,
      'A transaction has this id. To move it into the group, give transaction_id',
    );
    if (takenBack) {
      // A phone that synced before it was taken back keeps its deleted entry under this id.
      const [entries] = await draft.cloud.queryAll([
        {
          sql: "SELECT 1 FROM sync_rows WHERE table_name='transactions' AND row_id=?",
          args: [id],
        },
      ]);
      check(!entries.length, 'This was tried before and taken back. Send it again with a new id');
    }
    check(
      !before?.deletedAt && (before || takenBack || rev === null),
      'A bill with this id was in the group and deleted. Restore it, or use a new id',
    );
    bill = {
      id,
      date: readDay(values.date),
      note: readNote(values.note),
      currency: readCurrency(values.currency),
      category: readCategory(book, values.category ?? ALBUM_CATEGORY_OTHER),
      paidBy,
      ...readShares(book, values.shares, values.amount == null ? null : readAmount(values.amount)),
      deletedAt: null,
    };
    if (before) {
      // Sent again. Only what is missing of it is saved: the user's own half.
      const [[own]] = await draft.cloud.queryAll([
        {
          sql: "SELECT 1 FROM sync_rows WHERE table_name='transactions' AND row_id=?",
          args: [id],
        },
      ]);
      check(
        !own && mine && values.account_id != null && sameBill(book, before, bill),
        'A bill with this id is already in the group. If you sent this before, it was saved: read group_details, and set its account on the transaction with the same id if that is missing',
      );
    }
    const shown = shownBill(book, bill);
    if (mine) {
      check(
        values.account_id !== undefined,
        'Say which account of the user paid in account_id, or null to let them pick it in the app',
      );
      if (values.account_id !== null) {
        const reporting = await reportingCurrency(draft.cloud);
        draft.foreign ||= bill.currency !== reporting;
        const album = await requireAlbum(draft);
        const account = await requireAccount(draft, values.account_id);
        shown.account = account.name;
        const category = await ownCategory(draft, bill.category);
        const rate = bill.currency === reporting ? null : tripRate(album, bill.currency, reporting);
        if (rate !== null)
          draft.notes.add('Converted at the exchange rate the user set for this trip.');
        const figures = Object.fromEntries(
          ['account_amount', 'reporting_amount', 'fx_rate'].flatMap((field) =>
            values[field] == null ||
            // The trip's own rate stands, as on the phone.
            (rate !== null && (field !== 'account_amount' || account.currency === reporting))
              ? []
              : [[field, values[field]]],
          ),
        );
        draft.entries.push({
          label: item.label,
          bill,
          shown,
          reporting,
          change: {
            table: 'transactions',
            op: 'create',
            id,
            values: {
              ledger_id: 'default',
              type: 'expense',
              amount: bill.amount,
              currency: bill.currency,
              date: bill.date,
              ...(bill.note ? { note: bill.note } : {}),
              account_id: values.account_id,
              ...(category ? { category_id: category } : {}),
              ...figures,
              ...(rate !== null ? { fx_rate: rate } : {}),
            },
          },
        });
        linkEntry(draft, id);
      } else draft.notes.add('The user picks the account of the new bill in the app.');
    } else {
      for (const field of ['account_id', 'account_amount', 'reporting_amount', 'fx_rate'])
        check(
          values[field] == null,
          `${field} is only for a bill the user paid. One someone else paid is on no account of theirs until they pay their share`,
        );
    }
    draft.shown.push({ table: item.table, id, op: 'create', before: null, after: shown });
    if (!mine || values.account_id === null) await waitingEntry(draft, bill);
  }
  putBill(draft, bill, rev);
}

/** Puts a bill in the draft as the group will have it, for what comes after it in the batch. */
function putBill({ book, rows, base }: Draft, bill: AlbumExpense, rev: string | null) {
  rows.push({
    table: 'album_expenses',
    row: bill.deletedAt ? { id: bill.id, deleted_at: 'deleted' } : billRow(book, bill),
  });
  base.push({ table: 'album_expenses', id: bill.id, base: rev });
  book.bills = [...book.bills.filter((other) => other.id !== bill.id), bill];
}

function changeBill(draft: Draft, item: Item) {
  const { book } = draft;
  const { values, op, id } = item;
  const current = book.bills.find((bill) => bill.id === id);
  check(current, 'No such bill in this group. group_details lists them');
  const rev = book.revs.get(rowKey('album_expenses', current.id)) ?? null;
  check(typeof item.rev === 'string' && item.rev, 'Read group_details and supply the bill’s rev');
  check(item.rev === rev, 'Stale revision: someone changed this bill. Read group_details again');
  check(
    (op === 'restore') === (current.deletedAt !== null),
    op === 'restore' ? 'This bill is not deleted' : 'This bill was deleted. Restore it first',
  );
  const paid = book.payments.some((item) => !item.deletedAt && item.expenseId === current.id);
  if (op === 'delete' || op === 'restore') {
    const bill = { ...current, deletedAt: op === 'delete' ? 'deleted' : null };
    const row = shownBill(book, current);
    draft.shown.push({
      table: item.table,
      id: current.id,
      op,
      before: op === 'delete' ? row : null,
      after: op === 'delete' ? null : row,
    });
    if (op === 'delete')
      draft.notes.add(
        'Deleting a bill deletes it for everyone in the group, with the user’s own entry for it.' +
          (paid ? ' The payments on it stay, and are then owed back.' : ''),
      );
    draft.notes.add(LATER);
    putBill(draft, bill, rev);
    return;
  }
  check(
    Object.keys(values).some((field) => field !== 'group_id'),
    'Supply changed fields',
  );
  const amount = values.amount == null ? current.amount : readAmount(values.amount);
  const alone = current.shares.length === 1;
  check(
    amount === current.amount || values.shares !== undefined || alone,
    'Supply shares with the new amount, so it is clear who pays the difference',
  );
  const split =
    values.shares !== undefined
      ? readShares(
          book,
          values.shares,
          // A JSON object can bring the new total by itself.
          values.amount == null && String(values.shares).trim().startsWith('{') ? null : amount,
        )
      : {
          amount,
          shares: alone ? [{ memberId: current.shares[0].memberId, amount }] : current.shares,
        };
  const bill: AlbumExpense = {
    ...current,
    ...split,
    ...(values.date === undefined ? {} : { date: readDay(values.date) }),
    ...(values.note === undefined ? {} : { note: readNote(values.note) }),
    ...(values.currency === undefined ? {} : { currency: readCurrency(values.currency) }),
    ...(values.category === undefined ? {} : { category: readCategory(book, values.category) }),
    ...(values.paid_by === undefined ? {} : { paidBy: memberId(book, values.paid_by, 'paid_by') }),
  };
  draft.shown.push({
    table: item.table,
    id: current.id,
    op,
    before: shownBill(book, current),
    after: shownBill(book, bill),
  });
  draft.notes.add(LATER);
  if (paid)
    draft.notes.add(
      'The bill has payments, which stay: anything now paid past a share is owed back.',
    );
  if (bill.paidBy === book.self.id && current.paidBy !== book.self.id)
    draft.notes.add(
      'The user paid this bill now. Once their phone has synced, set account_id on the transaction with the same id, or they pick it in the app.',
    );
  putBill(draft, bill, rev);
}

async function recordPayment(draft: Draft, item: Item) {
  const { book } = draft;
  const { values } = item;
  check(item.rev === null, 'A new payment has no rev');
  const from = memberId(book, values.from, 'from');
  const to = memberId(book, values.to, 'to');
  check(from !== to, 'A payment is between two people');
  const debt: GroupDebt = {
    from,
    to,
    currency: readCurrency(values.currency),
    amount: readAmount(values.amount),
  };
  const date = readDay(values.date);
  // Room for the app's own prefix in the 64 characters a payment's id has.
  check(
    item.id === null || /^[a-zA-Z0-9_-]{1,47}$/.test(item.id),
    'Invalid new id: up to 47 letters, digits, - and _',
  );
  const act = scopedId(book, item.id);
  const known = book.payments.filter(({ id }) =>
    [act, RECORDING_BATCH_PREFIX + act].some((batch) => id === batch || id.startsWith(`${batch}.`)),
  );
  check(
    !known.length,
    known.some((payment) => !payment.deletedAt)
      ? 'A payment with this id is already in the group. If you sent this before, it was saved: read group_details'
      : 'A payment with this id was recorded and undone. Use a new id',
  );
  const { self } = book;
  const paying = from === self.id;
  if (!paying && to !== self.id)
    check(values.account_id == null, 'account_id is only for a payment the user made or got');
  if (paying)
    check(
      values.account_id !== undefined,
      'Say which account of the user the money left in account_id, or null to let them pick it in the app',
    );
  const open = openShares(book.bills, book.payments);
  const debts = groupDebtsOf(book);
  // A debt the group lists is settled along its bills, as Settle up does;
  // anything else is cash that changed hands, as Record a payment does.
  const settles = matchesGroupDebt(debts, debt);
  const paid = settles
    ? settleDebt(open, debt, { simplified: book.simplify, maxRows: MAX_PAYMENT_ROWS })
    : recordPaymentRows(open, debt, [], MAX_PAYMENT_ROWS, book.simplify);
  const total = paidFrom(paid, from);
  check(
    cents(total) === cents(debt.amount),
    `This runs along more bills than one payment takes. Record ${total} ${debt.currency} first, then the rest`,
  );
  const batch = settles ? act : RECORDING_BATCH_PREFIX + act;
  const rows = paid.map((payment, index) => ({
    id: `${batch}.${index}`,
    expense_id: payment.expenseId,
    from_member: payment.from,
    to_member: payment.to,
    amount: money(payment.amount),
    currency: debt.currency,
    date,
  }));
  const account = values.account_id == null ? null : await requireAccount(draft, values.account_id);
  const ids = new Set(book.members.map((member) => member.id));
  const created = new Date().toISOString();
  const made = rows.map((row) => paymentOf({ ...row, created_at: created }, ids)!);
  if (account && account.currency !== debt.currency)
    draft.notes.add(
      `The account is in ${String(account.currency)}, so the phone converts the payment at its rate. The user can type what it really came to in the app.`,
    );
  if (paying && !account) draft.notes.add('The user picks the account of the payment in the app.');
  if (to === self.id && !account)
    draft.notes.add('The money goes to the account the user’s paybacks go to by default.');
  const owed = debts.find((d) => d.from === from && d.to === to && d.currency === debt.currency);
  if (cents(debt.amount) > cents(owed?.amount ?? 0))
    draft.notes.add(
      `${memberName(book, from)} owes ${memberName(book, to)} ${(owed?.amount ?? 0).toFixed(2)} ${debt.currency} now, so ${money(debt.amount - (owed?.amount ?? 0)).toFixed(2)} of this payment is past what is owed and may then be owed back.`,
    );
  for (const row of rows) {
    draft.rows.push({ table: 'album_settlements', row });
    draft.base.push({ table: 'album_settlements', id: row.id, base: null });
  }
  book.payments = [...book.payments, ...made];
  const shown: Row = {
    group: book.name,
    date,
    from: memberName(book, from),
    to: memberName(book, to),
    amount: debt.amount,
    currency: debt.currency,
  };
  draft.shown.push({ table: item.table, id: rows[0].id, op: 'create', before: null, after: shown });
  if (!account) return;
  // What the phone will show of it on the user's own bills, and so on an account:
  // not what is on no bill, nor money given back on a deleted or lowered one.
  const sides = [...new Set(rows.map((row) => row.expense_id))].flatMap((billId) => {
    const bill = book.bills.find((item) => item.id === billId && !item.deletedAt);
    const side = bill && localBill(bill, book.payments, self.id);
    return side ? [{ bill, side }] : [];
  });
  const onBills = new Set(sides.map(({ bill }) => bill.id));
  // On each of them, also with no room for it now: it has once another payment is undone.
  const waiting = await placePayment(
    draft,
    rows.filter((row) => row.expense_id && onBills.has(row.expense_id)),
    String(values.account_id),
  );
  const ours = new Set(rows.map((row) => row.id));
  const parts = sides.flatMap(({ bill, side }) =>
    side.payments.flatMap((part) =>
      // Money paid back on a bill waits for an account as long as the bill does.
      !ours.has(part.settlementId) || (part.kind === 'received' && waiting.has(bill.id))
        ? []
        : [cents(part.kind === 'received' ? part.amount : -part.amount)],
    ),
  );
  const moves = parts.reduce((sum, part) => sum + part, 0) / 100;
  if (parts.length) Object.assign(shown, { account: account.name, account_moves_by: moves });
  const signed = (value: number) => `${value > 0 ? '+' : ''}${value.toFixed(2)}`;
  const expected = paying ? -debt.amount : debt.amount;
  if (cents(moves) !== cents(expected))
    draft.notes.add(
      `The app counts ${signed(moves)} ${debt.currency} for this on ${String(account.name)}, not ${signed(expected)}: it counts what pays an open share of one of the user’s bills, not money on no bill, on one that has no account yet, or given back on a deleted or lowered one. Tell the user before they approve.`,
    );
}

/**
 * Where the user's money of a payment went, for their phone to find: a row for
 * the payment on their own entry of each bill it is for, as the phone itself
 * keeps for a part paid. The phone reads the account from it as it brings the
 * bill in step, and makes the rest (`paymentAccount` in albumGroupSync.ts).
 * Returns the bills whose own entry is on no account yet.
 */
async function placePayment(
  draft: Draft,
  rows: readonly {
    id: string;
    expense_id: string | null;
    from_member: string;
    to_member: string;
    amount: number;
  }[],
  accountId: string,
): Promise<Set<string>> {
  const { book, cloud } = draft;
  const own = rows.filter(
    (row) => row.expense_id && [row.from_member, row.to_member].includes(book.self.id),
  );
  const waiting = new Set<string>();
  if (!own.length) return waiting;
  const bills = [...new Set(own.map((row) => row.expense_id!))];
  const list = bills.map(() => '?').join(',');
  const [entries, splits] = await cloud.queryAll([
    {
      sql: `SELECT row_id,rev,json_extract(data,'$.account_id') AS account FROM sync_rows
        WHERE table_name='transactions' AND ${live}
        AND json_extract(data,'$.album_group_id')=? AND row_id IN (${list})`,
      args: [book.id, ...bills],
    },
    {
      sql: `SELECT data,rev FROM sync_rows WHERE table_name='transaction_splits' AND ${live}
        AND json_extract(data,'$.transaction_id') IN (${list})
        AND json_extract(data,'$.part_of_split_id') IS NULL`,
      args: bills,
    },
  ]);
  const here = new Set([
    ...entries.map((row) => String(row.row_id)),
    ...draft.follows.flatMap((change) => (change.table === 'transactions' ? [change.id] : [])),
    ...draft.entries.map((entry) => entry.bill.id),
  ]);
  for (const entry of entries) {
    const id = String(entry.row_id);
    // The account the bill is on decides what the payment moves.
    draft.read.set(`transactions:${id}`, { table: 'transactions', id, rev: String(entry.rev) });
    if (entry.account == null) waiting.add(id);
  }
  for (const row of own) {
    const billId = row.expense_id!;
    const bill = book.bills.find((item) => item.id === billId)!;
    if (!here.has(billId))
      check(
        await waitingEntry(draft, bill),
        'The user’s phone has not synced a bill this pays yet, so the account cannot be saved with it. Ask them to open Money2Time, then record the payment',
      );
    here.add(billId);
    const got = row.to_member === book.self.id;
    const other = got ? row.from_member : row.to_member;
    const root = [
      ...stored(splits).map((split) => split.row),
      ...draft.follows.flatMap(({ table, after }) =>
        table === 'transaction_splits' && after && after.part_of_split_id == null ? [after] : [],
      ),
    ].find(
      (split) =>
        split.transaction_id === billId && split.album_member_id === other && !split.is_self,
    );
    const id = `${billId}:${row.id}`;
    draft.follows.push({
      table: 'transaction_splits',
      id,
      op: 'create',
      rev: null,
      before: null,
      after: {
        id,
        transaction_id: billId,
        person_name: memberName(book, other),
        amount: got ? row.amount : 0,
        share_amount: got ? null : row.amount,
        is_self: 0,
        payback_account_id: accountId,
        paid_at: new Date().toISOString(),
        created_at: SAID_AT,
        paid_transaction_id: null,
        // A part of the member's share, never taken for the share itself.
        part_of_split_id: root?.id ?? `${billId}:${other}`,
        is_payer: null,
        album_member_id: other,
        settlement_id: row.id,
        sort_order: Number(root?.sort_order ?? 1),
        deleted_at: null,
      },
      follows: true,
    });
  }
  for (const { table, id, after } of draft.follows)
    if (table === 'transactions' && after?.account_id == null) waiting.add(id);
  return waiting;
}

function undoPayment(draft: Draft, item: Item) {
  const { book } = draft;
  const recorded = groupRecordings(book.payments).find(
    (payment) => payment.settlementId === item.id,
  );
  check(recorded, 'No such payment in this group. group_details lists them');
  const rev = (id: string) => book.revs.get(rowKey('album_settlements', id)) ?? null;
  check(typeof item.rev === 'string' && item.rev, 'Read group_details and supply its rev');
  check(
    item.rev === rev(recorded.settlementId),
    'Stale revision: this payment changed. Read group_details again',
  );
  for (const id of recorded.settlementIds) {
    draft.rows.push({ table: 'album_settlements', row: { id, deleted_at: 'undone' } });
    draft.base.push({ table: 'album_settlements', id, base: rev(id) });
  }
  const undone = new Set(recorded.settlementIds);
  book.payments = book.payments.map((payment) =>
    undone.has(payment.id) ? { ...payment, deletedAt: 'undone' } : payment,
  );
  draft.shown.push({
    table: item.table,
    id: recorded.settlementId,
    op: 'delete',
    before: {
      group: book.name,
      date: recorded.date,
      from: memberName(book, recorded.from),
      to: memberName(book, recorded.to),
      amount: recorded.amount,
      currency: recorded.currency,
    },
    after: null,
  });
  draft.notes.add('Deleting a payment undoes it for everyone: what it paid is owed again.');
  draft.notes.add(LATER);
}

function changeCategory(draft: Draft, item: Item) {
  const { book } = draft;
  const { op, values } = item;
  const icon = (): string | null => {
    const value = iconValue('albums', 'category_icon', String(values.icon ?? ''));
    check(
      ALBUM_CATEGORY_ICON.test(value),
      'Everyone in the group must be able to draw it: use an id without a slash from find_icons, or an emoji',
    );
    return value;
  };
  let key: string;
  let before: AlbumCategoryDef | null = null;
  if (op === 'create') {
    const made = `c-${(item.id ?? crypto.randomUUID()).replace(/^c-/, '').replace(/[^A-Za-z0-9]/g, '')}`;
    key = made.slice(0, 34);
    check(CUSTOM_ALBUM_CATEGORY_KEY.test(key), 'Invalid new id: use 6 letters or digits or more');
    check(
      !book.rows.has(rowKey('album_categories', categoryRowId(book.id, key))) &&
        !book.categories.some((category) => category.key === key),
      'A category with this id was already added. Only the first 32 letters and digits of an id count',
    );
    check(
      book.categories.length < MAX_ALBUM_CATEGORIES,
      `A group has at most ${MAX_ALBUM_CATEGORIES} categories`,
    );
    check(typeof values.name === 'string' && values.name.trim(), 'Missing name');
  } else {
    before = book.categories.find((category) => category.key === item.id) ?? null;
    check(
      before,
      `Choose a category of the group: ${book.categories.map((c) => c.key).join(', ')}`,
    );
    key = before.key;
  }
  if (typeof values.name === 'string') {
    const name = values.name.trim().toLocaleLowerCase();
    check(name, 'Missing name');
    check(
      !book.categories.some(
        (other) => other.key !== key && categoryLook(other).name.toLocaleLowerCase() === name,
      ),
      'The group has a category with that name',
    );
  }
  check(
    op !== 'update' || values.name !== undefined || values.icon !== undefined,
    'Supply changed fields',
  );
  const sortOrder =
    before?.sortOrder ?? Math.min(1000, Math.max(...book.categories.map((c) => c.sortOrder)) + 1);
  const id = categoryRowId(book.id, key);
  const row: GroupRow = {
    id,
    key,
    ...(values.name === undefined ? {} : { name: values.name }),
    ...(values.icon === undefined && op !== 'create'
      ? {}
      : { icon: values.icon == null ? null : icon() }),
    ...(op === 'create' ? { sort_order: sortOrder } : {}),
    ...(op === 'delete' ? { deleted_at: 'removed' } : {}),
  };
  const after: AlbumCategoryDef = {
    key,
    name: values.name === undefined ? (before?.name ?? null) : (values.name as string | null),
    icon: 'icon' in row ? (row.icon as string | null) : (before?.icon ?? null),
    sortOrder,
  };
  draft.rows.push({ table: 'album_categories', row });
  const look = (category: AlbumCategoryDef): Row => ({
    group: book.name,
    ...categoryLook(category),
  });
  draft.shown.push({
    table: item.table,
    id: key,
    op,
    before: before && look(before),
    after: op === 'delete' ? null : look(after),
  });
  const others = book.categories.filter((category) => category.key !== key);
  book.categories = op === 'delete' ? others : [...others, after];
}

function changeSettings(draft: Draft, item: Item) {
  const { book } = draft;
  const { values } = item;
  check(item.id === null || item.id === book.id, 'The id of group_settings is the group');
  check(
    Object.keys(values).some((field) => field !== 'group_id'),
    'Supply changed fields',
  );
  for (const [field, value] of Object.entries(values)) check(value !== null, `Missing ${field}`);
  const own = book.rows.get(rowKey('album_members', book.self.id))?.data;
  const before: Row = {};
  const after: Row = {};
  if (values.simplify_debts !== undefined) {
    draft.rows.push({
      table: 'album_groups',
      row: { id: book.id, simplify_debts: values.simplify_debts },
    });
    before.simplify_debts = book.simplify ? 1 : 0;
    after.simplify_debts = values.simplify_debts as number;
    book.simplify = values.simplify_debts === 1;
  }
  if (values.my_name !== undefined || values.hide_own_spending !== undefined) {
    draft.rows.push({
      table: 'album_members',
      row: {
        id: book.self.id,
        ...(values.my_name === undefined ? {} : { name: values.my_name }),
        ...(values.hide_own_spending === undefined
          ? {}
          : { hide_own_spending: values.hide_own_spending }),
      },
    });
    if (values.my_name !== undefined) {
      before.my_name = book.self.name;
      after.my_name = String(values.my_name).trim();
    }
    if (values.hide_own_spending !== undefined) {
      before.hide_own_spending = own?.hide_own_spending === 1 ? 1 : 0;
      after.hide_own_spending = values.hide_own_spending as number;
    }
  }
  draft.shown.push({
    table: item.table,
    id: book.id,
    op: 'update',
    before: { group: book.name, ...before },
    after: { group: book.name, ...after },
  });
}

/** The user's albums that are groups now, and those that were and ended for them. */
async function groupAlbums(cloud: GroupDb, albums: readonly SharedLedgerRow[]): Promise<Groups> {
  const [ended] = await cloud.queryAll([
    {
      sql: `SELECT row_id,json_extract(data,'$.name') AS name FROM sync_rows WHERE table_name='albums'
        AND json_extract(data,'$.share_ended_at') IS NOT NULL`,
      args: [],
    },
  ]);
  return new Map([
    ...ended.map((row) => [String(row.row_id), { name: String(row.name), ended: true }] as const),
    ...albums.map((album) => [album.ledger_id, { name: album.name }] as const),
  ]);
}

/** `write_changes`, with what it changes in a group planned beside the rest. */
export async function planChanges(
  env: Env,
  cloud: GroupDb,
  userId: string,
  input: unknown,
): Promise<Plan> {
  const changes = Array.isArray(input) ? input : [];
  const touchesAlbums = changes.some(
    (change) =>
      object(change) &&
      (isGroupTable(change.table) ||
        change.table === 'albums' ||
        change.table === 'album_transactions'),
  );
  if (!touchesAlbums) return plan(cloud, input);
  check(changes.length <= 20, 'Propose between 1 and 20 changes');
  const albums = await groupsOf(env, cloud, userId);
  const groups = await groupAlbums(cloud, albums);
  const items = changes.flatMap((change, index) =>
    object(change) && isGroupTable(change.table) ? [readItem(change, index)] : [],
  );
  const own = changes.filter((change) => !(object(change) && isGroupTable(change.table)));
  if (!items.length) return plan(cloud, input, groups);

  const refs = items.map(
    (item) => item.values.group_id ?? (item.table === 'group_settings' ? item.id : undefined),
  );
  const [album, ...others] = items.map((item, index) =>
    naming(item.label, () => findGroup(albums, refs[index])),
  );
  check(
    others.every((other) => other.id === album.id),
    'Change one group at a time: send a batch for each',
  );
  const payments = items.filter((item) => item.table === 'group_payments');
  check(
    payments.length === 0 ||
      (payments.length === changes.length &&
        ['create', 'delete'].every((op) => payments.filter((item) => item.op === op).length <= 1)),
    'Send a payment by itself, one at a time: what it pays depends on every other change. Only deleting one and recording it again go together',
  );
  check(
    own.every(
      (change) =>
        object(change) &&
        change.op === 'delete' &&
        (change.table === 'albums' || change.table === 'album_transactions'),
    ),
    'With changes to a group, send only the delete of the album the expenses came from. Send other changes to the user’s own records separately',
  );
  const seen = new Set<string>();
  for (const item of items) {
    const target = item.values.transaction_id ?? item.id;
    if (target == null || (item.op === 'create' && item.table !== 'group_bills')) continue;
    naming(item.label, () => check(!seen.has(`${item.table}:${target}`), 'Duplicate target'));
    seen.add(`${item.table}:${target}`);
  }
  const book = await loadGroup(await openAlbum(env, album, { retryReads: true }), album, userId);
  const { groupRev } = book;
  const draft: Draft = {
    book,
    cloud,
    rows: [],
    base: [],
    foreign: false,
    shown: [],
    notes: new Set(),
    entries: [],
    follows: [],
    read: new Map(),
  };
  // A payment recorded again is for what is owed once the wrong one is gone.
  if (payments.length) items.sort((a, b) => Number(a.op === 'create') - Number(b.op === 'create'));
  for (const item of items) {
    try {
      if (item.table === 'group_bills')
        await (item.op === 'create' ? createBill(draft, item) : changeBill(draft, item));
      else if (item.table === 'group_payments')
        await (item.op === 'create' ? recordPayment(draft, item) : undoPayment(draft, item));
      else if (item.table === 'group_categories') changeCategory(draft, item);
      else changeSettings(draft, item);
    } catch (error) {
      if (error instanceof InputError) throw new InputError(`${item.label}: ${error.message}`);
      throw error;
    }
  }
  const request: WriteRequest = { rows: draft.rows };
  check(draft.rows.length <= MAX_WRITE_ROWS, 'Batch too large. Propose fewer changes.');
  // Planned once now, so what the group would refuse is said before anyone is asked.
  let writes;
  try {
    ({ writes } = planWrite(
      {
        members: [...book.rows.values()].filter((row) => row.table === 'album_members'),
        rows: book.rows,
      },
      groupContext(album, userId),
      request,
      album.owner_user_id,
    ));
  } catch (error) {
    refusal(error);
  }
  check(
    writes.length > 0 || draft.follows.length > 0,
    'The group already is as these changes would make it',
  );

  // An expense taken out of its old album to move it: it leaves by moving.
  const links = new Set(
    draft.follows.flatMap(({ table, id }) => (table === 'album_transactions' ? [id] : [])),
  );
  const rest = (own as Input[]).filter(
    ({ table, id }) => !(table === 'album_transactions' && links.has(String(id))),
  );
  const entries = draft.entries.map((entry) => entry.change);
  const personal: Plan =
    rest.length + entries.length
      ? await plan(cloud, [...rest, ...entries], groups)
      : { changes: [], dependencies: [] };
  for (const { bill, shown, reporting } of draft.entries) {
    const made = personal.changes.find(
      (change) => change.table === 'transactions' && change.id === bill.id,
    )!;
    made.follows = true;
    made.after = {
      ...made.after,
      album_group_id: book.id,
      ...entryCategory(book, bill.category),
    };
    Object.assign(shown, charged(made.after, reporting));
  }
  const guarded = new Set(personal.dependencies.map(({ table, id }) => `${table}:${id}`));
  return {
    changes: [...personal.changes, ...draft.follows],
    dependencies: [
      ...personal.dependencies,
      ...[...draft.read.values()].filter(({ table, id }) => !guarded.has(`${table}:${id}`)),
    ],
    group: {
      album: book.id,
      share: album.id,
      request,
      // Approved for the group as it was read: whatever changed since may change what this does.
      base: { rows: draft.base, groupBase: groupRev },
      shown: draft.shown,
      notes: [...draft.notes],
    },
  };
}

// ---------------------------------------------------------------------------
// Saving

/**
 * With Simplify on, a group nobody owes anything in on balance has what is
 * still open on its bills closed, as the phone that made the change would
 * (`settleEvenGroup`). A big one closes in parts.
 */
async function closeEvenGroup(db: GroupDb, ledger: SharedLedgerRow, userId: string) {
  const written: WrittenRow[] = [];
  let last = '';
  for (let part = 0; part < 20; part += 1) {
    const book = await loadGroup(db, ledger, userId);
    if (!book.simplify) break;
    const open = openShares(book.bills, book.payments);
    if (!open.length || simplifyDebts(open).length) break;
    const batch = evenBatchId(book.id, open);
    // The same again: it was closed once and undone, and stays so.
    if (batch === last) break;
    last = batch;
    const date = new Date().toISOString().slice(0, 10);
    const request: WriteRequest = {
      reason: 'close_even',
      rows: evenPayments(open, MAX_WRITE_ROWS).map((share, index) => ({
        table: 'album_settlements',
        row: {
          id: `${batch}.${index}`,
          expense_id: share.expenseId,
          from_member: share.from,
          to_member: share.to,
          amount: money(share.amount),
          currency: share.currency,
          date,
        },
      })),
    };
    const rows = await writeGroup(
      db,
      request,
      (state) => planWrite(state, groupContext(ledger, userId), request, ledger.owner_user_id),
      { rows: [], moneyBase: book.moneyRev },
    );
    if (!rows.length) break;
    written.push(...rows);
  }
  return written;
}

/** Whether a change can leave a group even: undoing a payment never does, as in the app. */
const mayComeEven = ({ rows }: WriteRequest) =>
  rows.some(
    ({ table, row }) =>
      table === 'album_expenses' ||
      table === 'album_groups' ||
      (table === 'album_settlements' && row.deleted_at == null),
  );

/**
 * Saves a proposal and tells the phones it concerns: `applied`, `conflict`
 * (nothing was saved, for anyone) or `unknown` (an answer was lost).
 */
export async function applyPlan(
  env: Env,
  cloud: GroupDb,
  userId: string,
  batch: Plan,
): Promise<'applied' | 'conflict' | 'unknown'> {
  const { group } = batch;
  const touched = batch.changes.filter(
    ({ table, follows }) => !follows && (table === 'albums' || table === 'album_transactions'),
  );
  if (touched.length) {
    // An album may have become a group since this was proposed.
    try {
      refuseGroupAlbums(touched, await groupAlbums(cloud, await albumsOf(env, userId)));
    } catch {
      return 'conflict';
    }
  }
  const personal = () => notifyUsers(env, [userId], 'personal', null).catch(() => undefined);
  if (!group) {
    const saved = await apply(cloud, batch).then(
      (ok) => (ok ? 'applied' : 'conflict'),
      () => 'unknown' as const,
    );
    if (saved === 'applied') await personal();
    return saved;
  }
  let ledger: SharedLedgerRow | undefined;
  let db: GroupDb;
  try {
    // Asked again: they may have left, or been taken out, since it was proposed.
    ledger = (await albumsOf(env, userId)).find(
      (album) => album.id === group.share && album.ledger_id === group.album,
    );
    if (!ledger) return 'conflict';
    // Everyone sees the group's half at once, so the user's own is tried first.
    if (batch.changes.length && !(await apply(cloud, batch, { rehearse: true }))) return 'conflict';
    db = await openAlbum(env, ledger);
  } catch {
    // Nothing was written yet.
    return 'conflict';
  }
  const { request, base } = group;
  const share = ledger;
  let written: Written;
  try {
    written = await writeGroup(
      db,
      request,
      (state) => planWrite(state, groupContext(share, userId), request, share.owner_user_id),
      base,
    );
  } catch (error) {
    return error instanceof GroupWriteError ? 'conflict' : 'unknown';
  }
  let outcome: 'applied' | 'unknown' = 'applied';
  if (batch.changes.length) {
    const saved = await apply(cloud, batch).catch(() => null);
    if (saved === false && (await takeBack(db, written).catch(() => false))) {
      // A phone that synced in between puts it right at once, told of nothing.
      await announceAlbumWrite(env, ledger, userId, written, null, false).catch(() => undefined);
      return 'conflict';
    }
    // Lost, or someone built on the group's half already: only reading tells.
    if (!saved) outcome = 'unknown';
    // The user's own data first, as a phone syncs: it says which account paid.
    else await personal();
  }
  if (written.length && mayComeEven(request)) {
    const closed = await closeEvenGroup(db, ledger, userId).catch((error: unknown) => {
      console.error('[cloud-sync] close even group', error instanceof Error ? error.message : '');
      return [];
    });
    written = [...written, ...closed];
  }
  await announceAlbumWrite(env, ledger, userId, written).catch(() => undefined);
  return outcome;
}
