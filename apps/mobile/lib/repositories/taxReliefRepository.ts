import { and, eq, inArray, isNull, sql } from 'drizzle-orm';

import type { TaxClaim, TaxProfile } from '~/features/taxRelief/types';
import { getDb, getSQLite } from '~/lib/db/client';
import { getActiveLedgerId, inActiveLedger } from '~/lib/db/ledgerScope';
import {
  type TaxClaimRow,
  taxClaimsTable,
  type TaxProfileRow,
  taxProfilesTable,
} from '~/lib/db/schema';
import { newId, nowIso } from '~/utils/id';
import { allReceipts, splitReceipts } from '~/utils/receiptList';

/** A JSON object column, or `{}` for anything that is not one. */
function parseObject(raw: string | null | undefined): Record<string, unknown> {
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}

export function toTaxProfile(row: TaxProfileRow): TaxProfile {
  return {
    id: row.id,
    country: row.country,
    year: row.year,
    name: row.name,
    answers: parseObject(row.answersJson),
    income: parseObject(row.incomeJson),
    filedAt: row.filedAt ?? null,
    sortOrder: row.sortOrder ?? 0,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export function toTaxClaim(row: TaxClaimRow): TaxClaim {
  return {
    id: row.id,
    profileId: row.profileId,
    reliefKey: row.reliefKey,
    transactionId: row.transactionId ?? null,
    amount: row.amount ?? null,
    label: row.label ?? null,
    date: row.date ?? null,
    note: row.note ?? null,
    receiptUris: allReceipts(row.receiptUri, row.extraReceiptUris),
    createdAt: row.createdAt,
  };
}

export interface CreateTaxProfileInput {
  country: string;
  year: number;
  name: string;
  answers: Record<string, unknown>;
  income?: Record<string, unknown>;
}

/** An amount made from an entry: what it is filled in with. */
export interface TaxClaimFromEntry {
  transactionId: string;
  /** The entry's value in the profile's currency; null when it has none (typed in later). */
  amount: number | null;
  label: string | null;
  /** The entry's day (YYYY-MM-DD). */
  date: string | null;
}

export interface ManualTaxClaimInput {
  reliefKey: string;
  amount: number;
  label: string;
  date?: string | null;
  note?: string | null;
  receiptUris?: string[];
  /** An entry tagged to it from the start. */
  transactionId?: string | null;
}

function inTransaction(work: () => void) {
  const sqlite = getSQLite();
  sqlite.execSync('BEGIN');
  try {
    work();
    sqlite.execSync('COMMIT');
  } catch (error) {
    sqlite.execSync('ROLLBACK');
    throw error;
  }
}

/**
 * Tax profiles (a ledger's root rows) and their claims (children that follow
 * the profile). An entry counts toward one line of a profile at most: claiming
 * it for another line moves it there.
 */
class TaxReliefRepository {
  listProfiles(): TaxProfile[] {
    return getDb()
      .select()
      .from(taxProfilesTable)
      .where(and(isNull(taxProfilesTable.deletedAt), inActiveLedger(taxProfilesTable)))
      .orderBy(taxProfilesTable.year, taxProfilesTable.sortOrder, taxProfilesTable.createdAt)
      .all()
      .map(toTaxProfile);
  }

  /** Every ledger's live profiles (for reminders, which cover them all). */
  listAllProfiles(): TaxProfile[] {
    return getDb()
      .select()
      .from(taxProfilesTable)
      .where(isNull(taxProfilesTable.deletedAt))
      .orderBy(taxProfilesTable.year, taxProfilesTable.sortOrder, taxProfilesTable.createdAt)
      .all()
      .map(toTaxProfile);
  }

  /** The live claims of the open ledger's live profiles. */
  listClaims(): TaxClaim[] {
    const profileIds = this.listProfiles().map((profile) => profile.id);
    if (profileIds.length === 0) return [];
    return getDb()
      .select()
      .from(taxClaimsTable)
      .where(and(isNull(taxClaimsTable.deletedAt), inArray(taxClaimsTable.profileId, profileIds)))
      .orderBy(taxClaimsTable.createdAt)
      .all()
      .map(toTaxClaim);
  }

  createProfile(input: CreateTaxProfileInput): string {
    const db = getDb();
    const id = newId();
    const now = nowIso();
    const maxSort = db
      .select({ maxSort: sql<number>`coalesce(max(${taxProfilesTable.sortOrder}), -1)` })
      .from(taxProfilesTable)
      .where(and(isNull(taxProfilesTable.deletedAt), inActiveLedger(taxProfilesTable)))
      .get();
    db.insert(taxProfilesTable)
      .values({
        id,
        ledgerId: getActiveLedgerId(),
        country: input.country,
        year: input.year,
        name: input.name,
        answersJson: JSON.stringify(input.answers),
        incomeJson: JSON.stringify(input.income ?? {}),
        sortOrder: (maxSort?.maxSort ?? -1) + 1,
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
      })
      .run();
    return id;
  }

  updateProfile(
    id: string,
    patch: {
      name?: string;
      answers?: Record<string, unknown>;
      income?: Record<string, unknown>;
      filedAt?: string | null;
    },
  ) {
    getDb()
      .update(taxProfilesTable)
      .set({
        ...(patch.filedAt !== undefined ? { filedAt: patch.filedAt } : {}),
        ...(patch.name !== undefined ? { name: patch.name } : {}),
        ...(patch.answers !== undefined ? { answersJson: JSON.stringify(patch.answers) } : {}),
        ...(patch.income !== undefined ? { incomeJson: JSON.stringify(patch.income) } : {}),
        updatedAt: nowIso(),
      })
      .where(and(eq(taxProfilesTable.id, id), isNull(taxProfilesTable.deletedAt)))
      .run();
  }

  /** Deletes the profile and its claims. */
  deleteProfile(id: string) {
    const db = getDb();
    const now = nowIso();
    inTransaction(() => {
      db.update(taxClaimsTable)
        .set({ deletedAt: now, updatedAt: now })
        .where(and(eq(taxClaimsTable.profileId, id), isNull(taxClaimsTable.deletedAt)))
        .run();
      db.update(taxProfilesTable)
        .set({ deletedAt: now, updatedAt: now })
        .where(and(eq(taxProfilesTable.id, id), isNull(taxProfilesTable.deletedAt)))
        .run();
    });
  }

  /**
   * Makes an amount from each entry for one line, filled in from it once
   * (`amount`, `label`, `date`; the amount then no longer follows the entry).
   * An entry already on another line of this profile moves to this one,
   * keeping its amount.
   */
  claimTransactions(profileId: string, reliefKey: string, entries: TaxClaimFromEntry[]) {
    const wanted = [...new Map(entries.map((entry) => [entry.transactionId, entry])).values()];
    if (wanted.length === 0) return;
    const db = getDb();
    const now = nowIso();
    const existing = new Map(
      db
        .select()
        .from(taxClaimsTable)
        .where(
          and(
            eq(taxClaimsTable.profileId, profileId),
            isNull(taxClaimsTable.deletedAt),
            inArray(
              taxClaimsTable.transactionId,
              wanted.map((entry) => entry.transactionId),
            ),
          ),
        )
        .all()
        .map((row) => [row.transactionId, row]),
    );
    inTransaction(() => {
      for (const entry of wanted) {
        const current = existing.get(entry.transactionId);
        if (current) {
          if (current.reliefKey === reliefKey) continue;
          db.update(taxClaimsTable)
            .set({ reliefKey, amount: current.amount ?? entry.amount, updatedAt: now })
            .where(eq(taxClaimsTable.id, current.id))
            .run();
          continue;
        }
        db.insert(taxClaimsTable)
          .values({
            id: newId(),
            profileId,
            reliefKey,
            transactionId: entry.transactionId,
            amount: entry.amount,
            label: entry.label,
            date: entry.date,
            note: null,
            receiptUri: null,
            extraReceiptUris: [],
            createdAt: now,
            updatedAt: now,
            deletedAt: null,
          })
          .run();
      }
    });
  }

  /**
   * Tags an entry to a claim (or, with null, takes its tag off). An entry is
   * tagged to one claim of a profile at most: one it was tagged to before
   * keeps its amount and loses the tag.
   */
  tagClaim(claimId: string, transactionId: string | null) {
    const db = getDb();
    const claim = db
      .select()
      .from(taxClaimsTable)
      .where(and(eq(taxClaimsTable.id, claimId), isNull(taxClaimsTable.deletedAt)))
      .get();
    if (!claim || claim.transactionId === transactionId) return;
    const now = nowIso();
    inTransaction(() => {
      if (transactionId) {
        db.update(taxClaimsTable)
          .set({ transactionId: null, updatedAt: now })
          .where(
            and(
              eq(taxClaimsTable.profileId, claim.profileId),
              eq(taxClaimsTable.transactionId, transactionId),
              isNull(taxClaimsTable.deletedAt),
            ),
          )
          .run();
      }
      db.update(taxClaimsTable)
        .set({ transactionId, updatedAt: now })
        .where(eq(taxClaimsTable.id, claimId))
        .run();
    });
  }

  addManualClaim(profileId: string, input: ManualTaxClaimInput): string {
    const db = getDb();
    const id = newId();
    const now = nowIso();
    inTransaction(() => {
      db.insert(taxClaimsTable)
        .values({
          id,
          profileId,
          reliefKey: input.reliefKey,
          transactionId: null,
          amount: input.amount,
          label: input.label,
          date: input.date ?? null,
          note: input.note ?? null,
          ...splitReceipts(input.receiptUris ?? []),
          createdAt: now,
          updatedAt: now,
          deletedAt: null,
        })
        .run();
    });
    if (input.transactionId) this.tagClaim(id, input.transactionId);
    return id;
  }

  updateClaim(
    id: string,
    patch: {
      reliefKey?: string;
      amount?: number | null;
      label?: string | null;
      date?: string | null;
      note?: string | null;
      /** The claim's own receipts, in order: replaces the whole list. */
      receiptUris?: string[];
    },
  ) {
    const { receiptUris, ...rest } = patch;
    getDb()
      .update(taxClaimsTable)
      .set({
        ...rest,
        ...(receiptUris !== undefined ? splitReceipts(receiptUris) : {}),
        updatedAt: nowIso(),
      })
      .where(and(eq(taxClaimsTable.id, id), isNull(taxClaimsTable.deletedAt)))
      .run();
  }

  removeClaims(ids: string[]) {
    if (ids.length === 0) return;
    const now = nowIso();
    getDb()
      .update(taxClaimsTable)
      .set({ deletedAt: now, updatedAt: now })
      .where(and(inArray(taxClaimsTable.id, ids), isNull(taxClaimsTable.deletedAt)))
      .run();
  }
}

export const taxReliefRepository = new TaxReliefRepository();
