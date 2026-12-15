import { demoAssistantData } from '~/features/assistant/dev/demoAssistantData';
import { buildContextBlock } from '~/features/assistant/engine/context';
import { runAssistantTool } from '~/features/assistant/engine/tools';
import { type Dataset, isToolError } from '~/features/assistant/engine/types';
import {
  goalsPage,
  instalmentsPage,
  reimbursementsPage,
  settleUpPage,
  taxReliefPage,
} from '~/features/assistant/lib/pageFacts';
import type { AssistantPage } from '~/features/assistant/lib/pages';
import { catalogQuestions } from '~/features/assistant/lib/suggestionCatalog';
import { accountPage } from '~/features/assistant/lib/suggestions';

import { seedCatalog } from '../../../scripts/assistant-eval/seedCatalog';

// require, not import: the app's typecheck does not know Workers types.
const worker = require('../../../../cloudflare/workers/receipt-scanner/src/assistant/tools');
const prompt = require('../../../../cloudflare/workers/receipt-scanner/src/assistant/prompt');

const TODAY = '2026-12-07';
const { data } = demoAssistantData('malaysia', TODAY);

function run(name: string, input: Record<string, unknown> = {}): Dataset {
  const output = runAssistantTool(data, name, input, 'r1');
  if (isToolError(output)) throw new Error(`${name}: ${output.error}`);
  return output;
}

const rowOf = (dataset: Dataset, name: string) => dataset.rows.find((row) => row.name === name)!;

describe('toolset 4', () => {
  const names = (toolset: number) =>
    worker.toolsFor(toolset, ['read']).map((tool: { name: string }) => tool.name);
  const inputsOf = (toolset: number, name: string) =>
    Object.keys(
      worker.toolsFor(toolset, ['read']).find((tool: { name: string }) => tool.name === name)
        .input_schema.properties,
    );

  it('reads who owes whom and the payback filters only for apps that run them', () => {
    expect(names(3)).not.toContain('get_shared_balances');
    expect(names(4)).toContain('get_shared_balances');
    expect(inputsOf(3, 'list_transactions')).not.toContain('reimbursement');
    expect(inputsOf(4, 'list_transactions')).toEqual(
      expect.arrayContaining(['reimbursement', 'receipt']),
    );
    expect(inputsOf(4, 'get_recurring')).toContain('within_days');
    expect(inputsOf(4, 'net_worth_history')).toContain('accounts');
    expect(prompt.assistantPromptVersion(4)).toBe(8);
    expect(prompt.assistantSystemPrompt(3)).not.toMatch(/statement_unpaid/);
    expect(prompt.assistantSystemPrompt(4)).toMatch(/statement_unpaid/);
  });
});

describe('where each account stands', () => {
  const accounts = run('get_accounts');

  it("gives a card's bill, its due date and the statement running now", () => {
    const card = rowOf(accounts, 'CIMB Visa');
    expect(card.cycle_from).toBe('2026-11-18');
    expect(card.cycle_to).toBe('2026-12-17');
    expect(card.due_date).toBe('2026-12-08');
    expect(Number(card.statement_unpaid) + Number(card.unbilled)).toBeCloseTo(
      Number(card.balance),
      2,
    );
  });

  it('says a card paid beyond what it owed is in credit, with no bill', () => {
    const card = data.accounts.find((account) => account.name === 'CIMB Visa')!;
    const overpaid = {
      ...data,
      accountBalances: data.accountBalances.map((b) =>
        b.accountId === card.id ? { ...b, balance: -45.5 } : b,
      ),
    };
    const row = (
      runAssistantTool(overpaid, 'get_accounts', { types: ['credit'] }, 'r1') as Dataset
    ).rows.find((r) => r.name === 'CIMB Visa')!;
    expect(row.statement_unpaid).toBe(0);
    expect(row.unbilled).toBe(0);
    expect(row.overpaid).toBe(45.5);
    expect(rowOf(accounts, 'CIMB Visa').overpaid).toBe(undefined);
  });

  it("splits a card's charges moved to other accounts from its spending", () => {
    const card = data.accounts.find((account) => account.name === 'CIMB Visa')!;
    const wallet = data.accounts.find((account) => account.type === 'debit')!;
    const topUp = {
      ...data.transactions.find((tx) => tx.type === 'transfer')!,
      id: 'top-up',
      date: `${TODAY}T02:00:00.000Z`,
      amount: 50,
      fromAccountId: card.id,
      toAccountId: wallet.id,
    };
    const facts = runAssistantTool(
      { ...data, transactions: [...data.transactions, topUp] },
      'get_accounts',
      { types: ['credit'] },
      'r1',
    ) as Dataset;
    const row = facts.rows.find((r) => r.name === 'CIMB Visa')!;
    expect(row.unbilled_transfers).toBe(50);
    expect(Number(row.unbilled)).toBeGreaterThanOrEqual(50);
    expect(Number(row.unbilled_spending)).toBeCloseTo(Number(row.unbilled) - 50, 2);
    expect(rowOf(run('get_accounts', { types: ['credit'] }), 'CIMB Visa').unbilled_transfers).toBe(
      undefined,
    );
  });

  it("says what an account's money is for and whether net worth counts it", () => {
    const grouped = {
      ...data,
      accounts: data.accounts.map((account) =>
        account.type === 'debit' && account.name === 'Maybank Savings'
          ? { ...account, accountGroup: 'Investments', includeInTotals: false }
          : account,
      ),
    };
    const row = (runAssistantTool(grouped, 'get_accounts', {}, 'r1') as Dataset).rows.find(
      (r) => r.name === 'Maybank Savings',
    )!;
    expect(row.group).toBe('Investments');
    expect(row.in_net_worth).toBe(false);
    const accountsOut = runAssistantTool(grouped, 'get_accounts', {}, 'r1') as Dataset;
    expect(accountsOut.meta?.not_in_net_worth).toBe('Maybank Savings');
    const history = runAssistantTool(
      grouped,
      'net_worth_history',
      { accounts: ['Maybank Savings'] },
      'r2',
    ) as Dataset;
    expect(history.meta?.not_in_net_worth).toBe('Maybank Savings');
    expect(
      (runAssistantTool(grouped, 'net_worth_history', {}, 'r3') as Dataset).meta?.not_in_net_worth,
    ).toBe(undefined);
    expect(buildContextBlock(grouped, { language: 'English' })).toContain(
      'Maybank Savings (bank/cash, group Investments, not in net worth)',
    );
  });

  it("adds a loan's payments made and left up to its whole cost", () => {
    const loan = rowOf(accounts, 'Myvi Car Loan');
    expect(Number(loan.paid_so_far) + Number(loan.left_to_pay)).toBeCloseTo(
      Number(loan.total_repayable),
      2,
    );
    expect(Number(loan.payments_made) * Number(loan.monthly_payment)).toBeCloseTo(
      Number(loan.paid_so_far),
      2,
    );
    expect(loan.started).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('puts the statement, pay cycle and what is waiting in the context', () => {
    const block = buildContextBlock(data, { language: 'English' });
    expect(block).toContain(
      'current statement period 2026-11-18 to 2026-12-17, bill due 2026-12-08',
    );
    expect(block).toContain('RM620 a month on the 5th');
    expect(block).toMatch(/Regular income: Salary RM8,4\d\d monthly, next on 2026-12-25/);
    const pending = run('list_transactions', { reimbursement: 'pending' });
    const owed = run('get_shared_balances');
    expect(block).toContain(
      `${pending.meta.matched} reimbursements pending (RM${Math.round(Number(pending.meta.matched_total))})`,
    );
    expect(block).toContain(`friends owe the user RM${owed.meta.owed_to_you}`);
    // An account in another currency gives its own figures in that currency.
    const inUsd = {
      ...data,
      accounts: data.accounts.map((account) =>
        account.name === 'Myvi Car Loan' ? { ...account, currency: 'USD' } : account,
      ),
    };
    expect(buildContextBlock(inUsd, { language: 'English' })).toContain(
      'Myvi Car Loan (loan, USD, 620 USD a month on the 5th',
    );

    const singapore = demoAssistantData('singapore', TODAY).data;
    const cycle = buildContextBlock(singapore, { language: 'English' });
    expect(cycle).toContain("Months follow the user's pay cycle, starting on the 25th");
    expect(cycle).toContain('"this month" (2026-11) is 2026-11-25 to 2026-12-24');
  });
});

describe('figures the model would otherwise work out', () => {
  it('compares a running month with the same days of the last', () => {
    const compare = run('compare', { period: '2026-12', baseline: '2026-11' });
    expect(compare.meta.baseline_to).toBe('2026-11-07');
    // The same month so far, asked as days.
    const asDays = run('compare', {
      period: { from: '2026-12-01', to: TODAY },
      baseline: { from: '2026-11-01', to: '2026-11-30' },
    });
    expect(asDays.meta.baseline_to).toBe('2026-11-07');
    // This year so far against the whole of last year: up to the same day too.
    const yearSoFar = run('compare', {
      period: { from: '2026-01-01', to: TODAY },
      baseline: '2025',
    });
    expect(yearSoFar.meta.baseline_to).toBe('2025-12-07');
    expect(compare.meta.baseline_full_to).toBe('2026-11-30');
    expect(Number(compare.meta.baseline_full_total)).toBeGreaterThan(
      Number(compare.meta.baseline_total),
    );
  });

  it('lists what falls due soon by date, with its total', () => {
    const due = run('get_recurring', { within_days: 14 });
    const dates = due.rows.map((row) => String(row.next));
    expect(dates).toEqual([...dates].sort());
    expect(dates.every((date) => date >= TODAY && date <= String(due.meta.to))).toBe(true);
    const sum = due.rows.reduce((total, row) => total + Number(row.amount), 0);
    expect(Number(due.meta.due_total)).toBeCloseTo(sum, 2);
    for (const row of due.rows) {
      const days = (Date.parse(String(row.next)) - Date.parse(TODAY)) / 86_400_000;
      expect(row.in_days).toBe(days);
    }
  });

  it('tells entries dated after today apart from what was spent', () => {
    const planned = {
      ...data.transactions[0],
      id: 'planned',
      date: '2027-03-01T04:00:00.000Z',
    };
    const context = buildContextBlock(
      { ...data, transactions: [...data.transactions, planned] },
      { language: 'English' },
    );
    expect(context).toMatch(/the latest on 2026-12-0\d;/);
    expect(context).toContain('1 more is dated after today (up to 2027-03-01)');
  });

  it('adds up the rows it shows when it shows only some', () => {
    const top = run('list_transactions', {
      from: '2026-11',
      to: '2026-11',
      sort: 'amount_desc',
      limit: 5,
    });
    const sum = top.rows.reduce((total, row) => total + Number(row.amount), 0);
    expect(Number(top.meta.shown_total)).toBeCloseTo(sum, 2);
  });

  it('averages a series only from when entries begin', () => {
    const series = run('summarize', { from: '2018-01', to: '2026-12', group_by: 'year' });
    const started = String(series.meta.average_from);
    const years = series.rows.filter((row) => String(row.label) >= started && row.label !== '2026');
    const mean = years.reduce((total, row) => total + Number(row.value), 0) / years.length;
    expect(started > '2018').toBe(true);
    expect(Number(series.meta.average)).toBeCloseTo(mean, 1);
  });

  it('names the biggest buckets of a series', () => {
    const days = run('summarize', { group_by: 'day', from: '2026-11', to: '2026-11' });
    const top = [...days.rows].sort((a, b) => Number(b.value) - Number(a.value)).slice(0, 3);
    expect(days.meta.highest).toBe(top.map((row) => `${row.label} ${row.value}`).join('; '));
  });

  it('says which categories a word search mixes', () => {
    const grab = run('summarize', { search: 'grab', group_by: 'year' });
    const parts = String(grab.meta.search_categories).split('; ');
    expect(parts.length).toBeGreaterThan(1);
    const sum = parts.reduce(
      (total, part) => total + Number(/ ([\d.]+) \(\d+\)$/.exec(part)![1]),
      0,
    );
    expect(sum).toBeCloseTo(Number(grab.meta.total), 1);
    expect(run('list_transactions', { search: 'grab' }).meta.search_categories).toBe(
      grab.meta.search_categories,
    );
  });

  it("reads each category's part of the recurring bills and their hours", () => {
    const bills = run('get_recurring', { type: 'expense' });
    const parts = String(bills.meta.per_month_by_category)
      .split('; ')
      .map((part) => Number(/ ([\d.]+) \(/.exec(part)![1]));
    expect(parts.reduce((sum, value) => sum + value, 0)).toBeCloseTo(
      Number(bills.meta.per_month_total),
      1,
    );
    expect(String(bills.meta.per_month_by_category)).toContain('Subscriptions 267.7 (5, ');
    expect(Number(bills.meta.per_month_hours)).toBeGreaterThan(0);
  });

  it('ends net worth history today and says what planned entries will change', () => {
    const before = run('net_worth_history', { months: 3 });
    expect(before.meta.after_today).toBeUndefined();
    const bank = data.accounts.find(
      (account) => account.type === 'debit' && account.includeInTotals,
    )!;
    const planned = {
      ...data.transactions.find((tx) => tx.type === 'expense')!,
      id: 'planned',
      date: '2027-01-15T02:00:00.000Z',
      amount: 100,
      accountAmount: null,
      accountId: bank.id,
      currency: data.currency,
    };
    const after = runAssistantTool(
      { ...data, transactions: [...data.transactions, planned] },
      'net_worth_history',
      { months: 3 },
      'r1',
    ) as Dataset;
    expect(after.meta.end).toBe(before.meta.end);
    expect(after.meta.after_today).toBe(-100);
    // The Accounts page's own figure, so the model never adds the two up.
    expect(before.meta.accounts_page).toBe(run('get_accounts').meta.net_worth);
  });

  it('finds claims waiting to be paid back even when they do not count as spending', () => {
    const counted = run('list_transactions', { reimbursement: 'pending' });
    expect(Number(counted.meta.matched)).toBeGreaterThan(0);
    const apart = runAssistantTool(
      { ...data, reimbursementsCountAsExpense: false },
      'list_transactions',
      { reimbursement: 'pending' },
      'r1',
    ) as Dataset;
    expect(apart.meta.matched).toBe(counted.meta.matched);
  });

  it("adds up a foreign trip in its own currency, whatever today's rate", () => {
    const foreign = data.transactions.find(
      (tx) => tx.type === 'expense' && !tx.deletedAt && tx.currency !== data.currency,
    )!;
    const input = { currencies: [foreign.currency], from: '2020-01-01', to: TODAY };
    const atToday = run('list_transactions', input);
    expect(atToday.meta.original_total).toMatch(new RegExp(` ${foreign.currency}$`));
    const rateMoved = runAssistantTool(
      {
        ...data,
        toReporting: (value: number, code: string) => data.toReporting(value, code) * 1.1,
      },
      'list_transactions',
      input,
      'r1',
    ) as Dataset;
    expect(rateMoved.meta.original_total).toBe(atToday.meta.original_total);
  });

  it('reads the peak of net worth and the change since last year ended', () => {
    const history = run('net_worth_history', { months: 12 });
    const changes = history.rows.slice(1).map((row) => Number(row.change));
    if (Math.max(...changes) > 0) expect(history.meta.biggest_rise).toBe(Math.max(...changes));
    if (Math.min(...changes) < 0) expect(history.meta.biggest_fall).toBe(Math.min(...changes));
    const values = history.rows.map((row) => Number(row.net_worth));
    expect(Number(history.meta.peak)).toBe(Math.max(...values));
    expect(Number(history.meta.low)).toBe(Math.min(...values));
    expect(Number(history.meta.change_this_year)).toBeCloseTo(
      Number(history.meta.end) - Number(history.meta.last_year_end),
      2,
    );
  });

  it('lists the transfers in and out of an account asked about', () => {
    const transfer = data.transactions.find(
      (tx) => !tx.deletedAt && tx.type === 'transfer' && tx.toAccountId && tx.date < TODAY,
    )!;
    const to = data.accounts.find((account) => account.id === transfer.toAccountId)!;
    const from = data.accounts.find((account) => account.id === transfer.fromAccountId)!;
    const day = transfer.date.slice(0, 7);
    for (const account of [to, from]) {
      const listed = run('list_transactions', {
        accounts: [account.name],
        type: 'transfer',
        from: day,
        to: day,
        limit: 50,
      });
      const row = listed.rows.find((r) => r._id === transfer.id)!;
      expect([row.account, row.to]).toEqual([from.name, to.name]);
    }
  });

  it('gives an instalment payment the price of its whole plan', () => {
    const payment = run('list_transactions', { search: 'iPhone', limit: 1 }).rows[0];
    expect(payment.instalment).toBe('4/12');
    // The plan's own price, not 12 × 499.92 rounded payments (5999.04).
    expect(payment.plan_total).toBe(5999);
  });

  it("follows one account's balance", () => {
    const savings = run('net_worth_history', { months: 6, accounts: ['Maybank Savings'] });
    expect(savings.meta.accounts).toBe('Maybank Savings');
    expect(Number(savings.meta.end)).toBeCloseTo(
      Number(rowOf(run('get_accounts'), 'Maybank Savings').balance),
      2,
    );
  });

  it('nets what each friend owes against what the user owes them', () => {
    const owed = run('get_shared_balances');
    const sum = owed.rows.reduce((total, row) => total + Number(row.net), 0);
    expect(Number(owed.meta.net)).toBeCloseTo(sum, 2);
  });

  it("leaves out the bills the app's groups settle, as the Balances page does", () => {
    const owed = run('get_shared_balances');
    const billIds = data.transactions
      .filter((tx) => !tx.deletedAt && tx.splits?.some((split) => !split.isSelf))
      .map((tx) => tx.id);
    expect(billIds.length).toBeGreaterThan(0);
    // Every split bill settled in a group: nothing is left on the page.
    const none = runAssistantTool(
      { ...data, settledInGroups: new Set(billIds) },
      'get_shared_balances',
      {},
      'r1',
    ) as Dataset;
    expect(none.rows).toHaveLength(0);
    // No group settles anything (the group's sharing ended): all of them count.
    const all = runAssistantTool(
      { ...data, settledInGroups: new Set() },
      'get_shared_balances',
      {},
      'r1',
    ) as Dataset;
    expect(Number(all.meta.owed_to_you)).toBeGreaterThanOrEqual(Number(owed.meta.owed_to_you));
  });

  it('counts transfers from the statement day on, also those saved as a bare day', () => {
    const card = data.accounts.find((account) => account.type === 'credit')!;
    const before = rowOf(run('get_accounts', { types: ['credit'] }), card.name);
    const cycleFrom = String(before.cycle_from);
    const topUp = {
      ...data.transactions.find((tx) => tx.type === 'transfer')!,
      id: 'topup-on-statement-day',
      date: cycleFrom,
      amount: 50,
      fromAccountId: card.id,
      toAccountId: data.accounts.find((account) => account.type === 'debit')!.id,
      accountId: null,
      countsAsExpense: false,
      deletedAt: null,
    };
    const balances = data.accountBalances.map((balance) =>
      balance.accountId === card.id ? { ...balance, balance: balance.balance + 50 } : balance,
    );
    const output = runAssistantTool(
      { ...data, transactions: [...data.transactions, topUp], accountBalances: balances },
      'get_accounts',
      { types: 'credit' },
      'r1',
    ) as Dataset;
    const after = rowOf(output, card.name);
    expect(Number(after.unbilled_transfers ?? 0)).toBeCloseTo(
      Number(before.unbilled_transfers ?? 0) + 50,
      2,
    );
  });
});

describe('page questions', () => {
  // The questions the Worker serves for these pages, in English.
  const catalog = seedCatalog('en');
  const questionsOf = (page: AssistantPage) =>
    catalogQuestions(catalog, page.id, page.facts).map((item) => item.question);

  it('asks what moved through an account nothing is paid from, not what it spent', () => {
    const account = { name: 'IBKR', type: 'debit' };
    expect(questionsOf(accountPage(account, 'December 2026'))).toEqual([
      'What did I spend from IBKR in December 2026?',
      'How has my IBKR balance changed?',
      'What were my biggest IBKR payments?',
    ]);
    expect(questionsOf(accountPage(account, 'December 2026', undefined, false))).toEqual([
      'How has my IBKR balance changed?',
      'What went in and out of IBKR in December 2026?',
    ]);
  });

  it("asks about a card's bill and a loan's payoff, on their own inner pages", () => {
    const card = accountPage({ name: 'CIMB Visa', type: 'credit' }, 'Nov 18 – Dec 17');
    expect(card.id).toBe('account/credit');
    expect(questionsOf(card)[0]).toBe("What's my CIMB Visa bill, and when is it due?");
    const loan = accountPage({ name: 'Myvi', type: 'loan' }, 'December 2026');
    expect(questionsOf(loan)).toEqual([
      'When will Myvi be paid off?',
      'How much is left to pay on Myvi?',
    ]);
  });

  it('asks about the goals there are, or what a first one could take', () => {
    // None yet: what a first goal could take, and no saved total to quote.
    const none = goalsPage([], 'RM0.00');
    expect(questionsOf(none)).toEqual([
      'How much could I put toward a goal each month?',
      'Where could I save more each month?',
    ]);
    expect(none.context.detail).toBeUndefined();
    const page = goalsPage(
      [{ name: 'Car', progress: 'RM2,000 of RM5,000', targetDate: '2027-06-01', pace: 'behind' }],
      'RM2,000',
    );
    expect(page.context.description).toContain('Car: RM2,000 of RM5,000 by 2027-06-01 (behind)');
    expect(questionsOf(page)).toHaveLength(3);
  });

  it("puts the Tax Relief page's figures in its line, the most room first", () => {
    const page = taxReliefPage({
      profile: 'Aiman · YA2026',
      country: 'MY',
      money: (amount) => `RM${amount}`,
      totalRelief: 'RM12,000',
      lines: [
        { title: 'Lifestyle', claimed: 2000, limit: 2500 },
        { title: 'Medical', claimed: 0, limit: 10000 },
        { title: 'EPF', claimed: 4000, limit: 4000 },
      ],
    });
    expect(page.context.description).toContain(
      'Room left: Medical RM10000 left; Lifestyle RM500 left.',
    );
    expect(page.context.description).toContain('no tool reads tax relief');
  });

  it('offers what a page can answer when it is empty', () => {
    const none = reimbursementsPage(0, 'RM0.00');
    expect(questionsOf(none)).toEqual(['How much have I been paid back this year?']);
    expect(none.context.detail).toBeUndefined();
    expect(questionsOf(settleUpPage([]))).toEqual(['Who do I split bills with most?']);
    expect(questionsOf(instalmentsPage([]))).toEqual(['What do my recurring payments total?']);
  });
});
