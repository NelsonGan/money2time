import { roundMoney } from './claimMath';
import type { TaxLineResult } from './estimate';
import { isReliefLine, type TaxCapGroup, type TaxLineSection } from './rules';

/** The overview's sections, in order. Business and rental live on Income & tax paid. */
export const OVERVIEW_SECTIONS: readonly TaxLineSection[] = [
  'spending',
  'statements',
  'adjustments',
  'automatic',
];

/** One overview row: a line, or the lines sharing a limit shown as one. */
export interface TaxOverviewEntry {
  kind: 'line' | 'group';
  /** The line's key, or the group's. */
  key: string;
  section: TaxLineSection;
  icon: string;
  /** The line itself, or the group's lines in order. */
  lineKeys: string[];
  /** The first line, for a line row's copy. */
  first: TaxLineResult;
  /** What counts (claimed, for a line with no limit). */
  used: number;
  cap: number | null;
  automatic: boolean;
  /** Nothing left under the limit. */
  full: boolean;
  items: number;
  found: number;
  missingReceipt: boolean;
}

export interface TaxLineActivity {
  items: (lineKey: string) => number;
  found: (lineKey: string) => number;
  missingReceipt: (lineKey: string) => boolean;
}

/**
 * The overview's rows by section: lines sharing a limit become one group row
 * (where the group's first line is), and rarely claimed lines (`more`) with
 * no claim and no likely entry wait under "More reliefs". Pure.
 */
export function overviewEntries(
  results: readonly TaxLineResult[],
  groups: readonly TaxCapGroup[],
  activity: TaxLineActivity,
): { main: TaxOverviewEntry[]; more: TaxOverviewEntry[] } {
  const groupByKey = new Map(groups.map((group) => [group.key, group]));
  const membersOf = new Map<string, TaxLineResult[]>();
  for (const result of results) {
    const key = result.line.group;
    if (!key || !groupByKey.has(key)) continue;
    membersOf.set(key, [...(membersOf.get(key) ?? []), result]);
  }

  const entries: TaxOverviewEntry[] = [];
  const placed = new Set<string>();
  for (const result of results) {
    const { line } = result;
    if (!OVERVIEW_SECTIONS.includes(line.section)) continue;
    const members = line.group ? (membersOf.get(line.group) ?? []) : [];
    const group = line.group ? groupByKey.get(line.group) : undefined;
    if (group && members.length > 1) {
      if (placed.has(group.key)) continue;
      placed.add(group.key);
      const used = roundMoney(members.reduce((total, member) => total + member.allowed, 0));
      const keys = members.map((member) => member.line.key);
      entries.push({
        kind: 'group',
        key: group.key,
        section: line.section,
        icon: group.icon,
        lineKeys: keys,
        first: result,
        used,
        cap: group.cap,
        automatic: false,
        full: used >= group.cap,
        items: keys.reduce((total, key) => total + activity.items(key), 0),
        found: keys.reduce((total, key) => total + activity.found(key), 0),
        missingReceipt: keys.some((key) => activity.missingReceipt(key)),
      });
      continue;
    }
    const relief = isReliefLine(line);
    entries.push({
      kind: 'line',
      key: line.key,
      section: line.section,
      icon: line.icon,
      lineKeys: [line.key],
      first: result,
      used: relief ? result.allowed : result.claimed,
      cap: relief ? line.cap : null,
      automatic: line.kind === 'auto',
      full: relief && line.kind !== 'auto' && line.cap != null && result.remaining === 0,
      items: activity.items(line.key),
      found: activity.found(line.key),
      missingReceipt: activity.missingReceipt(line.key),
    });
  }

  const resultByKey = new Map(results.map((result) => [result.line.key, result]));
  const isMore = (entry: TaxOverviewEntry) =>
    entry.items === 0 &&
    entry.found === 0 &&
    entry.lineKeys.every((key) => resultByKey.get(key)?.line.more === true);
  const ordered = OVERVIEW_SECTIONS.flatMap((section) =>
    entries.filter((entry) => entry.section === section),
  );
  return {
    main: ordered.filter((entry) => !isMore(entry)),
    more: ordered.filter(isMore),
  };
}
