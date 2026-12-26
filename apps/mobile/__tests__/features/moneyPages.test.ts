import {
  MONEY_PAGE_META,
  MONEY_PAGES,
  type MoneyPage,
  parseMoneyPages,
  serializeMoneyPages,
} from '~/features/money/lib/moneyPages';
import { getTutorial } from '~/features/tutorials/content/tutorials';

describe('the order of the money pages', () => {
  it('is the usual one when none, or nothing readable, is stored', () => {
    for (const stored of [null, undefined, '', 'nonsense', '{"a":1}', '[]']) {
      expect(parseMoneyPages(stored)).toEqual([...MONEY_PAGES]);
    }
  });

  it('keeps a stored order, and stores nothing for the usual one', () => {
    const order: MoneyPage[] = [...MONEY_PAGES].reverse();
    expect(parseMoneyPages(serializeMoneyPages(order))).toEqual(order);
    expect(serializeMoneyPages(MONEY_PAGES)).toBeNull();
  });

  it('always has every page once, whatever version saved it', () => {
    const pages = parseMoneyPages('["budget","crypto","budget","goals"]');
    expect(pages.slice(0, 3)).toEqual(['budget', 'goals', 'accounts']);
    expect([...pages].sort()).toEqual([...MONEY_PAGES].sort());
  });
});

it('has a tutorial for every page to link from its empty state', () => {
  const missing = MONEY_PAGES.filter((page) => !getTutorial(MONEY_PAGE_META[page].tutorial));
  expect(missing).toEqual([]);
});
