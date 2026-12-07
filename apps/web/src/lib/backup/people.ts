import type { WebLedgerPersonRow } from "./types";

/**
 * One of a shared ledger's people, as the phone shows them (the app's
 * `webDashboardLedgerPeople.ts`): the owner first, then each member, then
 * anyone found only on an entry. `key` is what an entry's `member_id` counts
 * under: the account id, or `owner` for the owner, whose entries hold null.
 */
export type Person = {
  key: string;
  name: string;
  /** The short name for a chip or legend, told apart from the others'. */
  label: string;
  color: string;
  /** False for someone no longer in the ledger who still has entries. */
  current: boolean;
};

export const OWNER_KEY = "owner";

const HEX = /^#[0-9a-f]{6}$/i;

/** The ledger's people, in the phone's order; none outside a shared ledger or from an older app. */
export function peopleOf(rows: WebLedgerPersonRow[] | undefined): Person[] {
  if (!Array.isArray(rows)) return [];
  const seen = new Set<string>();
  return [...rows]
    .filter((row) => row && typeof row.id === "string" && row.id !== "")
    .sort((a, b) => (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0))
    .flatMap((row) => {
      if (seen.has(row.id)) return [];
      seen.add(row.id);
      const name = typeof row.name === "string" && row.name.trim() ? row.name.trim().slice(0, 80) : "";
      const label = typeof row.label === "string" && row.label.trim() ? row.label.trim().slice(0, 40) : name;
      return [
        {
          key: row.id,
          name: name || label,
          label: label || name,
          color: typeof row.color === "string" && HEX.test(row.color) ? row.color : "#94A39F",
          current: row.current !== false,
        },
      ];
    });
}

/**
 * The person an entry's `member_id` counts under, as the app's `personFor`:
 * the owner's entries hold null or the owner's own account id, and the phone
 * lists everyone else found on an entry in the same transfer. So an id that
 * is not one of `people` is the owner's.
 */
export function personKeyOf(memberId: string | null | undefined, people: readonly { key: string }[]): string {
  return typeof memberId === "string" && memberId !== OWNER_KEY && people.some((p) => p.key === memberId) ? memberId : OWNER_KEY;
}

/**
 * Whole-number shares of a figure, adding up to 100 (largest remainder), as
 * the app's `sharePercents`; nothing counts when there is no positive total.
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
    shares[index] += 1;
    left -= 1;
  }
  return shares;
}
