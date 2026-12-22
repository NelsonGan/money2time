import {
  contributionAfter,
  contributionFrom,
  contributionTrade,
  dueContributions,
} from '~/features/investments/lib/contributions';
import { buildRateTable } from '~/utils/currency';

const money = { id: 'c1', amount: 500, moneyAccountId: null };
const monthly = { pattern: 'monthly', interval: 1 } as const;

describe('money an investment is given by itself', () => {
  it('moves whole cents between currencies, so no cash is left behind', () => {
    const table = buildRateTable('MYR', [
      { baseCurrency: 'MYR', quoteCurrency: 'USD', rate: 1 / 4.43275 },
    ] as never);
    const paid = contributionTrade(
      { currency: 'USD' },
      { id: 'savings', currency: 'MYR' },
      { id: 'bank', currency: 'MYR' },
      100,
      '2026-12-01',
      table,
    )!;
    expect(paid.transfer!.amount).toBe(Math.round(paid.transfer!.amount * 100) / 100);
    expect(paid.transfer!.amount).toBeCloseTo(443.28, 1);
    expect(paid.cashAmount).toBe(-paid.transfer!.amount);
  });

  it('goes on from the first, keeping its day after a shorter month', () => {
    const contribution = contributionAfter('2026-01-31', monthly, money)!;
    expect(contribution).toEqual({ ...money, ...monthly, anchorDay: 31, startDate: '2026-02-28' });
    expect(dueContributions(contribution, '2026-04-30')).toEqual({
      days: ['2026-02-28', '2026-03-31', '2026-04-30'],
      nextDate: '2026-05-31',
    });
  });

  it('takes its day from the start when none is given, as an assistant can leave it', () => {
    const contribution = { ...money, ...monthly, anchorDay: null, startDate: '2026-01-31' };
    expect(dueContributions(contribution, '2026-03-31').days).toEqual([
      '2026-01-31',
      '2026-02-28',
      '2026-03-31',
    ]);
    expect(contributionFrom(contribution, new Set(['2026-01-31']), '2026-03-31')).toMatchObject({
      anchorDay: 31,
      startDate: '2026-02-28',
    });
    const all = new Set(['2026-01-31', '2026-02-28']);
    expect(contributionFrom(contribution, all, '2026-02-28').startDate).toBe('2026-03-31');
  });

  it('keeps the day it was moved to, over an anchor left from before', () => {
    const moved = { ...money, ...monthly, anchorDay: 1, startDate: '2026-01-31' };
    expect(dueContributions(moved, '2026-03-31').days).toEqual([
      '2026-01-31',
      '2026-02-28',
      '2026-03-31',
    ]);
  });

  it('goes on after one a phone in a time zone ahead has added', () => {
    const contribution = { ...money, ...monthly, anchorDay: 25, startDate: '2026-11-25' };
    const added = new Set(['2026-11-25', '2026-12-25']);
    expect(contributionFrom(contribution, added, '2026-12-24').startDate).toBe('2027-01-25');
  });

  it('goes on for years of daily ones', () => {
    const daily = { ...money, pattern: 'daily', interval: 1, anchorDay: 1 } as const;
    const { days, nextDate } = dueContributions(
      { ...daily, startDate: '2020-01-01' },
      '2026-12-22',
    );
    expect(days).toHaveLength(2548);
    expect(nextDate).toBe('2026-12-23');
  });

  it('has none due before its day', () => {
    const contribution = contributionAfter('2026-12-01', monthly, money)!;
    expect(dueContributions(contribution, '2026-12-31').days).toEqual([]);
    expect(dueContributions(contribution, '2027-01-01').days).toEqual(['2027-01-01']);
  });

  it('is paid from a bank in its own currency, and waits for a rate', () => {
    const epf = { currency: 'MYR' };
    const account = { id: 'epf', currency: 'MYR' };
    const bank = { id: 'bank', currency: 'SGD' };
    const none = buildRateTable('MYR', []);
    expect(contributionTrade(epf, account, bank, 330, '2026-12-01', none)).toBeNull();
    // Not tracked, no money moves, so no rate is needed.
    expect(contributionTrade(epf, account, null, 330, '2026-12-01', none)).toMatchObject({
      quantity: 330,
      price: 1,
      cashAmount: null,
      transfer: null,
    });
    expect(
      contributionTrade(epf, account, { ...bank, currency: 'MYR' }, 330, '2026-12-01', none),
    ).toMatchObject({
      cashAmount: -330,
      transfer: { fromAccountId: 'bank', toAccountId: 'epf', amount: 330, toAmount: null },
    });
  });
});
