import { and, eq, inArray, isNotNull, isNull, or, sql } from 'drizzle-orm';

import { getDb, getSQLite } from '~/lib/db/client';
import { getActiveLedgerId } from '~/lib/db/ledgerScope';
import { albumTransactionsTable, transactionSplitsTable, transactionsTable } from '~/lib/db/schema';
import type { TransactionSplit } from '~/types';
import { normalizeMoneyAmount } from '~/utils/formatters';
import { newId, nowIso } from '~/utils/id';

import { toTransactionSplit } from './mappers';

export interface CreateTransactionSplitInput {
  transactionId: string;
  personName?: string | null;
  amount: number;
  isSelf?: boolean;
  paybackAccountId?: string | null;
  sortOrder?: number;
  paidAt?: string | null;
  paidTransactionId?: string | null;
  /** A part payment: the share's first row it was paid out of. */
  partOfSplitId?: string | null;
  /** This friend paid the bill (see `TransactionSplit.isPayer`). */
  isPayer?: boolean;
  /** A friend's share of a bill another friend paid. */
  shareAmount?: number | null;
  /** The Cloud Sync account this person is (see `TransactionSplit.memberId`). */
  memberId?: string | null;
  /** The member of a shared album's group this share is with. */
  albumMemberId?: string | null;
}

export interface UpdateTransactionSplitInput {
  personName?: string | null;
  amount?: number;
  paybackAccountId?: string | null;
  sortOrder?: number;
  paidAt?: string | null;
  paidTransactionId?: string | null;
  partOfSplitId?: string | null;
  isPayer?: boolean;
  shareAmount?: number | null;
  memberId?: string | null;
  albumMemberId?: string | null;
  settlementId?: string | null;
}

class TransactionSplitsRepository {
  findById(id: string): TransactionSplit | null {
    const db = getDb();
    const row = db
      .select()
      .from(transactionSplitsTable)
      .where(and(eq(transactionSplitsTable.id, id), isNull(transactionSplitsTable.deletedAt)))
      .get();
    return row ? toTransactionSplit(row) : null;
  }

  listByTransactionId(transactionId: string): TransactionSplit[] {
    const db = getDb();
    return db
      .select()
      .from(transactionSplitsTable)
      .where(
        and(
          eq(transactionSplitsTable.transactionId, transactionId),
          isNull(transactionSplitsTable.deletedAt),
        ),
      )
      .all()
      .map(toTransactionSplit)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }

  listByTransactionIds(transactionIds: string[]): Map<string, TransactionSplit[]> {
    const grouped = new Map<string, TransactionSplit[]>();
    if (transactionIds.length === 0) return grouped;
    const db = getDb();
    const rows = db
      .select()
      .from(transactionSplitsTable)
      .where(
        and(
          inArray(transactionSplitsTable.transactionId, transactionIds),
          isNull(transactionSplitsTable.deletedAt),
        ),
      )
      .all()
      .map(toTransactionSplit);
    for (const split of rows) {
      const existing = grouped.get(split.transactionId);
      if (existing) {
        existing.push(split);
      } else {
        grouped.set(split.transactionId, [split]);
      }
    }
    for (const list of grouped.values()) {
      list.sort((a, b) => a.sortOrder - b.sortOrder);
    }
    return grouped;
  }

  /** Every live split of the open ledger's transactions. */
  listAllActive(): TransactionSplit[] {
    const db = getDb();
    return db
      .select()
      .from(transactionSplitsTable)
      .where(
        and(
          isNull(transactionSplitsTable.deletedAt),
          // A primary-key probe per split (splits are few), not a scan of
          // every transaction to build an IN set.
          sql`exists (select 1 from transactions t where t.id = ${transactionSplitsTable.transactionId} and t.ledger_id = ${getActiveLedgerId()})`,
        ),
      )
      .all()
      .map(toTransactionSplit);
  }

  // All active splits grouped by transaction id. Used when attaching splits to a
  // large transaction set (e.g. the full-table load at startup) where a
  // WHERE transaction_id IN (…thousands of ids…) clause is far slower to prepare
  // than scanning the sparse splits table once.
  listAllActiveGrouped(): Map<string, TransactionSplit[]> {
    const grouped = new Map<string, TransactionSplit[]>();
    for (const split of this.listAllActive()) {
      const existing = grouped.get(split.transactionId);
      if (existing) {
        existing.push(split);
      } else {
        grouped.set(split.transactionId, [split]);
      }
    }
    for (const list of grouped.values()) {
      list.sort((a, b) => a.sortOrder - b.sortOrder);
    }
    return grouped;
  }

  findByPaidTransactionId(paidTransactionId: string): TransactionSplit | null {
    const db = getDb();
    const row = db
      .select()
      .from(transactionSplitsTable)
      .where(
        and(
          eq(transactionSplitsTable.paidTransactionId, paidTransactionId),
          isNull(transactionSplitsTable.deletedAt),
        ),
      )
      .get();
    return row ? toTransactionSplit(row) : null;
  }

  create(input: CreateTransactionSplitInput): TransactionSplit {
    const id = newId();
    return this.createWithId(id, input);
  }

  createWithId(id: string, input: CreateTransactionSplitInput): TransactionSplit {
    const db = getDb();
    const now = nowIso();
    const row = {
      id,
      transactionId: input.transactionId,
      personName: input.personName ?? null,
      amount: normalizeMoneyAmount(input.amount),
      isSelf: !!input.isSelf,
      paybackAccountId: input.paybackAccountId ?? null,
      paidAt: input.paidAt ?? null,
      paidTransactionId: input.paidTransactionId ?? null,
      partOfSplitId: input.partOfSplitId ?? null,
      // Null, not false, on a bill the user paid: the row is then exactly what
      // an app version from before these columns writes.
      isPayer: input.isPayer ? true : null,
      shareAmount: input.shareAmount == null ? null : normalizeMoneyAmount(input.shareAmount),
      memberId: input.memberId ?? null,
      albumMemberId: input.albumMemberId ?? null,
      settlementId: null,
      sortOrder: input.sortOrder ?? 0,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    };
    db.insert(transactionSplitsTable).values(row).run();
    return toTransactionSplit(row);
  }

  createMany(inputs: CreateTransactionSplitInput[]): TransactionSplit[] {
    if (inputs.length === 0) return [];
    const sqlite = getSQLite();
    sqlite.execSync('BEGIN');
    try {
      const created = inputs.map((input) => this.create(input));
      sqlite.execSync('COMMIT');
      return created;
    } catch (error) {
      sqlite.execSync('ROLLBACK');
      throw error;
    }
  }

  update(id: string, updates: UpdateTransactionSplitInput): void {
    const db = getDb();
    const set: Partial<typeof transactionSplitsTable.$inferInsert> = { updatedAt: nowIso() };
    if (updates.personName !== undefined) set.personName = updates.personName;
    if (updates.amount !== undefined) set.amount = normalizeMoneyAmount(updates.amount);
    if (updates.paybackAccountId !== undefined) set.paybackAccountId = updates.paybackAccountId;
    if (updates.sortOrder !== undefined) set.sortOrder = updates.sortOrder;
    if (updates.paidAt !== undefined) set.paidAt = updates.paidAt;
    if (updates.paidTransactionId !== undefined) set.paidTransactionId = updates.paidTransactionId;
    if (updates.partOfSplitId !== undefined) set.partOfSplitId = updates.partOfSplitId;
    if (updates.isPayer !== undefined) set.isPayer = updates.isPayer ? true : null;
    if (updates.memberId !== undefined) set.memberId = updates.memberId;
    if (updates.albumMemberId !== undefined) set.albumMemberId = updates.albumMemberId;
    if (updates.settlementId !== undefined) set.settlementId = updates.settlementId;
    if (updates.shareAmount !== undefined) {
      set.shareAmount =
        updates.shareAmount === null ? null : normalizeMoneyAmount(updates.shareAmount);
    }
    db.update(transactionSplitsTable)
      .set(set)
      .where(and(eq(transactionSplitsTable.id, id), isNull(transactionSplitsTable.deletedAt)))
      .run();
  }

  /**
   * Keeps existing shares and part payments under the offline album person's
   * new name. With `album`, the album's bills that name the person without
   * being linked to them (filled from a Friend group, typed by hand, or added
   * to the album later) are linked and renamed too, so one friend never shows
   * up under two names.
   */
  renameAlbumShares(
    albumMemberId: string,
    personName: string,
    album?: { albumId: string; previousName: string },
  ): void {
    const db = getDb();
    if (album) {
      const albumEntries = db
        .select({ id: albumTransactionsTable.transactionId })
        .from(albumTransactionsTable)
        .where(
          and(
            eq(albumTransactionsTable.albumId, album.albumId),
            isNull(albumTransactionsTable.deletedAt),
          ),
        );
      // Compared in JS: SQLite's lower() only folds ASCII letters.
      const key = album.previousName.trim().toLowerCase();
      const unlinked = db
        .select({ id: transactionSplitsTable.id, personName: transactionSplitsTable.personName })
        .from(transactionSplitsTable)
        .where(
          and(
            inArray(transactionSplitsTable.transactionId, albumEntries),
            isNull(transactionSplitsTable.deletedAt),
            isNull(transactionSplitsTable.albumMemberId),
            isNull(transactionSplitsTable.partOfSplitId),
            eq(transactionSplitsTable.isSelf, false),
          ),
        )
        .all()
        .filter((row) => key && row.personName?.trim().toLowerCase() === key)
        .map((row) => row.id);
      if (unlinked.length > 0) {
        db.update(transactionSplitsTable)
          .set({ albumMemberId, updatedAt: nowIso() })
          .where(inArray(transactionSplitsTable.id, unlinked))
          .run();
      }
    }
    const belongsToPerson = eq(transactionSplitsTable.albumMemberId, albumMemberId);
    const shares = db
      .select({ id: transactionSplitsTable.id })
      .from(transactionSplitsTable)
      .where(belongsToPerson);
    const entries = db
      .select({ id: transactionsTable.id })
      .from(transactionsTable)
      .where(
        and(
          eq(transactionsTable.ledgerId, getActiveLedgerId()),
          isNull(transactionsTable.albumGroupId),
        ),
      );
    db.update(transactionSplitsTable)
      .set({ personName, updatedAt: nowIso() })
      .where(
        and(
          inArray(transactionSplitsTable.transactionId, entries),
          isNull(transactionSplitsTable.deletedAt),
          sql`${transactionSplitsTable.personName} IS NOT ${personName}`,
          or(belongsToPerson, inArray(transactionSplitsTable.partOfSplitId, shares)),
        ),
      )
      .run();
  }

  /**
   * Gives a share's paid part payments the name its first row now has. A part
   * that is owed again (its payment undone while the first row is paid) is
   * the share's editable row, so it keeps the name it was given.
   */
  renameShareParts(splitId: string, personName: string | null): void {
    const db = getDb();
    db.update(transactionSplitsTable)
      .set({ personName, updatedAt: nowIso() })
      .where(
        and(
          eq(transactionSplitsTable.partOfSplitId, splitId),
          isNull(transactionSplitsTable.deletedAt),
          isNotNull(transactionSplitsTable.paidAt),
          sql`${transactionSplitsTable.personName} IS NOT ${personName}`,
        ),
      )
      .run();
  }

  markPaid(id: string, paidTransactionId: string, paidAt: string): void {
    this.update(id, { paidAt, paidTransactionId });
  }

  markUnpaid(id: string): void {
    this.update(id, { paidAt: null, paidTransactionId: null });
  }

  softDelete(id: string): void {
    const db = getDb();
    const now = nowIso();
    db.update(transactionSplitsTable)
      .set({ deletedAt: now, updatedAt: now })
      .where(and(eq(transactionSplitsTable.id, id), isNull(transactionSplitsTable.deletedAt)))
      .run();
  }

  softDeleteByTransactionId(transactionId: string): void {
    const db = getDb();
    const now = nowIso();
    db.update(transactionSplitsTable)
      .set({ deletedAt: now, updatedAt: now })
      .where(
        and(
          eq(transactionSplitsTable.transactionId, transactionId),
          isNull(transactionSplitsTable.deletedAt),
        ),
      )
      .run();
  }

  softDeleteByTransactionIds(transactionIds: string[]): void {
    if (transactionIds.length === 0) return;
    const db = getDb();
    const now = nowIso();
    db.update(transactionSplitsTable)
      .set({ deletedAt: now, updatedAt: now })
      .where(
        and(
          inArray(transactionSplitsTable.transactionId, transactionIds),
          isNull(transactionSplitsTable.deletedAt),
        ),
      )
      .run();
  }
}

export const transactionSplitsRepository = new TransactionSplitsRepository();
