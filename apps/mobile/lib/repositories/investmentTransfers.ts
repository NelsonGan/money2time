import {
  holdingPosition,
  shortLines,
  sortInvestmentEntries,
} from '~/features/investments/lib/investmentMath';
import { soloHoldingOf } from '~/features/investments/lib/soloInvestments';
import { getSQLite } from '~/lib/db/client';
import { getActiveLedgerId } from '~/lib/db/ledgerScope';
import { I18n } from '~/lib/i18n';
import type { Account, InvestmentEntry, InvestmentHolding, Transaction } from '~/types';
import { buildRateTable, convert, resolveRate } from '~/utils/currency';
import { dayKeyFromIsoLocal, normalizeMoneyAmount } from '~/utils/formatters';
import { nowIso } from '~/utils/id';

import { accountsRepository } from './accountsRepository';
import { exchangeRatesRepository } from './exchangeRatesRepository';
import { InvestmentRefusedError, investmentsRepository } from './investmentsRepository';
import { ledgersRepository } from './ledgersRepository';
import { TRANSFER_SOURCE } from './tradeTransfers';
import { transactionsRepository } from './transactionsRepository';

/**
 * A transfer into an investment that is one thing tracked by its worth (a money
 * market fund, EPF) is money added to it, and one out of it is money taken out,
 * as its own Add money and Take out record. Anything counted in units keeps the
 * money as cash: a transfer does not say how many were bought.
 */

type OwnEntry = { id: string; cashAmount: number };

/** The one thing tracked by its worth that an account is, if it is one. */
function worthHoldingOf(
  accountId: string | null,
  holdings: readonly InvestmentHolding[],
): InvestmentHolding | null {
  const holding = accountId ? soloHoldingOf(accountId, holdings) : null;
  return holding?.unit === 'value' ? holding : null;
}

function openRates() {
  const reporting = ledgersRepository.activeReportingCurrency().code;
  return buildRateTable(reporting, exchangeRatesRepository.listByBase(reporting));
}

/** An account's own cash, as if `own`, the line being worked out again, was never written. */
function cashWithout(account: Account, own: OwnEntry | null): number {
  const [{ balance = 0 } = {}] = accountsRepository.getBalances([account]);
  return balance + investmentsRepository.cashDelta(account.id) - (own?.cashAmount ?? 0);
}

/**
 * The most that can be taken out of a holding on a day, in its own currency,
 * leaving everything taken out since still there to take. Line `ownId` counts
 * as never written; `createdAt` is its place in that day.
 */
function mostOn(
  holding: InvestmentHolding,
  day: string,
  ownId: string | null,
  createdAt: string,
): number {
  const entries = investmentsRepository
    .listEntries([holding])
    .filter((entry) => entry.id !== ownId);
  const history = investmentsRepository.historyOf(holding, entries);
  const already = new Set(shortLines(holding, history).map(({ id }) => id));
  const saleOf = (taken: number): InvestmentEntry => ({
    id: ownId ?? 'taken',
    holdingId: holding.id,
    type: 'sell',
    date: day,
    quantity: taken,
    price: 1,
    fee: 0,
    cashAmount: null,
    transactionId: null,
    moveId: null,
    moveIncome: null,
    source: TRANSFER_SOURCE,
    createdAt,
    updatedAt: createdAt,
    deletedAt: null,
  });
  // Of something: of nothing it would not sort as a sale, behind what came in at the same moment.
  const marker = saleOf(1);
  const ordered = sortInvestmentEntries([...history, marker]);
  const { quantity } = holdingPosition(holding, ordered.slice(0, ordered.indexOf(marker)));
  if (quantity <= 0) return 0;
  const fits = (taken: number) => {
    // With the interest as it would be then, which less money earns less of.
    const after = investmentsRepository.historyOf(holding, [...entries, saleOf(taken)]);
    return !shortLines(holding, after).some(({ id }) => !already.has(id));
  };
  if (fits(quantity)) return quantity;
  let fit = 0;
  let over = Math.ceil(quantity * 100);
  while (over - fit > 1) {
    const middle = Math.floor((fit + over) / 2);
    if (fits(middle / 100)) fit = middle;
    else over = middle;
  }
  return fit / 100;
}

/** The holdings with a line any of these transactions moved money for. */
function holdingsLinkedTo(transactionIds: readonly string[]): string[] {
  return getSQLite()
    .getAllSync<{ id: string }>(
      `SELECT DISTINCT holding_id AS id FROM investment_entries
       WHERE deleted_at IS NULL AND transaction_id IN (SELECT value FROM json_each(?))`,
      [JSON.stringify(transactionIds)],
    )
    .map(({ id }) => id);
}

/** The accounts whose transfers add to or take from what they are, in the open ledger. */
export function worthAccountIds(): ReadonlySet<string> {
  const holdings = investmentsRepository.listHoldings();
  return new Set(
    holdings.flatMap(({ accountId }) => (worthHoldingOf(accountId, holdings) ? [accountId] : [])),
  );
}

/**
 * Makes a change to transfers together with what it does to investments, or
 * not at all: refused when it leaves something taken out of one since with
 * nothing to take it from. In a transaction the caller has open.
 */
export function changeTransfers(transactionIds: readonly string[], change: () => void): void {
  const linked = holdingsLinkedTo(transactionIds);
  // With no line to lose, nothing taken out since can go short.
  if (linked.length === 0) {
    change();
    return;
  }
  investmentsRepository.refuseShortfalls(() => {
    change();
    investmentsRepository.settleMoves(linked, nowIso());
  });
}

/**
 * Deletes transfers and what they did to investments, whatever is left there:
 * a shared group's payment undone on another phone cannot be refused here.
 */
export function deleteTransfers(ids: string[]): void {
  const linked = holdingsLinkedTo(ids);
  transactionsRepository.softDeleteMany(ids);
  if (linked.length > 0) investmentsRepository.settleMoves(linked, nowIso());
}

/**
 * Why a transfer cannot be deleted now (its money was taken out since), else null. Changes nothing.
 * `going` are transfers whose own delete is not written yet, which leaves less to take it from.
 */
export function deleteRefusal(
  id: string,
  going: readonly string[] = [],
): InvestmentRefusedError | null {
  if (holdingsLinkedTo([id]).length === 0) return null;
  const ids = [...going, id];
  const fits = new Error('fits');
  try {
    getSQLite().withTransactionSync(() => {
      changeTransfers(ids, () => transactionsRepository.softDeleteMany(ids));
      throw fits;
    });
  } catch (error) {
    if (error instanceof InvestmentRefusedError) return error;
    if (error !== fits) throw error;
  }
  return null;
}

/**
 * Makes the investments on either side of a transfer follow it. One that takes
 * out more than there is is refused; a recurring one, with nobody to tell,
 * takes what there is (`capped`) and the rest shows as cash owed. Returns
 * whether a line was written. In a transaction the caller has open, with the
 * transfer's own write.
 */
export function settleInvestmentTransfer(transactionId: string, capped = false): boolean {
  const holdings = investmentsRepository.listHoldings();
  if (holdings.length === 0) return false;
  // Most transfers are between everyday accounts, so little is read for them.
  const sides = getSQLite().getFirstSync<{ sent: string | null; got: string | null }>(
    `SELECT from_account_id AS sent, to_account_id AS got FROM transactions
     WHERE id = ? AND type = 'transfer' AND deleted_at IS NULL`,
    [transactionId],
  );
  if (
    !worthHoldingOf(sides?.sent ?? null, holdings) &&
    !worthHoldingOf(sides?.got ?? null, holdings)
  ) {
    return false;
  }
  const transfer = transactionsRepository.getById(transactionId);
  if (!transfer) return false;
  const linked = investmentsRepository
    .listEntries(holdings)
    .filter((entry) => entry.transactionId === transactionId);
  const settled: string[] = [];
  const now = nowIso();
  for (const side of ['in', 'out'] as const) {
    const holding = worthHoldingOf(
      side === 'in' ? transfer.toAccountId : transfer.fromAccountId,
      holdings,
    );
    if (!holding) continue;
    const current = linked.find((entry) => entry.holdingId === holding.id) ?? null;
    if (settleSide(transfer, side, holding, current, now, capped)) settled.push(holding.id);
  }
  if (settled.length > 0) investmentsRepository.settleMoves(settled, now);
  return settled.length > 0;
}

/** Named after the transfer, so two phones that both run it write the same row. */
const lineId = (transactionId: string, holdingId: string) => `${transactionId}:${holdingId}`;

/** Whether a line was ever written, one deleted since too. */
const lineExists = (id: string) =>
  getSQLite().getFirstSync('SELECT 1 FROM investment_entries WHERE id = ?', [id]) !== null;

/** Whether a line, one deleted since too, still names this transfer as its money. */
const holdsOn = (id: string, transactionId: string) =>
  getSQLite().getFirstSync('SELECT 1 FROM investment_entries WHERE id = ? AND transaction_id = ?', [
    id,
    transactionId,
  ]) !== null;

/**
 * When a line a sync lost counts as recorded on a day: where it was, if it was on
 * that day, or else `otherwise`.
 */
function placeOf(id: string, day: string, otherwise: string): string {
  const row = getSQLite().getFirstSync<{ date: string; created: string }>(
    'SELECT date, created_at AS created FROM investment_entries WHERE id = ?',
    [id],
  );
  return row?.date === day ? row.created : otherwise;
}

function settleSide(
  transfer: Transaction,
  side: 'in' | 'out',
  holding: InvestmentHolding,
  current: InvestmentEntry | null,
  now: string,
  capped: boolean,
): boolean {
  const account = accountsRepository.getById(holding.accountId);
  if (!account) return false;
  const rates = openRates();
  // With no rate it waits as cash.
  if (!current && resolveRate(account.currency, holding.currency, rates) === null) return false;
  // Corrected, it stays at the rate it was made at: a new date is not a new price.
  const inHolding = (amount: number) =>
    current?.cashAmount
      ? (amount * current.quantity) / Math.abs(current.cashAmount)
      : convert(amount, account.currency, holding.currency, rates).value;
  const day = dayKeyFromIsoLocal(transfer.date);
  const id = current?.id ?? lineId(transfer.id, holding.id);
  // Corrected on its own day it keeps its place there. One a sync lost goes back
  // to where it was. Any other is recorded now, after all that is there already.
  const createdAt =
    current?.date === day
      ? current.createdAt
      : !current && capped
        ? placeOf(id, day, lineExists(id) ? transfer.createdAt : now)
        : now;

  let cash = side === 'in' ? (transfer.toAmount ?? transfer.amount) : transfer.amount;
  let quantity = normalizeMoneyAmount(inHolding(cash));
  if (side === 'out') {
    // Its own Take out leaves the cash there alone. Otherwise cash goes first,
    // and the investment gives the rest.
    if (!current || current.source === TRANSFER_SOURCE) {
      const own = current && { id: current.id, cashAmount: current.cashAmount ?? 0 };
      cash = Math.min(cash, Math.max(0, -cashWithout(account, own)));
    }
    const wanted = inHolding(cash);
    const most = mostOn(holding, day, id, createdAt);
    // Less than a cent over is rounding.
    if (wanted > most + 0.01) {
      if (!capped) {
        throw new InvestmentRefusedError(
          I18n.t('investments.only_have', { quantity: `${holding.currency} ${most.toFixed(2)}` }),
        );
      }
      cash = normalizeMoneyAmount((cash * most) / wanted);
    }
    quantity = normalizeMoneyAmount(Math.min(wanted, most));
  }

  if (quantity <= 0) {
    // Let go of the transfer, so a sync does not take it for a line it lost.
    if (current || holdsOn(id, transfer.id)) {
      investmentsRepository.updateEntry(id, { deletedAt: now, transactionId: null }, now);
    }
    return current !== null;
  }
  const columns = {
    type: side === 'in' ? ('buy' as const) : ('sell' as const),
    date: day,
    quantity,
    price: 1,
    fee: 0,
    cashAmount: side === 'in' ? -cash : cash,
    transactionId: transfer.id,
    source: current?.source ?? TRANSFER_SOURCE,
    createdAt,
  };
  // It can have gone to another account and come back.
  if (current || lineExists(id))
    investmentsRepository.updateEntry(id, { ...columns, deletedAt: null }, now);
  else investmentsRepository.insertEntry(holding.id, { ...columns, id }, now);
  return true;
}

/**
 * The most a transfer dated `date` can take out of an account, in the account's
 * currency; null for one with no such limit. `transactionId` is the transfer
 * being edited, counted as not made.
 */
export function mostToTransferOut(
  accountId: string,
  date: string,
  transactionId: string | null,
): number | null {
  const holding = worthHoldingOf(accountId, investmentsRepository.listHoldings());
  const account = holding && accountsRepository.getById(accountId);
  if (!holding || !account) return null;
  const rates = openRates();
  if (resolveRate(holding.currency, account.currency, rates) === null) return null;
  const edited = transactionId ? transactionsRepository.getById(transactionId) : null;
  const own = edited
    ? (investmentsRepository
        .listEntries([holding])
        .find((entry) => entry.transactionId === edited.id) ?? null)
    : null;
  // Its own Take out leaves the cash there alone, as settling it does.
  let cash = 0;
  if (!own || own.source === TRANSFER_SOURCE) {
    cash = cashWithout(account, own && { id: own.id, cashAmount: own.cashAmount ?? 0 });
    if (edited?.type === 'transfer') {
      if (edited.fromAccountId === accountId) cash += edited.amount;
      if (edited.toAccountId === accountId) cash -= edited.toAmount ?? edited.amount;
    }
  }
  // Money its own Add money put in stays there when the transfer turns round.
  const goes = own && (own.source === TRANSFER_SOURCE || own.type === 'sell');
  const day = dayKeyFromIsoLocal(date);
  // Turned round, it is a new line, recorded now.
  const createdAt = own?.type === 'sell' && own.date === day ? own.createdAt : nowIso();
  const held = mostOn(holding, day, goes ? own.id : null, createdAt);
  // Corrected, it stays at the rate it was made at.
  const inAccount =
    own?.type === 'sell' && own.cashAmount && own.quantity
      ? (held * Math.abs(own.cashAmount)) / own.quantity
      : convert(held, holding.currency, account.currency, rates).value;
  // Whole cents of it: rounded up, it would come to more than there is.
  return Math.floor((Math.max(0, cash) + inAccount) * 100 + 1e-6) / 100;
}

/**
 * Puts back what a transfer did to an investment when a sync kept the transfer
 * and lost its line: two phones ran the same one and each changed a half.
 */
export function restoreLostTransferLines(): void {
  // Oldest first: what came in, then between two of them, then what went out.
  const lost = getSQLite().getAllSync<{ id: string }>(
    `SELECT tx.id FROM investment_entries AS entry
     JOIN investment_holdings AS holding
       ON holding.id = entry.holding_id AND holding.deleted_at IS NULL
     JOIN transactions AS tx ON tx.id = entry.transaction_id
     WHERE entry.deleted_at IS NOT NULL AND entry.source = '${TRANSFER_SOURCE}'
       AND tx.deleted_at IS NULL AND tx.type = 'transfer' AND tx.ledger_id = ?
       AND holding.account_id IN (tx.from_account_id, tx.to_account_id)
       AND NOT EXISTS (
         SELECT 1 FROM investment_entries AS live
         WHERE live.transaction_id = tx.id AND live.holding_id = holding.id
           AND live.deleted_at IS NULL
       )
     GROUP BY tx.id
     ORDER BY substr(tx.date, 1, 10),
       CASE WHEN MAX(holding.account_id = tx.from_account_id) = 0 THEN 0
         WHEN MAX(holding.account_id = tx.to_account_id) = 1 THEN 1 ELSE 2 END,
       tx.created_at`,
    [getActiveLedgerId()],
  );
  if (lost.length === 0) return;
  getSQLite().withTransactionSync(() => {
    for (const { id } of lost) settleInvestmentTransfer(id, true);
  });
}

/** What a change to transfers has to know of each, read lightly: a bulk edit can have thousands. */
export function transfersAsStored(
  ids: readonly string[],
): ReadonlyMap<string, Pick<Transaction, 'type' | 'fromAccountId' | 'toAccountId' | 'date'>> {
  const rows = getSQLite().getAllSync<
    Pick<Transaction, 'id' | 'type' | 'fromAccountId' | 'toAccountId' | 'date'>
  >(
    `SELECT id, type, from_account_id AS fromAccountId, to_account_id AS toAccountId, date
     FROM transactions
     WHERE deleted_at IS NULL AND id IN (SELECT value FROM json_each(?))`,
    [JSON.stringify(ids)],
  );
  return new Map(rows.map((row) => [row.id, row]));
}
