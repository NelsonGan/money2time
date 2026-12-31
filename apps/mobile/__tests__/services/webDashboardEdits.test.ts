import {
  createdAt,
  type EditLookup,
  type EditStep,
  editTransactionIds,
  MAX_EDIT_ROWS,
  planEdit,
  planKind,
  readEditRequest,
} from '~/services/webDashboardEdits';
import type {
  Account,
  AccountGroup,
  Category,
  RecurringTransactionRule,
  TransactionWithRelations,
} from '~/types';

const AT = '2026-10-01T10:00:00.000Z';
const NOW = new Date(2026, 9, 20, 14, 30);

function tx(id: string, patch: Partial<TransactionWithRelations> = {}): TransactionWithRelations {
  return {
    id,
    type: 'expense',
    amount: 10,
    currency: 'MYR',
    date: '2026-10-01T10:00:00.000Z',
    accountId: 'myr',
    fromAccountId: null,
    toAccountId: null,
    categoryId: 'food',
    note: 'Lunch',
    details: null,
    sentiment: 'neutral',
    reimbursable: false,
    reimbursementOfId: null,
    reimbursementTransactionId: null,
    countsAsExpense: false,
    accountAmount: null,
    toAmount: null,
    createdAt: AT,
    updatedAt: AT,
    deletedAt: null,
    ...patch,
  } as TransactionWithRelations;
}

const account = (id: string, patch: Partial<Account> = {}) =>
  ({
    id,
    name: id,
    type: 'debit',
    currency: 'MYR',
    startingBalance: 0,
    updatedAt: AT,
    deletedAt: null,
    ...patch,
  }) as Account;
const category = (id: string, type: 'expense' | 'income', patch: Partial<Category> = {}) =>
  ({
    id,
    name: id,
    type,
    parentId: null,
    icon: 'meal',
    updatedAt: AT,
    deletedAt: null,
    ...patch,
  }) as Category;
const rule = (id: string, patch: Partial<RecurringTransactionRule> = {}) =>
  ({
    id,
    name: 'Netflix',
    type: 'expense',
    amount: 50,
    currency: 'MYR',
    accountId: 'myr',
    categoryId: 'food',
    fromAccountId: null,
    toAccountId: null,
    note: null,
    logoId: null,
    recurrencePattern: 'monthly',
    recurrenceInterval: 1,
    nextRunDate: AT,
    endDate: null,
    isActive: true,
    updatedAt: AT,
    deletedAt: null,
    ...patch,
  }) as RecurringTransactionRule;

function lookup(patch: Partial<EditLookup> = {}): EditLookup {
  return {
    transactions: [],
    accounts: [
      account('myr'),
      account('usd', { currency: 'USD' }),
      account('card', { type: 'credit' }),
      account('old', { deletedAt: AT }),
    ],
    accountGroups: [{ id: 'g1', name: 'Bank', updatedAt: AT, deletedAt: null } as AccountGroup],
    categories: [
      category('food', 'expense'),
      category('coffee', 'expense', { parentId: 'food' }),
      category('salary', 'income'),
    ],
    recurringRules: [],
    investmentHoldings: [],
    balances: new Map([['myr', 100]]),
    reportingCurrency: 'MYR',
    currencies: ['MYR', 'USD'],
    isPro: true,
    convert: (amount, from, to) => (from === 'USD' && to === 'MYR' ? amount * 4 : amount / 4),
    isCategoryIcon: (id) => id === 'meal' || id === 'coffee',
    suggestIcon: () => 'coffee',
    extras: {},
    now: NOW,
    ...patch,
  };
}

const request = (ops: unknown[]) => {
  const read = readEditRequest({ type: 'edit', id: 'abcdefghijklmnop', token: 'tok', ops });
  if (read.kind !== 'request') throw new Error('unreadable');
  return read.request;
};

function steps(ops: unknown[], data: Partial<EditLookup> = {}): EditStep[] {
  const result = planEdit(request(ops), lookup(data));
  if (!result.ok) throw new Error(`refused: ${result.error}`);
  return result.plan.steps;
}

function refusal(ops: unknown[], data: Partial<EditLookup> = {}) {
  const result = planEdit(request(ops), lookup(data));
  if (result.ok) return null;
  return result.feature
    ? { error: result.error, feature: result.feature }
    : { error: result.error };
}

const update = (id: string, set: Record<string, unknown>) => ({
  entity: 'transaction',
  op: 'update',
  rows: [{ id, at: AT }],
  set,
});

describe('readEditRequest', () => {
  it('reads every entity', () => {
    const read = request([
      {
        entity: 'transaction',
        op: 'create',
        tx: { type: 'expense', amount: 5, date: '2026-10-02' },
      },
      update('a', { note: 'x' }),
      { entity: 'transaction', op: 'delete', rows: [{ id: 'b', at: AT }] },
      { entity: 'account', op: 'create', account: { name: 'Wallet' } },
      { entity: 'group', op: 'update', id: 'g1', name: 'Banks', at: AT },
      { entity: 'category', op: 'delete', id: 'food', at: AT, reassignTo: 'coffee' },
      { entity: 'recurring', op: 'update', id: 'r1', at: AT, set: { isActive: false } },
    ]);
    expect(read.ops).toHaveLength(7);
    expect(editTransactionIds(read)).toEqual(['a', 'b']);
  });

  it.each([
    ['an unknown entity', [{ entity: 'album', op: 'create' }]],
    ['an unknown field', [{ entity: 'transaction', op: 'create', tx: { colour: 'red' } }]],
    ['an empty update', [update('a', {})]],
    ['no rows', [{ entity: 'transaction', op: 'delete', rows: [] }]],
    ['a bad date', [update('a', { date: '2026-02-30' })]],
    ['an endless amount', [update('a', { amount: Infinity })]],
    ['a long note', [update('a', { note: 'x'.repeat(501) })]],
    ['a made-up feeling', [update('a', { sentiment: 'angry' })]],
    ['a lowercase currency', [{ entity: 'account', op: 'create', account: { currency: 'myr' } }]],
    ['a day 32', [{ entity: 'account', op: 'create', account: { creditDueDay: 32 } }]],
    [
      'a due date 46 days after the statement',
      [{ entity: 'account', op: 'create', account: { creditDueDaysAfterStatement: 46 } }],
    ],
    ['a made-up repeat', [{ entity: 'recurring', op: 'create', rule: { pattern: 'hourly' } }]],
    ['no ops', []],
  ])('refuses %s', (_name, ops) => {
    expect(readEditRequest({ id: 'abcdefghijklmnop', token: 't', ops }).kind).toBe('invalid');
  });
});

describe('transactions', () => {
  it('adds an expense like the app editor: account currency, category name as the note', () => {
    expect(
      steps([
        {
          entity: 'transaction',
          op: 'create',
          tx: {
            type: 'expense',
            amount: 3,
            date: '2026-10-18',
            categoryId: 'coffee',
            accountId: 'myr',
            note: ' ',
          },
        },
      ]),
    ).toEqual([
      {
        kind: 'tx.create',
        input: expect.objectContaining({
          type: 'expense',
          amount: 3,
          currency: 'MYR',
          accountAmount: null,
          categoryId: 'coffee',
          note: 'food / coffee',
          date: '2026-10-18',
        }),
      },
    ]);
  });

  it('converts an entry in another currency into the account currency', () => {
    const [step] = steps([
      {
        entity: 'transaction',
        op: 'create',
        tx: {
          type: 'expense',
          amount: 5,
          currency: 'USD',
          date: '2026-10-20',
          categoryId: 'food',
          accountId: 'myr',
        },
      },
    ]);
    expect(step).toMatchObject({
      input: { currency: 'USD', accountAmount: 20, date: '2026-10-20T14:30:00.000' },
    });
  });

  it('adds a cross-currency transfer with the received amount at the cached rate', () => {
    const [step] = steps([
      {
        entity: 'transaction',
        op: 'create',
        tx: { type: 'transfer', amount: 10, fromAccountId: 'usd', toAccountId: 'myr' },
      },
    ]);
    expect(step).toMatchObject({
      input: {
        type: 'transfer',
        currency: 'USD',
        toAmount: 40,
        accountId: null,
        categoryId: null,
        sentiment: 'neutral',
      },
    });
  });

  it('refuses a transfer to itself, and a counted one with an income category', () => {
    const transfer = (extra: Record<string, unknown>) => [
      {
        entity: 'transaction',
        op: 'create',
        tx: { type: 'transfer', amount: 1, fromAccountId: 'myr', ...extra },
      },
    ];
    const income = { toAccountId: 'card', countsAsIncome: true, categoryId: 'salary' };
    expect(steps(transfer(income))[0]).toMatchObject({
      input: { ...income, countsAsExpense: false },
    });
    expect(refusal(transfer({ ...income, countsAsExpense: true }))).toEqual({ error: 'invalid' });
    expect(refusal(transfer({ ...income, categoryId: 'food' }))).toEqual({ error: 'invalid' });
    expect(refusal(transfer({ toAccountId: 'myr' }))).toEqual({ error: 'invalid' });
    expect(
      refusal(transfer({ toAccountId: 'card', countsAsExpense: true, categoryId: 'salary' })),
    ).toEqual({ error: 'invalid' });
  });

  it('keeps a counted transfer counted when only its destination changes', () => {
    const counted = tx('t', {
      type: 'transfer',
      accountId: null,
      fromAccountId: 'myr',
      toAccountId: 'card',
      categoryId: 'salary',
      countsAsIncome: true,
    });
    expect(
      steps([update('t', { toAccountId: 'usd' })], { transactions: [counted] })[0],
    ).toMatchObject({
      updates: [{ input: { toAccountId: 'usd', countsAsIncome: true, countsAsExpense: false } }],
    });
  });

  it('keeps the frozen reporting figure when a counted transfer only changes destination', () => {
    const counted = tx('t', {
      type: 'transfer',
      accountId: null,
      currency: 'USD',
      amount: 100,
      fromAccountId: 'usd',
      toAccountId: 'myr',
      categoryId: 'salary',
      countsAsIncome: true,
      reportingAmount: 470,
      reportingCurrency: 'MYR',
      fxRate: 4.7,
    });
    const [step] = steps([update('t', { toAccountId: 'card' })], { transactions: [counted] });
    expect(step).toMatchObject({
      updates: [{ input: { reportingAmount: 470, reportingCurrency: 'MYR', fxRate: 4.7 } }],
    });
  });

  it('leaves the flags out when a plain transfer changes destination', () => {
    const plain = tx('t', {
      type: 'transfer',
      accountId: null,
      fromAccountId: 'myr',
      toAccountId: 'card',
      categoryId: null,
      countsAsIncome: false,
    });
    const [step] = steps([update('t', { toAccountId: 'usd' })], { transactions: [plain] });
    const { input } = (step as Extract<EditStep, { kind: 'tx.update' }>).updates[0];
    expect(input.toAccountId).toBe('usd');
    for (const key of ['countsAsIncome', 'countsAsExpense', 'reportingAmount']) {
      expect(input).not.toHaveProperty(key);
    }
  });

  it('refuses an expense without a category, and a new adjustment', () => {
    expect(
      refusal([
        {
          entity: 'transaction',
          op: 'create',
          tx: { type: 'expense', amount: 1, accountId: 'myr' },
        },
      ]),
    ).toEqual({ error: 'invalid' });
    expect(
      refusal([
        {
          entity: 'transaction',
          op: 'create',
          tx: { type: 'balance_adjustment', amount: 1, accountId: 'myr' },
        },
      ]),
    ).toEqual({ error: 'invalid' });
  });

  it('keeps an entry in its own currency on a new account, re-freezing the account value', () => {
    expect(
      steps([update('a', { accountId: 'usd', note: 'Lunch' })], { transactions: [tx('a')] }),
    ).toEqual([
      {
        kind: 'tx.update',
        updates: [{ id: 'a', input: { accountId: 'usd', accountAmount: 2.5 } }],
      },
    ]);
  });

  it('keeps a deleted category on its rows, and edits them', () => {
    const categories = [category('food', 'expense', { deletedAt: AT })];
    expect(steps([update('a', { note: 'x' })], { transactions: [tx('a')], categories })).toEqual([
      { kind: 'tx.update', updates: [{ id: 'a', input: { note: 'x' } }] },
    ]);
  });

  it('edits a note without a rate for the entry currency', () => {
    expect(
      steps([update('a', { note: 'x' })], {
        transactions: [tx('a', { currency: 'EUR', accountAmount: 40 })],
        convert: () => null,
      }),
    ).toEqual([{ kind: 'tx.update', updates: [{ id: 'a', input: { note: 'x' } }] }]);
  });

  it('edits a legacy adjustment and keeps its stored type', () => {
    const legacy = tx('l', { type: 'transfer', accountId: 'myr', categoryId: null });
    expect(steps([update('l', { amount: -5 })], { transactions: [legacy] })).toEqual([
      { kind: 'tx.update', updates: [{ id: 'l', input: { amount: -5, accountAmount: null } }] },
    ]);
  });

  it('keeps a paid-back expense reimbursable, as the app does', () => {
    expect(
      refusal([update('a', { reimbursable: false })], {
        transactions: [tx('a', { reimbursable: true, reimbursedAt: AT })],
      }),
    ).toEqual({ error: 'invalid' });
  });

  it('leaves a day that is already right, and its time, alone', () => {
    expect(
      steps([update('a', { date: '2026-10-01', sentiment: 'happy' })], {
        transactions: [tx('a', { date: new Date(2026, 9, 1, 9).toISOString() })],
      }),
    ).toEqual([{ kind: 'tx.update', updates: [{ id: 'a', input: { sentiment: 'happy' } }] }]);
  });

  it('refuses a row changed on the phone, or gone', () => {
    expect(
      refusal([{ entity: 'transaction', op: 'delete', rows: [{ id: 'a', at: AT }] }], {
        transactions: [tx('a', { updatedAt: '2026-10-05T00:00:00.000Z' })],
      }),
    ).toEqual({ error: 'conflict' });
    expect(
      refusal([{ entity: 'transaction', op: 'delete', rows: [{ id: 'gone', at: AT }] }]),
    ).toEqual({ error: 'conflict' });
  });

  it('keeps amounts the app keeps in step', () => {
    const shared = tx('s', { splits: [{ id: 'x' }] as TransactionWithRelations['splits'] });
    const refund = tx('r', { reimbursementOfId: 'e', type: 'income', categoryId: 'salary' });
    for (const row of [shared, refund]) {
      expect(refusal([update(row.id, { amount: 4 })], { transactions: [row] })).toEqual({
        error: 'amount_locked',
      });
    }
  });

  it('gates pending reimbursement on Pro, never its removal', () => {
    expect(
      refusal([update('a', { reimbursable: true })], { isPro: false, transactions: [tx('a')] }),
    ).toEqual({ error: 'pro_required', feature: 'reimbursements' });
    expect(
      refusal([update('a', { reimbursable: false })], {
        isPro: false,
        transactions: [tx('a', { reimbursable: true })],
      }),
    ).toBeNull();
  });

  it('refuses one amount for many rows, a row named twice, and too many rows', () => {
    const data = { transactions: [tx('a'), tx('b')] };
    expect(
      refusal(
        [
          {
            entity: 'transaction',
            op: 'update',
            rows: [
              { id: 'a', at: AT },
              { id: 'b', at: AT },
            ],
            set: { amount: 2 },
          },
        ],
        data,
      ),
    ).toEqual({ error: 'invalid' });
    expect(
      refusal(
        [
          update('a', { note: 'x' }),
          { entity: 'transaction', op: 'delete', rows: [{ id: 'a', at: AT }] },
        ],
        data,
      ),
    ).toEqual({ error: 'invalid' });
    const rows = Array.from({ length: MAX_EDIT_ROWS + 1 }, (_, index) => ({
      id: `r${index}`,
      at: AT,
    }));
    expect(
      refusal([{ entity: 'transaction', op: 'delete', rows }], {
        transactions: rows.map((row) => tx(row.id)),
      }),
    ).toEqual({ error: 'invalid' });
  });

  it('changes many rows only as a bulk edit does, and moves them within their currency', () => {
    const data = {
      transactions: [tx('a'), tx('b'), tx('c', { currency: 'USD', accountId: 'usd' })],
    };
    const rows = (...ids: string[]) => ids.map((id) => ({ id, at: AT }));
    const bulk = (set: Record<string, unknown>, ...ids: string[]) => [
      { entity: 'transaction', op: 'update', rows: rows(...ids), set },
    ];
    // What the bulk sheet and the web's toolbar change.
    expect(steps(bulk({ note: 'Trip', date: '2026-10-02' }, 'a', 'b'), data)).toHaveLength(1);
    expect(steps(bulk({ accountId: 'card' }, 'a', 'b'), data)).toHaveLength(1);
    // Nothing else, not even what one row's editor may change.
    for (const set of [{ sentiment: 'happy' }, { reimbursable: true }, { details: 'x' }]) {
      expect(refusal(bulk(set, 'a', 'b'), data)).toEqual({ error: 'invalid' });
    }
    expect(refusal(bulk({ fromAccountId: 'usd' }, 'a', 'b'), data)).toEqual({ error: 'invalid' });
    // An account of another currency would leave an amount in the wrong one.
    expect(refusal(bulk({ accountId: 'usd' }, 'a', 'b'), data)).toEqual({ error: 'invalid' });
    expect(refusal(bulk({ accountId: 'myr' }, 'a', 'c'), data)).toEqual({ error: 'invalid' });
    // One row moves like the editor moves it.
    expect(steps([update('a', { accountId: 'usd' })], data)).toHaveLength(1);
  });

  it('stops new entries once a free plan is over its accounts', () => {
    const accounts = Array.from({ length: 7 }, (_, index) => account(`a${index}`));
    expect(
      refusal(
        [
          {
            entity: 'transaction',
            op: 'create',
            tx: { type: 'expense', amount: 1, accountId: 'a0', categoryId: 'food' },
          },
        ],
        { isPro: false, accounts },
      ),
    ).toEqual({ error: 'pro_required', feature: 'accounts' });
  });

  it('lets a free member add entries in a shared ledger over the account limit, not accounts', () => {
    const accounts = Array.from({ length: 7 }, (_, index) => account(`a${index}`));
    const shared = { isPro: false, accounts, inSharedLedger: true };
    expect(
      steps(
        [
          {
            entity: 'transaction',
            op: 'create',
            tx: { type: 'expense', amount: 1, accountId: 'a0', categoryId: 'food' },
          },
        ],
        shared,
      ),
    ).toHaveLength(1);
    expect(refusal([{ entity: 'account', op: 'create', account: { name: 'x' } }], shared)).toEqual({
      error: 'pro_required',
      feature: 'accounts',
    });
  });
});

describe('accounts and groups', () => {
  it('lets free accounts use bank and wallet designs without changing their logo', () => {
    const bank = 'issuer/malaysia-maybank-tiger';
    const wallet = 'issuer/malaysia-touch-n-go-ewallet-skyline';
    const logoId = 'malaysia/maybank';
    const data = {
      isPro: false,
      accounts: [account('myr', { logoId, cardDesign: bank })],
    };
    const create = (cardDesign: string) => [
      { entity: 'account', op: 'create', account: { name: 'Bank', logoId, cardDesign } },
    ];
    const change = (cardDesign: string | null) => [
      { entity: 'account', op: 'update', id: 'myr', at: AT, set: { cardDesign } },
    ];
    expect(steps(create(bank), data)[0]).toMatchObject({
      kind: 'account.create',
      input: { logoId, cardDesign: bank },
    });
    for (const cardDesign of [wallet, null]) {
      expect(steps(change(cardDesign), data)).toEqual([
        { kind: 'account.update', id: 'myr', input: { cardDesign } },
      ]);
    }
    const unknown = 'issuer/malaysia-maybank-unknown';
    expect(refusal(create(unknown), data)).toEqual({ error: 'invalid' });
    expect(refusal(change(unknown), data)).toEqual({ error: 'invalid' });
  });

  it('creates a credit account with the editor defaults', () => {
    expect(
      steps([
        {
          entity: 'account',
          op: 'create',
          account: { name: ' Visa ', type: 'credit', group: 'Bank' },
        },
      ]),
    ).toEqual([
      {
        kind: 'account.create',
        input: expect.objectContaining({
          name: 'Visa',
          type: 'credit',
          accountGroup: 'Bank',
          currency: 'MYR',
          startingBalance: 0,
          includeInTotals: true,
          creditStatementDay: 25,
          creditDueDay: 1,
        }),
      },
    ]);
  });

  it('creates a credit account due some days after its statement', () => {
    // NOW is Oct 20: the latest statement is Sep 25, and 20 days on is Oct 15,
    // the day older readers are given.
    expect(
      steps([
        {
          entity: 'account',
          op: 'create',
          account: { name: 'Visa', type: 'credit', creditDueDaysAfterStatement: 20 },
        },
      ])[0],
    ).toMatchObject({
      input: { creditStatementDay: 25, creditDueDay: 15, creditDueDaysAfterStatement: 20 },
    });
  });

  it('keeps a card’s due rule in step with what the page sets', () => {
    const data = {
      accounts: [
        account('card', {
          type: 'credit',
          creditStatementDay: 25,
          creditDueDay: 15,
          creditDueDaysAfterStatement: 20,
        }),
      ],
    };
    const editCard = (set: Record<string, unknown>) => [
      { entity: 'account', op: 'update', id: 'card', at: AT, set },
    ];
    // A new statement day moves the day older readers see; the rule stays.
    expect(steps(editCard({ creditStatementDay: 10 }), data)[0]).toMatchObject({
      input: { creditStatementDay: 10, creditDueDay: 30, creditDueDaysAfterStatement: 20 },
    });
    // A page from before the rule sets a fixed day: the card goes back to it.
    expect(steps(editCard({ creditDueDay: 3 }), data)[0]).toMatchObject({
      input: { creditDueDay: 3, creditDueDaysAfterStatement: null },
    });
    expect(steps(editCard({ creditDueDaysAfterStatement: 25 }), data)[0]).toMatchObject({
      input: { creditDueDay: 20, creditDueDaysAfterStatement: 25 },
    });
    // Other edits leave the due date alone.
    expect(steps(editCard({ name: 'Visa' }), data)[0]).toEqual({
      kind: 'account.update',
      id: 'card',
      input: { name: 'Visa' },
    });
    expect(
      refusal([
        {
          entity: 'account',
          op: 'update',
          id: 'myr',
          at: AT,
          set: { creditDueDaysAfterStatement: 20 },
        },
      ]),
    ).toEqual({ error: 'invalid' });
  });

  it('holds a free plan to six accounts', () => {
    const accounts = Array.from({ length: 6 }, (_, index) => account(`a${index}`));
    expect(
      refusal([{ entity: 'account', op: 'create', account: { name: 'x' } }], {
        isPro: false,
        accounts,
      }),
    ).toEqual({ error: 'pro_required', feature: 'accounts' });
  });

  it('records a changed balance the way the person chose', () => {
    const op = (set: Record<string, unknown>) => [
      { entity: 'account', op: 'update', id: 'myr', at: AT, set },
    ];
    expect(steps(op({ balance: 70, balanceRecord: 'difference' }))[0]).toMatchObject({
      adjustment: { type: 'balance_adjustment', amount: -30, currency: 'MYR' },
    });
    expect(steps(op({ balance: 70, balanceRecord: 'flow' }))[0]).toMatchObject({
      adjustment: { type: 'expense', amount: 30 },
    });
    expect(refusal(op({ balance: 70 }))).toEqual({ error: 'invalid' });
  });

  it('converts a changed currency, and leaves a goal’s money to the app', () => {
    expect(
      steps([{ entity: 'account', op: 'update', id: 'myr', at: AT, set: { currency: 'USD' } }])[0],
    ).toMatchObject({ currency: 'USD' });
    expect(
      refusal(
        [
          {
            entity: 'account',
            op: 'update',
            id: 'goal',
            at: AT,
            set: { balance: 5, balanceRecord: 'flow' },
          },
        ],
        { accounts: [account('goal', { type: 'goal' })] },
      ),
    ).toEqual({ error: 'invalid' });
  });

  it('plans later ops against the groups earlier ones change', () => {
    const data = {
      accounts: [account('myr', { accountGroup: 'Bank' }), account('usd', { currency: 'USD' })],
    };
    const rename = { entity: 'group', op: 'update', id: 'g1', name: 'Banks', at: AT };
    const remove = { entity: 'group', op: 'delete', id: 'g1', at: AT };
    // A group made earlier in the batch can be used; a renamed or deleted one cannot.
    expect(
      steps(
        [
          { entity: 'group', op: 'create', name: 'Cards' },
          { entity: 'account', op: 'update', id: 'usd', at: AT, set: { group: 'Cards' } },
        ],
        data,
      ),
    ).toHaveLength(2);
    expect(
      refusal(
        [
          { entity: 'group', op: 'create', name: 'Cards' },
          { entity: 'group', op: 'create', name: 'cards' },
        ],
        data,
      ),
    ).toEqual({ error: 'invalid' });
    expect(
      steps(
        [rename, { entity: 'account', op: 'update', id: 'usd', at: AT, set: { group: 'Banks' } }],
        data,
      ),
    ).toHaveLength(2);
    for (const first of [rename, remove]) {
      expect(
        refusal(
          [first, { entity: 'account', op: 'update', id: 'usd', at: AT, set: { group: 'Bank' } }],
          data,
        ),
      ).toEqual({ error: 'invalid' });
      // Its accounts changed with it, so the browser's copy of them is behind.
      expect(
        refusal(
          [first, { entity: 'account', op: 'update', id: 'myr', at: AT, set: { name: 'Main' } }],
          data,
        ),
      ).toEqual({ error: 'conflict' });
    }
  });

  it('refuses a group name already taken, and an unknown group', () => {
    expect(refusal([{ entity: 'group', op: 'create', name: 'Bank' }])).toEqual({
      error: 'invalid',
    });
    expect(
      refusal([{ entity: 'account', op: 'update', id: 'myr', at: AT, set: { group: 'Nope' } }]),
    ).toEqual({ error: 'invalid' });
  });
});

describe('categories', () => {
  it('suggests an icon for a new top-level category and counts the free limit', () => {
    expect(
      steps([{ entity: 'category', op: 'create', category: { name: 'Cafe', type: 'expense' } }]),
    ).toEqual([
      {
        kind: 'category.create',
        input: { name: 'Cafe', icon: 'coffee', parentId: null, type: 'expense', isDefault: false },
      },
    ]);
    const categories = Array.from({ length: 9 }, (_, index) => category(`c${index}`, 'expense'));
    expect(
      refusal([{ entity: 'category', op: 'create', category: { name: 'x', type: 'expense' } }], {
        isPro: false,
        categories,
      }),
    ).toEqual({ error: 'pro_required', feature: 'categories' });
  });

  it('keeps two levels of one type, and Pro icon packs in the app', () => {
    const set = (fields: Record<string, unknown>) => [
      { entity: 'category', op: 'update', id: 'food', at: AT, set: fields },
    ];
    expect(
      refusal([
        {
          entity: 'category',
          op: 'create',
          category: { name: 'x', type: 'income', parentId: 'food' },
        },
      ]),
    ).toEqual({ error: 'invalid' });
    expect(refusal(set({ parentId: 'salary' }))).toEqual({ error: 'invalid' });
    expect(refusal(set({ icon: 'bold/meal' }))).toEqual({ error: 'invalid' });
    expect(steps(set({ icon: 'emoji:🍜' }))).toHaveLength(1);
  });

  it('moves entries to a category of the same type on delete', () => {
    expect(
      steps([{ entity: 'category', op: 'delete', id: 'coffee', at: AT, reassignTo: 'food' }]),
    ).toEqual([{ kind: 'category.delete', id: 'coffee', reassignTo: 'food' }]);
    expect(
      refusal([{ entity: 'category', op: 'delete', id: 'food', at: AT, reassignTo: 'salary' }]),
    ).toEqual({ error: 'invalid' });
  });
});

describe('recurring rules', () => {
  it('creates a rule in its account currency from picked days', () => {
    const [step] = steps([
      {
        entity: 'recurring',
        op: 'create',
        rule: {
          name: 'Gym',
          type: 'expense',
          amount: 30,
          accountId: 'usd',
          categoryId: 'food',
          pattern: 'weekly',
          interval: 2,
          nextRunDate: '2026-11-01',
          endDate: '2027-01-31',
        },
      },
    ]);
    expect(step).toMatchObject({
      kind: 'recurring.create',
      input: {
        currency: 'USD',
        recurrencePattern: 'weekly',
        recurrenceInterval: 2,
        nextRunDate: '2026-11-01',
        endDate: '2027-01-31',
        isActive: true,
      },
    });
  });

  it('reports a repayment into a loan the way the loan says', () => {
    const loan = account('loan', {
      type: 'loan',
      loanCountAsExpense: true,
      loanPaymentCategoryId: 'food',
    });
    const [step] = steps(
      [
        {
          entity: 'recurring',
          op: 'create',
          rule: {
            name: 'Car',
            type: 'transfer',
            amount: 500,
            fromAccountId: 'myr',
            toAccountId: 'loan',
            nextRunDate: '2026-11-01',
          },
        },
      ],
      { accounts: [account('myr'), loan] },
    );
    expect(step).toMatchObject({ input: { countsAsExpense: true, categoryId: 'food' } });
  });

  it('takes the weekdays of a rule, and keeps them when the page says nothing', () => {
    const parking = rule('r1', {
      recurrencePattern: 'weekly',
      recurrenceWeekdays: [1, 2, 3, 4, 5],
    });
    const edit = (set: Record<string, unknown>) => [
      { entity: 'recurring', op: 'update', id: 'r1', at: AT, set },
    ];
    const [renamed] = steps(edit({ name: 'Parking' }), { recurringRules: [parking] });
    expect(renamed).toMatchObject({ input: { recurrenceWeekdays: [1, 2, 3, 4, 5] } });
    const [weekend] = steps(edit({ weekdays: [0, 6] }), { recurringRules: [parking] });
    expect(weekend).toMatchObject({ input: { recurrenceWeekdays: [0, 6] } });
  });

  // The page's Count as expense switch (`counted-transfer-rules`), and a rule
  // counted from the app keeping its setting through an edit that leaves it out.
  it('counts a transfer rule as the page says, and keeps it when the page says nothing', () => {
    const counted = rule('r1', {
      type: 'transfer',
      accountId: null,
      fromAccountId: 'myr',
      toAccountId: 'card',
      categoryId: 'food',
      countsAsExpense: true,
    });
    const edit = (set: Record<string, unknown>) => [
      { entity: 'recurring', op: 'update', id: 'r1', at: AT, set },
    ];
    expect(steps(edit({ name: 'Rent' }), { recurringRules: [counted] })[0]).toMatchObject({
      input: { countsAsExpense: true, categoryId: 'food' },
    });
    expect(steps(edit({ countsAsExpense: false }), { recurringRules: [counted] })[0]).toMatchObject(
      { input: { countsAsExpense: false, categoryId: null } },
    );

    const [created] = steps([
      {
        entity: 'recurring',
        op: 'create',
        rule: {
          name: 'Rent',
          type: 'transfer',
          amount: 900,
          fromAccountId: 'myr',
          toAccountId: 'card',
          countsAsExpense: true,
          categoryId: 'coffee',
          nextRunDate: '2026-11-01',
        },
      },
    ]);
    expect(created).toMatchObject({ input: { countsAsExpense: true, categoryId: 'coffee' } });
  });

  it("drops a loan's counted setting when the page points its rule at another account", () => {
    const loan = account('loan', {
      type: 'loan',
      loanCountAsExpense: true,
      loanPaymentCategoryId: 'food',
    });
    const repayment = rule('r1', {
      type: 'transfer',
      accountId: null,
      fromAccountId: 'myr',
      toAccountId: 'loan',
      categoryId: 'food',
      countsAsExpense: true,
    });
    const [step] = steps(
      [{ entity: 'recurring', op: 'update', id: 'r1', at: AT, set: { toAccountId: 'card' } }],
      {
        accounts: [account('myr'), account('card', { type: 'credit' }), loan],
        recurringRules: [repayment],
      },
    );
    expect(step).toMatchObject({ input: { countsAsExpense: false, categoryId: null } });
  });

  it('refuses a counted transfer rule filed under an income category', () => {
    expect(
      refusal([
        {
          entity: 'recurring',
          op: 'create',
          rule: {
            name: 'Rent',
            type: 'transfer',
            amount: 900,
            fromAccountId: 'myr',
            toAccountId: 'card',
            countsAsExpense: true,
            categoryId: 'salary',
            nextRunDate: '2026-11-01',
          },
        },
      ]),
    ).toEqual({ error: 'invalid' });
  });

  it("follows a loan's setting over the page's switch", () => {
    const loan = account('loan', { type: 'loan', loanCountAsExpense: false });
    const [step] = steps(
      [
        {
          entity: 'recurring',
          op: 'create',
          rule: {
            name: 'Car',
            type: 'transfer',
            amount: 500,
            fromAccountId: 'myr',
            toAccountId: 'loan',
            countsAsExpense: true,
            categoryId: 'food',
            nextRunDate: '2026-11-01',
          },
        },
      ],
      { accounts: [account('myr'), loan] },
    );
    expect(step).toMatchObject({ input: { countsAsExpense: false, categoryId: null } });
  });

  // The web's rule editor has no fee: a transfer rule's fee survives its
  // edits, and goes when the rule stops being a transfer, as in the app.
  it("keeps a transfer rule's fee, and drops it when the rule becomes an expense", () => {
    const topUp = rule('r1', {
      type: 'transfer',
      accountId: null,
      categoryId: null,
      fromAccountId: 'myr',
      toAccountId: 'card',
      feeAmount: 2,
      feeCurrency: 'MYR',
      feeSide: 'from',
      feeCategoryId: 'food',
    });
    const edit = (set: Record<string, unknown>) => [
      { entity: 'recurring', op: 'update', id: 'r1', at: AT, set },
    ];
    const [renamed] = steps(edit({ name: 'Top-up' }), { recurringRules: [topUp] });
    expect(renamed.kind === 'recurring.update' && Object.keys(renamed.input)).not.toContain(
      'feeAmount',
    );
    const [expense] = steps(edit({ type: 'expense', accountId: 'myr', categoryId: 'food' }), {
      recurringRules: [topUp],
    });
    expect(expense).toMatchObject({
      input: { feeAmount: null, feeCurrency: null, feeSide: null, feeCategoryId: null },
    });
  });

  it('pauses a rule, refuses an end before the start, and holds a free plan to five', () => {
    const rules = [rule('r1')];
    const edit = (set: Record<string, unknown>) => [
      { entity: 'recurring', op: 'update', id: 'r1', at: AT, set },
    ];
    expect(steps(edit({ isActive: false }), { recurringRules: rules })[0]).toMatchObject({
      input: { isActive: false, name: 'Netflix' },
    });
    expect(refusal(edit({ endDate: '2026-01-01' }), { recurringRules: rules })).toEqual({
      error: 'invalid',
    });
    expect(
      refusal(
        [
          {
            entity: 'recurring',
            op: 'create',
            rule: {
              name: 'x',
              amount: 1,
              accountId: 'myr',
              categoryId: 'food',
              nextRunDate: '2026-11-01',
            },
          },
        ],
        {
          isPro: false,
          // Money an investment is given by itself counts with them.
          recurringRules: Array.from({ length: 4 }, (_, index) => rule(`r${index}`)),
          investmentHoldings: [
            {
              contribution: {
                id: 'c1',
                amount: 100,
                moneyAccountId: null,
                pattern: 'monthly',
                interval: 1,
                anchorDay: 1,
                startDate: '2027-01-01',
              },
            },
            { contribution: null },
          ],
        },
      ),
    ).toEqual({ error: 'pro_required', feature: 'recurring' });
  });
});

describe('planKind and createdAt', () => {
  it('names a batch by what it did', () => {
    const result = planEdit(request([{ entity: 'group', op: 'create', name: 'Cards' }]), lookup());
    expect(result.ok && planKind(result.plan)).toBe('group_create');
  });

  it('is the local time now for today and the bare day otherwise', () => {
    expect(createdAt('2026-10-20', NOW)).toBe('2026-10-20T14:30:00.000');
    expect(createdAt('2026-10-18', NOW)).toBe('2026-10-18');
  });
});

describe('batch safety', () => {
  it('refuses a batch that uses an account it also deletes', () => {
    expect(
      refusal([
        { entity: 'account', op: 'delete', id: 'usd', at: AT },
        {
          entity: 'transaction',
          op: 'create',
          tx: { type: 'expense', amount: 1, accountId: 'usd', categoryId: 'food' },
        },
      ]),
    ).toEqual({ error: 'invalid' });
  });

  it('refuses a category it deletes as another delete’s target', () => {
    expect(
      refusal([
        { entity: 'category', op: 'delete', id: 'food', at: AT },
        { entity: 'category', op: 'delete', id: 'coffee', at: AT, reassignTo: 'food' },
      ]),
    ).toEqual({ error: 'invalid' });
  });

  it('reads built-in object keys as unknown fields', () => {
    for (const key of ['constructor', 'toString', 'valueOf']) {
      expect(
        readEditRequest({
          id: 'abcdefghijklmnop',
          token: 't',
          ops: [update('a', { [key]: 1 })],
        }).kind,
      ).toBe('invalid');
    }
  });
});
