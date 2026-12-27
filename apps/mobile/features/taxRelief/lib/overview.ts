import { roundMoney } from './claimMath';
import type { TaxIncomeType } from './country';
import type { TaxIncomeFigures, TaxLineResult } from './estimate';
import { isReliefLine, type TaxCapGroup, type TaxLineSection } from './rules';

/** The overview's relief sections, in order. Income, business and rental rows come first, from `incomeRows`. */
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
  /** Worked out from pay, until the person adds the real figure. */
  assumed: boolean;
  /** Nothing left under the limit. */
  full: boolean;
  items: number;
  missingReceipt: boolean;
}

export interface TaxLineActivity {
  items: (lineKey: string) => number;
  missingReceipt: (lineKey: string) => boolean;
}

/**
 * The overview's rows by section: lines sharing a limit become one group row
 * (where the group's first line is). With no claim, rarely claimed lines
 * (`more`) and those the law gives this person nothing for (a limit of zero)
 * wait under "More reliefs". Pure.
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
        assumed: members.every((member) => member.assumed),
        full: group.cap != null && used > 0 && used >= group.cap,
        items: keys.reduce((total, key) => total + activity.items(key), 0),
        missingReceipt: keys.some((key) => activity.missingReceipt(key)),
      });
      continue;
    }
    // An automatic one that comes to nothing here (income too high, or
    // something better instead) has nothing to say.
    if (line.kind === 'auto' && line.autoOf && result.allowed === 0) continue;
    const relief = isReliefLine(line);
    const effectiveCap = relief ? result.cap : null;
    entries.push({
      kind: 'line',
      key: line.key,
      section: line.section,
      icon: line.icon,
      lineKeys: [line.key],
      first: result,
      used: relief ? result.allowed : result.claimed,
      cap: effectiveCap,
      automatic: line.kind === 'auto',
      assumed: result.assumed,
      full:
        relief &&
        line.kind !== 'auto' &&
        effectiveCap != null &&
        effectiveCap > 0 &&
        result.remaining === 0,
      items: activity.items(line.key),
      missingReceipt: activity.missingReceipt(line.key),
    });
  }

  const resultByKey = new Map(results.map((result) => [result.line.key, result]));
  const isMore = (entry: TaxOverviewEntry) =>
    entry.items === 0 &&
    !entry.assumed &&
    (entry.cap === 0 || entry.lineKeys.every((key) => resultByKey.get(key)?.line.more === true));
  const ordered = OVERVIEW_SECTIONS.flatMap((section) =>
    entries.filter((entry) => entry.section === section),
  );
  return {
    main: ordered.filter((entry) => !isMore(entry)),
    more: ordered.filter(isMore),
  };
}

/** A figure typed on Income & tax paid, shown as an income row. */
export type TaxIncomeFigureKey = 'salary' | 'spouse' | 'other' | 'paid';

/** One row of the overview's income section. */
export type TaxIncomeRow =
  | { kind: 'figure'; key: TaxIncomeFigureKey; icon: string; amount: number }
  | { kind: 'line'; key: string; icon: string; result: TaxLineResult };

const FIGURE_ICONS: Record<TaxIncomeFigureKey, string> = {
  salary: 'salary',
  spouse: 'couple',
  other: 'stocks',
  paid: 'taxes',
};

/**
 * The overview's income rows, following "How do you earn income?" in its
 * order: salary (and a joint return's spouse income), then business and
 * rental income and expenses (their lines), then other taxable income, where
 * dividends and interest go, then the tax already paid. A figure already
 * typed stays even when its income type is no longer picked. Pure.
 */
export function incomeRows(
  incomeTypes: readonly TaxIncomeType[],
  results: readonly TaxLineResult[],
  income: Pick<TaxIncomeFigures, 'salary' | 'other' | 'spouse'>,
  paid: number,
  joint: boolean,
): TaxIncomeRow[] {
  const figure = (key: TaxIncomeFigureKey, amount: number): TaxIncomeRow => ({
    kind: 'figure',
    key,
    icon: FIGURE_ICONS[key],
    amount,
  });
  const lines = (type: 'business' | 'rental' | 'investment'): TaxIncomeRow[] =>
    results
      .filter(
        (result) => result.line.section === 'business' && result.line.kind.startsWith(`${type}_`),
      )
      .map((result) => ({ kind: 'line', key: result.line.key, icon: result.line.icon, result }));

  const rows: TaxIncomeRow[] = [];
  if (incomeTypes.includes('salary') || income.salary > 0) {
    rows.push(figure('salary', income.salary));
  }
  // The estimate counts a spouse's income only on a joint return.
  if (joint) rows.push(figure('spouse', income.spouse));
  rows.push(...lines('business'), ...lines('rental'), ...lines('investment'));
  if (incomeTypes.includes('investment') || income.other > 0) {
    rows.push(figure('other', income.other));
  }
  rows.push(figure('paid', paid));
  return rows;
}
