// A trip shared with others keeps its bills and payments in its group. The app
// writes the user's own entries for them again from there after every sync
// (apps/mobile/features/albums/services/albumGroupSync.ts), so an edit of what
// it writes would be saved here and then quietly undone.
import type { GroupDb } from '../albumGroups';
import { check, type Change, type Row, type Value } from './input';

/** What the app writes again on the entry of a bill or a payment; the rest is the user's own. */
const REWRITTEN = ['type', 'amount', 'currency', 'date', 'note'];
const CATEGORY = ['category_id', 'album_category', 'album_category_name', 'album_category_icon'];
const ACCOUNTS = ['account_id', 'from_account_id', 'to_account_id'];

interface Kept {
  trip: string;
  /** The entry a payment made: a transfer for money received, an expense for a part paid. */
  payment: 'transfer' | 'expense' | null;
  /** Someone else paid the bill, so its account is that of the user's payment. */
  owed: boolean;
}

/** The bill whose payment has this id (`linkedIdFor` in the app's sync): undone, nothing else names it. */
const billOfPayment = (id: string) => /^(.+):[tx]:/.exec(id)?.[1] ?? null;

/**
 * Whether the app leaves the user's change to a share of a bill: the word their
 * own share goes by, and where a friend's money goes, which it clears where
 * none of theirs does.
 */
function keepsShare(field: string, before: Row | null, after: Row | null, owed: boolean) {
  if (before?.is_self) return field === 'person_name' && after?.person_name != null;
  return (
    field === 'payback_account_id' &&
    (before?.settlement_id != null || (!owed && after?.payback_account_id != null))
  );
}

export async function refuseGroupEdits(
  db: GroupDb,
  changes: Change[],
  within: <T>(change: Change, run: () => T) => T,
) {
  const entriesOf = ({ table, id, op, before, after }: Change): Value[] =>
    table === 'transactions'
      ? op === 'restore'
        ? [id, billOfPayment(id)]
        : [id]
      : table === 'transaction_splits' || table === 'album_transactions'
        ? [before?.transaction_id ?? null, after?.transaction_id ?? null]
        : [];
  const ids = [
    ...new Set(changes.flatMap(entriesOf).filter((id): id is string => typeof id === 'string')),
  ];
  if (ids.length === 0) return;
  const list = ids.map(() => '?').join(',');
  const bill = `b.table_name='transactions' AND json_extract(b.data,'$.album_group_id') IS NOT NULL`;
  const trip = `(SELECT json_extract(a.data,'$.name') FROM sync_rows a WHERE a.table_name='albums'
    AND a.row_id=json_extract(b.data,'$.album_group_id'))`;
  const [bills, payments] = await db.queryAll([
    {
      sql: `SELECT b.row_id AS id,${trip} AS trip,EXISTS (SELECT 1 FROM sync_rows s
          WHERE s.table_name='transaction_splits' AND json_extract(s.data,'$.transaction_id')=b.row_id
          AND json_extract(s.data,'$.is_payer')=1 AND json_extract(s.data,'$.deleted_at') IS NULL) AS owed
        FROM sync_rows b WHERE ${bill} AND b.row_id IN (${list})`,
      args: ids,
    },
    {
      sql: `SELECT json_extract(s.data,'$.paid_transaction_id') AS id,${trip} AS trip,
          (SELECT json_extract(p.data,'$.type') FROM sync_rows p WHERE p.table_name='transactions'
            AND p.row_id=json_extract(s.data,'$.paid_transaction_id')) AS type
        FROM sync_rows s JOIN sync_rows b ON b.row_id=json_extract(s.data,'$.transaction_id')
        WHERE ${bill} AND s.table_name='transaction_splits' AND json_extract(s.data,'$.deleted_at') IS NULL
          AND json_extract(s.data,'$.paid_transaction_id') IN (${list})`,
      args: ids,
    },
  ]);
  const kept = new Map<Value, Kept>();
  for (const row of payments)
    kept.set(String(row.id), {
      trip: String(row.trip ?? ''),
      payment: row.type === 'expense' ? 'expense' : 'transfer',
      owed: false,
    });
  for (const row of bills)
    kept.set(String(row.id), {
      trip: String(row.trip ?? ''),
      payment: null,
      owed: Number(row.owed) === 1,
    });
  for (const change of changes) {
    const { table, op, before, after } = change;
    // A row moved between entries answers to both. The app only puts the expense
    // of a part paid in the trip, and shares no payment's entry.
    const entry = entriesOf(change)
      .map((id) => kept.get(id))
      .find(
        (found) =>
          found !== undefined &&
          !(table === 'transaction_splits' && found.payment) &&
          !(table === 'album_transactions' && found.payment === 'transfer'),
      );
    if (!entry) continue;
    const changed = Object.keys({ ...before, ...after }).filter(
      (field) => (before?.[field] ?? null) !== (after?.[field] ?? null),
    );
    const lost =
      op !== 'update'
        ? [op]
        : table === 'transactions'
          ? changed.filter(
              (field) =>
                REWRITTEN.includes(field) ||
                (CATEGORY.includes(field) && before?.type === 'expense') ||
                (ACCOUNTS.includes(field) && (entry.payment || entry.owed)),
            )
          : table === 'album_transactions'
            ? changed.filter((field) => field === 'album_id' || field === 'transaction_id')
            : changed.filter((field) => !keepsShare(field, before, after, entry.owed));
    within(change, () =>
      check(
        lost.length === 0,
        `Kept by the shared trip ${JSON.stringify(entry.trip)}, not here: the app writes this ${entry.payment ? 'payment' : 'bill'} again from the trip after each sync, so this would be undone (${lost.join(', ')}). Nothing was saved. Ask the user to change it in that trip in the app${entry.payment ? ', where a payment can be undone and recorded again' : ''}.`,
      ),
    );
  }
}
