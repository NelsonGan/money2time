import { THEME_COLOR_OPTIONS } from '~/constants/designSystem';
import { BUDGET_PERIODS } from '~/features/budget/lib/budgetPeriods';
import { DEFAULT_LEDGER_ID } from '~/lib/db/ledgerScope';
import type { BudgetPeriod, Category, ThemeColor, ThemeMode, UserSettings } from '~/types';

/** How the widgets look, on every ledger. */
interface WidgetLook {
  /** As `system` they follow the phone, whatever the app itself is set to. */
  theme: ThemeMode;
  /** Null takes the app's own theme color. */
  color: ThemeColor | null;
  /** Dots in place of the user's money. */
  hideAmounts: boolean;
  /** The hours of work an amount took, under it. Else how it compares with last month. */
  showHours: boolean;
}

/** What some of them show, which each ledger has its own of. */
interface WidgetContent {
  /** The categories on Quick Add, in this order; none for the ones used most. */
  categoryIds: string[];
  /** The goal shown; null for the first one still being saved for. */
  goalId: string | null;
  /** The budget shown; null for this month's, else this week's, else this year's. */
  budget: BudgetPeriod | null;
  /** On Price in Hours; none for ones that suit the hourly value. */
  prices: number[];
}

/** What the user chose for the home screen widgets (Settings > Widgets). */
export type WidgetPrefs = WidgetLook & WidgetContent;

type StoredPrefs = Partial<WidgetLook> & { ledgers?: Record<string, Partial<WidgetContent>> };
type PrefsSettings = Pick<UserSettings, 'widgetPrefsJson' | 'activeLedgerId'>;

/** As many tiles as Quick Add has beside its plus, and lines as Price in Hours has. */
export const MOST_QUICK_CATEGORIES = 7;
export const MOST_PRICES = 4;

const THEMES: readonly ThemeMode[] = ['system', 'light', 'dark'];

function stored(json: string | null): StoredPrefs {
  if (!json) return {};
  try {
    const parsed: unknown = JSON.parse(json);
    return parsed !== null && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

const listOf = <T>(value: unknown, isOne: (item: unknown) => item is T): T[] =>
  Array.isArray(value) ? value.filter(isOne) : [];
const oneOf = <T>(value: unknown, options: readonly T[]): T | null =>
  options.find((option) => option === value) ?? null;

/** What is chosen for the open ledger, with the usual for whatever is not. */
export function widgetPrefsOf({ widgetPrefsJson, activeLedgerId }: PrefsSettings): WidgetPrefs {
  const { ledgers, ...look } = stored(widgetPrefsJson);
  const content = ledgers?.[activeLedgerId || DEFAULT_LEDGER_ID] ?? {};
  return {
    theme: oneOf(look.theme, THEMES) ?? 'system',
    color: oneOf(look.color, THEME_COLOR_OPTIONS),
    hideAmounts: look.hideAmounts === true,
    showHours: look.showHours !== false,
    categoryIds: listOf(content.categoryIds, (id): id is string => typeof id === 'string'),
    goalId: typeof content.goalId === 'string' ? content.goalId : null,
    budget: oneOf(content.budget, BUDGET_PERIODS),
    prices: listOf(
      content.prices,
      (price): price is number => typeof price === 'number' && price > 0,
    ).slice(0, MOST_PRICES),
  };
}

/** `widgetPrefsJson` with the look alone, for the gallery's made-up month: its content is its own. */
export function widgetLookJson(widgetPrefsJson: string | null): string {
  const { ledgers: _ledgers, ...look } = stored(widgetPrefsJson);
  return JSON.stringify(look);
}

const LOOK_KEYS: ReadonlySet<string> = new Set<keyof WidgetLook>([
  'theme',
  'color',
  'hideAmounts',
  'showHours',
]);

/** `widgetPrefsJson` after a change, with the other ledgers' choices as they were. */
export function changedWidgetPrefs(settings: PrefsSettings, change: Partial<WidgetPrefs>): string {
  const { ledgers, ...look } = stored(settings.widgetPrefsJson);
  const ledgerId = settings.activeLedgerId || DEFAULT_LEDGER_ID;
  const changed = (isLook: boolean) =>
    Object.fromEntries(Object.entries(change).filter(([key]) => LOOK_KEYS.has(key) === isLook));
  return JSON.stringify({
    ...look,
    ...changed(true),
    ledgers: { ...ledgers, [ledgerId]: { ...ledgers?.[ledgerId], ...changed(false) } },
  });
}

/** The categories picked for Quick Add that are still there, in the order they were picked. */
export function pickedCategories<T extends { id: string; type?: Category['type'] }>(
  categories: readonly T[],
  pickedIds: readonly string[],
): T[] {
  return pickedIds.flatMap(
    (pickedId) => categories.find(({ id, type }) => id === pickedId && type === 'expense') ?? [],
  );
}

/** The prices typed for Price in Hours, as it lists them: each once, the lowest first. */
export const typedPrices = (typed: readonly (number | null)[]): number[] =>
  [...new Set(typed.filter((price): price is number => price !== null && price > 0))].sort(
    (a, b) => a - b,
  );
