import { and, eq, inArray, isNull, sql } from 'drizzle-orm';

import { MARKET_SOURCE } from '~/features/investments/lib/autoPrice';
import { INTEREST_SOURCE, type InterestTerms } from '~/features/investments/lib/interest';
import {
  earnsInterest,
  interestLeft,
  onlyCarries,
  rateOn,
  withInterest,
} from '~/features/investments/lib/interestLines';
import {
  groupEntriesByHolding,
  leavingWith,
  shortLines,
  sortInvestmentEntries,
} from '~/features/investments/lib/investmentMath';
import { getDb, getSQLite } from '~/lib/db/client';
import { getActiveLedgerId, inActiveLedger } from '~/lib/db/ledgerScope';
import { investmentEntriesTable, investmentHoldingsTable } from '~/lib/db/schema';
import { I18n } from '~/lib/i18n';
import {
  INVESTMENT_ENTRY_TYPES,
  type InvestmentContribution,
  type InvestmentEntry,
  type InvestmentHolding,
} from '~/types';
import {
  dateKeepingTimeOfDay,
  dayKeyFromDateLocal,
  normalizeMoneyAmount,
} from '~/utils/formatters';
import { newId, nowIso } from '~/utils/id';

import { toInvestmentEntry, toInvestmentHolding } from './mappers';
import { dropTransferLines, forgetLostTradeTransfers, TRANSFER_SOURCE } from './tradeTransfers';
import { type CreateTransactionInput, transactionsRepository } from './transactionsRepository';

export type InvestmentHoldingInput = Pick<
  InvestmentHolding,
  | 'accountId'
  | 'kind'
  | 'name'
  | 'symbol'
  | 'logoId'
  | 'unit'
  | 'currency'
  | 'assetId'
  | 'priceSource'
> &
  Partial<Pick<InvestmentHolding, 'interest'>>;

/** The columns of a holding's input: its interest is spread over several. */
function holdingColumns<T extends Partial<InvestmentHoldingInput>>({ interest, ...columns }: T) {
  if (interest === undefined) return columns;
  return {
    ...columns,
    interestEvery: interest?.every ?? null,
    interestEffective: interest?.effective ?? false,
    interestTax: interest?.tax || null,
    interestPaidOut: interest?.paidOut ?? false,
    interestStartDate: interest?.startDate ?? null,
    interestMaturesOn: interest?.maturesOn ?? null,
    interestRenews: interest?.renews ?? false,
  };
}

/**
 * A buy or a sale, with the transfer that moves its money when another account
 * pays or is paid; or units brought from another account, which move none.
 */
export interface InvestmentTradeInput {
  type: 'buy' | 'sell' | 'move';
  date: string;
  quantity: number;
  price: number;
  fee: number;
  cashAmount: number | null;
  transfer: CreateTransactionInput | null;
  moveId?: string;
  moveIncome?: number;
}

/** What is owned of a new holding, and what it is worth now when that is not what it cost. */
export interface InvestmentOpening {
  trade: InvestmentTradeInput;
  price: number | null;
  priceDate: string;
  /** The yearly rate it earns from the day it was bought, in percent. */
  rate?: number | null;
  /** When it is recorded, for one line of a move: the other is stamped the same. */
  recordedAt?: string;
}

/** Money a holding paid out, with the income entry it is when an account received it. */
interface InvestmentPayoutInput {
  date: string;
  amount: number;
  /** It stayed in the holding, which is worth that much more. */
  keptIn?: boolean;
  /** Stands in for now in the order of its day. */
  recordedAt?: string;
  /** It is what the bank paid in place of interest worked out for that day. */
  standsIn?: boolean;
  income: CreateTransactionInput | null;
  /** The purchase it was put back into at once. */
  reinvest: InvestmentTradeInput | null;
}

/** The yearly rate a holding earns from a day on, in percent. */
interface RateInput {
  date: string;
  rate: number;
}

/** What one unit of a holding was worth on a day. */
export interface InvestmentPriceInput {
  holdingId: string;
  price: number;
  date: string;
}

/** A change to money in an investment that it cannot take; the message says why. */
export class InvestmentRefusedError extends Error {}

class InvestmentsRepository {
  /** The open ledger's live holdings. */
  listHoldings(): InvestmentHolding[] {
    return getDb()
      .select()
      .from(investmentHoldingsTable)
      .where(
        and(isNull(investmentHoldingsTable.deletedAt), inActiveLedger(investmentHoldingsTable)),
      )
      .orderBy(investmentHoldingsTable.sortOrder, investmentHoldingsTable.createdAt)
      .all()
      .map(toInvestmentHolding);
  }

  /** The live entries of `holdings`. */
  listEntries(holdings: InvestmentHolding[] = this.listHoldings()): InvestmentEntry[] {
    if (holdings.length === 0) return [];
    return getDb()
      .select()
      .from(investmentEntriesTable)
      .where(
        and(
          isNull(investmentEntriesTable.deletedAt),
          inArray(
            investmentEntriesTable.holdingId,
            holdings.map((holding) => holding.id),
          ),
          // A kind of line from a newer app is left alone: read as any other, it
          // would be a wrong price or a wrong sale.
          inArray(investmentEntriesTable.type, [...INVESTMENT_ENTRY_TYPES]),
        ),
      )
      .all()
      .map(toInvestmentEntry);
  }

  /** Adds a holding to an account. */
  createHolding(input: InvestmentHoldingInput, opening: InvestmentOpening): string {
    let id = '';
    getSQLite().withTransactionSync(() => {
      id = this.insertHolding(input, false, opening);
    });
    return id;
  }

  /** Changes a holding, with the prices it keeps (`keep`) when it stops following the market. */
  updateHolding(
    id: string,
    input: Partial<Omit<InvestmentHoldingInput, 'accountId'>>,
    keep: readonly { date: string; price: number }[] = [],
  ) {
    getSQLite().withTransactionSync(() => {
      const now = nowIso();
      getDb()
        .update(investmentHoldingsTable)
        .set({ ...holdingColumns(input), updatedAt: now })
        .where(and(eq(investmentHoldingsTable.id, id), isNull(investmentHoldingsTable.deletedAt)))
        .run();
      if (keep.length === 0) return;
      const kept = this.entriesOf(id).filter((entry) => entry.source === MARKET_SOURCE);
      for (const { date, price } of keep) {
        // Switched off and on again in a day, there is still one of it.
        const same = kept.find((entry) => entry.date === date);
        if (same) this.updateEntry(same.id, { price, createdAt: now }, now);
        else this.insertEntry(id, { type: 'price', date, price, source: MARKET_SOURCE }, now);
      }
      this.settleMoves([id], now);
    });
  }

  /**
   * Sets what is put into a holding by itself, or stops it (null). `left` is the
   * one that went elsewhere, and the move it went with: undone, it comes back.
   */
  setContribution(
    id: string,
    contribution: InvestmentContribution | null,
    left?: { id: string; moveId: string },
  ) {
    getDb()
      .update(investmentHoldingsTable)
      .set({
        repeatId: contribution?.id ?? left?.id ?? null,
        repeatMoveId: left?.moveId ?? null,
        repeatAmount: contribution?.amount ?? null,
        repeatAccountId: contribution?.moneyAccountId ?? null,
        repeatPattern: contribution?.pattern ?? null,
        repeatInterval: contribution?.interval ?? null,
        repeatAnchorDay: contribution?.anchorDay ?? null,
        repeatStartDate: contribution?.startDate ?? null,
        updatedAt: nowIso(),
      })
      .where(and(eq(investmentHoldingsTable.id, id), isNull(investmentHoldingsTable.deletedAt)))
      .run();
  }

  /** Stops what an account pays into holdings by itself, when it is deleted. */
  stopContributionsFrom(accountId: string) {
    for (const holding of this.listHoldings()) {
      if (holding.contribution?.moneyAccountId === accountId) {
        this.setContribution(holding.id, null);
      }
    }
  }

  /** Removes a holding as if it had never been bought: its history and the transfers that paid for it go too. */
  deleteHolding(id: string) {
    this.write(() => {
      const now = nowIso();
      forgetLostTradeTransfers(now);
      const moneyIds = this.entriesOf(id).flatMap(({ transactionId }) => transactionId ?? []);
      const linked = moneyIds.flatMap((moneyId) => this.holdingsOf(moneyId));
      transactionsRepository.softDeleteMany(moneyIds);
      this.retireHolding(id, now);
      this.settleMoves([...new Set(linked)], now);
    });
  }

  /** Records a buy or a sale, or rewrites one (`entryId`), with the transfer that goes with it. */
  saveTrade(
    holdingId: string,
    trade: InvestmentTradeInput,
    entryId?: string,
    /** What has to follow it, saved with it or not at all. */
    follow?: () => void,
  ) {
    this.write(() => {
      const now = nowIso();
      const current = entryId ? this.getEntry(entryId) : null;
      if (!current) {
        this.insertTrade(holdingId, trade, now);
        this.settleMoves([holdingId], now);
        return;
      }
      const { transfer, ...columns } = trade;
      let transactionId: string | null = null;
      const linked = current.transactionId
        ? transactionsRepository.getById(current.transactionId)
        : null;
      // Between two investments, what the other one's units cost can change too.
      const settles = [holdingId, ...this.holdingsOf(linked?.id ?? null)];
      if (
        linked &&
        transfer &&
        linked.fromAccountId === transfer.fromAccountId &&
        linked.toAccountId === transfer.toAccountId
      ) {
        // The same money moving the same way: correct it in place, so what the
        // user wrote on it (a note, tags) stays.
        transactionsRepository.update(linked.id, {
          amount: transfer.amount,
          currency: transfer.currency,
          toAmount: transfer.toAmount,
          // One the user counts as spending or income is counted at the rate it was.
          ...(linked.reportingAmount != null && linked.amount
            ? {
                reportingAmount: normalizeMoneyAmount(
                  (linked.reportingAmount * transfer.amount) / linked.amount,
                ),
              }
            : {}),
          // The day as typed, at the time the row already has on it.
          date: dateKeepingTimeOfDay(trade.date, linked.date),
        });
        transactionId = linked.id;
      } else {
        // Let go of first: a line made by a transfer would be deleted with it.
        if (linked) {
          this.updateEntry(current.id, { transactionId: null }, now);
          transactionsRepository.softDelete(linked.id);
        }
        if (transfer) transactionId = transactionsRepository.create(transfer);
      }
      const { source } = current;
      getDb()
        .update(investmentEntriesTable)
        .set({
          ...columns,
          transactionId,
          // With no transfer left it is a line of the investment's own.
          source: source === TRANSFER_SOURCE && !transactionId ? 'manual' : source,
          updatedAt: now,
        })
        .where(eq(investmentEntriesTable.id, current.id))
        .run();
      this.settleMoves(settles, now);
      follow?.();
    });
  }

  /** Records money paid out, or corrects a line of it (`entryId`), with its income entry. */
  savePayout(holdingId: string, payout: InvestmentPayoutInput, entryId?: string) {
    this.write(() => {
      const now = nowIso();
      const { date, amount, keptIn, recordedAt, standsIn, income, reinvest } = payout;
      const current = entryId ? this.getEntry(entryId) : null;
      const linked = current?.transactionId
        ? transactionsRepository.getById(current.transactionId)
        : null;
      let transactionId: string | null = null;
      if (linked && income) {
        // Corrected in place, so what the user wrote on it stays.
        const { note: _note, ...money } = income;
        transactionsRepository.update(linked.id, {
          ...money,
          date: dateKeepingTimeOfDay(date, linked.date),
        });
        transactionId = linked.id;
      } else {
        if (linked) transactionsRepository.softDelete(linked.id);
        if (income) transactionId = transactionsRepository.create(income);
      }
      const columns = {
        type: 'dividend' as const,
        date,
        quantity: keptIn ? amount : 0,
        price: amount,
        transactionId,
        ...(recordedAt ? { createdAt: recordedAt } : {}),
        ...(standsIn ? { source: INTEREST_SOURCE } : {}),
      };
      if (current) this.updateEntry(current.id, columns, now);
      else this.insertEntry(holdingId, columns, now);
      if (reinvest) this.insertTrade(holdingId, reinvest, now);
      this.settleMoves([holdingId], now);
    });
  }

  /** Records every `from` units becoming `to`, or corrects a line of it (`entryId`). */
  saveSplit(
    holdingId: string,
    { date, from, to }: { date: string; from: number; to: number },
    entryId?: string,
  ) {
    getSQLite().withTransactionSync(() => {
      const now = nowIso();
      const columns = { type: 'split' as const, date, quantity: to, price: from };
      if (entryId) this.updateEntry(entryId, columns, now);
      else this.insertEntry(holdingId, columns, now);
      this.settleMoves([holdingId], now);
    });
  }

  /**
   * Sets how a holding earns interest, with its first `rate` when it has none. A
   * term moved to another day takes the rate it began with along, and a first term
   * from before any rate the earliest one.
   */
  saveInterest(id: string, interest: InterestTerms, rate: RateInput | null) {
    const from = this.listHoldings().find((holding) => holding.id === id)?.interest?.startDate;
    this.changeInterest(id, (now) => {
      getDb()
        .update(investmentHoldingsTable)
        .set({ ...holdingColumns({ interest }), updatedAt: now })
        .where(eq(investmentHoldingsTable.id, id))
        .run();
      if (rate) this.insertEntry(id, { type: 'rate', date: rate.date, price: rate.rate }, now);
      const to = interest.startDate;
      if (!to || from === to) return;
      const rates = sortInvestmentEntries(this.ratesOf(id));
      const [first] = rates;
      const began = from
        ? rates.find((entry) => entry.date === from && !entry.moveId)
        : first && !first.moveId && first.date > to
          ? first
          : undefined;
      // One recorded for the new day already is the one from then on.
      const taken = rates.some((entry) => entry.date === to && !entry.moveId);
      if (began) this.updateEntry(began.id, taken ? { deletedAt: now } : { date: to }, now);
    });
  }

  /**
   * Records the yearly rate it earns from a day on, or corrects a line of it
   * (`entryId`). A day has one. The line that came with a move has the interest
   * that moved (`quantity`), so it stays, and on its day.
   */
  saveRate(id: string, { date, rate }: RateInput, entryId?: string) {
    this.changeInterest(id, (now) => {
      const rates = this.ratesOf(id);
      const current = rates.find((entry) => entry.id === entryId);
      if (current?.moveId && !onlyCarries(current, rates)) {
        this.updateEntry(current.id, { price: rate }, now);
        return;
      }
      const own = current?.moveId ? undefined : current;
      const there = rates.find((entry) => !entry.moveId && entry.date === date && entry !== own);
      if (there) {
        this.updateEntry(there.id, { price: rate }, now);
        if (own) this.updateEntry(own.id, { deletedAt: now }, now);
      } else if (own) this.updateEntry(own.id, { date, price: rate }, now);
      else this.insertEntry(id, { type: 'rate', date, price: rate }, now);
    });
  }

  private ratesOf(holdingId: string) {
    return this.entriesOf(holdingId).filter((entry) => entry.type === 'rate');
  }

  /** Changes what a holding earns, and what moved from it with that. */
  private changeInterest(id: string, change: (now: string) => void) {
    this.write(() => {
      const now = nowIso();
      change(now);
      this.settleMoves([id], now);
    });
  }

  /** A transaction that leaves no sale or move short (`refuseShortfalls`). */
  private write(change: () => void) {
    getSQLite().withTransactionSync(() => this.refuseShortfalls(change));
  }

  /**
   * Makes a change, in a transaction the caller has open, and refuses it when a
   * sale or a move of any holding is short after it that was not before. A form
   * cannot see all a change reaches: it only checks the holding it is about.
   */
  refuseShortfalls(change: () => void) {
    const short = (): string[] => {
      const holdings = this.listHoldings();
      const today = dayKeyFromDateLocal(new Date());
      const byHolding = groupEntriesByHolding(
        withInterest(holdings, this.listEntries(holdings), today),
      );
      return holdings.flatMap((holding) =>
        shortLines(holding, byHolding.get(holding.id) ?? []).map(({ id }) => id),
      );
    };
    const before = short();
    change();
    if (short().some((id) => !before.includes(id))) {
      throw new InvestmentRefusedError(I18n.t('investments.move_used'));
    }
  }

  /** A holding's history with the interest it earned by itself, as every page shows it. */
  historyOf(holding: InvestmentHolding, entries = this.listEntries([holding])): InvestmentEntry[] {
    return withInterest([holding], entries, dayKeyFromDateLocal(new Date()));
  }

  /**
   * Puts right what two phones changed apart, once a sync has brought all of it
   * (Cloud Sync keeps the rows of both): a purchase whose transfer was deleted on
   * one is not paid for from anywhere, what was added to an investment deleted on
   * the other goes with it, and units that moved in the open ledger cost what was
   * corrected where they came from.
   */
  reconcile() {
    getSQLite().withTransactionSync(() => {
      const now = nowIso();
      dropTransferLines(now);
      forgetLostTradeTransfers(now);
      const stranded = getSQLite().getAllSync<{ id: string; money: string | null }>(
        // Only money of the same ledger is the entry's to take along.
        `SELECT entry.id, tx.id AS money FROM investment_entries AS entry
         JOIN investment_holdings AS holding ON holding.id = entry.holding_id
         LEFT JOIN transactions AS tx
           ON tx.id = entry.transaction_id AND tx.ledger_id = holding.ledger_id
         WHERE entry.deleted_at IS NULL AND holding.deleted_at IS NOT NULL`,
      );
      transactionsRepository.softDeleteMany(stranded.flatMap(({ money }) => money ?? []));
      for (const { id } of stranded) this.updateEntry(id, { deletedAt: now }, now);
      this.settleMoves(
        this.listEntries().flatMap(({ type, quantity, holdingId }) =>
          type === 'move' && quantity < 0 ? [holdingId] : [],
        ),
        now,
      );
    });
  }

  /** What one move wrote in the open ledger: units leaving, units arriving, and the price that came along. */
  moveLines(moveId: string): InvestmentEntry[] {
    // A copy of the ledger has the same lines, so only this one's are looked at.
    return this.listEntries().filter((entry) => entry.moveId === moveId);
  }

  /**
   * Keeps what moved units cost true to the history they left (each of `holdingIds`'):
   * correcting a purchase corrects it wherever its units went since, and so
   * does a dividend for what they had paid out. What moved into one of them is
   * looked at too: its line can have arrived from another phone since its cost
   * was corrected here. A move on a day yet to come here, from a phone further
   * east, waits for it: its interest is not all there. In a transaction the caller has open.
   */
  settleMoves(holdingIds: readonly string[], now: string) {
    const entries = this.listEntries();
    const moves = entries.filter((entry) => entry.type === 'move' && entry.moveId);
    if (moves.length === 0) return;
    const today = dayKeyFromDateLocal(new Date());
    const holdings = new Map(this.listHoldings().map((holding) => [holding.id, holding]));
    const arrived = new Set(
      moves.flatMap((line) =>
        holdingIds.includes(line.holdingId) && line.quantity > 0 ? [line.moveId] : [],
      ),
    );
    const stale = new Set([
      ...holdingIds,
      ...moves.flatMap((line) => (arrived.has(line.moveId) ? [line.holdingId] : [])),
    ]);
    // One round does it unless moves of one instant feed each other. Each round
    // then settles at least one more of them; a circle would never end.
    let settled = false;
    for (let round = 0; !settled && round <= moves.length; round += 1) {
      settled = true;
      // Oldest first, so units moved on again find their cost already right.
      for (const line of sortInvestmentEntries(moves)) {
        const holding = holdings.get(line.holdingId);
        if (line.quantity >= 0 || !holding || !stale.has(holding.id)) continue;
        if (line.date > today) continue;
        const history = sortInvestmentEntries(
          this.historyOf(
            holding,
            entries.filter((entry) => entry.holdingId === holding.id),
          ),
        );
        const along = leavingWith(holding, history.slice(0, history.indexOf(line)), -line.quantity);
        if (!along) continue;
        for (const side of moves) {
          if (side.moveId !== line.moveId) continue;
          if (side.price === along.cost && (side.moveIncome ?? 0) === along.income) continue;
          side.price = along.cost;
          side.moveIncome = along.income;
          this.updateEntry(side.id, { price: along.cost, moveIncome: along.income }, now);
          stale.add(side.holdingId);
          settled = false;
        }
        // Interest not paid yet moved too, when all of it did: with the rate that came along,
        // or on a line of its own beside the rates there already.
        const quantity = interestLeft(holding, history, line);
        const carried = entries.find(
          ({ type, moveId }) => type === 'rate' && moveId === line.moveId,
        );
        if (carried ? carried.quantity === quantity : quantity === 0) continue;
        if (!carried) {
          const reached = moves.find((side) => side.moveId === line.moveId && side.quantity > 0);
          const there = reached && holdings.get(reached.holdingId);
          if (!there || !earnsInterest(there)) continue;
          const { date, moveId, createdAt } = line;
          const own = entries.filter((entry) => entry.holdingId === there.id);
          const rate = { type: 'rate' as const, date, price: rateOn(own, date), quantity, moveId };
          // Named after the move, so two phones that both add it write the same row.
          const id = `${moveId}:${there.id}`;
          // Deleted since, it stays so.
          if (getSQLite().getFirstSync('SELECT 1 FROM investment_entries WHERE id = ?', [id])) {
            continue;
          }
          this.insertEntry(there.id, { ...rate, id, createdAt }, now);
          // Again with it there, and for what moved on from there since.
          this.settleMoves([...holdingIds, there.id], now);
          return;
        }
        carried.quantity = quantity;
        this.updateEntry(carried.id, { quantity }, now);
        stale.add(carried.holdingId);
        settled = false;
      }
    }
  }

  /** Removes an entry, and the transfer or income that goes with it. */
  deleteEntry(id: string) {
    this.write(() => {
      const now = nowIso();
      forgetLostTradeTransfers(now);
      const entry = this.getEntry(id);
      if (!entry) return;
      const { transactionId } = entry;
      // Between two investments, the other one's line goes too.
      const linked = this.holdingsOf(transactionId);
      if (transactionId) transactionsRepository.softDelete(transactionId);
      this.updateEntry(id, { deletedAt: now }, now);
      this.settleMoves([...new Set([entry.holdingId, ...linked])], now);
    });
  }

  /**
   * Records prices typed by hand. A second one for a day corrects the first,
   * unless something was sold or moved between the two: that was measured
   * against the first, so it stays.
   */
  setPrices(prices: readonly InvestmentPriceInput[]) {
    this.write(() => {
      for (const input of prices) {
        const now = nowIso();
        const typed = this.lastWordOn(input.holdingId, input.date);
        // Re-stamped as recorded now, and the user's own even if a move brought it.
        if (typed)
          this.updateEntry(typed, { price: input.price, moveId: null, createdAt: now }, now);
        else this.insertPrice(input, now);
        this.settleMoves([input.holdingId], now);
      }
    });
  }

  /**
   * Corrects a price where it stands, so it stays before anything recorded
   * after it that day. Moved to another day, it is the last word on that one,
   * and takes the place of a price that was.
   */
  correctPrice(entryId: string, price: number, date: string) {
    this.write(() => {
      const entry = this.getEntry(entryId);
      if (entry?.type !== 'price') return;
      const now = nowIso();
      const moved = entry.date !== date;
      const typed = moved ? this.lastWordOn(entry.holdingId, date) : null;
      if (typed) this.updateEntry(typed, { deletedAt: now }, now);
      this.updateEntry(
        entryId,
        { price, date, moveId: null, ...(moved ? { createdAt: now } : {}) },
        now,
      );
      this.settleMoves([entry.holdingId], now);
    });
  }

  /** The price typed for a day that nothing was sold or moved after, if there is one. */
  private lastWordOn(holdingId: string, date: string): string | null {
    const last = sortInvestmentEntries(this.entriesOf(holdingId))
      .filter(
        ({ date: day, type, source, quantity }) =>
          day === date &&
          // A feed's own prices are no part of this, and what came in is worth itself.
          ((type === 'price' && source === 'manual') ||
            type === 'sell' ||
            (type === 'move' && quantity < 0)),
      )
      .at(-1);
    return last?.type === 'price' ? last.id : null;
  }

  /** What an account's trades did to the cash its transactions add up to. */
  cashDelta(accountId: string): number {
    const row = getSQLite().getFirstSync<{ total: number | null }>(
      `SELECT SUM(cash_amount) AS total FROM investment_entries
       WHERE deleted_at IS NULL AND type IN ('buy', 'sell') AND holding_id IN (
         SELECT id FROM investment_holdings WHERE account_id = ? AND deleted_at IS NULL
       )`,
      [accountId],
    );
    return row?.total ?? 0;
  }

  /** Takes a holding and its lines away, in a transaction the caller has open. */
  retireHolding(id: string, now: string) {
    const sqlite = getSQLite();
    for (const [table, column] of [
      ['investment_entries', 'holding_id'],
      ['investment_holdings', 'id'],
    ]) {
      sqlite.runSync(
        `UPDATE ${table} SET deleted_at = ?, updated_at = ? WHERE ${column} = ? AND deleted_at IS NULL`,
        [now, now, id],
      );
    }
  }

  /** Retires what an account owned, when the account itself is deleted. */
  softDeleteByAccountId(accountId: string) {
    const now = nowIso();
    const sqlite = getSQLite();
    forgetLostTradeTransfers(now);
    // A dividend paid to a bank names this account nowhere, so it goes here.
    const linked = sqlite.getAllSync<{ id: string }>(
      `SELECT transaction_id AS id FROM investment_entries
       WHERE deleted_at IS NULL AND transaction_id IS NOT NULL
         AND holding_id IN (SELECT id FROM investment_holdings WHERE account_id = ?)`,
      [accountId],
    );
    sqlite.runSync(
      `UPDATE investment_entries SET deleted_at = ?, updated_at = ?
       WHERE deleted_at IS NULL
         AND holding_id IN (SELECT id FROM investment_holdings WHERE account_id = ?)`,
      [now, now, accountId],
    );
    sqlite.runSync(
      `UPDATE investment_holdings SET deleted_at = ?, updated_at = ?
       WHERE deleted_at IS NULL AND account_id = ?`,
      [now, now, accountId],
    );
    transactionsRepository.softDeleteMany(linked.map(({ id }) => id));
  }

  /** The account changed currency: what trades did to its cash moves with it. Prices keep their own. */
  redenominateAccount(accountId: string, rate: number) {
    getSQLite().runSync(
      `UPDATE investment_entries SET cash_amount = cash_amount * ?, updated_at = ?
       WHERE deleted_at IS NULL AND cash_amount IS NOT NULL
         AND holding_id IN (SELECT id FROM investment_holdings WHERE account_id = ?)`,
      [rate, nowIso(), accountId],
    );
  }

  /** Erases the open ledger's holdings for good, when an import replaces its accounts. */
  purgeOpenLedger() {
    const sqlite = getSQLite();
    const ledgerId = getActiveLedgerId();
    // Entries first, while their holdings still say which ledger they are in.
    sqlite.runSync(
      `DELETE FROM investment_entries
       WHERE holding_id IN (SELECT id FROM investment_holdings WHERE ledger_id = ?)`,
      [ledgerId],
    );
    sqlite.runSync('DELETE FROM investment_holdings WHERE ledger_id = ?', [ledgerId]);
  }

  /**
   * The open ledger's transactions are gone, and with them the money its trades
   * moved: what is owned stays, no longer paid for from any account. Left as
   * they were, purchases would go on taking cash that never arrived.
   */
  forgetTradeMoney() {
    getSQLite().runSync(
      `UPDATE investment_entries SET cash_amount = NULL, transaction_id = NULL,
       -- As in tradeTransfers.ts: money that had an entry went out.
       quantity = CASE WHEN type = 'dividend' THEN 0 ELSE quantity END, updated_at = ?
       WHERE (cash_amount IS NOT NULL OR transaction_id IS NOT NULL)
         AND holding_id IN (SELECT id FROM investment_holdings WHERE ledger_id = ?)`,
      [nowIso(), getActiveLedgerId()],
    );
  }

  /** The holdings with a line this transaction moved money for. */
  private holdingsOf(transactionId: string | null): string[] {
    if (!transactionId) return [];
    return this.listEntries().flatMap((line) =>
      line.transactionId === transactionId ? [line.holdingId] : [],
    );
  }

  private entriesOf(holdingId: string): InvestmentEntry[] {
    return this.listEntries().filter((entry) => entry.holdingId === holdingId);
  }

  private getEntry(id: string): InvestmentEntry | null {
    const row = getDb()
      .select()
      .from(investmentEntriesTable)
      .where(and(eq(investmentEntriesTable.id, id), isNull(investmentEntriesTable.deletedAt)))
      .get();
    return row ? toInvestmentEntry(row) : null;
  }

  /** `createHolding`, inside a transaction the caller has open. */
  insertHolding(input: InvestmentHoldingInput, solo: boolean, opening: InvestmentOpening): string {
    const db = getDb();
    const id = newId();
    const now = opening.recordedAt ?? nowIso();
    const last = db
      .select({ max: sql<number>`coalesce(max(${investmentHoldingsTable.sortOrder}), -1)` })
      .from(investmentHoldingsTable)
      .where(eq(investmentHoldingsTable.accountId, input.accountId))
      .get();
    db.insert(investmentHoldingsTable)
      .values({
        ...holdingColumns(input),
        id,
        ledgerId: getActiveLedgerId(),
        solo,
        sortOrder: (last?.max ?? -1) + 1,
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
      })
      .run();
    this.insertTrade(id, opening.trade, now);
    if (opening.rate != null) {
      this.insertEntry(id, { type: 'rate', date: opening.trade.date, price: opening.rate }, now);
    }
    if (opening.price !== null) {
      const { moveId } = opening.trade;
      const price = { type: 'price' as const, date: opening.priceDate, price: opening.price };
      this.insertEntry(id, { ...price, moveId: moveId ?? null }, now);
    }
    return id;
  }

  private insertTrade(holdingId: string, trade: InvestmentTradeInput, now: string) {
    const { transfer, ...columns } = trade;
    const transactionId = transfer ? transactionsRepository.create(transfer) : null;
    this.insertEntry(holdingId, { ...columns, transactionId }, now);
  }

  private insertPrice({ holdingId, date, price }: InvestmentPriceInput, now: string) {
    this.insertEntry(holdingId, { type: 'price', date, price }, now);
  }

  /** One line of a holding's history, in a transaction the caller has open if it writes more. */
  insertEntry(
    holdingId: string,
    columns: Pick<InvestmentEntry, 'type' | 'date' | 'price'> &
      Partial<
        Pick<
          InvestmentEntry,
          | 'id'
          | 'createdAt'
          | 'quantity'
          | 'fee'
          | 'cashAmount'
          | 'transactionId'
          | 'moveId'
          | 'moveIncome'
          | 'source'
        >
      >,
    now: string,
  ) {
    getDb()
      .insert(investmentEntriesTable)
      .values({
        quantity: 0,
        fee: 0,
        cashAmount: null,
        transactionId: null,
        moveId: null,
        moveIncome: null,
        source: 'manual',
        id: newId(),
        createdAt: now,
        ...columns,
        holdingId,
        updatedAt: now,
        deletedAt: null,
      })
      .run();
  }

  /** Rewrites a line, in a transaction the caller has open if it writes more. */
  updateEntry(id: string, columns: Partial<InvestmentEntry>, now: string) {
    getDb()
      .update(investmentEntriesTable)
      .set({ ...columns, updatedAt: now })
      .where(eq(investmentEntriesTable.id, id))
      .run();
  }
}

export const investmentsRepository = new InvestmentsRepository();
