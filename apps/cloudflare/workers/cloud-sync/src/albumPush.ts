// Push notifications for a shared album's group (README: Notifications
// Worker > Group notifications): someone added a bill that you are on (you owe a share, or
// they said you paid it), or recorded a payment you made or got.
//
// The group's rows reach its database from the phones (Cloud Sync), so the
// Worker learns of a change only from the phone that made it: after its push
// it names the log entries it wrote (`POST /v1/sync/notify` with `events`,
// the ids of its `album_activity` rows; a website change names its own).
// The Worker reads those entries and the bills they are about from the
// group's database, and believes nothing else the phone says. An entry tells
// only:
// - when its writer is the account asking (`actor_user_id`, and the member
//   it names is that account's), so nobody sends a notice as someone else.
//   Names are the group's own, from its member rows, as its Activity card
//   shows them;
// - accounts in the share (its owner and members, from D1), whatever the
//   group's member rows claim;
// - while it is news: the entry and its bill still there, a payment not
//   undone (undo marks the payment's rows deleted and logs `payment_undone`;
//   the `payment_recorded` entry itself stays), and no older than two days.
// Each entry is sent at most once (`album_push_events` in D1, claimed before
// the send), whichever phone or retry names it. A notice is one line in the
// app's own words (`notifications.group_activity.push`, written in each
// phone's language by the notifications Worker): what the entry means for the
// reader, with only their figure ("Ann added Dinner · your share RM30.00"),
// and who says so when it is about them and someone else recorded it.

import type { GroupDb } from './albumGroups';
import {
  authorStamp,
  isText,
  MAX_MEMBER_ROWS,
  type Member,
  membersOf,
  type Row,
} from './groupPlan.generated';
import type { NotificationsRpc, PushLine, PushRequest, PushValue } from './push';

/** An activity id as phones (a UUID) and the Worker (hex) make them. */
const EVENT_ID = /^[A-Za-z0-9_-]{8,64}$/;
/** The most entries one request names. */
export const MAX_EVENTS = 50;
/** An entry older than this by its own clock is old news, never sent. */
export const EVENT_MAX_AGE_MS = 48 * 60 * 60 * 1000;
/** A phone's clock may run this far ahead. */
const EVENT_MAX_AHEAD_MS = 24 * 60 * 60 * 1000;
/** Entries one notice lists; past it, a "+3 more" line. */
const MAX_LINES = 4;
/** The kinds of entry that are news for someone else. */
const NEWS_KINDS = new Set(['bill_added', 'payment_recorded']);

/** The entry ids a request names: well formed, each once, at most MAX_EVENTS. */
export function eventIdsOf(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const ids = value.filter((id): id is string => typeof id === 'string' && EVENT_ID.test(id));
  return [...new Set(ids)].slice(0, MAX_EVENTS);
}

export interface AlbumEventsRead {
  /** The entries found, by id. */
  events: Map<string, Row>;
  /** The group's member rows. */
  members: Member[];
  /** The bills the entries are about, by id. */
  bills: Map<string, Row>;
  /**
   * The payment rows written with the named payment entries: a payment's rows
   * and its entry share one write's `created_at` (and currency).
   */
  payments: Row[];
}

function parseData(raw: unknown): Row | null {
  try {
    const data = JSON.parse(String(raw)) as unknown;
    return data && typeof data === 'object' && !Array.isArray(data) ? (data as Row) : null;
  } catch {
    return null;
  }
}

/** The entries, the members, the entries' bills and payments, in one round trip. */
export async function readAlbumEvents(db: GroupDb, ids: string[]): Promise<AlbumEventsRead> {
  const marks = ids.map(() => '?').join(', ');
  const [events, members, bills, payments] = await db.queryAll([
    {
      sql: `SELECT row_id, data FROM sync_rows WHERE table_name = 'album_activity' AND row_id IN (${marks})`,
      args: ids,
    },
    {
      sql: `SELECT table_name, row_id, data FROM sync_rows WHERE table_name = 'album_members' LIMIT ${MAX_MEMBER_ROWS}`,
      args: [],
    },
    {
      sql: `SELECT row_id, data FROM sync_rows WHERE table_name = 'album_expenses' AND row_id IN (
              SELECT json_extract(data, '$.expense_id') FROM sync_rows
              WHERE table_name = 'album_activity' AND row_id IN (${marks}))`,
      args: ids,
    },
    {
      // CROSS JOIN keeps the named entries the outer loop: a notify naming no
      // payment never reads the group's payment rows.
      sql: `SELECT DISTINCT p.row_id, p.data FROM sync_rows AS e CROSS JOIN sync_rows AS p
              WHERE e.table_name = 'album_activity' AND e.row_id IN (${marks})
                AND json_extract(e.data, '$.kind') = 'payment_recorded'
                AND p.table_name = 'album_settlements'
                AND json_extract(p.data, '$.created_at') = json_extract(e.data, '$.created_at')`,
      args: ids,
    },
  ]);
  const byId = (rows: Row[]) => {
    const map = new Map<string, Row>();
    for (const raw of rows) {
      const data = parseData(raw.data);
      if (data) map.set(String(raw.row_id), data);
    }
    return map;
  };
  const memberRows = members
    .map((raw) => ({ raw, data: parseData(raw.data) }))
    .filter((row): row is { raw: Row; data: Row } => row.data !== null)
    .map(({ raw, data }) => ({ table: 'album_members', id: String(raw.row_id), data }));
  return {
    events: byId(events),
    members: membersOf({ members: memberRows, rows: new Map() }),
    bills: byId(bills),
    payments: [...byId(payments).values()],
  };
}

/** What one entry tells one account. */
export interface EventNotice {
  eventId: string;
  userId: string;
  line: PushLine;
}

export interface AlbumPushPlan {
  /** Per entry and account told, what it says. */
  notices: EventNotice[];
  /** Entries not in the group's database yet: the phone names them again after its next push. */
  retry: string[];
}

export interface AlbumPushContext {
  /** The account that wrote the entries (the one asking). */
  actorId: string;
  /** Accounts in the share (owner and members, from D1): nobody else is told. */
  audience: readonly string[];
  now: number;
}

interface Share {
  memberId: string;
  amount: number;
}

function sharesOf(value: unknown): Share[] {
  let parsed: unknown = value;
  if (isText(value)) {
    try {
      parsed = JSON.parse(value);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(parsed)) return [];
  const shares: Share[] = [];
  for (const item of parsed.slice(0, 64)) {
    const entry = item as { memberId?: unknown; amount?: unknown } | null;
    if (isText(entry?.memberId) && typeof entry?.amount === 'number' && entry.amount > 0) {
      shares.push({ memberId: entry.memberId, amount: entry.amount });
    }
  }
  return shares;
}

const isMoney = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value > 0 && value <= 1e12;

/**
 * Whether a payment entry's payment has been undone. Its rows are the ones
 * written with it (same writer, `created_at` and currency); of those, the rows between
 * the entry's two people, or all of them when the entry joins several pairs
 * into one (simplified debts). Undone when there are such rows and none is
 * still there. With no rows found, the entry is believed as before.
 */
function paymentUndone(event: Row, data: Row, payments: readonly Row[], actorId: string): boolean {
  const writers = new Set([authorStamp({ userId: actorId }), authorStamp({ userId: actorId, via: 'web' })]);
  // One write logs one entry per currency: only that currency's rows are this entry's.
  const act = payments.filter(
    (row) =>
      row.created_at === event.created_at &&
      writers.has(String(row.created_by)) &&
      row.currency === data.currency,
  );
  const pair = act.filter((row) => row.from_member === data.from && row.to_member === data.to);
  const rows = pair.length ? pair : act;
  return rows.length > 0 && rows.every((row) => row.deleted_at != null);
}

/**
 * Who each entry tells, and what. Pure: the Worker passes what it read from
 * the group's database and D1.
 */
export function planAlbumPushes(
  ids: readonly string[],
  read: AlbumEventsRead,
  ctx: AlbumPushContext,
): AlbumPushPlan {
  const audience = new Set(ctx.audience);
  const byId = new Map(read.members.map((member) => [member.id, member]));
  /** A member who is still in the album as an account other than the writer's, in the share. */
  const toldAs = (memberId: unknown): Member | null => {
    const member = isText(memberId) ? byId.get(memberId) : undefined;
    if (!member || member.deletedAt || !member.userId) return null;
    if (member.userId === ctx.actorId || !audience.has(member.userId)) return null;
    return member;
  };
  const notices: EventNotice[] = [];
  const told = new Set<string>();
  /** Keeps one notice per entry and account, should the album list someone twice. */
  const notify = (notice: EventNotice) => {
    const key = `${notice.eventId}\u0000${notice.userId}`;
    if (told.has(key)) return;
    told.add(key);
    notices.push(notice);
  };
  const retry: string[] = [];
  for (const id of ids) {
    const event = read.events.get(id);
    if (!event) {
      retry.push(id);
      continue;
    }
    if (!isText(event.kind) || !NEWS_KINDS.has(event.kind)) continue;
    // Taken back (an undone payment) before the phone named it.
    if (event.deleted_at != null) continue;
    if (event.actor_user_id !== ctx.actorId) continue;
    const at = isText(event.created_at) ? Date.parse(event.created_at) : NaN;
    if (!Number.isFinite(at) || ctx.now - at > EVENT_MAX_AGE_MS || at - ctx.now > EVENT_MAX_AHEAD_MS) {
      continue;
    }
    // The writer as the album names them: their member, else the account's.
    const actorMember =
      (isText(event.actor_member_id) ? byId.get(event.actor_member_id) : undefined) ??
      read.members.find((member) => member.userId === ctx.actorId && !member.deletedAt);
    if (!actorMember || actorMember.userId !== ctx.actorId) continue;
    const actor = actorMember.name;

    if (event.kind === 'bill_added') {
      const bill = isText(event.expense_id) ? read.bills.get(event.expense_id) : undefined;
      if (!bill || bill.deleted_at != null || !isText(bill.currency) || !isMoney(bill.amount)) {
        continue;
      }
      const currency = bill.currency;
      const title = isText(bill.note) ? bill.note.trim() : '';
      const shares = sharesOf(bill.shares_json);
      const people = new Set([...shares.map((share) => share.memberId), String(bill.paid_by)]);
      for (const memberId of people) {
        const member = toldAs(memberId);
        if (!member) continue;
        let line: PushLine;
        if (bill.paid_by === member.id) {
          // Someone else saying the user paid: what they paid is the news.
          const money: PushValue = { money: bill.amount, currency };
          line = title
            ? { key: 'notifications.group_activity.push.bill_you_paid', values: { actor, title, money } }
            : { key: 'notifications.group_activity.push.bill_you_paid_untitled', values: { actor, money } };
        } else {
          const share = shares
            .filter((entry) => entry.memberId === member.id)
            .reduce((sum, entry) => sum + entry.amount, 0);
          if (share <= 0) continue;
          const money: PushValue = { money: share, currency };
          line = title
            ? { key: 'notifications.group_activity.push.bill_added', values: { actor, title, money } }
            : { key: 'notifications.group_activity.push.bill_added_untitled', values: { actor, money } };
        }
        notify({ eventId: id, userId: member.userId!, line });
      }
      continue;
    }

    // payment_recorded: told to the payer and the payee, naming who recorded
    // it when that is neither the reader nor the one who paid or got it.
    let data: Row | null = null;
    try {
      data = isText(event.data_json) ? (JSON.parse(event.data_json) as Row) : null;
    } catch {
      data = null;
    }
    if (!data || data.even === true || !isText(data.from) || !isText(data.to)) continue;
    if (!isText(data.currency) || !isMoney(data.amount)) continue;
    const from = byId.get(data.from);
    const to = byId.get(data.to);
    if (!from?.name || !to?.name || from.id === to.id) continue;
    if (paymentUndone(event, data, read.payments, ctx.actorId)) continue;
    const money: PushValue = { money: data.amount, currency: data.currency };
    const payee = toldAs(to.id);
    if (payee) {
      notify({
        eventId: id,
        userId: payee.userId!,
        line:
          from.userId === ctx.actorId
            ? { key: 'notifications.group_activity.push.paid_you', values: { actor, money } }
            : { key: 'notifications.group_activity.push.says_paid_you', values: { actor, from: from.name, money } },
      });
    }
    const payer = toldAs(from.id);
    if (payer) {
      notify({
        eventId: id,
        userId: payer.userId!,
        line:
          to.userId === ctx.actorId
            ? { key: 'notifications.group_activity.push.got_your_payment', values: { actor, money } }
            : { key: 'notifications.group_activity.push.says_you_paid', values: { actor, to: to.name, money } },
      });
    }
  }
  return { notices, retry };
}

/**
 * One notification per account for the entries one request named, a line
 * each in their order; past MAX_LINES, the rest as "+3 more".
 */
export function albumPushRequests(
  notices: readonly EventNotice[],
  group: { id: string; name: string },
): PushRequest[] {
  const byUser = new Map<string, EventNotice[]>();
  for (const notice of notices) {
    const list = byUser.get(notice.userId);
    if (list) list.push(notice);
    else byUser.set(notice.userId, [notice]);
  }
  const requests: PushRequest[] = [];
  for (const [userId, list] of byUser) {
    const all = list.map((notice) => notice.line);
    const lines: PushLine[] =
      all.length > MAX_LINES
        ? [
            ...all.slice(0, MAX_LINES - 1),
            { key: 'notifications.group_activity.push.more', values: { count: all.length - (MAX_LINES - 1) } },
          ]
        : all;
    requests.push({
      userId,
      topic: 'groups',
      title: group.name,
      lines,
      data: { url: `money2time://group/${group.id}`, groupId: group.id },
      threadId: `group-${group.id}`,
    });
  }
  return requests;
}

/**
 * Claims the entries for this send (`album_push_events`): returns those no
 * one claimed before, so a retry, or the writer's other phone naming the same
 * entries, sends nothing twice.
 */
export async function claimAlbumEvents(
  db: D1Database,
  ledgerId: string,
  ids: string[],
  now = Date.now(),
): Promise<Set<string>> {
  if (!ids.length) return new Set();
  const { results } = await db
    .prepare(
      `INSERT INTO album_push_events (ledger_id, activity_id, created_at)
       SELECT ?1, value, ?2 FROM json_each(?3) WHERE true
       ON CONFLICT (ledger_id, activity_id) DO NOTHING
       RETURNING activity_id`,
    )
    .bind(ledgerId, now, JSON.stringify(ids))
    .all<{ activity_id: string }>();
  return new Set(results.map((row) => row.activity_id));
}

/** Claims older than this are dropped by the daily cron: their entries are past EVENT_MAX_AGE_MS. */
export const CLAIM_TTL_MS = 7 * 24 * 60 * 60 * 1000;

/** What announcing needs from the Worker, replaced in tests. */
export interface AnnounceDeps {
  /** The group's database, opened when the entries are read. */
  openGroup: () => Promise<GroupDb>;
  /** The Worker's D1, where the claims are (`album_push_events`). */
  claims: D1Database;
  /** The notifications Worker (src/push.ts). */
  notifications: Pick<NotificationsRpc, 'send'>;
  /** Runs the send past the response (`ctx.waitUntil`), or waits for it. */
  background: (work: Promise<unknown>) => Promise<void>;
  now: number;
}

/**
 * Pushes the entries one account named (`ids`) to the people they concern.
 * Returns the entries for the phone to name again after its next push: those
 * not in the album's database yet, and all it named when the album or the
 * claims could not be read (nothing was claimed, so nothing goes twice). A
 * failed send is not retried (its entries are claimed): a notice is worth
 * missing more than worth sending twice.
 */
export async function announceAlbumNews(
  share: { id: string; ledgerId: string; name: string },
  ids: string[],
  ctx: { actorId: string; audience: readonly string[] },
  deps: AnnounceDeps,
): Promise<string[]> {
  let plan: AlbumPushPlan;
  try {
    const read = await readAlbumEvents(await deps.openGroup(), ids);
    plan = planAlbumPushes(ids, read, { ...ctx, now: deps.now });
  } catch (error) {
    console.error('[cloud-sync] album push read', error instanceof Error ? error.message : '');
    return ids;
  }
  const news = [...new Set(plan.notices.map((notice) => notice.eventId))];
  if (!news.length) return plan.retry;
  let claimed: Set<string>;
  try {
    claimed = await claimAlbumEvents(deps.claims, share.id, news, deps.now);
  } catch (error) {
    // Unclaimed, nothing goes now; named again, each goes once.
    console.error('[cloud-sync] album push claim', error instanceof Error ? error.message : '');
    const again = new Set([...plan.retry, ...news]);
    return ids.filter((id) => again.has(id));
  }
  const requests = albumPushRequests(
    plan.notices.filter((notice) => claimed.has(notice.eventId)),
    { id: share.ledgerId, name: share.name },
  );
  if (!requests.length) return plan.retry;
  const sending = deps.notifications.send(requests).catch((error: unknown) => {
    console.error('[cloud-sync] push send', error instanceof Error ? error.message : 'unknown');
  });
  await deps.background(sending);
  return plan.retry;
}
