/**
 * Albums in the category lists, as the app has them: an entry is in one
 * album at most, and a spending row in an album counts under the album's
 * own line, never under its category too. Pure, so the tests read it.
 */

const LINE_PREFIX = "album:";

/** An album's line's id, which no category's id takes. */
export const albumLineId = (albumId: string) => `${LINE_PREFIX}${albumId}`;

export function albumIdOfLine(id: string | null | undefined): string | null {
  return id?.startsWith(LINE_PREFIX) ? id.slice(LINE_PREFIX.length) : null;
}

/**
 * The album each entry is in, from the live links to live albums. An older
 * app could put an entry in two; the link with the lower id stands, the one
 * every phone keeps (the app's migration 094 and Cloud Sync's unique rule).
 */
export function albumOfEntries(links: readonly { id: string; album_id: string; transaction_id: string }[]): Map<string, string> {
  const best = new Map<string, { id: string; albumId: string }>();
  for (const link of links) {
    const known = best.get(link.transaction_id);
    if (!known || link.id < known.id) best.set(link.transaction_id, { id: link.id, albumId: link.album_id });
  }
  return new Map([...best].map(([transactionId, { albumId }]) => [transactionId, albumId]));
}

/** The line a row counts under in a category list: its album's for spending in one, else its top-level category ("__none" without one). */
export function lineOf(tx: { spending: boolean; albumId?: string; parentId: string | null }): string {
  return tx.spending && tx.albumId ? albumLineId(tx.albumId) : (tx.parentId ?? "__none");
}

/** The roster of an offline album. Older backups can omit it. */
/**
 * A shared album's own exchange rates (the app's migration 106,
 * `albums.fx_rates_json`): 1 `base` = `rates[code]` of each currency. The
 * user's entries for the album's bills were converted at them, so their
 * stored main-currency amounts already reflect them. Null when none, from an
 * older app, or not what the app writes.
 */
export function parseAlbumRates(raw: string | null | undefined): { base: string; rates: Record<string, number> } | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    const { base, rates } = parsed as { base?: unknown; rates?: unknown };
    if (typeof base !== "string" || !/^[A-Z]{3}$/.test(base) || !rates || typeof rates !== "object") return null;
    const kept: Record<string, number> = {};
    for (const [code, rate] of Object.entries(rates as Record<string, unknown>)) {
      if (/^[A-Z]{3}$/.test(code) && code !== base && typeof rate === "number" && Number.isFinite(rate) && rate > 0 && rate < 1e12) {
        kept[code] = rate;
      }
    }
    return Object.keys(kept).length ? { base, rates: kept } : null;
  } catch {
    return null;
  }
}

export function parseSplitWithJson(raw: string | null | undefined): { id: string; name: string }[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seenIds = new Set<string>();
    const seenNames = new Set<string>();
    const people: { id: string; name: string }[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== "object") continue;
      const row = item as Record<string, unknown>;
      const id = typeof row.id === "string" ? row.id.trim() : "";
      const name = typeof row.name === "string" ? row.name.replace(/\s+/g, " ").trim().slice(0, 40) : "";
      const key = name.toLowerCase();
      if (!id || !name || seenIds.has(id) || seenNames.has(key)) continue;
      seenIds.add(id);
      seenNames.add(key);
      people.push({ id, name });
      if (people.length >= 20) break;
    }
    return people;
  } catch {
    return [];
  }
}

/** A saved Friend group (the app's split preset): people added to a split bill in one go. */
export interface FriendGroup {
  id: string;
  name: string;
  members: string[];
}

/**
 * `settings.split_presets_json` as the app keeps it, read defensively: a bad
 * row is skipped, names are tidied and deduplicated like the app does, and an
 * older backup without the column has none.
 */
export function parseFriendGroups(raw: string | null | undefined): FriendGroup[] {
  if (!raw) return [];
  const clean = (value: string) => value.replace(/\s+/g, " ").trim().slice(0, 40);
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seenIds = new Set<string>();
    const groups: FriendGroup[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== "object") continue;
      const row = item as Record<string, unknown>;
      const id = typeof row.id === "string" ? row.id.trim() : "";
      const name = typeof row.name === "string" ? clean(row.name) : "";
      if (!id || !name || seenIds.has(id) || !Array.isArray(row.members)) continue;
      const seen = new Set<string>();
      const members: string[] = [];
      for (const entry of row.members) {
        const member = typeof entry === "string" ? clean(entry) : "";
        if (!member || seen.has(member.toLowerCase())) continue;
        seen.add(member.toLowerCase());
        members.push(member);
      }
      if (!members.length) continue;
      seenIds.add(id);
      groups.push({ id, name, members: members.slice(0, 20) });
    }
    return groups;
  } catch {
    return [];
  }
}
