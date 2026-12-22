// A trip shared with others keeps its bills and payments in its group. The app
// writes the user's own entries for them again from there after every sync
// (apps/mobile/features/albums/services/albumGroupSync.ts), so an edit of what
// it writes would be saved here and then quietly undone.
import type { GroupDb } from '../albumGroups';
import { check, type Change, type Value } from './input';

/** What the app writes again on the entry of a bill or a payment; the rest is the user's own. */
const REWRITTEN = ['type', 'amount', 'currency', 'date', 'note'];
const ACCOUNTS = ['account_id', 'from_account_id', 'to_account_id'];

interface Kept {
  trip: string;
  payment: boolean;
  /** Someone else paid the bill, so its account is that of the user's payment. */
  owed: boolean;
}

export async function refuseGroupEdits(
  db: GroupDb,
  changes: Change[],
  within: <T>(change: Change, run: () => T) => T,
) {
  const entriesOf = ({ table, id, before, after }: Change): Value[] =>
    table === 'transactions'
      ? [id]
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
      sql: `SELECT json_extract(s.data,'$.paid_transaction_id') AS id,${trip} AS trip
        FROM sync_rows s JOIN sync_rows b ON b.row_id=json_extract(s.data,'$.transaction_id')
        WHERE ${bill} AND s.table_name='transaction_splits' AND json_extract(s.data,'$.deleted_at') IS NULL
          AND json_extract(s.data,'$.paid_transaction_id') IN (${list})`,
      args: ids,
    },
  ]);
  const kept = new Map<Value, Kept>();
  for (const row of payments)
    kept.set(String(row.id), { trip: String(row.trip ?? ''), payment: true, owed: false });
  for (const row of bills)
    kept.set(String(row.id), {
      trip: String(row.trip ?? ''),
      payment: false,
      owed: Number(row.owed) === 1,
    });
  for (const change of changes) {
    const { table, op, before, after } = change;
    const entry = entriesOf(change)
      .map((id) => kept.get(id))
      .find((found) => found !== undefined);
    if (!entry) continue;
    // A payment's transfer is in no trip itself, and its own shares are the user's.
    if (entry.payment && table !== 'transactions') continue;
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
                (field === 'category_id' && before?.type === 'expense') ||
                (ACCOUNTS.includes(field) && (entry.payment || entry.owed)),
            )
          : changed.filter((field) => field !== 'payback_account_id');
    within(change, () =>
      check(
        lost.length === 0,
        `Kept by the shared trip ${JSON.stringify(entry.trip)}, not here: the app writes this ${entry.payment ? 'payment' : 'bill'} again from the trip after each sync, so this would be undone (${lost.join(', ')}). Nothing was saved. Ask the user to change it in that trip in the app${entry.payment ? ', where a payment can be undone and recorded again' : ''}.`,
      ),
    );
  }
}
