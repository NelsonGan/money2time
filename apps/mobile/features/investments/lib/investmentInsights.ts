import type {
  HoldingView,
  InvestmentAccountView,
} from '~/features/investments/hooks/useInvestmentAccounts';
import type { InvestmentHolding, InvestmentKind } from '~/types';
import { normalizeMoneyAmount } from '~/utils/formatters';
import { addDaysToDayKey } from '~/utils/recurringRules';

import { type ConvertAmount, holdingPosition, positionBefore } from './investmentMath';

/** How many steps the chart takes from its first day to its last. */
const STEPS = 12;
const DAY_MS = 86_400_000;
/** Payouts are told by month for about a year of them (365 days touch 13), then by year. */
const PAYOUT_MONTHS = 13;

/** Both days included. */
export interface Period {
  from: string;
  to: string;
}

/** The first day anything in `views` was owned; null with nothing recorded. */
export function firstOwned(views: readonly InvestmentAccountView[]): string | null {
  const days = views.flatMap(({ holdings }) =>
    holdings.flatMap(({ entries }) => entries.map(({ date }) => date)),
  );
  return days.length > 0 ? days.reduce((first, day) => (day < first ? day : first)) : null;
}

/** Days to draw, evenly apart, the first and the last of the period among them. */
export function daysOf({ from, to }: Period): string[] {
  const span = Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);
  const steps = Math.min(STEPS, Math.max(0, span));
  return Array.from({ length: steps + 1 }, (_, step) =>
    addDaysToDayKey(from, steps === 0 ? 0 : Math.round((span * step) / steps)),
  );
}

/** From a holding's currency to the page's, by way of its account's as the total on the card goes. */
function toPage(
  view: InvestmentAccountView,
  { holding }: HoldingView,
  currency: string,
  convert: ConvertAmount,
) {
  return (amount: number) =>
    convert(
      convert(amount, holding.currency, view.account.currency),
      view.account.currency,
      currency,
    );
}

export interface InsightPoint {
  day: string;
  /** What was held is worth, and what it cost. */
  worth: number;
  invested: number;
  byKind: Partial<Record<InvestmentKind, number>>;
}

/** What `views` came to on each day, cash left out, in `currency`. */
export function worthOnDays(
  views: readonly InvestmentAccountView[],
  days: readonly string[],
  currency: string,
  convert: ConvertAmount,
): InsightPoint[] {
  return days.map((day) => {
    let worth = 0;
    let invested = 0;
    const byKind: InsightPoint['byKind'] = {};
    for (const view of views) {
      for (const item of view.holdings) {
        const { holding, entries } = item;
        const position = holdingPosition(holding, entries, day);
        const here = toPage(view, item, currency, convert);
        const value = here(position.value);
        worth += value;
        invested += here(position.invested);
        byKind[holding.kind] = (byKind[holding.kind] ?? 0) + value;
      }
    }
    return {
      day,
      worth: normalizeMoneyAmount(worth),
      invested: normalizeMoneyAmount(invested),
      byKind,
    };
  });
}

export interface HoldingResult {
  holding: InvestmentHolding;
  /** What is held at the end of the period is worth. */
  worth: number;
  /** What it made in the period: its price, what it paid out, and what sales gained. */
  made: number;
  /** `made` over what it was worth at the start and the money put in since; null with neither. */
  ratio: number | null;
}

/**
 * What units had gained when they moved to another account, in their currency, by
 * the move. The cost goes along, so in the account they left that gain is gone.
 */
export function moveGains(views: readonly InvestmentAccountView[]): ReadonlyMap<string, number> {
  const gains = new Map<string, number>();
  for (const { holdings } of views) {
    for (const { holding, entries } of holdings) {
      for (const entry of entries) {
        if (entry.type !== 'move' || !entry.moveId || entry.quantity >= 0) continue;
        const { price } = positionBefore(holding, entries, entry.date, entry);
        gains.set(entry.moveId, -entry.quantity * (price - entry.price));
      }
    }
  }
  return gains;
}

/**
 * How each holding did in a period, best first; ones that had no part in it are
 * left out. With `moved`, a move is neither a gain nor a loss: each account has
 * what the units made while they were there. Without, their gain goes with them,
 * as it does on the total card.
 */
export function resultsOver(
  views: readonly InvestmentAccountView[],
  { from, to }: Period,
  currency: string,
  convert: ConvertAmount,
  moved?: ReadonlyMap<string, number>,
): HoldingResult[] {
  return views
    .flatMap((view) =>
      view.holdings.flatMap((item): HoldingResult[] => {
        const { holding, entries } = item;
        const here = toPage(view, item, currency, convert);
        const madeBy = (day: string) => {
          const { value, invested, income, realisedGain } = holdingPosition(holding, entries, day);
          // Each brought over by itself, as the card's figures are, so they agree to the cent.
          const made = here(value) - here(invested) + here(income) + here(realisedGain);
          return { value: here(value), made };
        };
        // One first bought in the period is measured from its purchase.
        const owned = entries.some(({ date }) => date < from);
        const start = owned ? madeBy(addDaysToDayKey(from, -1)) : { value: 0, made: 0 };
        const end = madeBy(to);
        let made = end.made - start.made;
        let base = start.value;
        for (const { type, date, quantity, price, fee, moveId } of entries) {
          if (date < from || date > to) continue;
          if (type === 'buy') base += here(quantity * price + fee);
          if (type !== 'move') continue;
          const gained = here(moved?.get(moveId ?? '') ?? 0);
          made += quantity < 0 ? gained : -gained;
          if (quantity > 0) base += here(quantity * price) + gained;
        }
        made = normalizeMoneyAmount(made);
        if (end.value <= 0 && base <= 0 && made === 0) return [];
        return [{ holding, worth: end.value, made, ratio: base > 0 ? made / base : null }];
      }),
    )
    .sort((a, b) => b.made - a.made);
}

export interface PayoutBar {
  /** `2026-11`, or `2026` when they are by year. */
  key: string;
  amount: number;
}

/** Dividends, interest and rent of a period by month, or by year when it is longer than one. */
export function payoutsOver(
  views: readonly InvestmentAccountView[],
  { from, to }: Period,
  currency: string,
  convert: ConvertAmount,
): { total: number; bars: PayoutBar[] } {
  const paid = views.flatMap((view) =>
    view.holdings.flatMap((item) => {
      const here = toPage(view, item, currency, convert);
      return item.entries
        .filter(({ type, date }) => type === 'dividend' && date >= from && date <= to)
        .map(({ date, price }) => ({ date, amount: here(price) }));
    }),
  );
  if (paid.length === 0) return { total: 0, bars: [] };
  const year = (day: string) => Number(day.slice(0, 4));
  const month = (day: string) => year(day) * 12 + Number(day.slice(5, 7)) - 1;
  const months = month(to) - month(from) + 1;
  const keys =
    months <= PAYOUT_MONTHS
      ? Array.from({ length: months }, (_, index) => {
          const at = month(from) + index;
          return `${Math.floor(at / 12)}-${String((at % 12) + 1).padStart(2, '0')}`;
        })
      : Array.from({ length: year(to) - year(from) + 1 }, (_, index) => String(year(from) + index));
  const sum = (amounts: { amount: number }[]) =>
    normalizeMoneyAmount(amounts.reduce((all, { amount }) => all + amount, 0));
  return {
    total: sum(paid),
    bars: keys.map((key) => ({
      key,
      amount: sum(paid.filter(({ date }) => date.startsWith(key))),
    })),
  };
}
