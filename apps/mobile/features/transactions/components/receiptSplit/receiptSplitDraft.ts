// Draft model + pure transforms for the ReceiptSplit screen. No RN imports.
// The screen holds this state; these helpers convert between the launch seed,
// the persisted ReceiptSplit record, the math module's input, and the save
// payloads (SplitDraftInput bridge rows + repository draft).

import type { SplitDraftInput } from '~/context/AppContext';
import type { ReceiptSplitDraftInput } from '~/lib/repositories/receiptSplitsRepository';
import type { ReceiptSplit, TransactionSplit } from '~/types';
import { normalizeMoneyAmount } from '~/utils/formatters';
import { newId } from '~/utils/id';

import type { ReceiptSplitLaunchSeed } from '../../lib/receiptSplitBridge';
import {
  computeReceiptSplit,
  friendLetter,
  itemsSubtotal,
  receiptPersonKey,
  type ReceiptSplitComputation,
  type ReceiptSplitMathInput,
} from '../../lib/receiptSplitMath';

export const ME_PERSON_ID = '__me__';

export interface DraftPerson {
  id: string;
  /** Optional custom name; empty means auto-labeled ("Person A", …). */
  name: string;
  isSelf: boolean;
}

export interface DraftShare {
  personId: string;
  weight: number;
}

export interface DraftItem {
  id: string;
  name: string;
  quantity: number;
  /** Editing string, 2-decimal once committed. Tax is baked in on Apply. */
  lineTotal: string;
  lowConfidence?: boolean;
  /** A delivery or packing fee: a fixed amount, shared by everyone until the user changes it. */
  isFee: boolean;
  shares: DraftShare[];
}

export interface ReceiptSplitDraft {
  items: DraftItem[];
  people: DraftPerson[];
  merchant: string;
  currency: string;
  date: string;
  receiptUri: string | null;
  categoryId: string | null;
  accountId: string | null;
  lowConfidence: boolean;
}

export const toAmountNumber = (value: string): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

export const formatDraftAmount = (value: number): string =>
  (Math.round(value * 100) / 100).toFixed(2);

export function newDraftItem(overrides: Partial<DraftItem> = {}): DraftItem {
  return {
    id: newId(),
    name: '',
    quantity: 1,
    lineTotal: '',
    isFee: false,
    shares: [],
    ...overrides,
  };
}

export const mePerson = (): DraftPerson => ({ id: ME_PERSON_ID, name: '', isSelf: true });

/** A fresh friend person with no custom name (auto-labeled by position). */
export const newFriend = (): DraftPerson => ({ id: newId(), name: '', isSelf: false });

/** Sum of the (tax-inclusive) item line totals. */
export function draftItemsSubtotal(draft: ReceiptSplitDraft): number {
  return itemsSubtotal(draft.items.map((item) => ({ lineTotal: toAmountNumber(item.lineTotal) })));
}

/** Whether everyone on the bill has an equal part of the item. */
export function isSharedEqually(item: DraftItem, people: readonly DraftPerson[]): boolean {
  return (
    item.shares.length === people.length &&
    item.shares.every((share) => share.weight === item.shares[0]!.weight)
  );
}

const shareOf = (person: DraftPerson): DraftShare => ({ personId: person.id, weight: 1 });

/** Adds a fee of `name`, shared equally by everyone. */
export function addFee(draft: ReceiptSplitDraft, name: string): ReceiptSplitDraft {
  const fee = newDraftItem({ name, isFee: true, shares: draft.people.map(shareOf) });
  return { ...draft, items: [...draft.items, fee] };
}

/** Leaves out the fees never given an amount, so one added by mistake asks nothing. */
export function withoutEmptyFees(draft: ReceiptSplitDraft): ReceiptSplitDraft {
  const items = draft.items.filter((item) => !item.isFee || toAmountNumber(item.lineTotal) !== 0);
  return items.length === draft.items.length ? draft : { ...draft, items };
}

/**
 * The bill between `count` people, the user included. Friends are added and
 * taken off at the end. One taken off leaves the items they shared; one added
 * joins the fees everyone shares equally.
 */
export function withPeopleCount(draft: ReceiptSplitDraft, count: number): ReceiptSplitDraft {
  const friends = draft.people.filter((person) => !person.isSelf);
  const wanted = count - 1;
  if (wanted > friends.length) {
    const added = Array.from({ length: wanted - friends.length }, newFriend);
    return {
      ...draft,
      people: [...draft.people, ...added],
      items: draft.items.map((item) =>
        item.isFee && isSharedEqually(item, draft.people)
          ? {
              ...item,
              shares: [
                ...item.shares,
                ...added.map((person) => ({ ...shareOf(person), weight: item.shares[0]!.weight })),
              ],
            }
          : item,
      ),
    };
  }
  if (wanted === friends.length) return draft;
  const removedIds = new Set(friends.slice(wanted).map((person) => person.id));
  return {
    ...draft,
    people: draft.people.filter((person) => !removedIds.has(person.id)),
    items: draft.items.map((item) => ({
      ...item,
      shares: item.shares.filter((share) => !removedIds.has(share.personId)),
    })),
  };
}

/**
 * Scale every item's line total by `percent` (10 → +10%). Applying tax simply
 * multiplies the amounts in place — there is no separate tax field. A fee is a
 * fixed amount, so it stays. Returns fresh items with 2-decimal strings.
 */
export function applyPercentToItems(items: DraftItem[], percent: number): DraftItem[] {
  const factor = 1 + percent / 100;
  return items.map((item) =>
    item.isFee
      ? item
      : { ...item, lineTotal: formatDraftAmount(toAmountNumber(item.lineTotal) * factor) },
  );
}

/**
 * Map every person id to the name written on save: self → '' (bridge stores
 * null), a named friend → their trimmed name, an unnamed friend → the
 * localized "Person A" label built via `labelForLetter`.
 */
export function buildNameById(
  people: DraftPerson[],
  labelForLetter: (letter: string) => string,
): Map<string, string> {
  const map = new Map<string, string>();
  let friendIndex = 0;
  for (const person of people) {
    if (person.isSelf) {
      map.set(person.id, '');
      continue;
    }
    map.set(person.id, person.name.trim() || labelForLetter(friendLetter(friendIndex)));
    friendIndex += 1;
  }
  return map;
}

export function buildDraftFromSeed(
  seed: ReceiptSplitLaunchSeed | undefined,
  defaults: { currency: string; date: string; accountId: string | null },
): ReceiptSplitDraft {
  return {
    // Only the items are seeded from a scan — tax/service is applied by hand.
    items: (seed?.items ?? []).map((item) =>
      newDraftItem({
        name: item.name,
        quantity: item.quantity > 0 ? item.quantity : 1,
        lineTotal: formatDraftAmount(item.lineTotal),
        lowConfidence: item.lowConfidence,
      }),
    ),
    people: [mePerson(), newFriend()],
    merchant: seed?.merchant ?? '',
    currency: seed?.currency ?? defaults.currency,
    date: seed?.date ?? defaults.date,
    receiptUri: seed?.receiptUri ?? null,
    categoryId: seed?.categoryId ?? null,
    accountId: seed?.accountId ?? defaults.accountId,
    lowConfidence: !!seed?.lowConfidence,
  };
}

/**
 * Rebuild an editable draft from a persisted record + the transaction's
 * bridge splits. People are recreated from the share rows; the Me person
 * always exists. Item amounts already include any tax that was applied.
 */
export function buildDraftFromPersisted(
  record: ReceiptSplit,
  splits: TransactionSplit[],
  parent: { date: string; categoryId: string | null; accountId: string | null },
): ReceiptSplitDraft {
  const people: DraftPerson[] = [mePerson()];
  const personIdByKey = new Map<string, string>([[receiptPersonKey('', true), ME_PERSON_ID]]);

  const personIdFor = (name: string, isSelf: boolean): string => {
    const key = receiptPersonKey(name, isSelf);
    const existing = personIdByKey.get(key);
    if (existing) return existing;
    const person: DraftPerson = { id: newId(), name: name.trim(), isSelf: false };
    people.push(person);
    personIdByKey.set(key, person.id);
    return person.id;
  };

  const items = record.items.map((item) =>
    newDraftItem({
      id: item.id,
      name: item.name,
      quantity: item.quantity,
      lineTotal: formatDraftAmount(item.lineTotal),
      isFee: item.isFee,
      shares: item.shares.map((share) => ({
        personId: personIdFor(share.personName, share.isSelf),
        weight: share.weight,
      })),
    }),
  );

  // Keep any people who appear on the bridge splits but not the item shares
  // (e.g. someone who ended up owing 0), so the person count is preserved.
  for (const split of splits) {
    if (split.isSelf || !split.personName) continue;
    personIdFor(split.personName, false);
  }

  return {
    items,
    people,
    merchant: record.merchant ?? '',
    currency: record.currency,
    date: parent.date,
    receiptUri: record.receiptImageUri,
    categoryId: parent.categoryId,
    accountId: parent.accountId,
    lowConfidence: false,
  };
}

export function draftToMathInput(draft: ReceiptSplitDraft): ReceiptSplitMathInput {
  const personById = new Map(draft.people.map((person) => [person.id, person]));
  return {
    items: draft.items.map((item) => ({
      id: item.id,
      lineTotal: toAmountNumber(item.lineTotal),
      shares: item.shares
        .map((share) => {
          const person = personById.get(share.personId);
          if (!person) return null;
          return { personKey: person.id, isSelf: person.isSelf, weight: share.weight };
        })
        .filter((share): share is NonNullable<typeof share> => share !== null),
    })),
  };
}

export function computeDraft(draft: ReceiptSplitDraft): ReceiptSplitComputation {
  return computeReceiptSplit(draftToMathInput(draft));
}

/** The repository draft persisted alongside the bridge splits on save. */
export function draftToRepositoryInput(
  draft: ReceiptSplitDraft,
  source: ReceiptSplitDraftInput['source'],
  nameById: Map<string, string>,
): ReceiptSplitDraftInput {
  return {
    currency: draft.currency,
    merchant: draft.merchant.trim() || null,
    receiptDate: draft.date,
    source,
    receiptImageUri: draft.receiptUri,
    items: draft.items.map((item) => ({
      name: item.name.trim(),
      quantity: item.quantity,
      lineTotal: toAmountNumber(item.lineTotal),
      isFee: item.isFee,
      shares: item.shares
        .map((share) => {
          const person = draft.people.find((p) => p.id === share.personId);
          if (!person) return null;
          return {
            personName: person.isSelf ? '' : (nameById.get(person.id) ?? ''),
            isSelf: person.isSelf,
            weight: share.weight,
          };
        })
        .filter((share): share is NonNullable<typeof share> => share !== null),
    })),
  };
}

/** One person's prior bridge rows: the paid ones and the one still owed. */
interface PriorShare {
  paid: TransactionSplit[];
  paidTotal: number;
  owed: TransactionSplit | null;
}

/**
 * Prior bridge rows grouped by person. A share paid in parts has several rows
 * (`features/transactions/lib/splitPayments.ts`): its paid parts, and at most
 * one row still owed.
 */
function priorSharesByPerson(priorSplits: TransactionSplit[]): Map<string, PriorShare> {
  const shares = new Map<string, PriorShare>();
  for (const split of priorSplits) {
    const key = receiptPersonKey(split.personName ?? '', split.isSelf);
    const share = shares.get(key) ?? { paid: [], paidTotal: 0, owed: null };
    if (split.paidAt && !split.isSelf) {
      share.paid.push(split);
      share.paidTotal = normalizeMoneyAmount(share.paidTotal + split.amount);
    } else {
      share.owed = split;
    }
    shares.set(key, share);
  }
  return shares;
}

/**
 * Bridge rows from the computed per-person totals. Friends owing 0 are
 * skipped (Settle Up ignores them anyway); the Me share is the isSelf row.
 * When editing, prior rows are matched by materialized name so ids (and paid
 * state) carry over: paid rows stay as they are, and the row still owed takes
 * what the new total leaves after them. Payback account defaults to
 * `fallbackPaybackAccountId`.
 */
export function draftToSplitInputs(
  draft: ReceiptSplitDraft,
  computation: ReceiptSplitComputation,
  fallbackPaybackAccountId: string | null,
  nameById: Map<string, string>,
  priorSplits: TransactionSplit[] = [],
): SplitDraftInput[] {
  const priorByKey = priorSharesByPerson(priorSplits);

  const inputs: SplitDraftInput[] = [];
  for (const person of computation.perPerson) {
    if (!person.isSelf && person.total <= 0) continue;
    const name = person.isSelf ? null : (nameById.get(person.personKey) ?? '');
    const prior = priorByKey.get(receiptPersonKey(name ?? '', person.isSelf));
    const owed = normalizeMoneyAmount(person.total - (prior?.paidTotal ?? 0));
    const paybackAccountId = person.isSelf
      ? null
      : (prior?.owed?.paybackAccountId ??
        prior?.paid[0]?.paybackAccountId ??
        fallbackPaybackAccountId);
    if (person.isSelf || owed > 0.004 || !prior?.paid.length) {
      inputs.push({
        id: prior?.owed?.id,
        personName: name,
        amount: owed,
        isSelf: person.isSelf,
        paybackAccountId,
        sortOrder: inputs.length,
      });
    }
    for (const paid of prior?.paid ?? []) {
      inputs.push({
        id: paid.id,
        personName: name,
        amount: paid.amount,
        isSelf: false,
        paybackAccountId: paid.paybackAccountId,
        sortOrder: inputs.length,
        paid: { paidAt: paid.paidAt ?? '', paidTransactionId: paid.paidTransactionId },
      });
    }
  }
  return inputs;
}

/**
 * People whose paid-back money no longer fits the new computation, so saving
 * must be blocked until they're marked unpaid: a fully paid share whose total
 * changes, or a share paid in part whose new total is below what was already
 * paid. Returns the materialized names.
 */
export function paidConflicts(
  computation: ReceiptSplitComputation,
  priorSplits: TransactionSplit[],
  nameById: Map<string, string>,
): string[] {
  const totalsByNameKey = new Map<string, number>();
  for (const person of computation.perPerson) {
    const name = person.isSelf ? '' : (nameById.get(person.personKey) ?? '');
    totalsByNameKey.set(receiptPersonKey(name, person.isSelf), person.total);
  }

  const names: string[] = [];
  for (const [key, share] of priorSharesByPerson(priorSplits)) {
    if (share.paid.length === 0) continue;
    const nextCents = Math.round((totalsByNameKey.get(key) ?? 0) * 100);
    const paidCents = Math.round(share.paidTotal * 100);
    const conflict = share.owed ? nextCents < paidCents : nextCents !== paidCents;
    if (conflict) names.push(share.paid[0]!.personName ?? '');
  }
  return names;
}
