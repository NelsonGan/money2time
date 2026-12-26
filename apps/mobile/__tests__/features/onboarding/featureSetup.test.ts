import { classifyCategoryIcon } from '~/constants/categoryIcons';
import { resolveItemIconSource } from '~/constants/itemIcons';
import { getSubscriptionLogoMeta, searchSubscriptionLogos } from '~/constants/subscriptionLogos';
import { MONEY_PAGES, serializeMoneyPages } from '~/features/money/lib/moneyPages';
import { MAX_FEATURES, orderWithPicks, toggleFeature } from '~/features/onboarding/lib/features';
import {
  GOAL_IDEAS,
  POPULAR_ITEMS,
  POPULAR_SUBSCRIPTIONS,
} from '~/features/onboarding/lib/popularPicks';
import {
  amountOf,
  budgetOf,
  defaultPayFrom,
  isNamed,
  rankChoices,
} from '~/features/onboarding/lib/setupDrafts';
import { normalizeMoneyAmount } from '~/utils/formatters';

describe('picking features', () => {
  it('never takes Accounts out', () => {
    expect(toggleFeature(['accounts'], 'accounts')).toBeNull();
  });

  it('adds in the order tapped, up to four, and takes back', () => {
    const picked = toggleFeature(toggleFeature(['accounts'], 'items')!, 'budget')!;
    expect(picked).toEqual(['accounts', 'items', 'budget']);
    const full = toggleFeature(picked, 'goals')!;
    expect(full).toHaveLength(MAX_FEATURES);
    expect(toggleFeature(full, 'recurring')).toBeNull();
    expect(toggleFeature(full, 'items')).toEqual(['accounts', 'budget', 'goals']);
  });

  it('puts the picks first and keeps every page', () => {
    const order = orderWithPicks(['accounts', 'items', 'budget'], null);
    expect(order.slice(0, 4)).toEqual(['accounts', 'items', 'budget', 'investments']);
    expect([...order].sort()).toEqual([...MONEY_PAGES].sort());
    expect(serializeMoneyPages(orderWithPicks(['accounts'], null))).toBeNull();
  });

  it('leaves an order set before alone unless something is picked', () => {
    const stored = JSON.stringify([...MONEY_PAGES].reverse());
    expect(orderWithPicks(['accounts'], stored)).toEqual(JSON.parse(stored));
    expect(orderWithPicks(['accounts', 'goals'], stored).slice(0, 3)).toEqual([
      'accounts',
      'goals',
      'items',
    ]);
  });
});

describe('what the steps collect', () => {
  it('takes only amounts above zero', () => {
    expect(amountOf('12.50', 'MYR')).toBe(12.5);
    for (const text of ['', '0', '1.2.3', 'abc']) expect(amountOf(text, 'MYR')).toBeNull();
  });

  it('adds a budget up to its lines without float noise', () => {
    expect(budgetOf({ Food: '0.1', Bills: '0.2', Other: '' }, 'MYR')).toEqual({
      lines: [
        { key: 'Food', amount: 0.1 },
        { key: 'Bills', amount: 0.2 },
      ],
      total: 0.3,
    });
  });

  it('matches the categories in a currency with three decimals', () => {
    const { lines, total } = budgetOf({ Food: '1.004', Bills: '1.004', Other: '1.004' }, 'KWD');
    expect(lines).toHaveLength(3);
    expect(total).toBe(normalizeMoneyAmount(3.012));
  });

  it('pays from a card, then a bank, then cash', () => {
    const cash = { value: 'Cash', type: 'debit', accountGroup: 'Cash' } as const;
    const bank = { value: 'Bank', type: 'debit', accountGroup: 'Bank Accounts' } as const;
    const card = { value: 'Card', type: 'credit', accountGroup: 'Credit Cards' } as const;
    expect(defaultPayFrom([cash, bank, card])).toBe('Card');
    expect(defaultPayFrom([cash, bank])).toBe('Bank');
    expect(defaultPayFrom([cash])).toBe('Cash');
    expect(defaultPayFrom([])).toBeNull();
  });
});

it('finds a service by its full name, wherever the search ranks it', () => {
  for (const name of ['K+', 'Play', 'Three', 'du', 'Canal+', 'netflix']) {
    const [first] = rankChoices(searchSubscriptionLogos(name), name, 9);
    expect(first && isNamed(first, name)).toBe(true);
  }
});

it('offers only pictures the app ships', () => {
  expect(POPULAR_SUBSCRIPTIONS.filter((id) => !getSubscriptionLogoMeta(id))).toEqual([]);
  expect(POPULAR_ITEMS.filter(({ iconId }) => !resolveItemIconSource(iconId))).toEqual([]);
  expect(GOAL_IDEAS.filter(({ icon }) => classifyCategoryIcon(icon).kind !== 'bundled')).toEqual(
    [],
  );
});
