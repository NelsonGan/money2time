import { holdingPosition, shortLines } from '~/features/investments/lib/investmentMath';
import { soloHoldingOf } from '~/features/investments/lib/soloInvestments';
import { getSQLite } from '~/lib/db/client';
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
 * as never written.
 */
function mostOn(holding: InvestmentHolding, day: string, ownId: string | null): number {
  const entries = investmentsRepository
    .listEntries([holding])
    .filter((entry) => entry.id !== ownId);
  const history = investmentsRepository.historyOf(holding, entries);
  const { quantity } = holdingPosition(holding, history, day);
  if (quantity <= 0) return 0;
  const already = new Set(shortLines(holding, history).map(({ id }) => id));
  const fits = (taken: number) => {
    const now = nowIso();
    const sale: InvestmentEntry = {
      id: 'taken',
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
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    };
    // With the interest as it would be then, which less money earns less of.
    const after = investmentsRepository.historyOf(holding, [...entries, sale]);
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

/**
 * Makes a change to transfers together with what it does to investments, or
 * not at all: refused when it leaves something taken out of one since with
 * nothing to take it from. In a transaction the caller has open.
 */
export function changeTransfers(transactionIds: readonly string[], change: () => void): void {
  const ids = new Set(transactionIds);
  const holdings = investmentsRepository.listHoldings();
  if (holdings.length === 0) {
    change();
    return;
  }
  const linked = investmentsRepository
    .listEntries(holdings)
    .flatMap((entry) =>
      entry.transactionId && ids.has(entry.transactionId) ? [entry.holdingId] : [],
    );
  investmentsRepository.refuseShortfalls(() => {
    change();
    if (linked.length > 0) investmentsRepository.settleMoves([...new Set(linked)], nowIso());
  });
}

/**
 * Makes the investments on either side of a transfer follow it. `starts` when it
 * was just made or now goes between other accounts; otherwise only what already
 * follows it is corrected. One that takes out more than there is is refused; a
 * recurring one, with nobody to tell, takes what there is (`capped`) and the
 * rest shows as cash owed. Returns whether a line was written. In a transaction
 * the caller has open, with the transfer's own write.
 */
export function settleInvestmentTransfer(
  transactionId: string,
  starts: boolean,
  capped = false,
): boolean {
  const holdings = investmentsRepository.listHoldings();
  if (!holdings.some(({ solo, unit }) => solo && unit === 'value')) return false;
  const transfer = transactionsRepository.getById(transactionId);
  if (!transfer || transfer.deletedAt || transfer.type !== 'transfer') return false;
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
    // One it had that came to nothing meanwhile (cash covered it) can be needed again.
    if (!current && !starts && !lineExists(lineId(transfer.id, holding.id))) continue;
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
    const most = mostOn(holding, day, current?.id ?? null);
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

  const id = current?.id ?? lineId(transfer.id, holding.id);
  if (quantity <= 0) {
    if (current) investmentsRepository.updateEntry(id, { deletedAt: now }, now);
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
  let cash = cashWithout(account, own && { id: own.id, cashAmount: own.cashAmount ?? 0 });
  if (edited?.type === 'transfer') {
    if (edited.fromAccountId === accountId) cash += edited.amount;
    if (edited.toAccountId === accountId) cash -= edited.toAmount ?? edited.amount;
  }
  // Money its own Add money put in stays there when the transfer turns round.
  const goes = own && (own.source === TRANSFER_SOURCE || own.type === 'sell');
  const held = mostOn(holding, dayKeyFromIsoLocal(date), goes ? own.id : null);
  return normalizeMoneyAmount(
    Math.max(0, cash + convert(held, holding.currency, account.currency, rates).value),
  );
}
