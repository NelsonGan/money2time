import { and, eq, inArray, isNull, sql } from 'drizzle-orm';

import { getDb, getSQLite } from '~/lib/db/client';
import { getActiveLedgerId, inActiveLedger } from '~/lib/db/ledgerScope';
import { investmentEntriesTable, investmentHoldingsTable } from '~/lib/db/schema';
import type { InvestmentEntry, InvestmentHolding } from '~/types';
import { dateKeepingTimeOfDay } from '~/utils/formatters';
import { newId, nowIso } from '~/utils/id';

import { toInvestmentEntry, toInvestmentHolding } from './mappers';
import { type CreateTransactionInput, transactionsRepository } from './transactionsRepository';

export type InvestmentHoldingInput = Pick<
  InvestmentHolding,
  'accountId' | 'kind' | 'name' | 'symbol' | 'logoId' | 'unit' | 'currency'
>;

/** A buy or a sale, with the transfer that moves its money when another account pays or is paid. */
export interface InvestmentTradeInput {
  type: 'buy' | 'sell';
  date: string;
  quantity: number;
  price: number;
  fee: number;
  cashAmount: number | null;
  transfer: CreateTransactionInput | null;
}

/** What is owned of a new holding, and what it is worth now when that is not what it cost. */
export interface InvestmentOpening {
  trade: InvestmentTradeInput;
  price: number | null;
  priceDate: string;
}

/** What one unit of a holding was worth on a day. */
export interface InvestmentPriceInput {
  holdingId: string;
  price: number;
  date: string;
}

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

  updateHolding(id: string, input: Partial<Omit<InvestmentHoldingInput, 'accountId'>>) {
    getDb()
      .update(investmentHoldingsTable)
      .set({ ...input, updatedAt: nowIso() })
      .where(and(eq(investmentHoldingsTable.id, id), isNull(investmentHoldingsTable.deletedAt)))
      .run();
  }

  /** Removes a holding as if it had never been bought: its history and the transfers that paid for it go too. */
  deleteHolding(id: string) {
    getSQLite().withTransactionSync(() => {
      const db = getDb();
      const now = nowIso();
      const entries = db
        .select()
        .from(investmentEntriesTable)
        .where(
          and(eq(investmentEntriesTable.holdingId, id), isNull(investmentEntriesTable.deletedAt)),
        )
        .all();
      transactionsRepository.softDeleteMany(
        entries.flatMap((entry) => (entry.transactionId ? [entry.transactionId] : [])),
      );
      db.update(investmentEntriesTable)
        .set({ deletedAt: now, updatedAt: now })
        .where(
          and(eq(investmentEntriesTable.holdingId, id), isNull(investmentEntriesTable.deletedAt)),
        )
        .run();
      db.update(investmentHoldingsTable)
        .set({ deletedAt: now, updatedAt: now })
        .where(eq(investmentHoldingsTable.id, id))
        .run();
    });
  }

  /** Records a buy or a sale, or rewrites one (`entryId`), with the transfer that goes with it. */
  saveTrade(holdingId: string, trade: InvestmentTradeInput, entryId?: string) {
    getSQLite().withTransactionSync(() => {
      const now = nowIso();
      const current = entryId ? this.getEntry(entryId) : null;
      if (!current) {
        this.insertTrade(holdingId, trade, now);
        return;
      }
      const { transfer, ...columns } = trade;
      let transactionId: string | null = null;
      const linked = current.transactionId
        ? transactionsRepository.getById(current.transactionId)
        : null;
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
          // The day as typed, at the time the row already has on it.
          date: dateKeepingTimeOfDay(trade.date, linked.date),
        });
        transactionId = linked.id;
      } else {
        if (linked) transactionsRepository.softDelete(linked.id);
        if (transfer) transactionId = transactionsRepository.create(transfer);
      }
      getDb()
        .update(investmentEntriesTable)
        .set({ ...columns, transactionId, updatedAt: now })
        .where(eq(investmentEntriesTable.id, current.id))
        .run();
    });
  }

  /** Removes an entry, and the transfer that paid for it or was paid by it. */
  deleteEntry(id: string) {
    getSQLite().withTransactionSync(() => {
      const entry = this.getEntry(id);
      if (!entry) return;
      if (entry.transactionId) transactionsRepository.softDelete(entry.transactionId);
      const now = nowIso();
      getDb()
        .update(investmentEntriesTable)
        .set({ deletedAt: now, updatedAt: now })
        .where(eq(investmentEntriesTable.id, id))
        .run();
    });
  }

  /** Records prices typed by hand: one a day per holding, so a second one that day corrects the first. */
  setPrices(prices: readonly InvestmentPriceInput[]) {
    getSQLite().withTransactionSync(() => {
      const db = getDb();
      for (const input of prices) {
        const now = nowIso();
        const today = db
          .select({ id: investmentEntriesTable.id })
          .from(investmentEntriesTable)
          .where(
            and(
              eq(investmentEntriesTable.holdingId, input.holdingId),
              eq(investmentEntriesTable.type, 'price'),
              eq(investmentEntriesTable.source, 'manual'),
              eq(investmentEntriesTable.date, input.date),
              isNull(investmentEntriesTable.deletedAt),
            ),
          )
          .get();
        if (today) {
          // Re-stamped as recorded now: it is the last word on that day, after
          // anything traded since the first one.
          db.update(investmentEntriesTable)
            .set({ price: input.price, createdAt: now, updatedAt: now })
            .where(eq(investmentEntriesTable.id, today.id))
            .run();
        } else {
          this.insertPrice(input, now);
        }
      }
    });
  }

  /**
   * Corrects a price where it stands, so it stays before anything recorded
   * after it that day. Moved to another day, it is the last word on that one,
   * and takes the place of a price already typed for it.
   */
  correctPrice(entryId: string, price: number, date: string) {
    getSQLite().withTransactionSync(() => {
      const entry = this.getEntry(entryId);
      if (entry?.type !== 'price') return;
      const db = getDb();
      const now = nowIso();
      const moved = entry.date !== date;
      if (moved) {
        db.update(investmentEntriesTable)
          .set({ deletedAt: now, updatedAt: now })
          .where(
            and(
              eq(investmentEntriesTable.holdingId, entry.holdingId),
              eq(investmentEntriesTable.type, 'price'),
              eq(investmentEntriesTable.source, 'manual'),
              eq(investmentEntriesTable.date, date),
              isNull(investmentEntriesTable.deletedAt),
            ),
          )
          .run();
      }
      db.update(investmentEntriesTable)
        .set({ price, date, updatedAt: now, ...(moved ? { createdAt: now } : {}) })
        .where(eq(investmentEntriesTable.id, entryId))
        .run();
    });
  }

  /** What an account's trades did to the cash its transactions add up to. */
  cashDelta(accountId: string): number {
    const row = getSQLite().getFirstSync<{ total: number | null }>(
      `SELECT SUM(cash_amount) AS total FROM investment_entries
       WHERE deleted_at IS NULL AND holding_id IN (
         SELECT id FROM investment_holdings WHERE account_id = ? AND deleted_at IS NULL
       )`,
      [accountId],
    );
    return row?.total ?? 0;
  }

  /** Retires what an account owned, when the account itself is deleted. */
  softDeleteByAccountId(accountId: string) {
    const now = nowIso();
    const sqlite = getSQLite();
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
      `UPDATE investment_entries SET cash_amount = NULL, transaction_id = NULL, updated_at = ?
       WHERE cash_amount IS NOT NULL
         AND holding_id IN (SELECT id FROM investment_holdings WHERE ledger_id = ?)`,
      [nowIso(), getActiveLedgerId()],
    );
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
    const now = nowIso();
    const last = db
      .select({ max: sql<number>`coalesce(max(${investmentHoldingsTable.sortOrder}), -1)` })
      .from(investmentHoldingsTable)
      .where(eq(investmentHoldingsTable.accountId, input.accountId))
      .get();
    db.insert(investmentHoldingsTable)
      .values({
        ...input,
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
    if (opening.price !== null) {
      this.insertPrice({ holdingId: id, price: opening.price, date: opening.priceDate }, now);
    }
    return id;
  }

  private insertTrade(holdingId: string, trade: InvestmentTradeInput, now: string) {
    const { transfer, ...columns } = trade;
    getDb()
      .insert(investmentEntriesTable)
      .values({
        ...columns,
        id: newId(),
        holdingId,
        transactionId: transfer ? transactionsRepository.create(transfer) : null,
        source: 'manual',
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
      })
      .run();
  }

  private insertPrice(input: InvestmentPriceInput, now: string) {
    getDb()
      .insert(investmentEntriesTable)
      .values({
        id: newId(),
        holdingId: input.holdingId,
        type: 'price',
        date: input.date,
        quantity: 0,
        price: input.price,
        fee: 0,
        cashAmount: null,
        transactionId: null,
        source: 'manual',
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
      })
      .run();
  }
}

export const investmentsRepository = new InvestmentsRepository();
