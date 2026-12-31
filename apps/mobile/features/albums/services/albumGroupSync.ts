// A shared album's group in the user's own ledger. The group holds whole
// bills and the payments between its members; this keeps the user's own side
// of each bill in step with it, as ordinary split bills (`localBill` in
// ../lib/albumGroup.ts says what that is). It is the only writer of those
// entries: adding or changing a bill, marking a share paid and undoing it all
// write the group's rows first, and the entries follow from there, on this
// phone and on everyone else's. So applying the same group twice changes
// nothing, and two phones of one person write the same rows.

import { sharedAlbumFor } from '~/features/cloudSync/services/sharedLedgerStore';
import { buildPaybackTransferNote } from '~/features/transactions/lib/settleUp';
import {
  frozenAccountRate,
  paybackTransferAmounts,
} from '~/features/transactions/lib/splitPayments';
import { getSQLite } from '~/lib/db/client';
import { DEFAULT_LEDGER_ID, getActiveLedgerId } from '~/lib/db/ledgerScope';
import { albumGroupsRepository } from '~/lib/repositories/albumGroupsRepository';
import { deleteTransfers, settleInvestmentTransfer } from '~/lib/repositories/investmentTransfers';
import { transactionSplitsRepository } from '~/lib/repositories/transactionSplitsRepository';
import {
  type CreateTransactionInput,
  locationInputOf,
  type TransactionLocationInput,
  transactionsRepository,
} from '~/lib/repositories/transactionsRepository';
import type {
  AlbumExpense,
  AlbumMember,
  AlbumSettlement,
  RateTable,
  TransactionSplit,
} from '~/types';
import { convert } from '~/utils/currency';
import { dayKeyFromDateLocal, normalizeMoneyAmount } from '~/utils/formatters';
import { nowIso } from '~/utils/id';

import {
  type AlbumCategoryDef,
  albumCategoryIn,
  type AlbumCategoryKey,
  albumCategoryLook,
} from '../lib/albumCategories';
import {
  cents,
  localBill,
  type LocalPayment,
  type OwnPayment,
  ownPaymentsOf,
  setOffActs,
  settlementBatchOf,
  settlementsByBill,
} from '../lib/albumGroup';
import { selfMember } from '../lib/albumPeople';
import { evenBatchId, evenPayments, openShares, simplifyDebts } from '../lib/groupDebts';
import { MAX_WRITE_ROWS, PAYMENT_ACCOUNT_STAMP } from '../lib/groupPlan';
import { type GroupRowWrite, paymentRow } from '../lib/groupRows';

/** What the open ledger and the user's settings give the group's entries. */
export interface GroupEnv {
  /** The Cloud Sync account this phone is in its groups as. */
  userId: string;
  /** The name the user's own row carries ("Me"). */
  meLabel: string;
  /** The app's rates, with the album's own over them (`rateTableWithAlbumRates`). */
  rateTable: RateTable;
  reportingCurrency: string;
  /**
   * The rate (1 currency = rate of the reporting currency) every entry of the
   * group's bills in `currency` is converted at, even one that froze another:
   * the album's own rate, or the app's while one is being put back. Null
   * keeps the rate each entry froze when it was written.
   */
  fixedRateFor?: (currency: string) => number | null;
  /** An account's currency; null while this phone does not have the account. */
  currencyOf: (accountId: string) => string | null;
  /** The account money paid back lands in, or null to use the bill's own. */
  defaultPaybackAccountId: string | null;
  /** The user's own expense category for an album category: their matching one, else Other. */
  categoryIdFor: (category: AlbumCategoryKey) => string | null;
  /** The group's categories (`listGroupCategories`). */
  categories: readonly AlbumCategoryDef[];
}

/** What only this phone knows about a write it is about to project. */
export interface ProjectHints {
  /** A bill the editor is saving: the fields that are the user's own. */
  entry?: Pick<
    CreateTransactionInput,
    | 'accountId'
    | 'details'
    | 'tags'
    | 'receiptUri'
    | 'extraReceiptUris'
    | 'sentiment'
    | 'reimbursable'
  > &
    Partial<TransactionLocationInput>;
  /**
   * The account the user picked here for a settlement's money, by settlement
   * id. Null is no pick (none was offered: a debt between two others that runs
   * along the user's bills), so the settlement goes where any other phone of
   * theirs would put it: never on a guessed account.
   */
  accounts?: ReadonlyMap<string, string | null>;
  /**
   * Every bill gets its entry now, even while the user's own data is on its
   * way: the group's rows are about to leave this phone.
   */
  allEntries?: boolean;
}

interface TxRow {
  id: string;
  ledger_id: string;
  type: string;
  amount: number;
  currency: string;
  reporting_currency: string | null;
  reporting_amount: number | null;
  fx_rate: number | null;
  to_amount: number | null;
  account_amount: number | null;
  date: string;
  account_id: string | null;
  from_account_id: string | null;
  to_account_id: string | null;
  category_id: string | null;
  note: string | null;
  album_group_id: string | null;
  album_category: string | null;
  album_category_name: string | null;
  album_category_icon: string | null;
  created_at: string;
  deleted_at: string | null;
}

/**
 * Whether the user's own data is still on its way to this phone (set by Cloud
 * Sync). Entries it does not have yet are not made meanwhile: they are most
 * likely about to come down, with the accounts the user picked.
 */
let ownDataOnItsWay: (() => boolean) | null = null;

export function holdNewEntriesWhile(waiting: (() => boolean) | null): void {
  ownDataOnItsWay = waiting;
}

const TX_COLUMNS =
  'id, ledger_id, type, amount, currency, reporting_currency, reporting_amount, fx_rate, to_amount, account_amount, date, account_id, from_account_id, to_account_id, category_id, note, album_group_id, album_category, album_category_name, album_category_icon, created_at, deleted_at';

function readTx(id: string): TxRow | null {
  return getSQLite().getFirstSync<TxRow>(`SELECT ${TX_COLUMNS} FROM transactions WHERE id = ?`, [
    id,
  ]);
}

/**
 * What bringing a whole group in step reads, in a few statements up front
 * instead of several for every bill: the entries its bills already have,
 * their shares, the entries its payments made, and which entries the album
 * holds. Most passes then write nothing.
 */
interface Preloaded {
  entries: Map<string, TxRow>;
  splits: Map<string, TransactionSplit[]>;
  /** The entries payments made (or would make), by id; an id read and not found is null. */
  linked: Map<string, TxRow | null>;
  inAlbum: Set<string>;
}

/** The entries with these ids, in parts: a statement takes only so many values. */
function readTxs(ids: readonly string[]): Map<string, TxRow> {
  const db = getSQLite();
  const rows = new Map<string, TxRow>();
  for (let start = 0; start < ids.length; start += 400) {
    const part = ids.slice(start, start + 400);
    for (const row of db.getAllSync<TxRow>(
      `SELECT ${TX_COLUMNS} FROM transactions WHERE id IN (${part.map(() => '?').join(', ')})`,
      part,
    )) {
      rows.set(row.id, row);
    }
  }
  return rows;
}

function preload(
  groupId: string,
  billIds: string[],
  madeIds: ReadonlyMap<string, readonly string[]>,
): Preloaded {
  const db = getSQLite();
  const entries = readTxs(billIds);
  const splits = new Map<string, TransactionSplit[]>();
  const held = [...entries.keys()];
  for (let start = 0; start < held.length; start += 400) {
    const part = transactionSplitsRepository.listByTransactionIds(held.slice(start, start + 400));
    for (const [id, rows] of part) splits.set(id, rows);
  }
  // Every id a payment's entry can have: the one a share row already names,
  // else the one it would be made with (`linkedIdFor`).
  const linkedIds = new Set<string>();
  for (const rows of splits.values()) {
    for (const split of rows) if (split.paidTransactionId) linkedIds.add(split.paidTransactionId);
  }
  for (const billId of billIds) {
    for (const id of madeIds.get(billId) ?? []) linkedIds.add(id);
  }
  const found = readTxs([...linkedIds]);
  const linked = new Map<string, TxRow | null>(
    [...linkedIds].map((id) => [id, found.get(id) ?? null]),
  );
  const inAlbum = new Set(
    db
      .getAllSync<{
        transaction_id: string;
      }>(
        'SELECT transaction_id FROM album_transactions WHERE album_id = ? AND deleted_at IS NULL',
        [groupId],
      )
      .map((row) => row.transaction_id),
  );
  return { entries, splits, linked, inAlbum };
}

/** The id of the entry a payment makes: a transfer for money received, an expense for a part sent. */
function linkedIdFor(billId: string, kind: 'received' | 'sent_part', settlementId: string): string {
  return `${billId}:${kind === 'received' ? 't' : 'x'}:${settlementId}`;
}

const sameMoney = (a: number | null | undefined, b: number | null | undefined) =>
  a == null || b == null ? a == null && b == null : Math.round(a * 100) === Math.round(b * 100);

/**
 * Whether this phone keeps the group's entries now: the album is in the main
 * ledger, which is open (the entries land on its accounts and categories).
 * A shared album lives only in the main ledger, so a group whose id names an
 * album of another ledger (one a member of a shared ledger could know) never
 * writes there; one in the main ledger is caught up when it is opened.
 */
function albumIsOpen(groupId: string): boolean {
  const row = getSQLite().getFirstSync<{ ledger_id: string; deleted_at: string | null }>(
    'SELECT ledger_id, deleted_at FROM albums WHERE id = ?',
    [groupId],
  );
  return (
    !!row &&
    !row.deleted_at &&
    row.ledger_id === DEFAULT_LEDGER_ID &&
    getActiveLedgerId() === DEFAULT_LEDGER_ID
  );
}

/**
 * Whether an entry that already has a bill's id is that bill. A bill's id is
 * whatever its group says, so it could name any entry on this phone. Only one
 * the group already holds is taken, or, before it is marked (a group joined
 * again after leaving it), a live expense of this very album. Any other entry
 * with that id is left exactly as it is, and the bill is passed over.
 */
function isGroupsEntry(row: TxRow, groupId: string, loaded: Preloaded | null): boolean {
  if (row.album_group_id) return row.album_group_id === groupId;
  if (row.deleted_at || row.type !== 'expense') return false;
  return loaded ? loaded.inAlbum.has(row.id) : isInAlbum(groupId, row.id);
}

function isInAlbum(albumId: string, transactionId: string): boolean {
  return !!getSQLite().getFirstSync(
    'SELECT 1 FROM album_transactions WHERE album_id = ? AND transaction_id = ? AND deleted_at IS NULL',
    [albumId, transactionId],
  );
}

/** Brings a soft-deleted entry back, so a deterministic id can be written again. */
function reviveTx(id: string): void {
  getSQLite().runSync('UPDATE transactions SET deleted_at = NULL, updated_at = ? WHERE id = ?', [
    nowIso(),
    id,
  ]);
}

function ensureInAlbum(albumId: string, transactionId: string): boolean {
  const db = getSQLite();
  if (isInAlbum(albumId, transactionId)) return false;
  const now = nowIso();
  // An entry is in one album: a group's bill leaves any other album it was put in.
  db.runSync(
    `UPDATE album_transactions SET deleted_at = ?, updated_at = ?
     WHERE transaction_id = ? AND album_id <> ? AND deleted_at IS NULL`,
    [now, now, transactionId, albumId],
  );
  // One id per album and entry, so two phones add the same row.
  db.runSync(
    `INSERT INTO album_transactions (id, album_id, transaction_id, sort_order, created_at, updated_at, deleted_at)
     VALUES (?, ?, ?, 0, ?, ?, NULL)
     ON CONFLICT(id) DO UPDATE SET album_id = excluded.album_id, deleted_at = NULL,
       updated_at = excluded.updated_at`,
    [`${albumId}:${transactionId}`, albumId, transactionId, now, now],
  );
  return true;
}

/** Two rates that are the same but for float noise. */
function sameRate(a: number | null, b: number): boolean {
  return a !== null && Math.abs(a - b) <= Math.abs(b) * 1e-9;
}

/**
 * A frozen figure (`value`, of a bill of `was`) for a bill of `now`: in
 * proportion, so whatever rate it was written at, the user's own too, stays.
 * One of a few cents is too coarse to read that from (a bill almost paid back
 * in full): it is worked out at the rate the entry froze, where that is the
 * rate it was written at. `today` is for one that says nothing at all.
 */
function rescaled(
  value: number | null,
  was: number,
  now: number,
  frozen: number | null,
  today: () => number | null,
): number | null {
  if (value === null || sameMoney(was, now)) return value;
  if (was !== 0 && value !== 0) {
    const written = frozen !== null && Math.abs(value - was * frozen) < 0.0051;
    return normalizeMoneyAmount(
      written && Math.abs(value) < 1 ? now * frozen : (value * now) / was,
    );
  }
  const rate = frozen ?? today();
  return rate === null ? value : normalizeMoneyAmount(now * rate);
}

/**
 * The frozen currency figures of an expense of `amount`, keeping the rates
 * `existing` froze: on another account too, where only what that account
 * itself was charged can be new.
 */
function expenseAmounts(
  env: GroupEnv,
  existing: TxRow | null,
  amount: number,
  currency: string,
  accountId: string | null,
): Pick<
  CreateTransactionInput,
  'amount' | 'reportingCurrency' | 'reportingAmount' | 'fxRate' | 'accountAmount'
> {
  const accountCurrency = accountId ? env.currencyOf(accountId) : null;
  const now = normalizeMoneyAmount(amount);
  const figures = (accountAmount: number | null, entry: TxRow) => ({
    amount: now,
    reportingAmount: rescaled(
      entry.reporting_amount,
      entry.amount,
      now,
      entry.fx_rate,
      () => convert(1, currency, entry.reporting_currency ?? currency, env.rateTable).rateUsed,
    ),
    accountAmount: rescaled(
      accountAmount,
      entry.amount,
      now,
      accountCurrency === entry.reporting_currency ? entry.fx_rate : null,
      () =>
        accountCurrency && accountCurrency !== currency
          ? convert(1, currency, accountCurrency, env.rateTable).rateUsed
          : null,
    ),
  });
  const sameShape =
    existing &&
    existing.currency === currency &&
    existing.account_id === accountId &&
    existing.reporting_currency != null;
  if (sameShape) {
    const scaled = figures(existing.account_amount, existing);
    // A rate the album fixes for its currency replaces the one the entry froze.
    const fixed =
      existing.reporting_currency === env.reportingCurrency && currency !== env.reportingCurrency
        ? (env.fixedRateFor?.(currency) ?? null)
        : null;
    if (fixed !== null && !sameRate(existing.fx_rate, fixed)) {
      return {
        amount: scaled.amount,
        reportingCurrency: existing.reporting_currency,
        reportingAmount: normalizeMoneyAmount(scaled.amount * fixed),
        fxRate: fixed,
        // An account in the main currency moves what the entry reports, as a
        // new entry's does (its rate table holds the album's rate).
        accountAmount:
          accountCurrency === env.reportingCurrency && scaled.accountAmount !== null
            ? normalizeMoneyAmount(scaled.amount * fixed)
            : scaled.accountAmount,
      };
    }
    return {
      amount: scaled.amount,
      reportingCurrency: existing.reporting_currency,
      reportingAmount: scaled.reportingAmount,
      fxRate: existing.fx_rate,
      accountAmount: scaled.accountAmount,
    };
  }
  // Moved from one account to another: what it cost was settled when it was
  // paid, so today's rate has no say in it. A rate the album fixes since does.
  // One on no account until now was not paid yet: it costs what it does today.
  const albumRate = env.fixedRateFor?.(currency) ?? null;
  // Of the same currency, the other account was charged the same.
  const charged =
    existing?.account_id != null &&
    existing.currency === currency &&
    accountCurrency &&
    env.currencyOf(existing.account_id) === accountCurrency
      ? existing.account_amount
      : null;
  if (
    existing?.account_id != null &&
    existing.fx_rate != null &&
    existing.currency === currency &&
    existing.reporting_currency === env.reportingCurrency &&
    (albumRate === null || sameRate(existing.fx_rate, albumRate))
  ) {
    const kept = figures(charged, existing);
    return {
      amount: kept.amount,
      reportingCurrency: existing.reporting_currency,
      reportingAmount: kept.reportingAmount,
      fxRate: existing.fx_rate,
      accountAmount:
        !accountCurrency || accountCurrency === currency
          ? null
          : (kept.accountAmount ??
            (accountCurrency === env.reportingCurrency
              ? kept.reportingAmount
              : convert(amount, currency, accountCurrency, env.rateTable).value)),
    };
  }
  const reporting = convert(amount, currency, env.reportingCurrency, env.rateTable);
  return {
    amount: normalizeMoneyAmount(amount),
    reportingCurrency: env.reportingCurrency,
    reportingAmount: reporting.value,
    fxRate: reporting.rateUsed ?? (currency === env.reportingCurrency ? 1 : null),
    accountAmount:
      accountCurrency && accountCurrency !== currency
        ? ((existing && charged !== null && albumRate === null
            ? figures(charged, existing).accountAmount
            : null) ?? convert(amount, currency, accountCurrency, env.rateTable).value)
        : null,
  };
}

/** Writes an expense as it should be: made, brought back, or changed where it differs. */
function writeExpense(
  id: string,
  existing: TxRow | null,
  input: CreateTransactionInput & { albumGroupId: string | null },
): boolean {
  if (!existing) {
    transactionsRepository.createWithId(id, input);
    return true;
  }
  if (existing.deleted_at) reviveTx(id);
  const changed =
    !!existing.deleted_at ||
    existing.type !== input.type ||
    !sameMoney(existing.amount, input.amount) ||
    existing.currency !== input.currency ||
    !sameMoney(existing.reporting_amount, input.reportingAmount) ||
    (existing.fx_rate ?? null) !== (input.fxRate ?? null) ||
    !sameMoney(existing.account_amount, input.accountAmount) ||
    existing.date !== input.date ||
    (existing.account_id ?? null) !== (input.accountId ?? null) ||
    (existing.category_id ?? null) !== (input.categoryId ?? null) ||
    (existing.note ?? null) !== (input.note ?? null) ||
    (existing.album_group_id ?? null) !== (input.albumGroupId ?? null) ||
    (existing.album_category ?? null) !== (input.albumCategory ?? null) ||
    (existing.album_category_name ?? null) !== (input.albumCategoryName ?? null) ||
    (existing.album_category_icon ?? null) !== (input.albumCategoryIcon ?? null);
  if (changed) transactionsRepository.update(id, input);
  return changed;
}

interface DesiredSplit {
  id: string;
  personName: string | null;
  amount: number;
  isSelf: boolean;
  isPayer: boolean;
  shareAmount: number | null;
  albumMemberId: string | null;
  partOfSplitId: string | null;
  paidAt: string | null;
  settlementId: string | null;
  paybackAccountId: string | null;
  paidTransactionId: string | null;
  sortOrder: number;
  /** This payment carries an explicit account choice, even on a member's row. */
  placed: boolean;
}

function writeSplit(transactionId: string, row: DesiredSplit, existing: TransactionSplit | null) {
  if (existing) {
    const same =
      (existing.personName ?? null) === (row.personName ?? null) &&
      sameMoney(existing.amount, row.amount) &&
      existing.isSelf === row.isSelf &&
      existing.isPayer === row.isPayer &&
      sameMoney(existing.shareAmount, row.shareAmount) &&
      (existing.albumMemberId ?? null) === row.albumMemberId &&
      (existing.partOfSplitId ?? null) === row.partOfSplitId &&
      (existing.paidAt ?? null) === row.paidAt &&
      (existing.settlementId ?? null) === row.settlementId &&
      (existing.paybackAccountId ?? null) === row.paybackAccountId &&
      (existing.paidTransactionId ?? null) === row.paidTransactionId &&
      existing.sortOrder === row.sortOrder &&
      (!row.placed || existing.createdAt === PAYMENT_ACCOUNT_STAMP);
    if (same) return false;
  }
  const now = nowIso();
  // An upsert, so a row removed before (same member, same id) comes back.
  getSQLite().runSync(
    `INSERT INTO transaction_splits
       (id, transaction_id, person_name, amount, is_self, payback_account_id, paid_at,
        paid_transaction_id, part_of_split_id, is_payer, share_amount, album_member_id,
        settlement_id, sort_order, created_at, updated_at, deleted_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)
     ON CONFLICT(id) DO UPDATE SET
       person_name = excluded.person_name, amount = excluded.amount, is_self = excluded.is_self,
       payback_account_id = excluded.payback_account_id, paid_at = excluded.paid_at,
       paid_transaction_id = excluded.paid_transaction_id,
       part_of_split_id = excluded.part_of_split_id, is_payer = excluded.is_payer,
       share_amount = excluded.share_amount, album_member_id = excluded.album_member_id,
       settlement_id = excluded.settlement_id, sort_order = excluded.sort_order,
       created_at = CASE WHEN excluded.created_at = ? OR
         (transaction_splits.created_at = ? AND transaction_splits.settlement_id IS NOT excluded.settlement_id)
         THEN excluded.created_at ELSE transaction_splits.created_at END,
       updated_at = excluded.updated_at, deleted_at = NULL`,
    [
      row.id,
      transactionId,
      row.personName,
      normalizeMoneyAmount(row.amount),
      row.isSelf ? 1 : 0,
      row.paybackAccountId,
      row.paidAt,
      row.paidTransactionId,
      row.partOfSplitId,
      row.isPayer ? 1 : null,
      row.shareAmount == null ? null : normalizeMoneyAmount(row.shareAmount),
      row.albumMemberId,
      row.settlementId,
      row.sortOrder,
      row.placed ? PAYMENT_ACCOUNT_STAMP : now,
      now,
      PAYMENT_ACCOUNT_STAMP,
      PAYMENT_ACCOUNT_STAMP,
    ],
  );
  return true;
}

/** Removes the user's side of a bill: the entry, its shares and the entries its payments made. */
function removeLocalBill(
  tx: TxRow,
  splits: readonly TransactionSplit[],
  made: readonly string[],
): void {
  const linked = splits.flatMap((split) =>
    split.paidTransactionId ? [split.paidTransactionId] : [],
  );
  transactionSplitsRepository.softDeleteByTransactionId(tx.id);
  deleteTransfers([...new Set([tx.id, ...linked, ...made])]);
}

/**
 * The ids the entries of each bill's payments have, undone payments' too: a
 * share may no longer name one (another phone of the user's kept the money on
 * the bill's own account), and it would then go on moving money.
 */
function paymentEntryIds(settlements: readonly AlbumSettlement[]): Map<string, string[]> {
  const ids = new Map<string, string[]>();
  for (const { id, expenseId } of settlements) {
    if (!expenseId) continue;
    const list = ids.get(expenseId) ?? [];
    list.push(linkedIdFor(expenseId, 'received', id), linkedIdFor(expenseId, 'sent_part', id));
    ids.set(expenseId, list);
  }
  return ids;
}

/** Reads an entry a payment made (or would make), by id. */
type LinkedRead = (id: string) => TxRow | null;

/**
 * The account a bill the user paid is on: the one the editor picked as it was
 * saved here (`ProjectHints.entry`), else the one its entry has (kept through
 * a delete, so a restore brings it back), else the one its paybacks' transfers
 * left from (the bill's entry was lost, they were not). An entry an older app
 * wrote again after that guessed its account, and the transfers put it right
 * the first time its shares are matched with them (`lostSource`). Otherwise it
 * waits on no account until the user picks one, or until the entry another phone of
 * theirs made comes down: a guess would sync over what they chose.
 */
function paidBillAccount(
  expense: AlbumExpense,
  existing: TxRow | null,
  hints: ProjectHints,
  settlements: readonly AlbumSettlement[],
  splits: readonly TransactionSplit[],
  readLinked: LinkedRead,
): string | null {
  const remembered =
    existing && (!existing.deleted_at || existing.album_group_id === expense.groupId)
      ? existing
      : null;
  return (
    hints.entry?.accountId ??
    (remembered && lostSource(remembered, splits, readLinked)) ??
    remembered?.account_id ??
    paybackSource(expense.id, settlements, readLinked)
  );
}

/**
 * The account a bill was paid from before its entry and shares were written
 * again, as the transfer of one of its paybacks still says; null for a bill
 * that never was, or once a share names its transfer (from then on the bill's
 * account is the user's to change, and the transfers follow it).
 */
function lostSource(
  bill: TxRow,
  splits: readonly TransactionSplit[],
  readLinked: LinkedRead,
): string | null {
  for (const split of splits) {
    if (!split.settlementId) continue;
    const made = readLinked(linkedIdFor(bill.id, 'received', split.settlementId));
    if (made?.type === 'transfer' && made.from_account_id && madeAgain(split, made, bill)) {
      return made.from_account_id;
    }
  }
  return null;
}

/** The account the transfers of a bill's paybacks left from, or null without one. */
function paybackSource(
  billId: string,
  settlements: readonly AlbumSettlement[],
  readLinked: LinkedRead,
): string | null {
  for (const settlement of settlements) {
    const made = readLinked(linkedIdFor(billId, 'received', settlement.id));
    if (made?.type === 'transfer' && !made.deleted_at && made.from_account_id) {
      return made.from_account_id;
    }
  }
  return null;
}

/**
 * Whether a payment's share is a copy written again after its own entry
 * (`made`) was: its bill was missing on a phone for a while, and the account
 * on the copy is a guess. The entry is what is left of where the money really
 * went; taking the guess would delete it, and a balance would move with
 * nothing having happened. Such a share does not name the entry, and either is
 * the younger of the two (an entry is only ever made from its share) or, for a
 * phone whose clock was behind, has its bill on another account than the
 * transfer left from (a bill the user moves takes its transfers along).
 */
function madeAgain(split: TransactionSplit, made: TxRow | null, bill: TxRow): boolean {
  if (split.paidTransactionId || !made || made.deleted_at || made.album_group_id) return false;
  return (
    Date.parse(split.createdAt) > Date.parse(made.created_at) ||
    (made.type === 'transfer' && made.from_account_id !== bill.account_id)
  );
}

/**
 * What a payback that already moved came to in the account it goes to now,
 * when that is not worked out from its transfer as it is (null): the bill, or
 * the payback itself, was put on another account of the same currency. The
 * money reached the user once, for what it was worth that day; moving it on
 * paper never prices it again.
 */
function receivedBefore(
  before: TxRow | null,
  to: { fromAccountId: string | null; toAccountId: string | null; currency: string },
  currencyOf: GroupEnv['currencyOf'],
): number | null {
  if (before?.type !== 'transfer' || !(before.amount > 0) || !before.to_account_id) return null;
  if (before.from_account_id === to.fromAccountId && before.to_account_id === to.toAccountId) {
    return null;
  }
  const currency = before.to_amount == null ? before.currency : currencyOf(before.to_account_id);
  return currency === to.currency ? (before.to_amount ?? before.amount) : null;
}

/**
 * The account a payment's own entry says it went through, or null without one.
 * One that was deleted says it too where nothing else does (`lost`): it went
 * with its bill, or with its share as the bill was lowered, and is back.
 * Otherwise a deleted one was undone or moved, and says nothing.
 */
function linkedAccount(
  billId: string,
  payment: LocalPayment,
  readLinked: LinkedRead,
  lost: boolean,
): string | null {
  // The last of the user's share is on the bill's own entry, which does not
  // say which payment it was: only its share does.
  if (payment.kind === 'sent_final') return null;
  const made = readLinked(linkedIdFor(billId, payment.kind, payment.settlementId));
  if (!made || made.album_group_id || (made.deleted_at && !lost)) return null;
  const account =
    payment.kind === 'received'
      ? made.type === 'transfer'
        ? made.to_account_id
        : null
      : made.type === 'expense'
        ? made.account_id
        : null;
  return made.deleted_at && accountDeleted(account) ? null : account;
}

/** Whether the user deleted an account; one still on its way to this phone is not. */
function accountDeleted(id: string | null): boolean {
  return (
    !!id &&
    !!getSQLite().getFirstSync('SELECT 1 FROM accounts WHERE id = ? AND deleted_at IS NOT NULL', [
      id,
    ])
  );
}

/**
 * The deleted shares of a bill, for what comes back with it. An account the
 * user has deleted since is forgotten: money put back on it would be out of
 * sight.
 */
function deletedShares(billId: string): TransactionSplit[] {
  return transactionSplitsRepository
    .listDeletedByTransactionId(billId)
    .map((split) =>
      accountDeleted(split.paybackAccountId) ? { ...split, paybackAccountId: null } : split,
    );
}

/**
 * A payment can be on the member's row at the default account when the
 * explicit choice arrives on a separate row. Take that choice in either
 * order. Among the deleted copies of a payment keep the latest as usual.
 */
function preferSplit(next: TransactionSplit, prior: TransactionSplit): boolean {
  return (
    !!next.deletedAt ||
    next.createdAt === PAYMENT_ACCOUNT_STAMP ||
    prior.createdAt !== PAYMENT_ACCOUNT_STAMP
  );
}

/**
 * The shares a bill had, by its entry: the live ones, or, for one deleted in
 * the group, those that went with it. They still say where each payment went,
 * so a bill that is restored finds its money where it was. The latest row of
 * a payment stands where an earlier one was replaced.
 */
function sharesOf(
  entry: TxRow | null,
  live: (id: string) => readonly TransactionSplit[],
): readonly TransactionSplit[] {
  if (!entry) return [];
  if (!entry.deleted_at) return live(entry.id);
  return deletedShares(entry.id);
}

/**
 * Where a member's share of a bill the user paid is paid back to when the
 * user never chose: their "Paid to" account, unless it holds another currency
 * than the bill's while the bill's own account holds the bill's. Đồng paid
 * back for a bill paid from a đồng wallet stays in that wallet, rather than
 * turning into ringgit in a bank. `stored` is what the share's row already
 * says: the "Paid to" account written there by default is no choice of the
 * user's, so it gives way the same. While the bill waits for its own account,
 * so does this: which one fits depends on it, and a guess written on the
 * share would pass for the user's choice.
 */
export function paybackAccountFor(
  env: Pick<GroupEnv, 'currencyOf' | 'defaultPaybackAccountId'>,
  billCurrency: string,
  billAccountId: string | null,
  stored?: string | null,
): string | null {
  const preferred = env.defaultPaybackAccountId;
  if (stored && stored !== preferred) return stored;
  if (!billAccountId) return null;
  if (!preferred) return stored ?? billAccountId;
  if (billAccountId === preferred) return preferred;
  const preferredCurrency = env.currencyOf(preferred);
  if (!preferredCurrency || preferredCurrency === billCurrency) return preferred;
  return env.currencyOf(billAccountId) === billCurrency ? billAccountId : preferred;
}

/**
 * Brings the user's own side of one bill in step with the group. Returns
 * whether anything was written.
 */
function projectExpense(
  expense: AlbumExpense,
  settlements: readonly AlbumSettlement[],
  members: readonly AlbumMember[],
  env: GroupEnv,
  hints: ProjectHints,
  loaded: Preloaded | null,
  setOff: SetOffAccounts,
  madeIds: readonly string[],
  settlementsHere: ReadonlySet<string>,
): boolean {
  const groupId = expense.groupId;
  const self = selfMember(members, env.userId);
  const bill = expense.deletedAt ? null : localBill(expense, settlements, self?.id ?? null);
  const existing = loaded ? (loaded.entries.get(expense.id) ?? null) : readTx(expense.id);
  // An entry with this id that is not the group's: never written into.
  if (existing && !isGroupsEntry(existing, groupId, loaded)) return false;
  const live = existing && !existing.deleted_at ? existing : null;
  const splits = !live
    ? []
    : loaded
      ? (loaded.splits.get(expense.id) ?? [])
      : transactionSplitsRepository.listByTransactionId(expense.id);
  // What its payments were on: a bill coming back takes that from the shares it had.
  const known = live ? splits : sharesOf(existing, () => []);

  const readLinked: LinkedRead = (id) =>
    loaded?.linked.has(id) ? (loaded.linked.get(id) ?? null) : readTx(id);
  // The payments' entries there are now, whether or not a share names them.
  const madeNow = () =>
    madeIds.filter((id) => {
      const made = readLinked(id);
      return !!made && !made.deleted_at && !made.album_group_id;
    });

  if (!bill) {
    // Not the user's bill (any more): their side of it goes. Only an entry
    // the group has marked as its own is touched.
    if (existing && existing.album_group_id !== groupId) return false;
    if (!live) {
      // Gone already, but another phone's copy of a payment's entry came since.
      const left = madeNow();
      deleteTransfers(left);
      return left.length > 0;
    }
    removeLocalBill(live, splits, madeNow());
    return true;
  }

  // Not made yet while the user's own data is on its way, unless the user is
  // saving this bill, or paying on it, right now.
  const acting =
    !!hints.entry || bill.payments.some((payment) => hints.accounts?.has(payment.settlementId));
  if (!existing && ownDataOnItsWay?.() && !acting && !hints.allEntries) return false;
  // Another phone of the user's recorded a payment, and their own data, which
  // syncs first, came down before the group's: written now, the bill would
  // read as unpaid and lose where that payment went. The group's rows are next.
  // Not one from before the user left the trip (no longer marked the group's):
  // what it says and the group does not never reached it.
  if (
    !acting &&
    existing?.album_group_id === groupId &&
    splits.some((split) => split.settlementId && !settlementsHere.has(split.settlementId))
  ) {
    return false;
  }

  let changed = false;
  const nameOf = (memberId: string) =>
    members.find((member) => member.id === memberId)?.name ?? null;
  // What this phone chose for a payment it already holds: the account, and
  // the entry it made for it.
  const prior = new Map<string, TransactionSplit>();
  for (const split of known) {
    if (!split.settlementId) continue;
    const other = prior.get(split.settlementId);
    if (!other || preferSplit(split, other)) prior.set(split.settlementId, split);
  }
  // One the bill had no room for a while (it was lowered) went with its share,
  // and comes back as it was.
  if (live && bill.payments.some((payment) => !prior.has(payment.settlementId))) {
    const gone = deletedShares(expense.id);
    const had = new Set(prior.keys());
    for (const split of gone) {
      if (split.settlementId && !had.has(split.settlementId)) prior.set(split.settlementId, split);
    }
  }
  const payments = new Map(bill.payments.map((payment) => [payment.settlementId, payment]));
  // What the user just chose here wins, then what this phone chose before.
  const paymentAccount = (payment: LocalPayment, fallback: string | null): string | null => {
    // Money that met money coming in, in the same act: where they meet.
    if (setOff.sent.has(payment.settlementId)) {
      return setOff.sent.get(payment.settlementId) ?? null;
    }
    const picked = hints.accounts?.get(payment.settlementId);
    if (picked != null) return picked;
    const share = prior.get(payment.settlementId);
    const made =
      payment.kind === 'sent_final'
        ? null
        : readLinked(linkedIdFor(expense.id, payment.kind, payment.settlementId));
    const guessed = !!share && !!existing && madeAgain(share, made, existing);
    if (share?.paybackAccountId && !guessed) return share.paybackAccountId;
    return linkedAccount(expense.id, payment, readLinked, !live || !share) ?? fallback;
  };

  // Whether this phone has an account, or it is still on its way.
  const here = (id: string | null) => !id || env.currencyOf(id) !== null;
  // Money the user paid stays on the account it is on, or none, until the one it
  // goes to is here, whose currency says what that one was charged.
  const chargedOn = (id: string | null, entry: TxRow | null) =>
    here(id) ? id : (entry?.account_id ?? null);

  // --- The entry itself ---------------------------------------------------
  const finalPayment = bill.payments.find((payment) => payment.kind === 'sent_final') ?? null;
  // Money the user sent lands on an account only they chose: one this phone
  // picked, or the one the entry already has. Otherwise it waits on no account
  // until the user picks one: someone else recorded it, or another phone of
  // the user's did, and the account it was given there is on its way.
  const sentAccount = (payment: LocalPayment) => paymentAccount(payment, null);
  const accountId =
    bill.kind === 'paid'
      ? paidBillAccount(expense, existing, hints, settlements, splits, readLinked)
      : finalPayment
        ? chargedOn(sentAccount(finalPayment), existing)
        : null;
  // The bill's category is the group's: the user's entry follows it.
  const categoryId = env.categoryIdFor(expense.category);
  const look = albumCategoryLook(albumCategoryIn(env.categories, expense.category));
  // One brought back keeps the rate it had, like one that never left. A part
  // that has become the last of the user's share (the bill was lowered) moves
  // onto the bill's entry, at what it was paid at.
  const lastPart = finalPayment
    ? readLinked(linkedIdFor(expense.id, 'sent_part', finalPayment.settlementId))
    : null;
  const paidAs = lastPart && !lastPart.deleted_at && lastPart.type === 'expense' ? lastPart : null;
  const amounts = expenseAmounts(env, paidAs ?? existing, bill.amount, expense.currency, accountId);
  const wrote = writeExpense(expense.id, existing, {
    type: 'expense',
    ...amounts,
    currency: expense.currency,
    date: expense.date,
    accountId,
    categoryId,
    // Kept once the album is no longer shared: the entry never needs one of
    // the user's categories to show what it was.
    albumCategory: expense.category,
    albumCategoryName: look.name,
    albumCategoryIcon: look.icon,
    note: expense.note,
    // One brought back (its bill was restored) still has the user's own fields.
    ...(live || (existing && !hints.entry)
      ? null
      : {
          details: hints.entry?.details ?? null,
          tags: hints.entry?.tags ?? null,
          receiptUri: hints.entry?.receiptUri ?? null,
          extraReceiptUris: hints.entry?.extraReceiptUris ?? [],
          sentiment: hints.entry?.sentiment ?? 'neutral',
          reimbursable: hints.entry?.reimbursable ?? false,
          ...locationInputOf(hints.entry ?? {}),
        }),
    albumGroupId: groupId,
  });
  changed = wrote || changed;
  if (!loaded?.inAlbum.has(expense.id)) changed = ensureInAlbum(groupId, expense.id) || changed;
  // Unchanged, the entry is the one already read.
  const tx = !wrote && live ? live : readTx(expense.id)!;

  // --- Its shares ----------------------------------------------------------
  // The row a phone already has for the user or a member, the one with the
  // group's own id first: when two sets of rows meet (another phone of the
  // user's wrote one), every phone keeps the same set.
  const pick = (candidates: TransactionSplit[], id: string) =>
    candidates.find((split) => split.id === id) ?? candidates[0];
  const selfRow = pick(
    splits.filter((split) => split.isSelf),
    `${expense.id}:self`,
  );
  // A part payment that became its share's first row when what was still
  // owed went (Remove on Balances, or the album deleted: `planShareHandover`,
  // `albumsRepository.dropGroupDebts`) is still that payment: never taken for
  // the member's share, which would write the share and the payment on one
  // row, a part of itself, and lose what is owed.
  const partSettlements = new Set(
    bill.splits.filter((row) => row.role === 'payment').map((row) => row.settlementId),
  );
  const isPart = (split: TransactionSplit) =>
    !!split.partOfSplitId ||
    (!!split.settlementId &&
      partSettlements.has(split.settlementId) &&
      split.id !== `${expense.id}:${split.albumMemberId}`);
  const rootOf = (memberId: string) =>
    pick(
      splits.filter((split) => !split.isSelf && !isPart(split) && split.albumMemberId === memberId),
      `${expense.id}:${memberId}`,
    );
  const rootId = (memberId: string) => rootOf(memberId)?.id ?? `${expense.id}:${memberId}`;
  const partId = (settlementId: string) =>
    splits.find((split) => isPart(split) && split.settlementId === settlementId)?.id ??
    `${expense.id}:${settlementId}`;
  // The user's row first, then the others in the bill's order.
  const order = new Map(
    expense.shares
      .filter((share) => share.memberId !== self?.id)
      .map((share, index) => [share.memberId, index + 1]),
  );

  // Where a member's share is expected to be paid back to, as its row keeps
  // it: what the share's own row says, else the user's "paid to" account,
  // else the bill's own. Kept as written, so a bill moved later to another
  // account leaves no earlier one behind on its unpaid shares.
  const expected = (memberId: string) => {
    const root =
      rootOf(memberId) ??
      known.find(
        (split) => !split.isSelf && !split.partOfSplitId && split.albumMemberId === memberId,
      );
    // An account chosen for the last payment belongs to that payment
    // alone. Undoing it leaves the open share on the usual default.
    return root?.settlementId ? null : (root?.paybackAccountId ?? null);
  };
  const shareAccount = (memberId: string) =>
    expected(memberId) ?? (tx.account_id ? (env.defaultPaybackAccountId ?? tx.account_id) : null);
  // Where a payment that came in goes when nobody chose: that, unless it is
  // only "paid to" in another currency than the bill's (`paybackAccountFor`).
  const expectedAccount = (memberId: string) =>
    paybackAccountFor(env, expense.currency, tx.account_id, expected(memberId));

  // Entries a payment needs beside the bill: a transfer for money paid back
  // into another account, an expense for a part of the user's share.
  const linked = new Map<string, { id: string; payment: LocalPayment; accountId: string | null }>();
  const desired: DesiredSplit[] = bill.splits.map((row) => {
    const payment = row.settlementId ? (payments.get(row.settlementId) ?? null) : null;
    let paybackAccountId: string | null = null;
    let paidTransactionId: string | null = null;
    if (payment?.kind === 'received') {
      paybackAccountId = setOff.received.has(payment.settlementId)
        ? (setOff.received.get(payment.settlementId) ?? tx.account_id)
        : paymentAccount(payment, expectedAccount(payment.memberId));
      if (tx.account_id && paybackAccountId && paybackAccountId !== tx.account_id) {
        paidTransactionId =
          prior.get(payment.settlementId)?.paidTransactionId ??
          linkedIdFor(expense.id, 'received', payment.settlementId);
        linked.set(paidTransactionId, {
          id: paidTransactionId,
          payment,
          accountId: paybackAccountId,
        });
      }
    } else if (payment?.kind === 'sent_part') {
      paybackAccountId = sentAccount(payment);
      paidTransactionId =
        prior.get(payment.settlementId)?.paidTransactionId ??
        linkedIdFor(expense.id, 'sent_part', payment.settlementId);
      linked.set(paidTransactionId, {
        id: paidTransactionId,
        payment,
        accountId: paybackAccountId,
      });
    } else if (payment?.kind === 'sent_final') {
      paybackAccountId = sentAccount(payment);
    } else if (row.role === 'member' && bill.kind === 'paid') {
      paybackAccountId = shareAccount(row.memberId!);
    }
    return {
      id:
        row.role === 'self'
          ? (selfRow?.id ?? `${expense.id}:self`)
          : row.role === 'member'
            ? rootId(row.memberId!)
            : partId(row.settlementId!),
      // The user's own row keeps the word it was first written with: two
      // phones in different languages would otherwise rewrite it forever.
      personName:
        row.role === 'self' ? (selfRow?.personName ?? env.meLabel) : nameOf(row.memberId!),
      amount: row.amount,
      isSelf: row.role === 'self',
      isPayer: row.isPayer,
      shareAmount: row.shareAmount,
      albumMemberId: row.memberId,
      partOfSplitId: row.partOf ? rootId(row.partOf) : null,
      paidAt: row.paidAt,
      settlementId: row.settlementId,
      // The last payment goes on the member's row. Carry its priority
      // across too, so another phone cannot sync a guess over it.
      placed:
        !!payment &&
        (hints.accounts?.get(payment.settlementId) != null ||
          prior.get(payment.settlementId)?.createdAt === PAYMENT_ACCOUNT_STAMP),
      paybackAccountId,
      paidTransactionId,
      sortOrder: row.role === 'self' ? 0 : (order.get(row.memberId!) ?? expense.shares.length + 1),
    };
  });
  const byId = new Map(splits.map((split) => [split.id, split]));
  const keep = new Set(desired.map((row) => row.id));
  for (const split of splits) {
    if (keep.has(split.id)) continue;
    transactionSplitsRepository.softDelete(split.id);
    changed = true;
  }
  // A payment a lowered bill has no room for: where it went, and for how much,
  // is kept on a deleted row of its own when its row goes to another's, for
  // when the bill is raised again.
  for (const split of splits) {
    const id = `${expense.id}:${split.settlementId}`;
    if (
      !split.settlementId ||
      split.id === id ||
      !keep.has(split.id) ||
      payments.has(split.settlementId) ||
      !settlements.some((item) => item.id === split.settlementId)
    ) {
      continue;
    }
    writeSplit(
      expense.id,
      {
        ...split,
        id,
        placed: split.createdAt === PAYMENT_ACCOUNT_STAMP,
        albumMemberId: split.albumMemberId ?? null,
        isPayer: !!split.isPayer,
        shareAmount: split.shareAmount ?? null,
        partOfSplitId: split.id,
        settlementId: split.settlementId,
      },
      null,
    );
    transactionSplitsRepository.softDelete(id);
    changed = true;
  }
  for (const row of desired) {
    changed = writeSplit(expense.id, row, byId.get(row.id) ?? null) || changed;
  }

  // --- The entries its payments make ---------------------------------------
  for (const entry of linked.values()) {
    const found = readLinked(entry.id);
    // The entry a payment makes is never a bill of a group.
    if (found?.album_group_id) continue;
    if (entry.payment.kind === 'received') {
      // The part of the share it pays now over what it paid (a lowered bill cuts it).
      const was = prior.get(entry.payment.settlementId);
      // A deleted one whose share is gone too: what part it was for is not
      // known, so neither is what this part of it comes to.
      const before = found?.deleted_at && !was ? null : found;
      const scaled = (value: number) =>
        normalizeMoneyAmount(
          was && was.amount > 0 ? (value * entry.payment.amount) / was.amount : value,
        );
      const note = buildPaybackTransferNote(nameOf(entry.payment.memberId), expense.note);
      // An account still on its way to this phone: what its money is in is not
      // known yet, and a guess would write over what the payback came to. It
      // stays between the accounts it has, and moves once they are here.
      if (before?.type === 'transfer' && !(here(tx.account_id) && here(entry.accountId))) {
        const waiting = {
          amount: scaled(before.amount),
          toAmount: before.to_amount == null ? null : scaled(before.to_amount),
          date: entry.payment.date,
          note,
        };
        if (
          before.deleted_at ||
          !sameMoney(before.amount, waiting.amount) ||
          !sameMoney(before.to_amount, waiting.toAmount) ||
          before.date !== waiting.date ||
          before.note !== waiting.note
        ) {
          if (before.deleted_at) reviveTx(entry.id);
          transactionsRepository.update(entry.id, waiting);
          changed = true;
        }
        continue;
      }
      const fromCurrency =
        (tx.account_id ? env.currencyOf(tx.account_id) : null) || expense.currency;
      const toCurrency = (entry.accountId ? env.currencyOf(entry.accountId) : null) || fromCurrency;
      // Left alone while the bill's own rate is: only a rate the album sets reprices it.
      const repriced =
        !!existing && existing.currency === tx.currency && existing.fx_rate !== tx.fx_rate;
      const priced =
        live &&
        !repriced &&
        live.currency === tx.currency &&
        live.account_id === tx.account_id &&
        live.amount > tx.amount
          ? live
          : tx;
      const transfer = paybackTransferAmounts({
        share: entry.payment.amount,
        billCurrency: expense.currency,
        // Before this payment cut it, the bill said its rate more exactly.
        billAmount: priced.amount,
        billAccountAmount: priced.account_amount,
        billRate: frozenAccountRate(
          { fxRate: tx.fx_rate, reportingCurrency: tx.reporting_currency },
          fromCurrency,
        ),
        settled:
          !repriced &&
          before?.type === 'transfer' &&
          before.from_account_id === tx.account_id &&
          before.currency === fromCurrency &&
          (before.amount > 0 || sameMoney(was?.amount, entry.payment.amount))
            ? scaled(before.amount)
            : null,
        fromCurrency,
        toCurrency,
        rateTable: env.rateTable,
      });
      // An existing payment froze its exchange rate when money moved. Syncs,
      // renames and fresh market rates must not reprice that transfer. Not
      // when the receiving side changed currency (one side has a converted
      // amount and the other none), nor a 1:1 figure written while the rate
      // was missing (convert falls back to the same number) that a known
      // rate now prices otherwise.
      const unpricedBefore =
        before?.to_amount != null &&
        transfer.toAmount != null &&
        sameMoney(before.to_amount, before.amount) &&
        !sameMoney(transfer.toAmount, transfer.amount);
      // Into another account in the bill's own currency, the share is what it came to.
      const received =
        (toCurrency === expense.currency && before?.to_account_id !== entry.accountId) ||
        unpricedBefore
          ? null
          : receivedBefore(
              before,
              {
                fromAccountId: tx.account_id,
                toAccountId: entry.accountId,
                currency: toCurrency,
              },
              env.currencyOf,
            );
      // A transfer between two accounts of one currency for a bill in another
      // has no converted amount of its own, but keeps the one the user set
      // (`setPaymentAccountAmount`): what the money really came to. So does one
      // into an account that has changed to that currency since: what it got was
      // converted with it (`redenominateAccount`).
      const userSet = before?.to_amount != null && transfer.toAmount == null;
      if (
        before?.type === 'transfer' &&
        before.currency === transfer.currency &&
        before.from_account_id === tx.account_id &&
        before.to_account_id === entry.accountId &&
        before.amount > 0 &&
        ((before.to_amount == null) === (transfer.toAmount == null) || userSet) &&
        !unpricedBefore
      ) {
        // It follows the part of the share it pays, never the rate the bill's
        // own account is priced at.
        transfer.toAmount = before.to_amount == null ? null : scaled(before.to_amount);
      } else if (received !== null) {
        const amount = scaled(received);
        transfer.toAmount =
          toCurrency === fromCurrency && sameMoney(amount, transfer.amount) ? null : amount;
      }
      const input: CreateTransactionInput = {
        type: 'transfer',
        amount: transfer.amount,
        currency: transfer.currency,
        toAmount: transfer.toAmount,
        date: entry.payment.date,
        accountId: null,
        fromAccountId: tx.account_id,
        toAccountId: entry.accountId,
        categoryId: null,
        note,
      };
      // Into an investment tracked by its worth, it is money added to it.
      const settle = () => settleInvestmentTransfer(entry.id, true);
      if (!found) {
        transactionsRepository.createWithId(entry.id, input);
        settle();
        changed = true;
      } else if (!before) {
        reviveTx(entry.id);
        transactionsRepository.update(entry.id, input);
        settle();
        changed = true;
      } else {
        if (before.deleted_at) reviveTx(entry.id);
        const differs =
          !!before.deleted_at ||
          before.type !== input.type ||
          before.currency !== input.currency ||
          !sameMoney(before.amount, input.amount) ||
          !sameMoney(before.to_amount, input.toAmount) ||
          before.date !== input.date ||
          before.note !== input.note ||
          before.from_account_id !== input.fromAccountId ||
          before.to_account_id !== input.toAccountId;
        if (differs) {
          transactionsRepository.update(entry.id, input);
          settle();
        }
        changed = changed || differs;
      }
    } else {
      // A part of the user's share, paid: its own expense on the account it
      // left, on the bill's day, so the bill and its parts add up to the share.
      // One that was the last of it until the bill grew was on the bill's own
      // entry, and keeps what it was paid at there.
      const wasFinal = known.some(
        (split) => split.isPayer && split.settlementId === entry.payment.settlementId,
      )
        ? existing
        : null;
      const paidAt = (found && !found.deleted_at ? found : null) ?? wasFinal ?? found;
      const partAccount = chargedOn(entry.accountId, paidAt);
      const partAmounts = expenseAmounts(
        env,
        paidAt,
        entry.payment.amount,
        expense.currency,
        partAccount,
      );
      changed =
        writeExpense(entry.id, found, {
          type: 'expense',
          ...partAmounts,
          currency: expense.currency,
          date: expense.date,
          accountId: partAccount,
          categoryId: env.categoryIdFor(expense.category),
          albumCategory: expense.category,
          albumCategoryName: look.name,
          albumCategoryIcon: look.icon,
          note: expense.note,
          albumGroupId: null,
        }) || changed;
      if (!loaded?.inAlbum.has(entry.id)) changed = ensureInAlbum(groupId, entry.id) || changed;
    }
  }
  // Entries of payments that are no longer there: undone, past the share, or
  // made on this entry while it was not the group's (so the group has none).
  const named = splits.flatMap((split) =>
    split.paidTransactionId ? [split.paidTransactionId] : [],
  );
  const stale = [...new Set([...named, ...madeNow()])].filter((id) => !linked.has(id));
  if (stale.length) {
    deleteTransfers(stale);
    changed = true;
  }
  // A payback that needs no transfer now (it is on the bill's own account) had
  // one before, which still says what it came to: it follows the share, for
  // when the bill or the payback is on another account again.
  for (const payment of bill.payments) {
    const id = linkedIdFor(expense.id, 'received', payment.settlementId);
    const was = prior.get(payment.settlementId);
    if (payment.kind !== 'received' || linked.has(id) || !was || !(was.amount > 0)) continue;
    const made = readLinked(id);
    if (made?.type !== 'transfer' || made.album_group_id || sameMoney(was.amount, payment.amount)) {
      continue;
    }
    const part = (value: number) => normalizeMoneyAmount((value * payment.amount) / was.amount);
    getSQLite().runSync(
      'UPDATE transactions SET amount = ?, to_amount = ?, updated_at = ? WHERE id = ?',
      [part(made.amount), made.to_amount == null ? null : part(made.to_amount), nowIso(), id],
    );
  }
  return changed;
}

/**
 * Brings the user's entries in step with one group, or with one bill of it.
 * Nothing happens while this phone has no member of its own in the group
 * (joined, not yet on its list; or no longer in it), or while the album is in
 * another ledger than the open one. Returns whether anything was written.
 */
export function projectGroup(
  groupId: string,
  env: GroupEnv,
  options: { expenseId?: string; hints?: ProjectHints } = {},
): boolean {
  if (!sharedAlbumFor(groupId) || !albumIsOpen(groupId)) return false;
  const members = albumGroupsRepository.listAllMembers(groupId);
  const self = selfMember(members, env.userId);
  if (!self) return false;
  const memberIds = new Set(members.map((member) => member.id));
  const settlements = albumGroupsRepository.listSettlements(groupId, memberIds);
  const paid = settlementsByBill(settlements);
  const madeIds = paymentEntryIds(settlements);
  const settlementsHere = new Set(
    getSQLite()
      .getAllSync<{ id: string }>('SELECT id FROM album_settlements WHERE ledger_id = ?', [groupId])
      .map((row) => row.id),
  );
  const all = albumGroupsRepository.listExpenses(groupId, memberIds, env.categories);
  const hints = options.hints ?? {};
  let changed = false;
  getSQLite().withTransactionSync(() => {
    // One bill reads its own rows; a whole group reads them all at once.
    const loaded = options.expenseId
      ? null
      : preload(
          groupId,
          all.map((item) => item.id),
          madeIds,
        );
    const read = cachedReads({
      // An entry with a bill's id that is not the group's is never one of its bills.
      entryOf: (billId) => {
        const entry = loaded ? (loaded.entries.get(billId) ?? null) : readTx(billId);
        return entry && isGroupsEntry(entry, groupId, loaded) ? entry : null;
      },
      splitsOf: (billId) =>
        loaded
          ? (loaded.splits.get(billId) ?? [])
          : transactionSplitsRepository.listByTransactionId(billId),
    });
    // Every bill's payments, even with one bill to bring in step: an act's
    // payments on the other bills say where its money meets.
    const legs = ownLegs(all, paid, self.id);
    // One bill brings the others of its acts with it: they go through the
    // same account, which a change to this bill (or its payment) can move.
    const projected = options.expenseId
      ? actBills(options.expenseId, legs, read.splitsOf(options.expenseId))
      : null;
    const setOff = setOffAccounts(
      projected ? new Map([...legs].filter(([, leg]) => projected.has(leg.expense.id))) : legs,
      env,
      hints,
      {
        ...read,
        projecting: options.expenseId,
        settlementsOf: (billId) => paid.get(billId) ?? [],
        linkedOf: (id) => (loaded?.linked.has(id) ? (loaded.linked.get(id) ?? null) : readTx(id)),
      },
    );
    for (const expense of all) {
      if (projected && !projected.has(expense.id)) continue;
      const payments = paid.get(expense.id) ?? [];
      // The editor's own fields are for the bill it saved.
      const own =
        !options.expenseId || expense.id === options.expenseId
          ? hints
          : { accounts: hints.accounts, allEntries: hints.allEntries };
      changed =
        projectExpense(
          expense,
          payments,
          members,
          env,
          own,
          loaded,
          setOff,
          madeIds.get(expense.id) ?? [],
          settlementsHere,
        ) || changed;
    }
  });
  return changed;
}

/**
 * What the user's side of a payment came to in the account it went through,
 * when that account holds another currency than the payment: the amount they
 * say it really was. That sets their rate for the payment, and every part of
 * it with an entry takes its amount at that rate (a payback's transfer, what
 * it received; a part of the user's share, or the last of it on the bill's own
 * entry, what left the account). `total` is for what reached the user or left
 * them: in an act that both paid them and had them pay, what came in less
 * what went out. Later projections keep it, as every payment's entry keeps the
 * rate it was written at. Run after `projectGroup` put the payment on its
 * account. Returns whether anything was written.
 */
export function setPaymentAccountAmount(
  groupId: string,
  selfId: string,
  settlementIds: readonly string[],
  total: number,
): boolean {
  if (!(total > 0)) return false;
  const wanted = new Set(settlementIds);
  const parts: { id: string; field: 'toAmount' | 'accountAmount'; cents: number; in: boolean }[] =
    [];
  // What reached the user (or left them), what went on no bill included.
  let net = 0;
  for (const payment of albumGroupsRepository.listSettlements(groupId)) {
    if (!wanted.has(payment.id) || payment.deletedAt) continue;
    const received = payment.toMember === selfId;
    if (!received && payment.fromMember !== selfId) continue;
    const amount = Math.max(0, cents(payment.amount));
    net += received ? amount : -amount;
    if (!payment.expenseId) continue;
    const split = transactionSplitsRepository
      .listByTransactionId(payment.expenseId)
      .find((row) => row.settlementId === payment.id);
    if (!split) continue;
    // Its own entry, else (the last of the user's share) the bill's.
    const entry = split.paidTransactionId
      ? readTx(split.paidTransactionId)
      : split.isPayer
        ? readTx(payment.expenseId)
        : null;
    if (!entry || entry.deleted_at) continue;
    // Only an amount in another currency than the payment's: a transfer
    // converted on its way (or already out of the bill's currency), an
    // expense with an account amount.
    const converted =
      entry.type === 'transfer'
        ? entry.to_amount != null || entry.currency !== payment.currency
        : entry.account_amount != null;
    if (!converted) continue;
    parts.push({
      id: entry.id,
      field: entry.type === 'transfer' ? 'toAmount' : 'accountAmount',
      cents: amount,
      in: received,
    });
  }
  if (!parts.length || net === 0) return false;
  // Each way's parts at the user's rate (`total` for `net`), in whole cents
  // that add up as they go. Money that stayed on the account a bill was paid
  // from has no entry of its own here: it keeps the bill's rate.
  for (const way of [true, false]) {
    let counted = 0;
    let given = 0;
    for (const part of parts.filter((item) => item.in === way)) {
      counted += part.cents;
      const upTo = Math.round((counted * cents(total)) / Math.abs(net));
      transactionsRepository.update(part.id, { [part.field]: (upTo - given) / 100 });
      if (part.field === 'toAmount') settleInvestmentTransfer(part.id, true);
      given = upTo;
    }
  }
  return true;
}

/** A group's entries and shares as `setOffAccounts` reads them, each bill read once. */
interface BillReads {
  entryOf: (billId: string) => TxRow | null;
  splitsOf: (billId: string) => readonly TransactionSplit[];
}

function cachedReads(read: BillReads): BillReads {
  const entries = new Map<string, TxRow | null>();
  const splits = new Map<string, readonly TransactionSplit[]>();
  return {
    entryOf: (billId) => {
      if (!entries.has(billId)) entries.set(billId, read.entryOf(billId));
      return entries.get(billId)!;
    },
    splitsOf: (billId) => {
      if (!splits.has(billId)) splits.set(billId, read.splitsOf(billId));
      return splits.get(billId)!;
    },
  };
}

/** One of the user's own payments, as their side of its bill shows it (`localBill`). */
interface OwnLeg {
  expense: AlbumExpense;
  payment: LocalPayment;
  own: OwnPayment;
}

function ownLegs(
  expenses: readonly AlbumExpense[],
  paid: ReadonlyMap<string, readonly AlbumSettlement[]>,
  selfId: string,
): Map<string, OwnLeg> {
  const legs = new Map<string, OwnLeg>();
  for (const expense of expenses) {
    if (expense.deletedAt) continue;
    const bill = localBill(expense, paid.get(expense.id) ?? [], selfId);
    if (!bill?.payments.length) continue;
    const own = ownPaymentsOf(bill, expense.currency);
    bill.payments.forEach((payment, index) => {
      legs.set(payment.settlementId, { expense, payment, own: own[index] });
    });
  }
  return legs;
}

/**
 * `billId` and the other bills of the acts its payments were recorded in,
 * now or before (`splits`, its shares as this phone holds them: a payment an
 * edit took off it).
 */
function actBills(
  billId: string,
  legs: ReadonlyMap<string, OwnLeg>,
  splits: readonly TransactionSplit[],
): Set<string> {
  const batches = new Set<string>();
  const add = (settlementId: string | null) => {
    const batch = settlementBatchOf(settlementId);
    if (batch) batches.add(batch);
  };
  for (const leg of legs.values()) if (leg.expense.id === billId) add(leg.payment.settlementId);
  for (const split of splits) add(split.settlementId);
  const bills = new Set([billId]);
  for (const [settlementId, leg] of legs) {
    const batch = settlementBatchOf(settlementId);
    if (batch && batches.has(batch)) bills.add(leg.expense.id);
  }
  return bills;
}

/**
 * Where the user's payments go in an act that both paid them and had them pay
 * (`setOffActs`): a debt between two other members paid along the user's
 * bills, a debt paid both ways between two members, or circles closed in an
 * even group. Only the act's net is money that reached the user or left them;
 * the rest of what came in only set off what went out. So every payment of
 * the act goes through one account, where the set-off part comes out even:
 *
 * - The one the user picked for any of them: on the phone that recorded the
 *   act, or for one of its payments since (`ProjectHints.accounts`).
 * - Nothing net: the one most of the money came in on (the bills' own, so
 *   nothing moves between accounts).
 * - Money reached the user: the one most of it lands in as a payback.
 * - Money left the user: the one their payment leaves; while that is none
 *   (someone else recorded it and the user has not picked one), what came in
 *   stays on each bill's own account.
 *
 * Money that came in on a bill on another account moves to that one by a
 * transfer between the user's own accounts. That is for payments on no account
 * yet: one that is on an account stays there, as any payment does, also when
 * the user has put it on another than the rest since. An act an older app
 * spread over several accounts (what came in to "paid to", what went out
 * nowhere) is brought back to one on the first sync, which takes back the
 * paybacks it showed.
 *
 * `received` maps a payment in to its account (null: the bill's own), and
 * `sent` a payment out to its account (null: none yet).
 */
interface SetOffAccounts {
  received: Map<string, string | null>;
  sent: Map<string, string | null>;
}

function setOffAccounts(
  legs: ReadonlyMap<string, OwnLeg>,
  env: GroupEnv,
  hints: ProjectHints,
  read: BillReads & {
    /** The one bill being brought in step, which the editor's pick is for. */
    projecting?: string;
    settlementsOf: (billId: string) => readonly AlbumSettlement[];
    linkedOf: LinkedRead;
  },
): SetOffAccounts {
  const received = new Map<string, string | null>();
  const sent = new Map<string, string | null>();
  const acts = setOffActs([...legs.values()].map((leg) => leg.own));
  if (!acts.length) return { received, sent };

  // The account the bill a payment came in on is on, or will be once its
  // entry is written (a new bill and its payments can come in one sync).
  const billAccount = (id: string) => {
    const { expense } = legs.get(id)!;
    return paidBillAccount(
      expense,
      read.entryOf(expense.id),
      expense.id === read.projecting ? hints : {},
      read.settlementsOf(expense.id),
      splitsOf(expense.id),
      read.linkedOf,
    );
  };
  // A bill's shares as this phone holds them (or held them, for one being
  // restored): none before its entry is written.
  const splitsOf = (billId: string) => sharesOf(read.entryOf(billId), read.splitsOf);
  // One the bill had no room for a while (paid twice, then one undone) comes
  // back as it was, from its deleted share, as in `projectExpense`.
  const priorOf = (id: string) => {
    const billId = legs.get(id)!.expense.id;
    const of = (splits: readonly TransactionSplit[]) => {
      let chosen: TransactionSplit | undefined;
      for (const split of splits)
        if (split.settlementId === id && (!chosen || preferSplit(split, chosen))) chosen = split;
      return chosen;
    };
    return of(splitsOf(billId)) ?? (read.entryOf(billId) ? of(deletedShares(billId)) : undefined);
  };
  // Where a payment is already: what its share says, or its own entry when the
  // share is gone, or a copy written again on a guess.
  const placeOf = (id: string): string | null => {
    const prior = priorOf(id);
    const { expense, payment } = legs.get(id)!;
    const bill = read.entryOf(expense.id);
    const made =
      payment.kind === 'sent_final'
        ? null
        : read.linkedOf(linkedIdFor(expense.id, payment.kind, id));
    if (prior?.paybackAccountId && !(bill && madeAgain(prior, made, bill))) {
      return prior.paybackAccountId;
    }
    return linkedAccount(expense.id, payment, read.linkedOf, !prior || !!bill?.deleted_at);
  };
  // Where a payment goes on its own, as `projectExpense` would send it: what
  // this phone chose for it before, else the default.
  const ownAccount = (id: string): string | null => {
    const place = placeOf(id);
    if (place) return place;
    const { expense, payment } = legs.get(id)!;
    if (payment.kind !== 'received') return null;
    const roots = splitsOf(expense.id).filter(
      (split) => !split.isSelf && !split.partOfSplitId && split.albumMemberId === payment.memberId,
    );
    const root =
      roots.find((split) => split.id === `${expense.id}:${payment.memberId}`) ?? roots[0];
    return paybackAccountFor(
      env,
      expense.currency,
      billAccount(id),
      root?.settlementId ? null : root?.paybackAccountId,
    );
  };
  // The account most of `payments` goes through; an account over none on a tie.
  const most = (payments: readonly OwnPayment[], accountOf: (id: string) => string | null) => {
    const totals = new Map<string, number>();
    for (const payment of payments) {
      const key = accountOf(payment.settlementId) ?? '';
      totals.set(key, (totals.get(key) ?? 0) + cents(payment.amount));
    }
    const [top] = [...totals].sort(([a, x], [b, y]) =>
      x !== y ? y - x : !a !== !b ? (a ? -1 : 1) : a < b ? -1 : a > b ? 1 : 0,
    );
    return top?.[0] || null;
  };
  for (const act of acts) {
    const hinted = [...act.in, ...act.out]
      .map((payment) => hints.accounts?.get(payment.settlementId))
      .find((account) => account != null);
    const placed = (payment: OwnPayment) => !!placeOf(payment.settlementId);
    // An older app sent what came in to the "paid to" account and what went
    // out nowhere, which is no place the act's money met.
    const unmet = act.net <= 0 && !act.out.every(placed);
    let account: string | null;
    if (hinted) account = hinted;
    else {
      const side = act.net >= 0 ? act.in : act.out;
      const first = act.net === 0 ? most(act.in, billAccount) : most(side, ownAccount);
      // A payment new to the act joins those already on an account, unless
      // most of it still waits for one.
      const there = unmet ? [] : side.filter(placed);
      account = first && there.length ? most(there, ownAccount) : first;
    }
    // Without a pick, a payment stays where it is, on another account than the
    // rest too: only what an older app put in "paid to" that never met is moved.
    const place = (id: string, came: boolean) => {
      if (hinted) return account;
      const own = placeOf(id);
      return own && !(unmet && came && own === env.defaultPaybackAccountId) ? own : account;
    };
    for (const { settlementId } of act.in) received.set(settlementId, place(settlementId, true));
    for (const { settlementId } of act.out) sent.set(settlementId, place(settlementId, false));
  }
  return { received, sent };
}

/**
 * With "Simplify group debts" on, a group where nobody owes anything on
 * balance has nothing left to pay: whatever is still open on its bills goes
 * round in a circle, so every open share is closed, as one act
 * (`evenPayments`); past `MAX_WRITE_ROWS` rows, as many whole circles as fit,
 * the rest by the next call (the group stays even in between). Run after a
 * change made on this phone (not after a sync, or every phone would record the
 * same payments). Returns the payments to record, none when there is nothing
 * to close.
 */
export function evenGroupPayments(groupId: string): GroupRowWrite[] {
  if (!albumGroupsRepository.simplifiesDebts(groupId)) return [];
  const memberIds = albumGroupsRepository.memberIds(groupId);
  const open = openShares(
    albumGroupsRepository.listExpenses(groupId, memberIds),
    albumGroupsRepository.listSettlements(groupId, memberIds),
  );
  if (open.length === 0 || simplifyDebts(open).length > 0) return [];
  const batch = evenBatchId(groupId, open);
  const closing = evenPayments(open, MAX_WRITE_ROWS);
  const ids = closing.map((_, index) => `${batch}.${index}`);
  const today = dayKeyFromDateLocal(new Date());
  return closing.map((share, index) =>
    paymentRow({
      id: ids[index],
      expenseId: share.expenseId,
      from: share.from,
      to: share.to,
      amount: share.amount,
      currency: share.currency,
      date: today,
    }),
  );
}
