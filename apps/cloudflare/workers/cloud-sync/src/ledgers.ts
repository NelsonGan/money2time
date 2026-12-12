// Shared ledgers.
//
// A Pro user can share up to MAX_OWNED of their ledgers. Each shared ledger
// gets its own Turso database, holding only that ledger's rows, and its own
// image space (src/media.ts). The owner invites up to MAX_MEMBERS people with
// one link per ledger, reused until it expires a day after it was made;
// members need a sign-in but not Pro. A ledger syncs while anyone in it is
// Pro (owner or member) and is paused for everyone while nobody is. Tokens
// last a day. Removing or leaving revokes that database's tokens before the
// membership ends. Remaining members fetch fresh tokens on their next sync.
// A paused ledger's previously issued tokens expire within a day; the app
// drops or pauses the ledger at its next list read (at once when its hub
// tells it, src/live.ts).
//
// Trust: a member's token can write anything in the ledger's database, as the
// app itself can (delete entries, say). The owner's phone only ever applies
// rows that belong to the ledger (see the app's syncEngine `accepts`), so a
// member cannot reach the owner's other data.
//
// Shared albums. A share can instead carry an album's group: its members,
// bills and settlements, which each phone turns into its own side in its own
// ledger. To the Worker it is the same thing, a database with an owner,
// members and a link, marked by a row in `shared_albums`; `ledger_id` is then
// the album's id. Two things differ. It needs no Pro: anyone signed in shares
// one, and it never pauses (`needsPro`). And it has no limit the app speaks
// of, only ceilings against misuse, since a share is a database
// (MAX_OWNED_ALBUMS, MAX_ALBUM_MEMBERS). An app from before albums could be
// shared never sees one: the list leaves them out unless asked, and joining
// one must say the app knows them. Its phones write its database through
// Cloud Sync, as a ledger's do, by the app's rules for an album; the Worker
// writes it by the same rules (src/albumGroups.ts) only for someone joining
// or leaving and for the website (POST /v1/ledgers/<id>/album). A phone's
// new bills and payments are pushed to the people they concern
// (src/albumPush.ts), as are the website's.

import {
  groupWriteErrorResponse,
  hranaDb,
  joinGroup,
  readGroup,
  readOwnerName,
  planLeave,
  planWrite,
  type WriteRequest,
  type WriteBase,
  writeGroup,
} from './albumGroups';
import {
  albumPushRequests,
  claimAlbumEvents,
  planAlbumPushes,
  readAlbumEvents,
} from './albumPush';
import { csv, type Env } from './env';
import { json, readJson } from './http';
import { isValidDeviceId, markLedgerChanged, notifyUsers } from './live';
import { deleteAllMedia, ledgerSpace } from './media';
import { isAccountPro, PRO_CACHE_MS } from './revenuecat';
import { brokenInvitePageHtml, invitePageHtml } from './pages';
import { quietly } from './push';
import { open, seal } from './secretBox';
import {
  applyCloudSchema,
  createDatabase,
  createToken,
  deleteDatabase,
  invalidateDatabaseTokens,
} from './turso';

const MAX_OWNED = 2;
const MAX_MEMBERS = 5;
/**
 * Shared albums are not limited as a plan: these only stop one account from
 * making databases without end. An album holds 20 people besides its owner
 * (the app's MAX_ALBUM_PEOPLE), so that many can join.
 */
const MAX_OWNED_ALBUMS = 50;
const MAX_ALBUM_MEMBERS = 20;
/**
 * And how many an account may start sharing in a day: sharing and stopping
 * in a loop would make and delete a database each time, without ever holding
 * more than one.
 */
const MAX_ALBUM_SHARES_A_DAY = 20;
const DAY_MS = 24 * 60 * 60 * 1000;
/** An invite link lasts a day; asking again within it returns the same link. */
const INVITE_TTL_MS = DAY_MS;
/** A link this close to expiring is replaced rather than handed out again. */
const INVITE_REUSE_MARGIN_MS = 60 * 60 * 1000;
/** Ledger tokens last a day (see above). */
const TOKEN_TTL_DAYS = 1;
const TOKEN_REUSE_MARGIN_MS = 6 * 60 * 60 * 1000;
// Longer than the Turso revocation timeout. A retry can recover an abandoned
// lock after a Worker was terminated, without a schema change.
const REVOCATION_LOCK_MS = 60_000;
const REVOKING_PREFIX = 'revoking:';
const INVITE_CODE = /^[A-Za-z0-9_-]{20,64}$/;
/** The app's ledger ids are UUIDs. */
const LEDGER_ID = /^[A-Za-z0-9-]{8,64}$/;
const MAX_NAME = 60;

export interface SessionUser {
  id: string;
  email: string;
  name: string;
}

export interface SharedLedgerRow {
  id: string;
  ledger_id: string;
  owner_user_id: string;
  name: string;
  emoji: string | null;
  db_name: string;
  db_url: string;
  token: string | null;
  token_expires_at: number | null;
  created_at: number;
  /** 1 when the share carries an album's group (a row in `shared_albums`). */
  is_album?: number;
  /** Its change stamp (`ledger_changes`), as `access` reads it with the ledger; null before the first. */
  changed_at?: number | null;
  /** 1 when the owner or any member has a fresh cached Pro row (skips extra D1 reads). */
  has_fresh_pro?: number;
}

type Role = 'owner' | 'member';
type Kind = 'ledger' | 'album';

/** Whether shared ledger `l` is an album's group: it has a row in `shared_albums`. */
const IS_ALBUM_SQL = 'EXISTS (SELECT 1 FROM shared_albums a WHERE a.ledger_id = l.id)';
/** `shared_ledgers` aliased `l`, with whether it is an album's group. */
const LEDGER_COLUMNS = `l.*, ${IS_ALBUM_SQL} AS is_album`;

const kindOf = (ledger: SharedLedgerRow): Kind => (ledger.is_album === 1 ? 'album' : 'ledger');
/** A shared ledger syncs on someone's Pro; a shared album on nobody's. */
const needsPro = (ledger: SharedLedgerRow): boolean => kindOf(ledger) === 'ledger';
const maxMembersOf = (ledger: SharedLedgerRow) =>
  kindOf(ledger) === 'album' ? MAX_ALBUM_MEMBERS : MAX_MEMBERS;

/** What the app is told about a shared ledger. */
interface LedgerView {
  id: string;
  ledgerId: string;
  name: string;
  emoji: string | null;
  role: Role;
  /**
   * The owner's account id. Entries the owner adds carry no account, so the
   * app tells the owner's profile apart from a member's by this, never by
   * what a profile row in the shared database claims (anyone in it can write
   * those). Only owners and members are told it; the invite preview is not.
   */
  ownerId: string;
  ownerName: string;
  memberCount: number;
  /** False while nobody in it (owner or member) is Pro: nobody syncs it. */
  active: boolean;
  /** What the share carries: a ledger, or an album's group. */
  kind: Kind;
  /**
   * When this account came into the share, in the list only (ms): a member's
   * latest join (`ledger_members.joined_at`, new again after leaving and
   * joining back), the owner's sharing it (`created_at`). The app tells by it
   * an album deleted on the phone since (finish the deletion: leave or stop)
   * from one joined again after deleting it (bring it back).
   */
  joinedAt?: number;
}

// ---------------------------------------------------------------------------
// Helpers

function randomToken(bytes: number): string {
  const raw = crypto.getRandomValues(new Uint8Array(bytes));
  return btoa(String.fromCharCode(...raw))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function randomHex(bytes: number): string {
  return [...crypto.getRandomValues(new Uint8Array(bytes))]
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * The Turso database name for a new share: `m2t-album-<id>` for an album's
 * group, `m2t-ledger-<id>` for a shared ledger. The prefix only tells them
 * apart in Turso; nothing reads it back (the row's `db_name` is the name).
 * Albums shared before 2026-11-19 keep `m2t-ledger-`, since Turso cannot
 * rename a database.
 */
export function sharedDatabaseName(kind: Kind, id: string): string {
  return `m2t-${kind}-${id}`;
}

async function hashCode(code: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** `jo***@gmail.com`: enough for someone who knows them, not an address to write to. */
export function maskEmail(email: string): string {
  const at = email.indexOf('@');
  if (at < 1) return '';
  return `${email.slice(0, Math.min(2, at))}***${email.slice(at)}`;
}

function displayName(name: string | null | undefined, email: string | null | undefined): string {
  const trimmed = (name ?? '').trim();
  return trimmed || maskEmail(email ?? '');
}

function cleanName(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim().slice(0, MAX_NAME);
  return trimmed || null;
}

function cleanEmoji(value: unknown): string | null {
  return typeof value === 'string' && value.length <= 80 ? value : null;
}

async function getLedger(env: Env, id: string): Promise<SharedLedgerRow | null> {
  return env.AUTH_DB.prepare(`SELECT ${LEDGER_COLUMNS} FROM shared_ledgers l WHERE l.id = ?1`)
    .bind(id)
    .first<SharedLedgerRow>();
}

const freshProCutoff = (env: Env, now: number): number =>
  env.LOCAL_SYNC_URL && env.DEV_ASSUME_PRO === 'cached' ? -1 : now - PRO_CACHE_MS;

const freshProSql = (cutoffParam: string) =>
  `EXISTS (SELECT 1 FROM pro_links p WHERE p.is_pro = 1 AND p.checked_at > ${cutoffParam} AND (p.user_id = l.owner_user_id OR p.user_id IN (SELECT m2.user_id FROM ledger_members m2 WHERE m2.ledger_id = l.id)))`;

export type AccessQueryRow = SharedLedgerRow & { is_member: number };

/** D1 statement for `access()`, parameterized so `index.ts` can batch it with session auth. */
export function accessStatement(
  env: Env,
  id: string,
  userExpr: string,
  firstBind: string,
  now = Date.now(),
): D1PreparedStatement {
  return env.AUTH_DB.prepare(
    `SELECT ${LEDGER_COLUMNS}, EXISTS (
       SELECT 1 FROM ledger_members m WHERE m.ledger_id = l.id AND m.user_id = ${userExpr}
     ) AS is_member,
     (SELECT c.changed_at FROM ledger_changes c WHERE c.ledger_id = l.id) AS changed_at,
     ${freshProSql('?3')} AS has_fresh_pro
     FROM shared_ledgers l WHERE l.id = ?2`,
  ).bind(firstBind, id, freshProCutoff(env, now));
}

export function parseAccessRow(
  row: AccessQueryRow | null | undefined,
  userId: string,
): { ledger: SharedLedgerRow; role: Role } | null {
  if (!row) return null;
  const { is_member: isMember, ...ledger } = row;
  if (ledger.owner_user_id === userId) return { ledger, role: 'owner' };
  return isMember === 1 ? { ledger, role: 'member' } : null;
}

/** The ledger and the user's role in it, or null when they have none. */
async function access(
  env: Env,
  id: string,
  userId: string,
): Promise<{ ledger: SharedLedgerRow; role: Role } | null> {
  // One read for the ledger, whether the user is in it, its change stamp and
  // whether any participant has a fresh cached Pro row: every ledger route,
  // image and notify starts here.
  const row = await accessStatement(env, id, '?1', userId).first<AccessQueryRow>();
  return parseAccessRow(row, userId);
}

/**
 * Fence token issuance while rotating, then remove membership atomically with
 * the cached token. The unique markers in `token` are not usable credentials:
 * they stop an earlier mint from caching a token invalidated by this rotation.
 * A failed rotation leaves membership intact so the same request can retry.
 */
async function removeMemberAccess(
  env: Env,
  id: string,
  userId: string,
  retireInvite: boolean,
): Promise<boolean> {
  const ledger = await getLedger(env, id);
  if (!ledger) return false;
  const member = await env.AUTH_DB.prepare(
    'SELECT 1 FROM ledger_members WHERE ledger_id = ?1 AND user_id = ?2',
  )
    .bind(id, userId)
    .first();
  if (!member) return false;
  if (ledger.token?.startsWith(REVOKING_PREFIX) && (ledger.token_expires_at ?? 0) > Date.now()) {
    throw new Error('ledger_access_changing');
  }
  const lock = `${REVOKING_PREFIX}${crypto.randomUUID()}`;
  const invalidated = `revoked:${crypto.randomUUID()}`;
  const acquired = await env.AUTH_DB.prepare(
    `UPDATE shared_ledgers SET token = ?2, token_expires_at = ?3
     WHERE id = ?1 AND token IS ?4`,
  )
    .bind(id, lock, Date.now() + REVOCATION_LOCK_MS, ledger.token)
    .run();
  if (!acquired.meta.changes) throw new Error('ledger_access_changing');
  let completed = false;
  let rotated = false;
  try {
    await invalidateDatabaseTokens(env, ledger.db_name);
    rotated = true;
    const statements = [
      env.AUTH_DB.prepare(
        `DELETE FROM ledger_members WHERE ledger_id = ?1 AND user_id = ?2
         AND EXISTS (SELECT 1 FROM shared_ledgers WHERE id = ?1 AND token = ?3)`,
      ).bind(id, userId, lock),
    ];
    if (retireInvite) {
      statements.push(
        env.AUTH_DB.prepare(
          `DELETE FROM ledger_links WHERE ledger_id = ?1
           AND EXISTS (SELECT 1 FROM shared_ledgers WHERE id = ?1 AND token = ?2)`,
        ).bind(id, lock),
      );
    }
    statements.push(
      env.AUTH_DB.prepare(
        'UPDATE shared_ledgers SET token = ?2, token_expires_at = NULL WHERE id = ?1 AND token = ?3',
      ).bind(id, invalidated, lock),
    );
    const [removed] = await env.AUTH_DB.batch(statements);
    if (!removed.meta.changes) throw new Error('ledger_access_changed');
    completed = true;
    return true;
  } finally {
    // A completed rotation can invalidate credentials minted after lease
    // recovery. Clear those too, but preserve another removal's active lock.
    // With an uncertain rotation, clear only our own lock and cached token.
    if (!completed) {
      await env.AUTH_DB.prepare(
        `UPDATE shared_ledgers SET token = ?2, token_expires_at = NULL
         WHERE id = ?1 AND (token = ?3
           OR (?4 = 1 AND (token IS NULL OR token NOT LIKE 'revoking:%')))`,
      )
        .bind(id, invalidated, lock, rotated ? 1 : 0)
        .run();
    }
  }
}

async function memberCount(env: Env, id: string): Promise<number> {
  const row = await env.AUTH_DB.prepare(
    'SELECT COUNT(*) AS n FROM ledger_members WHERE ledger_id = ?1',
  )
    .bind(id)
    .first<{ n: number }>();
  return row?.n ?? 0;
}

async function memberIds(env: Env, id: string): Promise<string[]> {
  const { results } = await env.AUTH_DB.prepare(
    'SELECT user_id FROM ledger_members WHERE ledger_id = ?1',
  )
    .bind(id)
    .all<{ user_id: string }>();
  return results.map((row) => row.user_id);
}

/** Everyone who reads the ledger: the owner and its members. */
export async function ledgerAudience(env: Env, ledger: SharedLedgerRow): Promise<string[]> {
  return [ledger.owner_user_id, ...(await memberIds(env, ledger.id))];
}

/**
 * A ledger syncs while anyone in it is Pro: the owner, or any member. So a
 * household's book keeps working when the person who shared it lets Pro
 * lapse but someone else in it pays. Each account's answer is cached
 * (src/revenuecat.ts), so this costs little.
 */
export async function isLedgerActive(env: Env, ledger: SharedLedgerRow): Promise<boolean> {
  if (!needsPro(ledger)) return true;
  if (env.LOCAL_SYNC_URL && env.DEV_ASSUME_PRO === 'true') return true;
  if (ledger.has_fresh_pro === 1) return true;
  if (await isAccountPro(env, ledger.owner_user_id)) return true;
  return anyAccountPro(env, await memberIds(env, ledger.id));
}

async function anyAccountPro(env: Env, userIds: string[]): Promise<boolean> {
  const answers = await Promise.all(userIds.map((id) => isAccountPro(env, id)));
  return answers.includes(true);
}

async function ownerOf(
  env: Env,
  ledger: SharedLedgerRow,
): Promise<{ name: string; email: string }> {
  const owner = await env.AUTH_DB.prepare('SELECT name, email FROM "user" WHERE id = ?1')
    .bind(ledger.owner_user_id)
    .first<{ name: string; email: string }>();
  return owner ?? { name: '', email: '' };
}

/** A share as the list reads it: with its owner and how many joined, in the same statement. */
export interface ListedLedgerRow extends SharedLedgerRow {
  owner_name: string | null;
  owner_email: string | null;
  member_count: number;
}

const listedColumns = (cutoffParam: string) =>
  `${LEDGER_COLUMNS}, u.name AS owner_name, u.email AS owner_email,
   (SELECT COUNT(*) FROM ledger_members c WHERE c.ledger_id = l.id) AS member_count,
   ${freshProSql(cutoffParam)} AS has_fresh_pro`;
const LISTED_FROM = 'shared_ledgers l LEFT JOIN "user" u ON u.id = l.owner_user_id';

/** D1 statements for `GET /v1/ledgers`, ready to batch with session auth. */
export function listedLedgerStatements(
  env: Env,
  userExpr: string,
  firstBind: string,
  now = Date.now(),
): [D1PreparedStatement, D1PreparedStatement] {
  const cutoff = freshProCutoff(env, now);
  const cols = listedColumns('?2');
  return [
    env.AUTH_DB.prepare(
      `SELECT ${cols} FROM ${LISTED_FROM} WHERE l.owner_user_id = ${userExpr}`,
    ).bind(firstBind, cutoff),
    env.AUTH_DB.prepare(
      `SELECT ${cols}, m.joined_at AS joined_at FROM ${LISTED_FROM}
       JOIN ledger_members m ON m.ledger_id = l.id
       WHERE m.user_id = ${userExpr}`,
    ).bind(firstBind, cutoff),
  ];
}

/** Preloaded D1 results batched with session verification in `index.ts`. */
export interface PreloadedLedgerRoute {
  list?: {
    owned: ListedLedgerRow[];
    joined: (ListedLedgerRow & { joined_at: number })[];
  };
  access?: { ledger: SharedLedgerRow; role: Role } | null;
}

async function view(
  env: Env,
  ledger: SharedLedgerRow | ListedLedgerRow,
  role: Role,
): Promise<LedgerView> {
  const listed = 'member_count' in ledger ? ledger : null;
  const knownActive =
    !needsPro(ledger) ||
    (Boolean(env.LOCAL_SYNC_URL) && env.DEV_ASSUME_PRO === 'true') ||
    ledger.has_fresh_pro === 1;
  // Fast path: when listed and active status is already known (albums, or any
  // participant has a fresh cached Pro row), zero extra D1 queries are needed.
  if (listed && knownActive) {
    return {
      id: ledger.id,
      ledgerId: ledger.ledger_id,
      name: ledger.name,
      emoji: ledger.emoji,
      role,
      ownerId: ledger.owner_user_id,
      ownerName: displayName(listed.owner_name, listed.owner_email),
      memberCount: listed.member_count,
      active: true,
      kind: kindOf(ledger),
    };
  }
  const proRule = !knownActive;
  // A ledger's members are read once, for the count and (when the owner is
  // not Pro) for whether one of them keeps it syncing. An album or a ledger
  // already known active needs only the count, and a listed one has it already.
  const [owner, members, count, ownerActive] = await Promise.all([
    listed
      ? { name: listed.owner_name ?? '', email: listed.owner_email ?? '' }
      : ownerOf(env, ledger),
    proRule ? memberIds(env, ledger.id) : [],
    proRule ? null : (listed?.member_count ?? memberCount(env, ledger.id)),
    knownActive || isAccountPro(env, ledger.owner_user_id),
  ]);
  const active = ownerActive || (await anyAccountPro(env, members));
  return {
    id: ledger.id,
    ledgerId: ledger.ledger_id,
    name: ledger.name,
    emoji: ledger.emoji,
    role,
    ownerId: ledger.owner_user_id,
    ownerName: displayName(owner.name, owner.email),
    memberCount: count ?? members.length,
    active,
    kind: kindOf(ledger),
  };
}

/**
 * Drops a ledger's cloud database, images and rows (members and its link
 * cascade), then tells everyone who had it, so their apps let it go now.
 */
async function destroy(env: Env, ledger: SharedLedgerRow): Promise<void> {
  const audience = await ledgerAudience(env, ledger);
  await Promise.all([
    deleteDatabase(env, ledger.db_name),
    deleteAllMedia(env, ledgerSpace(ledger.id)),
  ]);
  await env.AUTH_DB.prepare('DELETE FROM shared_ledgers WHERE id = ?1').bind(ledger.id).run();
  await notifyUsers(env, audience, ledger.id, null, 'access');
}

// ---------------------------------------------------------------------------
// Routes under /v1/ledgers and /v1/invites (signed in)

export async function routeLedgers(
  request: Request,
  url: URL,
  env: Env,
  user: SessionUser,
  preloaded?: PreloadedLedgerRoute,
): Promise<Response | null> {
  const parts = url.pathname.split('/').filter(Boolean); // ['v1', 'ledgers', id, ...]
  const method = request.method;

  if (parts[1] === 'invites' && parts.length === 4 && parts[3] === 'accept' && method === 'POST') {
    const body = await readJson<{ albums: unknown }>(request);
    return acceptInvite(env, user, parts[2], body?.albums === true);
  }
  if (parts[1] !== 'ledgers') return null;

  if (parts.length === 2) {
    if (method === 'GET') {
      return listLedgers(env, user, url.searchParams.get('albums') === '1', preloaded?.list);
    }
    if (method === 'POST') return shareLedger(env, user, request);
    return null;
  }

  const found =
    preloaded && 'access' in preloaded ? preloaded.access : await access(env, parts[2], user.id);
  if (!found) return json({ error: 'not_found' }, 404);
  const { ledger, role } = found;
  const action = parts[3];

  if (!action && method === 'DELETE') {
    if (role !== 'owner') return json({ error: 'forbidden' }, 403);
    await destroy(env, ledger);
    return json({ ok: true });
  }
  if (action === 'leave' && method === 'POST' && parts.length === 4) {
    if (role !== 'member') return json({ error: 'forbidden' }, 403);
    if (!(await removeMemberAccess(env, ledger.id, user.id, false))) {
      return json({ error: 'not_found' }, 404);
    }
    await markLeftInAlbum(env, ledger, user.id, user.id);
    // The leaver's own other phones are told it was them (no "removed" notice).
    await notifyUsers(
      env,
      [user.id, ...(await ledgerAudience(env, ledger))],
      ledger.id,
      null,
      'access',
      user.id,
    );
    return json({ ok: true });
  }
  if (action === 'credentials' && method === 'POST' && parts.length === 4) {
    const body = await readJson<{ final: unknown }>(request);
    return credentials(env, ledger, user.id, role === 'owner' && body?.final === true);
  }
  if (action === 'members' && parts.length === 4 && method === 'GET') {
    return listMembers(env, ledger, role);
  }
  if (action === 'members' && parts.length === 5 && method === 'DELETE') {
    if (role !== 'owner') return json({ error: 'forbidden' }, 403);
    // Rotate before removing membership; a Turso failure leaves it retryable.
    // The old invite is retired too, so the removed member cannot rejoin.
    if (!(await removeMemberAccess(env, ledger.id, parts[4], true))) {
      return json({ error: 'not_found' }, 404);
    }
    await markLeftInAlbum(env, ledger, parts[4], user.id);
    await notifyUsers(
      env,
      [parts[4], ...(await ledgerAudience(env, ledger))],
      ledger.id,
      null,
      'access',
    );
    return json({ ok: true });
  }
  if (action === 'album' && parts.length === 4 && method === 'POST') {
    if (kindOf(ledger) !== 'album') return json({ error: 'not_found' }, 404);
    return albumWrite(env, ledger, user, request);
  }
  if (action === 'album' && parts.length === 4 && method === 'GET') {
    if (kindOf(ledger) !== 'album') return json({ error: 'not_found' }, 404);
    return albumRead(env, ledger, role, user, url.searchParams.get('since'));
  }
  if (action === 'invites' && parts.length === 4 && method === 'POST') {
    if (role !== 'owner') return json({ error: 'forbidden' }, 403);
    return inviteLink(env, ledger, request);
  }
  return null;
}

/** D1 statements for `POST /v1/sync/notify` on a shared channel, ready to batch with auth. */
export function audienceStatements(
  env: Env,
  id: string,
  userExpr: string,
  firstBind: string,
): [D1PreparedStatement, D1PreparedStatement] {
  return [
    accessStatement(env, id, userExpr, firstBind),
    env.AUTH_DB.prepare('SELECT user_id FROM ledger_members WHERE ledger_id = ?1').bind(id),
  ];
}

/** Who to tell when the user changed a shared ledger, or null if it is not theirs. */
export async function audienceIfAllowed(
  env: Env,
  id: string,
  userId: string,
): Promise<string[] | null> {
  const found = await access(env, id, userId);
  return found ? ledgerAudience(env, found.ledger) : null;
}

/** The shared ledger an image route names, if the user may use it. */
export async function ledgerForMedia(
  env: Env,
  id: string,
  userId: string,
): Promise<SharedLedgerRow | null> {
  return (await access(env, id, userId))?.ledger ?? null;
}

/**
 * `withAlbums`: the app asked for shared albums too (`?albums=1`). One that
 * does not would take an album's group for a ledger, so it is not told.
 */
async function listLedgers(
  env: Env,
  user: SessionUser,
  withAlbums: boolean,
  preloaded?: PreloadedLedgerRoute['list'],
): Promise<Response> {
  let ownedRows: ListedLedgerRow[];
  let joinedRows: (ListedLedgerRow & { joined_at: number })[];
  if (preloaded) {
    ownedRows = preloaded.owned;
    joinedRows = preloaded.joined;
  } else {
    // Asked together: the app lists its ledgers before almost every sync.
    const [ownedStmt, joinedStmt] = listedLedgerStatements(env, '?1', user.id);
    const [owned, joined] = await Promise.all([
      ownedStmt.all<ListedLedgerRow>(),
      joinedStmt.all<ListedLedgerRow & { joined_at: number }>(),
    ]);
    ownedRows = owned.results;
    joinedRows = joined.results;
  }
  const shown = (row: SharedLedgerRow) => withAlbums || kindOf(row) === 'ledger';
  const ledgers = await Promise.all([
    ...ownedRows
      .filter(shown)
      .map(async (row) => ({ ...(await view(env, row, 'owner')), joinedAt: row.created_at })),
    ...joinedRows
      .filter(shown)
      .map(async (row) => ({ ...(await view(env, row, 'member')), joinedAt: row.joined_at })),
  ]);
  return json({ ledgers });
}

async function shareLedger(env: Env, user: SessionUser, request: Request): Promise<Response> {
  const body = await readJson<{ ledgerId: unknown; name: unknown; emoji: unknown; kind: unknown }>(
    request,
  );
  const ledgerId = typeof body?.ledgerId === 'string' ? body.ledgerId : '';
  const name = cleanName(body?.name);
  // An album's group: `ledgerId` is the album's id. It needs no Pro, and is
  // counted against its own ceiling.
  const album = body?.kind === 'album';
  const limit = album ? MAX_OWNED_ALBUMS : MAX_OWNED;
  if (!LEDGER_ID.test(ledgerId) || ledgerId === 'default' || !name) {
    return json({ error: 'bad_request' }, 400);
  }
  if (!album && !(await isAccountPro(env, user.id))) return json({ error: 'not_pro' }, 403);

  const existing = await env.AUTH_DB.prepare(
    `SELECT ${LEDGER_COLUMNS} FROM shared_ledgers l WHERE l.owner_user_id = ?1 AND l.ledger_id = ?2`,
  )
    .bind(user.id, ledgerId)
    .first<SharedLedgerRow>();
  if (existing) return json({ ledger: await view(env, existing, 'owner') });

  const owned = await env.AUTH_DB.prepare(
    `SELECT COUNT(*) AS n FROM shared_ledgers l WHERE l.owner_user_id = ?1 AND ${IS_ALBUM_SQL} = ?2`,
  )
    .bind(user.id, album ? 1 : 0)
    .first<{ n: number }>();
  if ((owned?.n ?? 0) >= limit) return json({ error: 'limit_reached' }, 409);
  if (album && !(await underDailyLimit(env, `album-share:${user.id}`, MAX_ALBUM_SHARES_A_DAY))) {
    return json({ error: 'rate_limited' }, 429);
  }

  const id = randomHex(12);
  const dbName = sharedDatabaseName(album ? 'album' : 'ledger', id);
  const local = env.LOCAL_SYNC_URL ? await freeLocalServer(env) : null;
  if (env.LOCAL_SYNC_URL && !local) return json({ error: 'not_available_locally' }, 501);
  const url = local ?? `libsql://${await createDatabase(env, dbName)}`;
  let inserted = false;
  try {
    // A local server too: the Worker may write the album's database (the
    // owner's own join) before any phone has synced it, which creates it.
    await applyCloudSchema(url, local ? 'local' : await createToken(env, dbName, TOKEN_TTL_DAYS));
    // The limit and the insert are one statement, so two shares at once
    // cannot pass the limit of their kind. A second tap on the same ledger
    // hits the unique index and gets the first share back below.
    const insert = env.AUTH_DB.prepare(
      `INSERT OR IGNORE INTO shared_ledgers
         (id, ledger_id, owner_user_id, name, emoji, db_name, db_url, created_at)
       SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8
       WHERE (SELECT COUNT(*) FROM shared_ledgers l
              WHERE l.owner_user_id = ?3 AND ${IS_ALBUM_SQL} = ?10) < ?9`,
    ).bind(
      id,
      ledgerId,
      user.id,
      name,
      cleanEmoji(body?.emoji),
      dbName,
      url,
      Date.now(),
      limit,
      album ? 1 : 0,
    );
    if (album) {
      // With its mark, in one batch: a share is never left as a ledger by a
      // Worker stopped between the two.
      const [result] = await env.AUTH_DB.batch([
        insert,
        env.AUTH_DB.prepare(
          `INSERT OR IGNORE INTO shared_albums (ledger_id)
           SELECT ?1 WHERE EXISTS (SELECT 1 FROM shared_ledgers WHERE id = ?1)`,
        ).bind(id),
      ]);
      inserted = result.meta.changes > 0;
    } else {
      inserted = (await insert.run()).meta.changes > 0;
    }
  } catch (error) {
    // A deleted account (foreign key): no orphan database.
    await deleteDatabase(env, dbName).catch(() => undefined);
    throw error;
  }
  if (!inserted) {
    await deleteDatabase(env, dbName).catch(() => undefined);
    const raced = await env.AUTH_DB.prepare(
      `SELECT ${LEDGER_COLUMNS} FROM shared_ledgers l WHERE l.owner_user_id = ?1 AND l.ledger_id = ?2`,
    )
      .bind(user.id, ledgerId)
      .first<SharedLedgerRow>();
    if (raced) return json({ ledger: await view(env, raced, 'owner') });
    return json({ error: 'limit_reached' }, 409);
  }
  const row = await getLedger(env, id);
  if (!row) return json({ error: 'server_error' }, 500);
  return json({ ledger: await view(env, row, 'owner') });
}

/**
 * Counts one more use of `key` today and says whether it is still within
 * `max`. Kept in Better Auth's rate-limit table (`lastRequest` is when the
 * day began), which the daily cron clears; one statement, so two requests at
 * once are both counted.
 */
async function underDailyLimit(env: Env, key: string, max: number): Promise<boolean> {
  const now = Date.now();
  const row = await env.AUTH_DB.prepare(
    `INSERT INTO "rateLimit" ("id", "key", "count", "lastRequest") VALUES (?1, ?1, 1, ?2)
     ON CONFLICT("key") DO UPDATE SET
       "count" = CASE WHEN "lastRequest" < ?3 THEN 1 ELSE "count" + 1 END,
       "lastRequest" = CASE WHEN "lastRequest" < ?3 THEN ?2 ELSE "lastRequest" END
     RETURNING "count"`,
  )
    .bind(key, now, now - DAY_MS)
    .first<{ count: number }>();
  return (row?.count ?? 1) <= max;
}

/** Local development: the first sync server no shared ledger uses yet. */
async function freeLocalServer(env: Env): Promise<string | null> {
  const { results } = await env.AUTH_DB.prepare('SELECT db_url FROM shared_ledgers').all<{
    db_url: string;
  }>();
  const used = new Set(results.map((row) => row.db_url));
  return csv(env.LOCAL_LEDGER_SYNC_URLS).find((url) => !used.has(url)) ?? null;
}

/**
 * A token for the ledger's database while it is active. `final`: the owner
 * stopping a paused ledger first takes members' last entries, with a
 * read-only token of a day (not stored), so a pause still keeps anyone from
 * syncing.
 */
async function credentials(
  env: Env,
  ledger: SharedLedgerRow,
  userId: string,
  final: boolean,
): Promise<Response> {
  if (ledger.token?.startsWith(REVOKING_PREFIX)) {
    if ((ledger.token_expires_at ?? 0) > Date.now()) throw new Error('ledger_access_changing');
    // Recover a terminated Worker's lock. Its guarded membership delete can
    // no longer commit, and its old cached token is never reused.
    const invalidated = `revoked:${crypto.randomUUID()}`;
    const recovered = await env.AUTH_DB.prepare(
      'UPDATE shared_ledgers SET token = ?2, token_expires_at = NULL WHERE id = ?1 AND token = ?3',
    )
      .bind(ledger.id, invalidated, ledger.token)
      .run();
    if (recovered.meta.changes) {
      ledger = { ...ledger, token: invalidated, token_expires_at: null };
    } else {
      // A request beside this one recovered the lock first. Carry on from
      // what it left, unless a new removal holds the ledger again.
      const current = await access(env, ledger.id, userId);
      if (!current) throw new Error('ledger_access_changed');
      if (current.ledger.token?.startsWith(REVOKING_PREFIX)) {
        throw new Error('ledger_access_changing');
      }
      ledger = current.ledger;
    }
  }
  // Check again after asynchronous token work: membership or the token
  // generation may have changed since the route's initial access check.
  const confirmAccess = async (expectedToken = ledger.token) => {
    const current = await access(env, ledger.id, userId);
    if (!current || current.ledger.token !== expectedToken) {
      throw new Error('ledger_access_changed');
    }
  };
  const now = Date.now();
  if (!(await isLedgerActive(env, ledger))) {
    if (!final) return json({ error: 'ledger_paused' }, 403);
    const authToken = env.LOCAL_SYNC_URL
      ? 'local'
      : await createToken(env, ledger.db_name, 1, 'read-only');
    await confirmAccess();
    return json({ url: ledger.db_url, authToken, expiresAt: now + DAY_MS });
  }
  if (env.LOCAL_SYNC_URL) {
    await confirmAccess();
    return json({ url: ledger.db_url, authToken: 'local', expiresAt: now + DAY_MS });
  }
  const reused = await reusableToken(env, ledger, now);
  if (reused) {
    await confirmAccess();
    return json({ url: ledger.db_url, authToken: reused, expiresAt: ledger.token_expires_at });
  }
  const token = await createToken(env, ledger.db_name, TOKEN_TTL_DAYS);
  const expiresAt = now + TOKEN_TTL_DAYS * DAY_MS;
  const sealed = await seal(env, 'turso-token', token);
  const saved = await env.AUTH_DB.prepare(
    `UPDATE shared_ledgers SET token = ?2, token_expires_at = ?3
     WHERE id = ?1 AND token IS ?4`,
  )
    .bind(ledger.id, sealed, expiresAt, ledger.token)
    .run();
  if (!saved.meta.changes) {
    // Another request saved a token first: a second phone, or the album
    // join that sharing an album sends beside the first sync (writerToken).
    // Its token is as good as this one, so answer with it. A revocation's
    // lock, a revoked token or a lost membership still refuses.
    const current = await access(env, ledger.id, userId);
    const theirs = current ? await reusableToken(env, current.ledger, Date.now()) : null;
    if (!current || !theirs) throw new Error('ledger_access_changed');
    await confirmAccess(current.ledger.token);
    return json({
      url: current.ledger.db_url,
      authToken: theirs,
      expiresAt: current.ledger.token_expires_at,
    });
  }
  await confirmAccess(sealed);
  return json({ url: ledger.db_url, authToken: token, expiresAt });
}

/** The ledger's saved token, when it has a while left to run. */
async function reusableToken(
  env: Env,
  ledger: SharedLedgerRow,
  now: number,
): Promise<string | null> {
  if (!ledger.token || (ledger.token_expires_at ?? 0) - now <= TOKEN_REUSE_MARGIN_MS) return null;
  return open(env, 'turso-token', ledger.token);
}

async function listMembers(env: Env, ledger: SharedLedgerRow, role: Role): Promise<Response> {
  const owner = await ownerOf(env, ledger);
  const members = await env.AUTH_DB.prepare(
    `SELECT u.id, u.name, u.email, m.joined_at FROM ledger_members m
     JOIN "user" u ON u.id = m.user_id WHERE m.ledger_id = ?1 ORDER BY m.joined_at`,
  )
    .bind(ledger.id)
    .all<{ id: string; name: string; email: string; joined_at: number }>();
  const isOwner = role === 'owner';
  // Addresses are for the owner, who invited these people; members see names.
  const person = (p: { name: string; email: string }) => ({
    name: displayName(p.name, p.email),
    email: isOwner ? p.email : null,
  });
  return json({
    owner: person(owner),
    members: members.results.map((m) => ({ id: m.id, joinedAt: m.joined_at, ...person(m) })),
    maxMembers: maxMembersOf(ledger),
  });
}

/**
 * A full-access token for an album's database, for the Worker's own reads
 * and writes: the one its phones get (`credentials`), cached sealed in
 * `shared_ledgers.token`, and minted again after a revocation.
 */
async function writerToken(env: Env, ledger: SharedLedgerRow): Promise<string> {
  if (env.LOCAL_SYNC_URL) return 'local';
  const now = Date.now();
  if (ledger.token?.startsWith(REVOKING_PREFIX) && (ledger.token_expires_at ?? 0) > now) {
    throw new Error('ledger_access_changing');
  }
  const reused = await reusableToken(env, ledger, now);
  if (reused) return reused;
  const token = await createToken(env, ledger.db_name, TOKEN_TTL_DAYS);
  // Kept only if nobody changed it meanwhile (a revocation's lock wins).
  await env.AUTH_DB.prepare(
    `UPDATE shared_ledgers SET token = ?2, token_expires_at = ?3
     WHERE id = ?1 AND token IS ?4 AND (token IS NULL OR token NOT LIKE 'revoking:%')`,
  )
    .bind(
      ledger.id,
      await seal(env, 'turso-token', token),
      now + TOKEN_TTL_DAYS * DAY_MS,
      ledger.token,
    )
    .run();
  return token;
}

/**
 * What an album's write is stamped with: the group, the writer and the time.
 * `via: 'web'`: written on the website, where nobody has accounts, so the
 * rows it writes name the writer as `web:<user>` (`authorStamp`).
 */
function groupContext(ledger: SharedLedgerRow, userId: string, via?: 'web') {
  return {
    groupId: ledger.ledger_id,
    userId,
    via,
    now: new Date().toISOString(),
    newId: () => randomHex(12),
  };
}

/**
 * GET /v1/ledgers/<id>/album: a shared album's whole group (its people,
 * bills, payments, settings and newest activity, each row with its `rev`, and
 * the `moneyRev` of its bills and payments), read with the Worker's own
 * token. The website reads it this way: a browser holds no database token,
 * and only the album's members get here (`access`). `?since=<stamp>` with the
 * stamp of the last answer gets `{unchanged: true}` while nothing changed,
 * without touching the group's database.
 */
async function albumRead(
  env: Env,
  ledger: SharedLedgerRow,
  role: Role,
  user: SessionUser,
  since: string | null,
): Promise<Response> {
  // Read with the ledger (`access`), before the group, so a change committed
  // while the group is read is seen next time.
  const stamp = String(ledger.changed_at ?? 0);
  if (since === stamp) return json({ unchanged: true, stamp });
  try {
    const db = hranaDb(ledger.db_url, await writerToken(env, ledger));
    const [album, { rows, moneyRev }] = await Promise.all([view(env, ledger, role), readGroup(db)]);
    return json({ album, userId: user.id, rows, moneyRev, stamp });
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('ledger_access_chang')) {
      return json({ error: 'busy' }, 409);
    }
    throw error;
  }
}

/** Room for a website change of `MAX_WRITE_ROWS` rows (`groupPlan`), each with its `base`. */
const MAX_WRITE_BYTES = 1024 * 1024;

/**
 * POST /v1/ledgers/<id>/album: a change to a shared album's group, written
 * by the Worker (src/albumGroups.ts) by the app's rules. `{action: 'join',
 * name}` puts the user on the album's list as themselves (from the app or the
 * website); with `via: 'web'` (the website's join screen, where someone says
 * what to call them) someone already in takes that name. `{action: 'write',
 * rows, via: 'web'}` writes bills, payments, a rename or the settings, for
 * the website only (phones write their album through Cloud Sync), each row
 * with the `base` revision it was planned from and payments with the
 * `moneyBase` (`WriteBase`): `409 stale` when the album changed since.
 * Answers `{ok: true}`; everyone's phones are told to sync.
 */
async function albumWrite(
  env: Env,
  ledger: SharedLedgerRow,
  user: SessionUser,
  request: Request,
): Promise<Response> {
  const body = await readJson<{
    action: unknown;
    name: unknown;
    rows: unknown;
    reason: unknown;
    device: unknown;
    via: unknown;
    moneyBase: unknown;
  }>(request, MAX_WRITE_BYTES);
  if (!body) return json({ error: 'bad_request' }, 400);
  const via = body.via === 'web' ? 'web' : undefined;
  try {
    const db = hranaDb(ledger.db_url, await writerToken(env, ledger));
    let rows;
    if (body.action === 'join') {
      const name = typeof body.name === 'string' ? body.name : '';
      rows = await joinGroup(db, groupContext(ledger, user.id, via), name);
    } else if (body.action === 'write' && via === 'web' && Array.isArray(body.rows)) {
      const write: WriteRequest = {
        rows: body.rows as WriteRequest['rows'],
        reason: body.reason === 'close_even' ? 'close_even' : undefined,
      };
      rows = await writeGroup(
        db,
        write,
        (state) =>
          planWrite(state, groupContext(ledger, user.id, via), write, ledger.owner_user_id),
        writeBaseOf(body.rows, body.moneyBase),
      );
    } else {
      return json({ error: 'bad_request' }, 400);
    }
    if (rows.length) {
      const device = isValidDeviceId(body.device) ? body.device : null;
      const audience = await ledgerAudience(env, ledger);
      await notifyUsers(env, audience, ledger.id, device);
      // A bill or payment written here is news for the others in it, as a
      // phone's is once it has pushed.
      const logged = rows.filter((row) => row.table === 'album_activity').map((row) => row.id);
      if (body.action === 'write' && logged.length) {
        await announceAlbumEvents(env, ledger, user.id, audience, logged);
      }
    }
    return json({ ok: true });
  } catch (error) {
    const refused = groupWriteErrorResponse(error);
    if (refused) return refused;
    // Someone's access is being changed right now: the caller tries again.
    if (error instanceof Error && error.message.startsWith('ledger_access_chang')) {
      return json({ error: 'busy' }, 409);
    }
    throw error;
  }
}

/** The money stamp's shape (`moneyRevOf`). */
const MONEY_REV = /^[0-9a-f]{32}$/;

/**
 * What a website write says it was planned from: each row's `base` (a
 * revision, or null for a row the page did not have; a row without one is
 * not checked) and the `moneyBase`.
 */
export function writeBaseOf(rows: unknown[], moneyBase: unknown): WriteBase {
  const base: WriteBase = { rows: [] };
  for (const item of rows) {
    const entry = item as { table?: unknown; row?: { id?: unknown }; base?: unknown } | null;
    if (!entry || typeof entry !== 'object' || !('base' in entry)) continue;
    if (typeof entry.table !== 'string' || typeof entry.row?.id !== 'string') continue;
    if (entry.base !== null && (typeof entry.base !== 'string' || entry.base.length > 120))
      continue;
    base.rows.push({ table: entry.table, id: entry.row.id, base: entry.base });
  }
  if (typeof moneyBase === 'string' && MONEY_REV.test(moneyBase)) base.moneyBase = moneyBase;
  return base;
}

/**
 * Pushes the entries one account wrote in an album's log (`ids`, from its
 * phone's notify or the website's write) to the people they concern
 * (src/albumPush.ts). `ledger` is the share as `access` read it, or null to
 * read it here. Returns the entries not in the album's database yet, for the
 * phone to name again after its next push; on a failure to read the album,
 * all of them. A failed send is not retried (its entries are claimed): a
 * notice is worth missing more than worth sending twice.
 */
export async function announceAlbumEvents(
  env: Env,
  ledger: SharedLedgerRow | null,
  actorId: string,
  audience: readonly string[],
  ids: string[],
  background: (work: Promise<unknown>) => Promise<void> = (work) => work.then(() => undefined),
  channel?: string,
): Promise<string[]> {
  const service = env.NOTIFICATIONS;
  if (!ids.length || !service) return [];
  const share = ledger ?? (channel ? ((await access(env, channel, actorId))?.ledger ?? null) : null);
  if (!share || kindOf(share) !== 'album') return [];
  let plan;
  try {
    const db = hranaDb(share.db_url, await writerToken(env, share));
    plan = planAlbumPushes(ids, await readAlbumEvents(db, ids), {
      actorId,
      audience,
      now: Date.now(),
    });
  } catch (error) {
    console.error('[cloud-sync] album push read', error instanceof Error ? error.message : '');
    return ids;
  }
  const news = [...new Set(plan.notices.map((notice) => notice.eventId))];
  if (!news.length) return plan.retry;
  let claimed: Set<string>;
  try {
    claimed = await claimAlbumEvents(env.AUTH_DB, share.id, news);
  } catch (error) {
    // Unclaimed, nothing is sent: never twice, whatever failed.
    console.error('[cloud-sync] album push claim', error instanceof Error ? error.message : '');
    return plan.retry;
  }
  const requests = albumPushRequests(
    plan.notices.filter((notice) => claimed.has(notice.eventId)),
    { id: share.ledger_id, name: share.name },
  );
  if (requests.length) await background(quietly(service.send(requests), 'send'));
  return plan.retry;
}

/**
 * Someone is out of an album (they left, or its owner took them out): their
 * member row stays, with its bills, but names no account any more, and the
 * log says so. After the access change, so a failure here never keeps anyone
 * in; a row left saying they are in only lets them be put on a bill.
 */
async function markLeftInAlbum(
  env: Env,
  ledger: SharedLedgerRow,
  leaverId: string,
  actorId: string,
): Promise<void> {
  if (kindOf(ledger) !== 'album') return;
  try {
    const fresh = (await getLedger(env, ledger.id)) ?? ledger;
    const db = hranaDb(fresh.db_url, await writerToken(env, fresh));
    await writeGroup(db, null, (state) => planLeave(state, groupContext(fresh, actorId), leaverId));
  } catch (error) {
    console.error('album_mark_left_failed', error);
  }
}

/**
 * Where a share's invite links point: an album's to ALBUM_INVITE_URL, a
 * ledger's to INVITE_URL, each falling back to the one before it.
 */
export function inviteOrigin(env: Env, kind: Kind): string {
  const ledgers = env.INVITE_URL || env.BETTER_AUTH_URL;
  return ((kind === 'album' && env.ALBUM_INVITE_URL) || ledgers).replace(/\/+$/, '');
}

/**
 * The ledger's invite link: the one still open if there is one, else a new
 * one that lasts a day. Anyone with it can join until it expires or the
 * ledger is full, so the owner shares one link with the whole household.
 */
async function inviteLink(env: Env, ledger: SharedLedgerRow, request: Request): Promise<Response> {
  if (!(await isLedgerActive(env, ledger))) return json({ error: 'ledger_paused' }, 403);
  // The owner's phone sends the ledger's current name, shown on the join screen.
  const body = await readJson<{ name: unknown; emoji: unknown; rotate: unknown }>(request);
  // The owner's New link: the old link stops working at once.
  const rotate = body?.rotate === true;
  const name = cleanName(body?.name);
  if (name) {
    const renamed = await env.AUTH_DB.prepare(
      `UPDATE shared_ledgers SET name = ?2, emoji = ?3
       WHERE id = ?1 AND (name IS NOT ?2 OR emoji IS NOT ?3)`,
    )
      .bind(ledger.id, name, cleanEmoji(body?.emoji))
      .run();
    // The album website shows the name: its next poll reads it at once.
    if (renamed.meta.changes > 0 && kindOf(ledger) === 'album') {
      await markLedgerChanged(env, ledger.id);
    }
  }
  if ((await memberCount(env, ledger.id)) >= maxMembersOf(ledger))
    return json({ error: 'full' }, 409);
  const base = inviteOrigin(env, kindOf(ledger));
  const now = Date.now();
  const current = await env.AUTH_DB.prepare(
    'SELECT code, expires_at FROM ledger_links WHERE ledger_id = ?1',
  )
    .bind(ledger.id)
    .first<{ code: string; expires_at: number }>();
  if (!rotate && current && current.expires_at - now > INVITE_REUSE_MARGIN_MS) {
    const code = await open(env, 'invite-code', current.code);
    if (code) return json({ url: `${base}/join/${code}`, expiresAt: current.expires_at });
  }
  const code = randomToken(18);
  const expiresAt = now + INVITE_TTL_MS;
  // One link per ledger: a new one replaces one about to expire (or gone),
  // or any one when the owner asks for a new link. Otherwise only then: two
  // of the owner's phones asking at once keep one link, the first one
  // written, instead of the second silently killing the first.
  await env.AUTH_DB.prepare(
    `INSERT INTO ledger_links (ledger_id, code_hash, code, created_at, expires_at)
     VALUES (?1, ?2, ?3, ?4, ?5)
     ON CONFLICT(ledger_id) DO UPDATE SET code_hash = excluded.code_hash, code = excluded.code,
       created_at = excluded.created_at, expires_at = excluded.expires_at
     WHERE ?7 = 1 OR ledger_links.expires_at - ?4 <= ?6`,
  )
    .bind(
      ledger.id,
      await hashCode(code),
      await seal(env, 'invite-code', code),
      now,
      expiresAt,
      INVITE_REUSE_MARGIN_MS,
      rotate ? 1 : 0,
    )
    .run();
  const stored = await env.AUTH_DB.prepare(
    'SELECT code, expires_at FROM ledger_links WHERE ledger_id = ?1',
  )
    .bind(ledger.id)
    .first<{ code: string; expires_at: number }>();
  const storedCode = stored ? await open(env, 'invite-code', stored.code) : null;
  if (!stored || !storedCode) return json({ error: 'server_error' }, 500);
  return json({ url: `${base}/join/${storedCode}`, expiresAt: stored.expires_at });
}

interface InviteRow {
  ledger_id: string;
  code_hash: string;
  expires_at: number;
}

async function findInvite(env: Env, code: string): Promise<InviteRow | null> {
  if (!INVITE_CODE.test(code)) return null;
  const invite = await env.AUTH_DB.prepare(
    'SELECT ledger_id, code_hash, expires_at FROM ledger_links WHERE code_hash = ?1',
  )
    .bind(await hashCode(code))
    .first<InviteRow>();
  return invite && invite.expires_at > Date.now() ? invite : null;
}

/** GET /v1/invites/<code>, before sign-in: what the link opens, for the join screen. */
export async function previewInvite(env: Env, code: string): Promise<Response> {
  const invite = await findInvite(env, code);
  const ledger = invite ? await getLedger(env, invite.ledger_id) : null;
  if (!ledger) return json({ error: 'invite_not_found' }, 404);
  const [owner, count, ownerInAlbum] = await Promise.all([
    ownerOf(env, ledger),
    memberCount(env, ledger.id),
    kindOf(ledger) === 'album' ? albumOwnerName(env, ledger) : null,
  ]);
  return json({
    // The app's id, so a phone that already has this ledger (its own, or
    // another share) is told before joining rather than after taking a seat.
    ledgerId: ledger.ledger_id,
    name: ledger.name,
    emoji: ledger.emoji,
    ownerName: ownerInAlbum ?? displayName(owner.name, owner.email),
    memberCount: count,
    full: count >= maxMembersOf(ledger),
    active: await isLedgerActive(env, ledger),
    kind: kindOf(ledger),
  });
}

/**
 * The name an album's owner goes by in it (their member row), for the invite:
 * someone who signed in with an email code has no account name, and a masked
 * address ("ne***@gmail.com") is a poor way to say who is inviting. Null when
 * it cannot be read, and the account's name is used.
 */
async function albumOwnerName(env: Env, ledger: SharedLedgerRow): Promise<string | null> {
  try {
    return await readOwnerName(
      hranaDb(ledger.db_url, await writerToken(env, ledger)),
      ledger.owner_user_id,
    );
  } catch {
    return null;
  }
}

/** `knowsAlbums`: the app said it can join a shared album; one that cannot would take it for a ledger. */
async function acceptInvite(
  env: Env,
  user: SessionUser,
  code: string,
  knowsAlbums: boolean,
): Promise<Response> {
  const invite = await findInvite(env, code);
  const ledger = invite ? await getLedger(env, invite.ledger_id) : null;
  if (!invite || !ledger) return json({ error: 'invite_not_found' }, 404);
  if (kindOf(ledger) === 'album' && !knowsAlbums) return json({ error: 'update_required' }, 409);
  if (ledger.owner_user_id === user.id) return json({ error: 'own_ledger' }, 409);
  const already = await access(env, ledger.id, user.id);
  if (!already) {
    if (!(await isLedgerActive(env, ledger))) return json({ error: 'ledger_paused' }, 403);
    // The link stays open for the next person. The seat count, the link
    // (not rotated by a removal meanwhile) and the insert are one statement,
    // so two people joining at once cannot pass MAX_MEMBERS, and someone
    // removed while joining stays out.
    const now = Date.now();
    const joined = await env.AUTH_DB.prepare(
      `INSERT OR IGNORE INTO ledger_members (ledger_id, user_id, joined_at)
       SELECT ?1, ?2, ?3
       WHERE (SELECT COUNT(*) FROM ledger_members WHERE ledger_id = ?1) < ?4
         AND EXISTS (SELECT 1 FROM ledger_links
                     WHERE ledger_id = ?1 AND code_hash = ?5 AND expires_at > ?3)`,
    )
      .bind(ledger.id, user.id, now, maxMembersOf(ledger), invite.code_hash)
      .run();
    if (!joined.meta.changes) {
      // The same user joining twice at once: already in.
      if (await access(env, ledger.id, user.id)) {
        return json({ ledger: await view(env, ledger, 'member') });
      }
      if (!(await findInvite(env, code))) return json({ error: 'invite_not_found' }, 404);
      return json({ error: 'full' }, 409);
    }
    // The owner's and other members' People pages and counts catch up now.
    await notifyUsers(env, await ledgerAudience(env, ledger), ledger.id, null, 'access');
  }
  return json({ ledger: await view(env, ledger, 'member') });
}

/**
 * Account deletion: the user's own shared ledgers go with their databases and
 * images, and their memberships end. Everyone left in a ledger is told, so
 * their apps catch up at once (a removed ledger goes, a count drops).
 */
export async function deleteLedgerAccess(env: Env, userId: string): Promise<void> {
  const owned = await env.AUTH_DB.prepare(
    `SELECT ${LEDGER_COLUMNS} FROM shared_ledgers l WHERE l.owner_user_id = ?1`,
  )
    .bind(userId)
    .all<SharedLedgerRow>();
  const joined = await env.AUTH_DB.prepare(
    `SELECT ${LEDGER_COLUMNS} FROM shared_ledgers l JOIN ledger_members m ON m.ledger_id = l.id
     WHERE m.user_id = ?1`,
  )
    .bind(userId)
    .all<SharedLedgerRow>();
  // End each membership through the same revocation fence as Remove/Leave.
  // Completed ones stay removed if another ledger's rotation needs a retry.
  for (const row of joined.results) {
    await removeMemberAccess(env, row.id, userId, false);
    await markLeftInAlbum(env, row, userId, userId);
  }
  await Promise.all([
    ...owned.results.map((row) => destroy(env, row)),
    ...joined.results.map(async (row) =>
      notifyUsers(env, await ledgerAudience(env, row), row.id, null, 'access'),
    ),
  ]);
}

/** Daily: expired invite links go. */
export function expiredInvitesStatement(env: Env): D1PreparedStatement {
  return env.AUTH_DB.prepare('DELETE FROM ledger_links WHERE expires_at < ?1').bind(Date.now());
}

// ---------------------------------------------------------------------------
// GET /join/<code>: the page a shared ledger's invite link opens

/**
 * A shared ledger's link: hands it to the app, or points to the stores
 * (pages.ts). It shows nothing about the ledger, so the page needs no
 * database read and has nothing to inject; the app looks the invite up
 * itself. A shared album's links open on the website instead, which lets
 * someone without the app join there.
 */
export function invitePage(code: string): Response {
  if (!INVITE_CODE.test(code)) {
    const page = brokenInvitePageHtml();
    return new Response(page.html, { status: 404, headers: page.headers });
  }
  const page = invitePageHtml(code, crypto.randomUUID().replace(/-/g, ''));
  return new Response(page.html, { headers: page.headers });
}
