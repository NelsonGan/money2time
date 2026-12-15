import type {
  Account,
  Category,
  PeriodBudget,
  RecurringTransactionRule,
  TransactionSentiment,
  TransactionType,
  TransactionWithRelations,
} from '~/types';

/**
 * Deterministic demo finances for trying the assistant: the evaluation harness
 * runs its questions against these, and a debug build can load one into the
 * app (dev/loadDemoData). Each profile is a different kind of user, so the
 * prompts are tried on rich, thin, multi-currency and empty data alike.
 */
export type DemoProfile = 'malaysia' | 'student' | 'singapore' | 'new';

export interface DemoDataset {
  profile: DemoProfile;
  currency: string;
  currencySymbol: string;
  /** First day of the financial month. */
  firstDayOfMonth: number;
  /** Months the user started on another day (Settings › Month cycle): YYYY-MM -> day. */
  monthOverrides?: Record<string, number>;
  weekStartsOn: 0 | 1;
  /** Hourly value in the reporting currency, 0 = no wage set. */
  hourlyRate: number;
  userName: string;
  accounts: Account[];
  categories: Category[];
  transactions: TransactionWithRelations[];
  recurringRules: RecurringTransactionRule[];
  periodBudgets: PeriodBudget[];
  /** Groups (albums) and the entries in each. */
  groups: {
    id: string;
    name: string;
    transactionIds: string[];
    /** A group is shared; an album (the default) is the user's own. */
    kind?: 'album' | 'group';
    archived?: boolean;
  }[];
  /** Rates to the reporting currency: 1 unit of the key = value reporting. */
  rates: Record<string, number>;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const STAMP = '2024-01-01T00:00:00.000Z';

function dayKey(date: Date): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(
    date.getUTCDate(),
  ).padStart(2, '0')}`;
}

function parseDay(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

interface CategorySpec {
  name: string;
  icon: string;
  type: 'expense' | 'income';
  children?: { name: string; icon: string }[];
}

class Builder {
  readonly random: () => number;
  readonly categories: Category[] = [];
  readonly accounts: Account[] = [];
  readonly transactions: TransactionWithRelations[] = [];
  readonly recurringRules: RecurringTransactionRule[] = [];
  readonly periodBudgets: PeriodBudget[] = [];
  readonly groups: DemoDataset['groups'] = [];
  private seq = 0;
  private readonly byName = new Map<string, Category>();

  constructor(
    seed: number,
    readonly currency: string,
    readonly rates: Record<string, number>,
  ) {
    this.random = mulberry32(seed);
  }

  id(prefix: string) {
    this.seq += 1;
    return `${prefix}_${this.seq.toString(36).padStart(5, '0')}`;
  }

  pick<T>(items: readonly T[]): T {
    return items[Math.floor(this.random() * items.length)];
  }

  between(min: number, max: number): number {
    return Math.round((min + this.random() * (max - min)) * 100) / 100;
  }

  chance(p: number) {
    return this.random() < p;
  }

  addCategories(specs: CategorySpec[]) {
    specs.forEach((spec, index) => {
      const parent: Category = {
        id: this.id('cat'),
        name: spec.name,
        type: spec.type,
        parentId: null,
        icon: spec.icon,
        isDefault: false,
        sortOrder: index,
        createdAt: STAMP,
        updatedAt: STAMP,
        deletedAt: null,
      };
      this.categories.push(parent);
      this.byName.set(`${spec.type}:${spec.name}`, parent);
      spec.children?.forEach((child, childIndex) => {
        const category: Category = {
          ...parent,
          id: this.id('cat'),
          name: child.name,
          icon: child.icon,
          parentId: parent.id,
          sortOrder: childIndex,
        };
        this.categories.push(category);
        this.byName.set(`${spec.type}:${spec.name}/${child.name}`, category);
      });
    });
  }

  category(path: string, type: 'expense' | 'income' = 'expense'): Category {
    const found = this.byName.get(`${type}:${path}`);
    if (!found) throw new Error(`demo category ${type}:${path}`);
    return found;
  }

  addAccount(input: Partial<Account> & Pick<Account, 'name' | 'type'>): Account {
    const account: Account = {
      id: this.id('acc'),
      accountGroup: null,
      creditStatementDay: null,
      creditDueDay: null,
      currency: this.currency,
      startingBalance: 0,
      includeInTotals: true,
      createdAt: STAMP,
      updatedAt: STAMP,
      deletedAt: null,
      ...input,
    } as Account;
    this.accounts.push(account);
    return account;
  }

  add(input: {
    type: TransactionType;
    amount: number;
    date: string;
    account: Account;
    category?: string;
    note?: string;
    currency?: string;
    toAccount?: Account;
    place?: string;
    sentiment?: TransactionSentiment;
    countsAsExpense?: boolean;
  }): TransactionWithRelations {
    const category =
      input.category && (input.type !== 'transfer' || input.countsAsExpense)
        ? this.category(input.category, input.type === 'income' ? 'income' : 'expense')
        : null;
    const parent = category?.parentId
      ? this.categories.find((c) => c.id === category.parentId)
      : null;
    const currency = input.currency ?? input.account.currency;
    const rate = this.rates[currency] ?? 1;
    const isTransfer = input.type === 'transfer';
    const hour = 8 + Math.floor(this.random() * 13);
    const tx: TransactionWithRelations = {
      id: this.id('tx'),
      type: input.type,
      amount: input.amount,
      currency,
      reportingCurrency: isTransfer && !input.countsAsExpense ? null : this.currency,
      reportingAmount:
        isTransfer && !input.countsAsExpense ? null : Math.round(input.amount * rate * 100) / 100,
      fxRate: isTransfer && !input.countsAsExpense ? null : rate,
      toAmount: null,
      accountAmount:
        !isTransfer && currency !== input.account.currency
          ? Math.round(((input.amount * rate) / (this.rates[input.account.currency] ?? 1)) * 100) /
            100
          : null,
      date: `${input.date}T${String(hour).padStart(2, '0')}:${String(
        Math.floor(this.random() * 60),
      ).padStart(2, '0')}:00`,
      accountId: isTransfer ? null : input.account.id,
      fromAccountId: isTransfer ? input.account.id : null,
      toAccountId: isTransfer ? (input.toAccount?.id ?? null) : null,
      categoryId: category?.id ?? null,
      note: input.note ?? null,
      details: null,
      receiptUri: null,
      extraReceiptUris: [],
      recurrencePattern: 'none',
      recurrenceInterval: 1,
      recurrenceEndDate: null,
      recurrenceParentId: null,
      sentiment:
        input.sentiment ?? (this.chance(0.15) ? 'happy' : this.chance(0.1) ? 'sad' : 'neutral'),
      reimbursable: false,
      reimbursedAt: null,
      reimbursementAccountId: null,
      reimbursementTransactionId: null,
      reimbursementOfId: null,
      countsAsExpense: input.countsAsExpense ?? false,
      feeOfId: null,
      dayOrder: null,
      instalmentRuleId: null,
      instalmentNumber: null,
      createdBy: null,
      memberId: null,
      albumGroupId: null,
      albumCategory: null,
      albumCategoryName: null,
      albumCategoryIcon: null,
      latitude: null,
      longitude: null,
      placeName: input.place ?? null,
      placeAddress: null,
      placeId: null,
      placeCategory: null,
      createdAt: `${input.date}T${String(hour).padStart(2, '0')}:00:00.000Z`,
      updatedAt: STAMP,
      deletedAt: null,
      accountName: isTransfer ? null : input.account.name,
      fromAccountName: isTransfer ? input.account.name : null,
      toAccountName: input.toAccount?.name ?? null,
      categoryName: category?.name ?? null,
      categoryParentId: parent?.id ?? null,
      categoryParentName: parent?.name ?? null,
      categoryIcon: category?.icon ?? null,
    };
    this.transactions.push(tx);
    return tx;
  }

  rule(input: {
    name: string;
    amount: number;
    category: string;
    account: Account;
    pattern: 'weekly' | 'monthly' | 'yearly';
    next: string;
    type?: 'expense' | 'income';
    logoId?: string;
  }) {
    const category = this.category(input.category, input.type === 'income' ? 'income' : 'expense');
    this.recurringRules.push({
      id: this.id('rule'),
      name: input.name,
      type: input.type ?? 'expense',
      amount: input.amount,
      currency: input.account.currency,
      toAmount: null,
      accountId: input.account.id,
      fromAccountId: null,
      toAccountId: null,
      categoryId: category.id,
      note: input.name,
      logoId: input.logoId ?? null,
      recurrencePattern: input.pattern,
      recurrenceInterval: 1,
      nextRunDate: input.next,
      anchorDay: null,
      endDate: null,
      isActive: true,
      countsAsExpense: false,
      instalmentCount: null,
      instalmentTotal: null,
      instalmentStartDate: null,
      memberId: null,
      feeAmount: null,
      feeCurrency: null,
      feeSide: null,
      feeCategoryId: null,
      createdAt: STAMP,
      updatedAt: STAMP,
      deletedAt: null,
    } as RecurringTransactionRule);
  }

  budget(
    periodKey: string,
    total: number,
    lines: [string, number][],
    period: 'month' | 'week' = 'month',
  ) {
    this.periodBudgets.push({
      id: this.id('bud'),
      period,
      periodKey,
      templateId: null,
      templateName: 'Monthly',
      templateEmoji: null,
      totalAmount: total,
      countUnbudgeted: true,
      currency: null,
      fxRate: null,
      lines: lines.map(([path, amount]) => ({
        categoryId: this.category(path).id,
        amount,
      })) as PeriodBudget['lines'],
      createdAt: STAMP,
      updatedAt: STAMP,
      deletedAt: null,
    });
  }
}

/** Every day from `start` to `end` inclusive. */
function eachDay(start: string, end: string, visit: (day: string, date: Date) => void) {
  for (
    let date = parseDay(start);
    dayKey(date) <= end;
    date = new Date(date.getTime() + 86_400_000)
  ) {
    visit(dayKey(date), date);
  }
}

function monthsBack(today: string, months: number): string {
  const date = parseDay(today);
  return dayKey(new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() - months, 1)));
}

function malaysia(today: string): DemoDataset {
  const b = new Builder(2026, 'MYR', { MYR: 1, SGD: 3.45, JPY: 0.0298, IDR: 0.00029, USD: 4.42 });
  b.addCategories([
    {
      name: 'Food',
      icon: 'meal',
      type: 'expense',
      children: [
        { name: 'Eating Out', icon: 'ramen' },
        { name: 'Coffee', icon: 'coffee' },
        { name: 'Delivery', icon: 'burger' },
      ],
    },
    { name: 'Groceries', icon: 'grocery-basket', type: 'expense' },
    {
      name: 'Transport',
      icon: 'car',
      type: 'expense',
      children: [
        { name: 'Grab', icon: 'taxi' },
        { name: 'Fuel', icon: 'gas-pump' },
        { name: 'Parking & Tolls', icon: 'toll-booth' },
      ],
    },
    { name: 'Housing', icon: 'house', type: 'expense' },
    {
      name: 'Bills',
      icon: 'light-bulb',
      type: 'expense',
      children: [
        { name: 'Electricity', icon: 'utility-pole' },
        { name: 'Phone & Internet', icon: 'wifi-router' },
      ],
    },
    { name: 'Subscriptions', icon: 'bill-calendar', type: 'expense' },
    { name: 'Shopping', icon: 'shopping-bag', type: 'expense' },
    { name: 'Healthcare', icon: 'medicine', type: 'expense' },
    { name: 'Entertainment', icon: 'cinema', type: 'expense' },
    { name: 'Travel', icon: 'plane', type: 'expense' },
    { name: 'Gifts', icon: 'gift', type: 'expense' },
    { name: 'Car Loan', icon: 'personal-loan', type: 'expense' },
    { name: 'Salary', icon: 'salary', type: 'income' },
    { name: 'Bonus', icon: 'bonus', type: 'income' },
    { name: 'Freelance', icon: 'freelance', type: 'income' },
    { name: 'Interest', icon: 'interest', type: 'income' },
  ]);
  const maybank = b.addAccount({
    name: 'Maybank Savings',
    type: 'debit',
    startingBalance: 8200,
    logoId: 'malaysia/maybank',
  });
  const card = b.addAccount({
    name: 'CIMB Visa',
    type: 'credit',
    creditStatementDay: 18,
    creditDueDay: 8,
    logoId: 'malaysia/cimb',
  });
  const tng = b.addAccount({ name: 'Touch n Go', type: 'debit', startingBalance: 150 });
  const wise = b.addAccount({
    name: 'Wise SGD',
    type: 'debit',
    currency: 'SGD',
    startingBalance: 900,
  });
  const japan = b.addAccount({
    name: 'Japan Trip',
    type: 'goal',
    goalTargetAmount: 9000,
    goalTargetDate: '2027-04-01',
    startingBalance: 1500,
  });
  const emergency = b.addAccount({
    name: 'Emergency Fund',
    type: 'goal',
    goalTargetAmount: 30000,
    startingBalance: 12000,
  });
  const loan = b.addAccount({
    name: 'Myvi Car Loan',
    type: 'loan',
    startingBalance: 38000,
    loanMonthlyPayment: 620,
    loanOriginalPrincipal: 52000,
    loanInterestModel: 'flat',
    loanPaymentDay: 5,
    loanInterestRate: 3.2,
    loanTermMonths: 108,
    loanStartDate: '2022-06-05',
  } as Partial<Account> & Pick<Account, 'name' | 'type'>);

  const start = monthsBack(today, 24);
  const salaryBase = 7800;
  const eatOut = [
    'Nasi Kandar Pelita',
    'Village Park',
    'Sushi King',
    'Mamak Ali',
    "McDonald's",
    'Kenny Rogers',
    'Ramen Bankara',
    'Chicken rice',
    'Yong Tau Foo',
    'Dim sum',
  ];
  const coffee = ['Zus Coffee', 'Starbucks', 'Kopi O', 'Tealive', 'Gigi Coffee'];
  const shops = ['Uniqlo', 'Shopee', 'Lazada', 'IKEA', 'Watsons', 'Mr DIY', 'Decathlon'];
  eachDay(start, today, (day, date) => {
    const weekday = date.getUTCDay();
    const dom = date.getUTCDate();
    const month = date.getUTCMonth() + 1;
    const holiday = month === 12 || month === 1;
    // Salary on the 25th; bonus in April and December.
    if (dom === 25) {
      b.add({
        type: 'income',
        amount: salaryBase + (date.getUTCFullYear() >= 2026 ? 600 : 0),
        date: day,
        account: maybank,
        category: 'Salary',
        note: 'Salary',
      });
      if (month === 12 || month === 4)
        b.add({
          type: 'income',
          amount: month === 12 ? 9000 : 4500,
          date: day,
          account: maybank,
          category: 'Bonus',
          note: 'Bonus',
          sentiment: 'happy',
        });
    }
    if (dom === 10 && b.chance(0.35))
      b.add({
        type: 'income',
        amount: b.between(400, 1800),
        date: day,
        account: maybank,
        category: 'Freelance',
        note: b.pick(['Logo design', 'Website fix', 'Consulting']),
      });
    if (dom === 1) {
      b.add({
        type: 'expense',
        amount: 1800,
        date: day,
        account: maybank,
        category: 'Housing',
        note: 'Rent',
      });
      b.add({
        type: 'income',
        amount: b.between(8, 25),
        date: day,
        account: maybank,
        category: 'Interest',
        note: 'Savings interest',
      });
      b.add({
        type: 'transfer',
        amount: 300,
        date: day,
        account: maybank,
        toAccount: japan,
        note: 'Japan fund',
      });
      b.add({
        type: 'transfer',
        amount: 500,
        date: day,
        account: maybank,
        toAccount: emergency,
        note: 'Emergency fund',
      });
    }
    if (dom === 5)
      b.add({
        type: 'transfer',
        amount: 620,
        date: day,
        account: maybank,
        toAccount: loan,
        category: 'Car Loan',
        note: 'Myvi instalment',
        countsAsExpense: true,
      });
    if (dom === 12)
      b.add({
        type: 'expense',
        amount: b.between(120, holiday ? 260 : 210),
        date: day,
        account: card,
        category: 'Bills/Electricity',
        note: 'TNB',
      });
    if (dom === 15)
      b.add({
        type: 'expense',
        amount: 158,
        date: day,
        account: card,
        category: 'Bills/Phone & Internet',
        note: 'Unifi + Maxis',
      });
    if (dom === 3)
      b.add({
        type: 'expense',
        amount: 54.9,
        date: day,
        account: card,
        category: 'Subscriptions',
        note: 'Netflix',
      });
    if (dom === 8)
      b.add({
        type: 'expense',
        amount: 16.9,
        date: day,
        account: card,
        category: 'Subscriptions',
        note: 'Spotify',
      });
    if (dom === 20)
      b.add({
        type: 'expense',
        amount: 11.9,
        date: day,
        account: card,
        category: 'Subscriptions',
        note: 'iCloud+',
      });
    if (dom === 2 && day >= '2026-03-01')
      b.add({
        type: 'expense',
        amount: 95,
        date: day,
        account: card,
        category: 'Subscriptions',
        note: 'Anytime Fitness',
      });
    if (dom === 22 && day >= '2025-09-01')
      b.add({
        type: 'expense',
        amount: 89,
        date: day,
        account: card,
        category: 'Subscriptions',
        note: 'ChatGPT Plus',
      });

    // Weekday coffee and lunch; weekends eat out more.
    const workday = weekday >= 1 && weekday <= 5;
    if (workday && b.chance(0.7))
      b.add({
        type: 'expense',
        amount: b.between(6.5, 17),
        date: day,
        account: tng,
        category: 'Food/Coffee',
        note: b.pick(coffee),
      });
    if (workday && b.chance(0.85))
      b.add({
        type: 'expense',
        amount: b.between(10, 28),
        date: day,
        account: tng,
        category: 'Food/Eating Out',
        note: b.pick(eatOut),
        place: b.chance(0.4) ? 'Bangsar South' : undefined,
      });
    if (!workday && b.chance(0.8))
      b.add({
        type: 'expense',
        amount: b.between(35, holiday ? 220 : 160),
        date: day,
        account: card,
        category: 'Food/Eating Out',
        note: b.pick(eatOut),
      });
    if (b.chance(holiday ? 0.3 : 0.18))
      b.add({
        type: 'expense',
        amount: b.between(18, 55),
        date: day,
        account: card,
        category: 'Food/Delivery',
        note: b.pick(['GrabFood', 'Foodpanda']),
      });
    if (weekday === 6 || (weekday === 3 && b.chance(0.4)))
      b.add({
        type: 'expense',
        amount: b.between(80, 260),
        date: day,
        account: card,
        category: 'Groceries',
        note: b.pick(['Jaya Grocer', "Lotus's", 'Village Grocer', 'NSK']),
      });
    if (b.chance(workday ? 0.45 : 0.25))
      b.add({
        type: 'expense',
        amount: b.between(9, 32),
        date: day,
        account: tng,
        category: 'Transport/Grab',
        note: 'Grab ride',
      });
    if (weekday === 0 && b.chance(0.8))
      b.add({
        type: 'expense',
        amount: b.between(70, 110),
        date: day,
        account: card,
        category: 'Transport/Fuel',
        note: b.pick(['Petronas', 'Shell']),
      });
    if (b.chance(0.2))
      b.add({
        type: 'expense',
        amount: b.between(3, 15),
        date: day,
        account: tng,
        category: 'Transport/Parking & Tolls',
        note: b.pick(['Parking', 'Toll']),
      });
    if (b.chance(holiday ? 0.22 : 0.08))
      b.add({
        type: 'expense',
        amount: b.between(40, holiday ? 650 : 380),
        date: day,
        account: card,
        category: 'Shopping',
        note: b.pick(shops),
      });
    if (b.chance(0.06))
      b.add({
        type: 'expense',
        amount: b.between(25, 90),
        date: day,
        account: card,
        category: 'Entertainment',
        note: b.pick(['GSC Movies', 'Bowling', 'Karaoke', 'Concert ticket']),
      });
    if (b.chance(0.035))
      b.add({
        type: 'expense',
        amount: b.between(35, 240),
        date: day,
        account: card,
        category: 'Healthcare',
        note: b.pick(['Clinic', 'Guardian pharmacy', 'Dentist']),
      });
    if (b.chance(0.02))
      b.add({
        type: 'expense',
        amount: b.between(60, 300),
        date: day,
        account: card,
        category: 'Gifts',
        note: b.pick(['Birthday gift', 'Wedding angpow', 'Mum']),
      });
  });
  // Big one-offs.
  const oneOffs: [number, number, string, string][] = [
    [-20, 5299, 'Shopping', 'MacBook Air'],
    [-14, 1890, 'Healthcare', 'Dental crown'],
    [-9, 2400, 'Shopping', 'Sofa from IKEA'],
    [-2, 980, 'Shopping', 'AirPods + case'],
  ];
  for (const [offset, amount, category, note] of oneOffs) {
    const d = parseDay(today);
    const date = dayKey(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + offset, 14)));
    if (date >= start)
      b.add({ type: 'expense', amount, date, account: card, category, note, sentiment: 'happy' });
  }
  // A Japan trip a year ago paid in yen, and a Bali group trip last month.
  const year = parseDay(today).getUTCFullYear();
  const tripDays = [
    `${year - 1}-10-03`,
    `${year - 1}-10-04`,
    `${year - 1}-10-05`,
    `${year - 1}-10-06`,
    `${year - 1}-10-07`,
  ];
  b.add({
    type: 'expense',
    amount: 2380,
    date: `${year - 1}-08-20`,
    account: card,
    category: 'Travel',
    note: 'AirAsia KUL-NRT',
    sentiment: 'happy',
  });
  for (const day of tripDays) {
    b.add({
      type: 'expense',
      amount: b.between(8000, 22000),
      currency: 'JPY',
      date: day,
      account: card,
      category: 'Food/Eating Out',
      note: b.pick(['Ichiran', 'Izakaya', 'Konbini', 'Sushi Dai']),
    });
    b.add({
      type: 'expense',
      amount: b.between(15000, 30000),
      currency: 'JPY',
      date: day,
      account: card,
      category: 'Travel',
      note: 'Hotel Gracery',
    });
    b.add({
      type: 'expense',
      amount: b.between(1200, 4000),
      currency: 'JPY',
      date: day,
      account: card,
      category: 'Transport',
      note: 'JR / Metro',
    });
  }
  const lastMonth = parseDay(today);
  const bali = new Date(Date.UTC(lastMonth.getUTCFullYear(), lastMonth.getUTCMonth() - 1, 12));
  const baliIds: string[] = [];
  baliIds.push(
    b.add({
      type: 'expense',
      amount: 612,
      date: dayKey(bali),
      account: card,
      category: 'Travel',
      note: 'AirAsia KUL-DPS',
      sentiment: 'happy',
    }).id,
  );
  for (let i = 0; i < 4; i++) {
    const day = dayKey(new Date(bali.getTime() + (i + 7) * 86_400_000));
    baliIds.push(
      b.add({
        type: 'expense',
        amount: b.between(450000, 1500000),
        currency: 'IDR',
        date: day,
        account: card,
        category: 'Food/Eating Out',
        note: b.pick(['Warung Babi Guling', 'Beach club', 'Seafood Jimbaran']),
      }).id,
    );
    baliIds.push(
      b.add({
        type: 'expense',
        amount: 980000,
        currency: 'IDR',
        date: day,
        account: card,
        category: 'Travel',
        note: 'Villa Seminyak',
      }).id,
    );
  }
  b.groups.push({ id: 'album_bali', name: 'Bali Trip', transactionIds: baliIds });
  // Wise SGD spending on Singapore weekends.
  for (let m = 1; m <= 6; m++) {
    const d = parseDay(today);
    const date = dayKey(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - m * 3, 9)));
    b.add({
      type: 'expense',
      amount: b.between(40, 180),
      date,
      account: wise,
      category: 'Food/Eating Out',
      note: 'Lau Pa Sat',
    });
  }

  // Before the card is paid off, so its bills include them.
  paybacks(b, today, card, maybank);
  settleCard(b, card, maybank, 8, today);
  reloadWallet(b, tng, maybank, today);

  b.rule({
    name: 'Netflix',
    amount: 54.9,
    category: 'Subscriptions',
    account: card,
    pattern: 'monthly',
    next: nextOn(today, 3),
    logoId: 'global/netflix',
  });
  b.rule({
    name: 'Spotify',
    amount: 16.9,
    category: 'Subscriptions',
    account: card,
    pattern: 'monthly',
    next: nextOn(today, 8),
    logoId: 'global/spotify',
  });
  b.rule({
    name: 'iCloud+',
    amount: 11.9,
    category: 'Subscriptions',
    account: card,
    pattern: 'monthly',
    next: nextOn(today, 20),
  });
  b.rule({
    name: 'Anytime Fitness',
    amount: 95,
    category: 'Subscriptions',
    account: card,
    pattern: 'monthly',
    next: nextOn(today, 2),
  });
  b.rule({
    name: 'ChatGPT Plus',
    amount: 89,
    category: 'Subscriptions',
    account: card,
    pattern: 'monthly',
    next: nextOn(today, 22),
  });
  b.rule({
    name: 'Rent',
    amount: 1800,
    category: 'Housing',
    account: maybank,
    pattern: 'monthly',
    next: nextOn(today, 1),
  });
  b.rule({
    name: 'Unifi + Maxis',
    amount: 158,
    category: 'Bills/Phone & Internet',
    account: card,
    pattern: 'monthly',
    next: nextOn(today, 15),
  });
  b.rule({
    name: 'Car insurance',
    amount: 1450,
    category: 'Transport',
    account: card,
    pattern: 'yearly',
    next: `${year + 1}-03-02`,
  });
  b.rule({
    name: 'Salary',
    amount: salaryBase + 600,
    category: 'Salary',
    account: maybank,
    pattern: 'monthly',
    next: nextOn(today, 25),
    type: 'income',
  });

  // Monthly budgets for the last six months.
  for (let m = 0; m < 6; m++) {
    const d = parseDay(today);
    const key = dayKey(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - m, 1))).slice(0, 7);
    b.budget(key, 5200, [
      ['Food', 1500],
      ['Groceries', 800],
      ['Transport', 700],
      ['Shopping', 500],
      ['Entertainment', 200],
      ['Subscriptions', 280],
    ]);
  }
  // An archived album from a weekend in Penang, added last so the entries
  // above keep their random amounts.
  const penang = parseDay(today);
  const penangDay = (offset: number) =>
    dayKey(new Date(Date.UTC(penang.getUTCFullYear(), penang.getUTCMonth() - 5, 14 + offset)));
  b.groups.push({
    id: 'album_penang',
    name: 'Penang Food Hunt',
    archived: true,
    transactionIds: [
      b.add({
        type: 'expense',
        amount: 186,
        date: penangDay(0),
        account: card,
        category: 'Travel',
        note: 'Hotel Jen Penang',
      }).id,
      b.add({
        type: 'expense',
        amount: 48.6,
        date: penangDay(0),
        account: card,
        category: 'Food/Eating Out',
        note: 'Gurney Drive hawkers',
      }).id,
      b.add({
        type: 'expense',
        amount: 72,
        date: penangDay(1),
        account: card,
        category: 'Food/Eating Out',
        note: 'Line Clear nasi kandar',
      }).id,
    ],
  });
  return {
    profile: 'malaysia',
    currency: 'MYR',
    currencySymbol: 'RM',
    firstDayOfMonth: 1,
    weekStartsOn: 1,
    hourlyRate: 48.5,
    userName: 'Nelson',
    accounts: b.accounts,
    categories: b.categories,
    transactions: b.transactions,
    recurringRules: b.recurringRules,
    periodBudgets: b.periodBudgets,
    groups: b.groups,
    rates: b.rates,
  };
}

/** `days` before `today`, as a day key. */
function daysAgo(today: string, days: number): string {
  return dayKey(new Date(parseDay(today).getTime() - days * 86_400_000));
}

/**
 * What the Reimbursements, Balances, Receipts and Instalments pages show:
 * work expenses waiting to be paid back (and one paid), bills split with
 * friends, receipts on the bigger purchases and a 0% instalment plan. Added
 * after every random entry so those keep their amounts.
 */
function paybacks(b: Builder, today: string, card: Account, bank: Account) {
  const claim = (amount: number, ago: number, category: string, note: string, paidAgo?: number) => {
    const tx = b.add({
      type: 'expense',
      amount,
      date: daysAgo(today, ago),
      account: card,
      category,
      note,
    });
    tx.reimbursable = true;
    tx.reimbursedAt = paidAgo === undefined ? null : `${daysAgo(today, paidAgo)}T10:00:00.000Z`;
    tx.receiptUri = `receipts/${tx.id}.jpg`;
    return tx;
  };
  claim(186.4, 9, 'Food/Eating Out', 'Client lunch – Nobu KL');
  claim(42.3, 4, 'Transport/Grab', 'Grab to client office');
  claim(450, 52, 'Travel', 'Fintech conference pass', 30);

  const split = (tx: TransactionWithRelations, people: [string, number, boolean][]) => {
    const own = tx.amount - people.reduce((sum, [, amount]) => sum + amount, 0);
    const row = (
      personName: string | null,
      amount: number,
      isSelf: boolean,
      paid: boolean,
      order: number,
    ) => ({
      id: b.id('split'),
      transactionId: tx.id,
      personName,
      amount,
      isSelf,
      paybackAccountId: null,
      paidAt: paid ? `${tx.date.slice(0, 10)}T20:00:00.000Z` : null,
      paidTransactionId: null,
      partOfSplitId: null,
      isPayer: false,
      shareAmount: null,
      memberId: null,
      albumMemberId: null,
      settlementId: null,
      sortOrder: order,
      createdAt: STAMP,
      updatedAt: STAMP,
      deletedAt: null,
    });
    tx.splits = [
      row(null, own, true, false, 0),
      ...people.map(([name, amount, paid], index) => row(name, amount, false, paid, index + 1)),
    ];
    const unpaid = people.filter(([, , paid]) => !paid);
    tx.splitsSummary = {
      count: people.length,
      paidCount: people.length - unpaid.length,
      unpaidAmount: unpaid.reduce((sum, [, amount]) => sum + amount, 0),
      totalOwed: people.reduce((sum, [, amount]) => sum + amount, 0),
      youOwe: false,
    };
  };
  split(
    b.add({
      type: 'expense',
      amount: 480,
      date: daysAgo(today, 16),
      account: card,
      category: 'Food/Eating Out',
      note: "Aina's birthday dinner",
    }),
    [
      ['Aina', 120, false],
      ['Wei Jie', 120, true],
      ['Farah', 120, false],
    ],
  );
  split(
    b.add({
      type: 'expense',
      amount: 636,
      date: daysAgo(today, 40),
      account: card,
      category: 'Entertainment',
      note: 'Coldplay tickets x2',
    }),
    [['Aina', 318, false]],
  );

  // Receipts on the bigger purchases of the last six months.
  for (const tx of b.transactions) {
    if (tx.type !== 'expense' || tx.amount < 250 || tx.receiptUri) continue;
    if (tx.date.slice(0, 10) < daysAgo(today, 180)) continue;
    if (tx.note === 'Rent' || tx.id.charCodeAt(tx.id.length - 1) % 3 === 0) continue;
    tx.receiptUri = `receipts/${tx.id}.jpg`;
  }

  // A 0% instalment plan on the card: 12 payments, the first four made.
  const start = daysAgo(today, 120);
  const ruleId = b.id('rule');
  const phone = b.category('Shopping');
  b.recurringRules.push({
    id: ruleId,
    name: 'iPhone 17 Pro (0% EPP)',
    type: 'expense',
    amount: 499.92,
    currency: 'MYR',
    toAmount: null,
    accountId: card.id,
    fromAccountId: null,
    toAccountId: null,
    categoryId: phone.id,
    note: 'iPhone 17 Pro (0% EPP)',
    logoId: null,
    recurrencePattern: 'monthly',
    recurrenceInterval: 1,
    nextRunDate: `${dayKey(new Date(Date.UTC(parseDay(start).getUTCFullYear(), parseDay(start).getUTCMonth() + 4, parseDay(start).getUTCDate())))}T09:00:00.000Z`,
    anchorDay: null,
    endDate: null,
    isActive: true,
    countsAsExpense: false,
    instalmentCount: 12,
    instalmentTotal: 5999,
    instalmentStartDate: `${start}T09:00:00.000Z`,
    memberId: null,
    feeAmount: null,
    feeCurrency: null,
    feeSide: null,
    feeCategoryId: null,
    createdAt: STAMP,
    updatedAt: STAMP,
    deletedAt: null,
  } as RecurringTransactionRule);
  for (let n = 0; n < 4; n++) {
    const d = parseDay(start);
    const date = dayKey(
      new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, d.getUTCDate())),
    );
    const tx = b.add({
      type: 'expense',
      amount: 499.92,
      date,
      account: card,
      category: 'Shopping',
      note: 'iPhone 17 Pro (0% EPP)',
    });
    tx.instalmentRuleId = ruleId;
    tx.instalmentNumber = n + 1;
    tx.instalmentCount = 12;
  }
  void bank;
}

/** Pays each month's card spending from the bank on `payDay` of the next month, as people do. */
function settleCard(b: Builder, card: Account, bank: Account, payDay: number, today: string) {
  const byMonth = new Map<string, number>();
  for (const tx of b.transactions) {
    if (tx.accountId !== card.id || tx.type !== 'expense') continue;
    const month = tx.date.slice(0, 7);
    byMonth.set(month, (byMonth.get(month) ?? 0) + (tx.accountAmount ?? tx.amount));
  }
  for (const [month, total] of byMonth) {
    const [y, m] = month.split('-').map(Number);
    const date = dayKey(new Date(Date.UTC(y, m, payDay)));
    if (date > today) continue;
    b.add({
      type: 'transfer',
      amount: Math.round(total * 100) / 100,
      date,
      account: bank,
      toAccount: card,
      note: 'Card payment',
    });
  }
}

/** Tops an e-wallet up from the bank whenever it runs low. */
function reloadWallet(b: Builder, wallet: Account, bank: Account, today: string) {
  const spends = b.transactions
    .filter((tx) => tx.accountId === wallet.id && tx.type === 'expense')
    .sort((x, y) => x.date.localeCompare(y.date));
  let balance = wallet.startingBalance;
  for (const tx of spends) {
    if (balance < tx.amount + 20) {
      const day = tx.date.slice(0, 10);
      if (day <= today) {
        b.add({
          type: 'transfer',
          amount: 200,
          date: day,
          account: bank,
          toAccount: wallet,
          note: 'TNG reload',
        });
        balance += 200;
      }
    }
    balance -= tx.amount;
  }
}

function nextOn(today: string, dom: number): string {
  const d = parseDay(today);
  const thisMonth = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), dom));
  const date =
    dayKey(thisMonth) > today
      ? thisMonth
      : new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, dom));
  return dayKey(date);
}

function student(today: string): DemoDataset {
  const b = new Builder(7, 'USD', { USD: 1 });
  b.addCategories([
    { name: 'Food', icon: 'meal', type: 'expense' },
    { name: 'Groceries', icon: 'grocery-basket', type: 'expense' },
    { name: 'Transport', icon: 'car', type: 'expense' },
    { name: 'Shopping', icon: 'shopping-bag', type: 'expense' },
    { name: 'Books', icon: 'book', type: 'expense' },
    { name: 'Other', icon: 'invoice', type: 'expense' },
    { name: 'Allowance', icon: 'cash', type: 'income' },
    { name: 'Part-time', icon: 'salary', type: 'income' },
  ]);
  const wallet = b.addAccount({ name: 'Chase Debit', type: 'debit', startingBalance: 640 });
  eachDay(monthsBack(today, 3), today, (day, date) => {
    const dom = date.getUTCDate();
    if (dom === 1)
      b.add({
        type: 'income',
        amount: 800,
        date: day,
        account: wallet,
        category: 'Allowance',
        note: 'From parents',
      });
    if (date.getUTCDay() === 5)
      b.add({
        type: 'income',
        amount: b.between(90, 160),
        date: day,
        account: wallet,
        category: 'Part-time',
        note: 'Campus cafe shift',
      });
    if (b.chance(0.6))
      b.add({
        type: 'expense',
        amount: b.between(6, 18),
        date: day,
        account: wallet,
        category: 'Food',
        note: b.pick(['Chipotle', 'Dining hall', 'Taco Bell', 'Pizza']),
      });
    if (b.chance(0.12))
      b.add({
        type: 'expense',
        amount: b.between(20, 70),
        date: day,
        account: wallet,
        category: 'Groceries',
        note: "Trader Joe's",
      });
    if (b.chance(0.15))
      b.add({
        type: 'expense',
        amount: 2.9,
        date: day,
        account: wallet,
        category: 'Transport',
        note: 'Subway',
      });
    if (b.chance(0.05))
      b.add({
        type: 'expense',
        amount: b.between(15, 90),
        date: day,
        account: wallet,
        category: 'Shopping',
        note: b.pick(['Amazon', 'Target']),
      });
    if (dom === 3 && b.chance(0.5))
      b.add({
        type: 'expense',
        amount: b.between(40, 160),
        date: day,
        account: wallet,
        category: 'Books',
        note: 'Textbook',
      });
  });
  return {
    profile: 'student',
    currency: 'USD',
    currencySymbol: '$',
    firstDayOfMonth: 1,
    weekStartsOn: 0,
    hourlyRate: 0,
    userName: 'Alex',
    accounts: b.accounts,
    categories: b.categories,
    transactions: b.transactions,
    recurringRules: b.recurringRules,
    periodBudgets: b.periodBudgets,
    groups: b.groups,
    rates: b.rates,
  };
}

function singapore(today: string): DemoDataset {
  const b = new Builder(65, 'SGD', { SGD: 1, MYR: 0.29, USD: 1.28 });
  b.addCategories([
    {
      name: 'Food',
      icon: 'meal',
      type: 'expense',
      children: [
        { name: 'Hawker', icon: 'ramen' },
        { name: 'Restaurants', icon: 'steak' },
      ],
    },
    { name: 'Groceries', icon: 'grocery-basket', type: 'expense' },
    {
      name: 'Kids',
      icon: 'children',
      type: 'expense',
      children: [
        { name: 'School', icon: 'school-backpack' },
        { name: 'Childcare', icon: 'childcare' },
      ],
    },
    { name: 'Transport', icon: 'subway', type: 'expense' },
    { name: 'Home', icon: 'house', type: 'expense' },
    { name: 'Utilities', icon: 'light-bulb', type: 'expense' },
    { name: 'Insurance', icon: 'health-insurance', type: 'expense' },
    { name: 'Holidays', icon: 'beach', type: 'expense' },
    { name: 'Salary', icon: 'salary', type: 'income' },
  ]);
  const dbs = b.addAccount({ name: 'DBS Multiplier', type: 'debit', startingBalance: 24000 });
  const amex = b.addAccount({ name: 'Amex True Cashback', type: 'credit', creditDueDay: 12 });
  const myr = b.addAccount({
    name: 'Maybank MYR',
    type: 'debit',
    currency: 'MYR',
    startingBalance: 3000,
  });
  eachDay(monthsBack(today, 14), today, (day, date) => {
    const dom = date.getUTCDate();
    const weekday = date.getUTCDay();
    if (dom === 25)
      b.add({
        type: 'income',
        amount: 11200,
        date: day,
        account: dbs,
        category: 'Salary',
        note: 'Salary',
      });
    if (dom === 26)
      b.add({
        type: 'expense',
        amount: 3200,
        date: day,
        account: dbs,
        category: 'Home',
        note: 'Mortgage',
      });
    if (dom === 27)
      b.add({
        type: 'expense',
        amount: 1100,
        date: day,
        account: dbs,
        category: 'Kids/Childcare',
        note: 'Childcare',
      });
    if (dom === 28)
      b.add({
        type: 'expense',
        amount: b.between(180, 320),
        date: day,
        account: amex,
        category: 'Utilities',
        note: 'SP Group',
      });
    if (dom === 2)
      b.add({
        type: 'expense',
        amount: 420,
        date: day,
        account: dbs,
        category: 'Insurance',
        note: 'AIA',
      });
    if (b.chance(0.75))
      b.add({
        type: 'expense',
        amount: b.between(4, 18),
        date: day,
        account: amex,
        category: 'Food/Hawker',
        note: b.pick(['Maxwell', 'Tiong Bahru', 'Old Airport Rd']),
      });
    if (weekday === 6 && b.chance(0.7))
      b.add({
        type: 'expense',
        amount: b.between(70, 220),
        date: day,
        account: amex,
        category: 'Food/Restaurants',
        note: b.pick(['Din Tai Fung', 'Jumbo', 'PS Cafe']),
      });
    if (weekday === 0)
      b.add({
        type: 'expense',
        amount: b.between(120, 260),
        date: day,
        account: amex,
        category: 'Groceries',
        note: b.pick(['FairPrice', 'Cold Storage']),
      });
    if (b.chance(0.5))
      b.add({
        type: 'expense',
        amount: b.between(2, 6),
        date: day,
        account: amex,
        category: 'Transport',
        note: 'MRT',
      });
    if (weekday === 6 && b.chance(0.25))
      b.add({
        type: 'expense',
        amount: b.between(150, 600),
        currency: 'MYR',
        date: day,
        account: myr,
        category: 'Groceries',
        note: 'JB trip groceries',
      });
    if (dom === 15 && b.chance(0.5))
      b.add({
        type: 'expense',
        amount: b.between(80, 400),
        date: day,
        account: amex,
        category: 'Kids/School',
        note: b.pick(['School fees', 'Books', 'Uniform']),
      });
  });
  b.add({
    type: 'expense',
    amount: 4600,
    date: monthsBack(today, 5).slice(0, 8) + '18',
    account: amex,
    category: 'Holidays',
    note: 'Perth family trip',
  });
  for (let w = 0; w < 6; w++) {
    const d = parseDay(today);
    const start = new Date(
      d.getTime() - ((d.getUTCDay() + 6) % 7) * 86_400_000 - w * 7 * 86_400_000,
    );
    b.budget(
      dayKey(start),
      450,
      [
        ['Food', 250],
        ['Groceries', 200],
      ],
      'week',
    );
  }
  return {
    profile: 'singapore',
    currency: 'SGD',
    currencySymbol: 'S$',
    firstDayOfMonth: 25,
    // Paid early one month, so that month started on the 23rd.
    monthOverrides: {
      [dayKey(
        new Date(Date.UTC(parseDay(today).getUTCFullYear(), parseDay(today).getUTCMonth() - 2, 1)),
      ).slice(0, 7)]: 23,
    },
    weekStartsOn: 1,
    hourlyRate: 64,
    userName: 'Mei Ling',
    accounts: b.accounts,
    categories: b.categories,
    transactions: b.transactions,
    recurringRules: b.recurringRules,
    periodBudgets: b.periodBudgets,
    groups: b.groups,
    rates: b.rates,
  };
}

function fresh(today: string): DemoDataset {
  const b = new Builder(1, 'MYR', { MYR: 1 });
  b.addCategories([
    { name: 'Food', icon: 'meal', type: 'expense' },
    { name: 'Transport', icon: 'car', type: 'expense' },
    { name: 'Shopping', icon: 'shopping-bag', type: 'expense' },
    { name: 'Salary', icon: 'cash', type: 'income' },
  ]);
  const cash = b.addAccount({ name: 'Cash', type: 'debit', startingBalance: 200 });
  b.add({
    type: 'expense',
    amount: 12.5,
    date: today,
    account: cash,
    category: 'Food',
    note: 'Nasi lemak',
  });
  b.add({
    type: 'expense',
    amount: 8,
    date: today,
    account: cash,
    category: 'Transport',
    note: 'Grab',
  });
  return {
    profile: 'new',
    currency: 'MYR',
    currencySymbol: 'RM',
    firstDayOfMonth: 1,
    weekStartsOn: 1,
    hourlyRate: 0,
    userName: '',
    accounts: b.accounts,
    categories: b.categories,
    transactions: b.transactions,
    recurringRules: b.recurringRules,
    periodBudgets: b.periodBudgets,
    groups: b.groups,
    rates: b.rates,
  };
}

export function buildDemoDataset(profile: DemoProfile, today: string): DemoDataset {
  switch (profile) {
    case 'malaysia':
      return malaysia(today);
    case 'student':
      return student(today);
    case 'singapore':
      return singapore(today);
    case 'new':
      return fresh(today);
  }
}
