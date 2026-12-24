// Attaches uploads to the transaction an assistant named when it asked for
// them (transaction_id). With Full allow each file is attached as it arrives,
// through the same plan, checks and transaction a write_changes would take. A
// connection that confirms changes gets that change ready to send instead, so
// nothing is saved without the user's approval. Receipts already on the
// transaction are kept: new ones go after them.
import type { GroupDb } from '../albumGroups';
import type { Env } from '../env';
import { notifyUsers } from '../live';
import { apply, plan } from './data';
import { check, InputError, type Input, type Row } from './input';
import { holdUploads, releaseUploads, requireStored } from './uploads';

/** Files dropped together arrive together, and each attaches to the same row. */
const ATTEMPTS = 8;

/** The receipts a transaction holds, first to last. */
function receiptsOf(row: Row): { first: string | null; rest: string[] } {
  const first = typeof row.receipt_uri === 'string' && row.receipt_uri ? row.receipt_uri : null;
  if (!row.extra_receipt_uris) return { first, rest: [] };
  let rest: unknown;
  try {
    rest = JSON.parse(String(row.extra_receipt_uris));
  } catch {
    rest = null;
  }
  // Never written over: what it holds is not known.
  check(
    Array.isArray(rest) && rest.every((path) => typeof path === 'string'),
    'The receipts on this transaction cannot be read, so none were added',
  );
  return { first, rest };
}

/**
 * The write_changes change that adds `paths` after the receipts a transaction
 * has, or null when it has them all.
 */
export async function receiptChange(cloud: GroupDb, id: string, paths: string[]) {
  const [[stored]] = await cloud.queryAll([
    {
      sql: "SELECT data,rev FROM sync_rows WHERE table_name='transactions' AND row_id=?",
      args: [id],
    },
  ]);
  const row = stored ? (JSON.parse(String(stored.data)) as Row) : null;
  check(
    stored && row && row.deleted_at == null,
    'No transaction has this transaction_id. Find it with find_transactions, or leave transaction_id out and attach the files with write_changes',
  );
  const { first, rest } = receiptsOf(row);
  const added = paths.filter((path) => path !== first && !rest.includes(path));
  if (!added.length) return null;
  const values: Input = {};
  if (!first) values.receipt_uri = added.shift();
  if (added.length) values.extra_receipt_uris = JSON.stringify([...rest, ...added]);
  return { table: 'transactions', op: 'update', id, rev: String(stored.rev), values };
}

/**
 * Attaches what has arrived on `link` to the transaction, and says whether
 * `paths`, the files this call answers for, are all on it now. Taking every
 * file that has arrived lets one of several uploads at once attach them all;
 * one that another write holds is left to it, unless it is this call's own.
 * Trying again is safe, also after a write whose outcome was lost (which holds
 * its files): a path the row already holds is not added twice.
 */
export async function attachArrived(
  env: Env,
  cloud: GroupDb,
  grant: { id: string; user_id: string },
  { link, paths, transaction }: { link: string; paths: string[]; transaction: string },
): Promise<boolean> {
  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    if (attempt) await new Promise((done) => setTimeout(done, 50 * attempt * Math.random()));
    // Asked each time: the user can take Full allow away at any moment.
    const allowed = await env.AUTH_DB.prepare(
      "SELECT 1 FROM mcp_grants WHERE id=? AND user_id=? AND mode='full' AND expires_at>?",
    )
      .bind(grant.id, grant.user_id, Date.now())
      .first();
    if (!allowed) return false;
    const { results } = await env.AUTH_DB.prepare(
      `SELECT path FROM mcp_uploads WHERE link=? AND user_id=? AND uploaded_at IS NOT NULL
       AND (proposed_at IS NULL OR path IN (SELECT value FROM json_each(?))) ORDER BY sort_order`,
    )
      .bind(link, grant.user_id, JSON.stringify(paths))
      .all<{ path: string }>();
    let batch;
    try {
      const change = await receiptChange(
        cloud,
        transaction,
        results.map((file) => file.path),
      );
      if (!change) return true;
      batch = await plan(cloud, [change]);
      batch.locked = await requireStored(env, grant.user_id, batch.changes);
    } catch (error) {
      if (!(error instanceof InputError)) throw error;
      // The row changed between the two reads; anything else stays refused.
      if (/Stale revision/.test(error.message)) continue;
      return false;
    }
    const saved = await apply(cloud, batch).then(
      (ok) => (ok ? 'applied' : 'conflict'),
      () => 'unknown',
    );
    await (saved === 'conflict' ? releaseUploads : holdUploads)(
      env,
      grant.user_id,
      batch.locked,
    ).catch(() => undefined);
    if (saved === 'applied') {
      await notifyUsers(env, [grant.user_id], 'personal', null).catch(() => undefined);
      return true;
    }
  }
  return false;
}
