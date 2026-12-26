// Viewing the Insights and Budget pages of a shared ledger by person: everyone's entries
// split into each person's part, or only one person's entries. Pure, so it is
// tested without the app; the picker and the split strip are in
// components/PersonScope*.

import type { LedgerPeople, LedgerPerson } from './ledgerPeople';
import { distinctShortNames } from './personNames';

/** The owner's key: their entries hold null in `member_id`. */
export const OWNER_KEY = 'owner';

/** The key a person's amounts are kept under: their account id, or `OWNER_KEY`. */
export function personKey(person: Pick<LedgerPerson, 'memberId'>): string {
  return person.memberId ?? OWNER_KEY;
}

/** Everything a page needs to draw a person: who they are (their colour too) and a short name. */
export interface PersonStyle {
  person: LedgerPerson;
  /** Their first name, or more where someone else on the page shares it. */
  label: string;
}

/** One person's amount, in the order the page lists people. */
export interface PersonAmount {
  personKey: string;
  amount: number;
}

/** A sum below this (half a cent) is nothing: float dust, not money. */
const EPSILON = 0.005;

/**
 * The page's people in order (the ledger's own list, then anyone else found
 * on an entry, such as someone who left), each with a short name no one else
 * on the page has.
 */
export function buildPeopleStyles(
  people: LedgerPeople | null,
  entryKeys: Iterable<string>,
): { peopleOrder: string[]; styleByKey: Map<string, PersonStyle> } {
  if (!people) return { peopleOrder: [], styleByKey: new Map() };
  const all: LedgerPerson[] = [...people.people];
  const seen = new Set(all.map(personKey));
  for (const key of entryKeys) {
    if (seen.has(key)) continue;
    seen.add(key);
    all.push(people.personFor(key === OWNER_KEY ? null : key));
  }
  const labels = distinctShortNames(all.map((person) => person.name));
  const styleByKey = new Map<string, PersonStyle>();
  all.forEach((person, position) => {
    styleByKey.set(personKey(person), { person, label: labels[position]! });
  });
  return { peopleOrder: people.people.map(personKey), styleByKey };
}

interface PersonRow {
  memberId?: string | null;
}

/**
 * Each person's part of `rows`, in `peopleOrder` and then anyone else found
 * on a row (someone who left), people with nothing left out. `valueOf` is
 * the page's own value of a row (money or hours), so the parts add up to the
 * figure the page shows; a row it values at zero or less counts for nobody.
 */
export function splitByPerson<T extends PersonRow>(
  rows: Iterable<T>,
  valueOf: (row: T) => number,
  personKeyOf: (memberId: string | null) => string,
  peopleOrder: readonly string[],
): { parts: PersonAmount[]; total: number } {
  const byPerson = new Map<string, number>();
  let total = 0;
  for (const row of rows) {
    const value = valueOf(row);
    if (!Number.isFinite(value) || value <= 0) continue;
    const key = personKeyOf(row.memberId ?? null);
    byPerson.set(key, (byPerson.get(key) ?? 0) + value);
    total += value;
  }
  const order = [...peopleOrder];
  for (const key of byPerson.keys()) if (!order.includes(key)) order.push(key);
  const parts = order
    .filter((key) => (byPerson.get(key) ?? 0) > EPSILON)
    .map((key) => ({ personKey: key, amount: byPerson.get(key) ?? 0 }));
  return { parts, total };
}

/** A person picked on Insights or Budget, with the ledger they were picked in. */
export interface PersonPick {
  ledgerId: string;
  key: string;
}

/**
 * The person the pages are about: the pick while it is for the open ledger
 * and that person is still known there, else null (everyone). Another
 * ledger opened, or the person gone, falls back to everyone.
 */
export function pickedPersonKey(
  openLedgerId: string | null,
  pick: PersonPick | null,
  known: ReadonlyMap<string, unknown>,
): string | null {
  if (!openLedgerId || !pick || pick.ledgerId !== openLedgerId) return null;
  return known.has(pick.key) ? pick.key : null;
}

/**
 * Whole-number percent shares of `amounts` that add up to exactly 100
 * (largest remainder), so a legend never reads 38% + 25% + 38%. All zeros
 * when there is nothing to share.
 */
export function sharePercents(amounts: readonly number[]): number[] {
  const total = amounts.reduce((sum, amount) => sum + Math.max(0, amount), 0);
  if (!(total > 0)) return amounts.map(() => 0);
  const exact = amounts.map((amount) => (Math.max(0, amount) / total) * 100);
  const shares = exact.map(Math.floor);
  let left = 100 - shares.reduce((sum, share) => sum + share, 0);
  const byRemainder = exact
    .map((value, index) => ({ index, remainder: value - Math.floor(value) }))
    .sort((a, b) => b.remainder - a.remainder || a.index - b.index);
  for (const { index } of byRemainder) {
    if (left <= 0) break;
    shares[index]! += 1;
    left -= 1;
  }
  return shares;
}
