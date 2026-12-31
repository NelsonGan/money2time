import {
  type AccountOf,
  endsBeforeNextRun,
  newRecurringDetails,
  pickNextRun,
  recurringDetailsOf,
  recurringRuleInputOf,
  recurringTemplateOf,
  ruleLogoOf,
  ruleNameOf,
  shownWeekdays,
  toggleWeekday,
} from '~/features/settings/lib/recurringRuleDraft';
import type { Account, RecurringTransactionRule } from '~/types';

const accounts = [
  { id: 'bank', type: 'bank', currency: 'MYR' },
  { id: 'wallet', type: 'ewallet', currency: 'SGD' },
  {
    id: 'loan',
    type: 'loan',
    currency: 'MYR',
    loanCountAsExpense: true,
    loanPaymentCategoryId: 'cat-car',
  },
] as unknown as Account[];
const accountOf: AccountOf = (id) => accounts.find((account) => account.id === id);
const convertAmount = (amount: number, from: string, to: string) =>
  from === to ? amount : from === 'MYR' ? amount / 3 : amount * 3;

function rule(overrides: Partial<RecurringTransactionRule> = {}): RecurringTransactionRule {
  return {
    id: 'r1',
    name: 'Netflix',
    type: 'expense',
    amount: 55,
    currency: 'USD',
    accountId: 'bank',
    fromAccountId: null,
    toAccountId: null,
    categoryId: 'cat-tv',
    note: 'Family plan',
    logoId: null,
    recurrencePattern: 'monthly',
    recurrenceInterval: 3,
    nextRunDate: '2026-12-28',
    endDate: null,
    isActive: false,
    countsAsExpense: false,
    countsAsIncome: false,
    feeAmount: null,
    feeCurrency: null,
    feeSide: null,
    feeCategoryId: null,
    ...overrides,
  } as RecurringTransactionRule;
}

function reopenAndSave(saved: RecurringTransactionRule) {
  const template = recurringTemplateOf(saved, accountOf, convertAmount);
  return recurringRuleInputOf({
    template,
    details: recurringDetailsOf(saved),
    fallbackName: 'Fallback',
    rule: saved,
    openedFee: template.transferFee,
    accountOf,
  });
}

describe('saving a rule', () => {
  it('keeps everything about a rule opened and saved as it was', () => {
    expect(reopenAndSave(rule())).toMatchObject({
      name: 'Netflix',
      type: 'expense',
      amount: 55,
      currency: 'USD',
      accountId: 'bank',
      categoryId: 'cat-tv',
      note: 'Family plan',
      recurrencePattern: 'monthly',
      recurrenceInterval: 3,
      nextRunDate: '2026-12-28',
      endDate: null,
      isActive: false,
    });
  });

  it('keeps a transfer fee stored in another currency than its account', () => {
    const transfer = rule({
      type: 'transfer',
      accountId: null,
      categoryId: null,
      fromAccountId: 'bank',
      toAccountId: 'wallet',
      feeAmount: 2,
      feeCurrency: 'SGD',
      feeSide: 'from',
      feeCategoryId: 'cat-fee',
    });
    expect(recurringTemplateOf(transfer, accountOf, convertAmount).transferFee?.amount).toBe(6);
    expect(reopenAndSave(transfer)).toMatchObject({
      fromAccountId: 'bank',
      toAccountId: 'wallet',
      accountId: null,
      feeAmount: 2,
      feeCurrency: 'SGD',
      feeSide: 'from',
      feeCategoryId: 'cat-fee',
    });
  });

  it('reports a transfer into a loan the way the loan says', () => {
    const repayment = rule({
      type: 'transfer',
      accountId: null,
      categoryId: 'cat-car',
      countsAsExpense: true,
      fromAccountId: 'bank',
      toAccountId: 'loan',
    });
    // The loan's own choice is not offered in the editor as the transfer's.
    expect(recurringTemplateOf(repayment, accountOf, convertAmount).transaction).toMatchObject({
      countsAsExpense: false,
      categoryId: null,
    });
    expect(reopenAndSave(repayment)).toMatchObject({
      countsAsExpense: true,
      categoryId: 'cat-car',
    });
  });

  it('drops what only a transfer has once the rule becomes an expense', () => {
    const transfer = rule({
      type: 'transfer',
      accountId: null,
      fromAccountId: 'bank',
      toAccountId: 'wallet',
      countsAsExpense: true,
      feeAmount: 2,
      feeCurrency: 'MYR',
      feeSide: 'from',
    });
    expect(
      recurringRuleInputOf({
        template: {
          transaction: {
            type: 'expense',
            amount: 9,
            currency: 'MYR',
            date: '2027-01-05',
            accountId: 'bank',
            categoryId: 'cat-tv',
          },
          transferFee: null,
        },
        details: recurringDetailsOf(transfer),
        fallbackName: 'TV',
        rule: transfer,
        openedFee: recurringTemplateOf(transfer, accountOf, convertAmount).transferFee,
        accountOf,
      }),
    ).toMatchObject({
      type: 'expense',
      fromAccountId: null,
      toAccountId: null,
      countsAsExpense: false,
      feeAmount: null,
      feeCurrency: null,
    });
  });

  it('runs on the day of the details, not the transaction', () => {
    const input = recurringRuleInputOf({
      template: {
        transaction: { type: 'income', amount: 10, currency: 'MYR', date: '2026-12-23' },
        transferFee: null,
      },
      details: { ...newRecurringDetails('2027-01-31'), frequency: 'quarterly', interval: 2 },
      fallbackName: 'Salary',
      rule: null,
      openedFee: null,
      accountOf,
    });
    expect(input).toMatchObject({
      name: 'Salary',
      nextRunDate: '2027-01-31',
      recurrencePattern: 'monthly',
      recurrenceInterval: 6,
      isActive: true,
    });
  });
});

describe('the name and logo of a rule', () => {
  it('goes by its own name, then the note, then the fallback', () => {
    expect(ruleNameOf('Mine', { note: 'Note' }, 'TV')).toBe('Mine');
    expect(ruleNameOf(null, { note: ' Note ' }, 'TV')).toBe('Note');
    expect(ruleNameOf('  ', { note: null }, 'TV')).toBe('TV');
  });

  it('suggests a logo from the name until one, or none, is picked', () => {
    expect(ruleLogoOf(undefined, 'Netflix')).toBe('global/netflix');
    expect(ruleLogoOf(null, 'Netflix')).toBeNull();
    expect(ruleLogoOf('global/spotify', 'Netflix')).toBe('global/spotify');
  });
});

describe('endsBeforeNextRun', () => {
  const ended = { nextRunDate: '2026-12-28', endDate: '2026-12-01', isActive: false };
  it('stops an end before the next run', () => {
    expect(endsBeforeNextRun(ended, null)).toBe(true);
    expect(endsBeforeNextRun({ ...ended, endDate: '2026-12-28' }, null)).toBe(false);
    expect(endsBeforeNextRun({ ...ended, endDate: null }, null)).toBe(false);
  });
  it('lets a rule that ran its course be saved with its dates as they were', () => {
    expect(endsBeforeNextRun(ended, ended)).toBe(false);
    expect(endsBeforeNextRun({ ...ended, nextRunDate: '2027-01-28' }, ended)).toBe(true);
  });
  it('stops turning a rule that ran its course back on without a run left', () => {
    expect(endsBeforeNextRun({ ...ended, isActive: true }, ended)).toBe(true);
    expect(endsBeforeNextRun({ ...ended, isActive: true, endDate: null }, ended)).toBe(false);
  });
});

describe('weekdays of a rule', () => {
  // A Friday.
  const daily = { ...newRecurringDetails('2027-01-01'), frequency: 'daily' as const };
  const weekly = { ...daily, frequency: 'weekly' as const };

  it('shows them for an every-day and a weekly rule only', () => {
    expect(shownWeekdays(daily)).toHaveLength(7);
    expect(shownWeekdays({ ...daily, interval: 2 })).toBeNull();
    expect(shownWeekdays(weekly)).toEqual([5]);
    expect(shownWeekdays({ ...weekly, frequency: 'monthly' })).toBeNull();
  });

  it('skips weekends from an every-day rule in two taps, and goes back', () => {
    const noSaturday = { ...daily, ...toggleWeekday(daily, 6) };
    const workdays = { ...noSaturday, ...toggleWeekday(noSaturday, 0) };
    expect(workdays).toMatchObject({
      frequency: 'weekly',
      weekdays: [1, 2, 3, 4, 5],
      nextRunDate: '2027-01-01',
    });
    const withSaturday = { ...workdays, ...toggleWeekday(workdays, 6) };
    expect(toggleWeekday(withSaturday, 0)).toEqual({ frequency: 'daily', weekdays: null });
  });

  it('moves the next run on when its day is turned off, and keeps the last day', () => {
    const both = { ...weekly, ...toggleWeekday(weekly, 1) };
    expect(both).toMatchObject({ weekdays: [1, 5], nextRunDate: '2027-01-01' });
    const monday = { ...both, ...toggleWeekday(both, 5) };
    expect(monday).toMatchObject({ weekdays: null, nextRunDate: '2027-01-04' });
    expect(shownWeekdays(monday)).toEqual([1]);
    expect(toggleWeekday(monday, 1)).toEqual({});
  });

  it('puts a picked next run on one of several days; a single day follows the date', () => {
    const both = { ...weekly, weekdays: [1, 5] };
    expect(pickNextRun(both, '2027-01-02')).toEqual({ nextRunDate: '2027-01-04' });
    expect(pickNextRun(weekly, '2027-01-02')).toEqual({ nextRunDate: '2027-01-02' });
  });
});
