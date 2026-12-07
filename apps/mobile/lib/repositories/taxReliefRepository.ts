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
    receiptUri: row.receiptUri ?? null,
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

export interface ManualTaxClaimInput {
  reliefKey: string;
  amount: number;
  label: string;
  date?: string | null;
  note?: string | null;
  receiptUri?: string | null;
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
   * Claims whole entries for one line. An entry already claimed for another
   * line of this profile moves to this one (keeping a partial amount only
   * when it stays on the same line).
   */
  claimTransactions(profileId: string, reliefKey: string, transactionIds: string[]) {
    const wanted = [...new Set(transactionIds)];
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
            inArray(taxClaimsTable.transactionId, wanted),
          ),
        )
        .all()
        .map((row) => [row.transactionId, row]),
    );
    inTransaction(() => {
      for (const transactionId of wanted) {
        const current = existing.get(transactionId);
        if (current) {
          if (current.reliefKey === reliefKey) continue;
          db.update(taxClaimsTable)
            .set({ reliefKey, amount: null, updatedAt: now })
            .where(eq(taxClaimsTable.id, current.id))
            .run();
          continue;
        }
        db.insert(taxClaimsTable)
          .values({
            id: newId(),
            profileId,
            reliefKey,
            transactionId,
            amount: null,
            label: null,
            date: null,
            note: null,
            receiptUri: null,
            createdAt: now,
            updatedAt: now,
            deletedAt: null,
          })
          .run();
      }
    });
  }

  addManualClaim(profileId: string, input: ManualTaxClaimInput): string {
    const id = newId();
    const now = nowIso();
    getDb()
      .insert(taxClaimsTable)
      .values({
        id,
        profileId,
        reliefKey: input.reliefKey,
        transactionId: null,
        amount: input.amount,
        label: input.label,
        date: input.date ?? null,
        note: input.note ?? null,
        receiptUri: input.receiptUri ?? null,
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
      })
      .run();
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
      receiptUri?: string | null;
    },
  ) {
    getDb()
      .update(taxClaimsTable)
      .set({ ...patch, updatedAt: nowIso() })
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
