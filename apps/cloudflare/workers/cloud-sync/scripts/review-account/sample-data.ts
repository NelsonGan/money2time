// Sample data for the directory reviewers' account (sample@money2time.com):
// a realistic, deterministic Money2Time user from August 2019 to "today",
// with about 3,800 entries, 20 accounts in MYR, USD and VND, cards, a car
// loan, EPF, two trips, split bills, subscriptions, budgets and wages. It was
// first written to evaluate the MCP tools with real agent runs. Every row is
// a full synced row, as the phone writes it, with the schema's defaults.
import { schema } from '../../src/mcp/schema.generated.ts';

type Row = Record<string, any>;
let seed = 7;
const rand = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const pick = <T,>(list: readonly T[]) => list[Math.floor(rand() * list.length)];
const money = (n: number) => Math.round(n * 100) / 100;
const stamp = '2026-12-16T02:00:00.000Z';
const empty = (table: keyof typeof schema) =>
  Object.fromEntries(Object.entries(schema[table].fields).map(([k, [, , d]]) => [k, d ?? null]));
let uid = 0;
const id = (prefix: string) => `${prefix}-${(++uid).toString(36).padStart(5, '0')}-${Math.floor(rand() * 1e9).toString(36)}`;

/** The day the data is written around; `sampleData` moves it to today. */
const BASE_DAY = '2026-12-16';
function persona() {
  // Same data on every call.
  seed = 7;
  uid = 0;
  const t: Record<string, Row[]> = {};
  const add = (table: keyof typeof schema, row: Row) => {
    // Only the table's own fields, as the phone writes them.
    const fields = schema[table].fields as Record<string, unknown>;
    const full: Row = Object.fromEntries(
      Object.entries({ ...empty(table), created_at: stamp, updated_at: stamp, ...row }).filter(([key]) =>
        Object.hasOwn(fields, key),
      ),
    );
    (t[table] ??= []).push(full);
    return full;
  };
  add('settings', { id: 'primary', currency_code: 'MYR', currency_symbol: 'RM', locale: 'en', first_day_of_month: 1, profile_name: 'Alex', working_hours_per_day: 8, workday_display_enabled: 1 });
  add('ledgers', { id: 'default', name: 'Personal', currency_code: 'MYR', currency_symbol: 'RM' });
  for (const [i, name] of ['Spending', 'Investments', 'Credit cards', 'Loans', 'Retired'].entries())
    add('account_groups', { id: 'g' + i, name, sort_order: i, ledger_id: 'default' });

  const A = (key: string, name: string, type: string, currency: string, group: string, extra: Row = {}) =>
    add('accounts', { id: key, name, type, currency, account_group: group, ledger_id: 'default', starting_balance: 0, include_in_totals: 1, sort_order: (t.accounts?.length ?? 0), ...extra });
  A('ryt', 'Ryt Bank', 'debit', 'MYR', 'Spending', { starting_balance: 3200 });
  A('tng', 'TNG', 'debit', 'MYR', 'Spending', { starting_balance: 50 });
  A('cash', 'Cash', 'debit', 'MYR', 'Spending', { starting_balance: 200 });
  A('vnd', 'Vietnam Cash', 'debit', 'VND', 'Spending');
  A('kdi', 'KDI Save', 'debit', 'MYR', 'Investments');
  A('moomoo', 'MooMoo', 'debit', 'MYR', 'Investments');
  A('binance', 'Binance & Onchain', 'debit', 'USD', 'Investments');
  A('luno', 'Luno', 'debit', 'MYR', 'Investments');
  A('ibkr', 'IBKR', 'debit', 'USD', 'Investments');
  A('epf', 'EPF', 'debit', 'MYR', 'Investments', { include_in_totals: 0, starting_balance: 18000 });
  A('cc_maybank', 'Maybank Visa', 'credit', 'MYR', 'Credit cards', { credit_statement_day: 20, credit_due_day: 10 });
  A('cc_cimb', 'CIMB Travel', 'credit', 'MYR', 'Credit cards', { credit_statement_day: 5, credit_due_day: 25 });
  A('cc_hsbc', 'HSBC Live+', 'credit', 'MYR', 'Credit cards', { credit_statement_day: 12, credit_due_day: 2 });
  A('cc_uob', 'UOB One', 'credit', 'MYR', 'Credit cards', { credit_statement_day: 28, credit_due_day: 18 });
  A('mx5', 'Mazda MX5', 'loan', 'MYR', 'Loans', { include_in_totals: 0, starting_balance: 168000, loan_original_principal: 168000, loan_term_months: 108, loan_start_date: '2023-06-01', loan_monthly_payment: 1850, loan_payment_day: 5, loan_interest_model: 'flat', loan_total_repayable: 199800, loan_interest_rate: 2.1 });
  A('apcard', 'APCard', 'debit', 'MYR', 'Retired', { archived_at: '2021-09-01T00:00:00.000Z', starting_balance: 40 });
  A('mae', 'MAE', 'debit', 'MYR', 'Retired', { archived_at: '2023-01-01T00:00:00.000Z', starting_balance: 1500 });
  A('shopee', 'ShopeePay', 'debit', 'MYR', 'Retired', { archived_at: '2024-02-01T00:00:00.000Z' });
  A('stash', 'StashAway', 'debit', 'MYR', 'Retired', { archived_at: '2024-08-01T00:00:00.000Z' });
  A('capone', 'CapitalOne', 'credit', 'USD', 'Retired', { archived_at: '2020-12-31T00:00:00.000Z' });

  const C: Record<string, string> = {};
  let order = 0;
  const cat = (name: string, type: 'expense' | 'income', parent?: string, icon = 'tag') => {
    const key = 'c-' + name.toLowerCase().replace(/[^a-z]+/g, '-');
    add('categories', { id: key, name, type, parent_id: parent ? C[parent] : null, icon, sort_order: order++, is_default: 0, ledger_id: 'default' });
    C[name] = key;
  };
  for (const [parent, children] of [
    ['Food & Drinks', ['Groceries', 'Restaurants', 'Coffee', 'Food Delivery']],
    ['Transport', ['Grab', 'Petrol', 'Parking & Tolls', 'Public Transport']],
    ['Shopping', ['Clothes', 'Electronics', 'Home', 'Online Shopping']],
    ['Bills', ['Phone', 'Internet', 'Electricity', 'Water']],
    ['Subscriptions', []],
    ['Housing', ['Rent']],
    ['Car', ['Car Loan', 'Car Insurance', 'Car Service']],
    ['Entertainment', ['Movies', 'Games', 'Concerts']],
    ['Health', ['Gym', 'Clinic', 'Pharmacy']],
    ['Travel', ['Flights', 'Hotels', 'Activities']],
    ['Gifts', []],
    ['Education', []],
  ] as const) {
    cat(parent, 'expense');
    for (const child of children) cat(child, 'expense', parent);
  }
  for (const name of ['Salary', 'Bonus', 'Dividends', 'Freelance', 'Interest', 'Refunds']) cat(name, 'income');

  const tx: Row[] = [];
  const T = (row: Row) => {
    const r = add('transactions', { id: id('tx'), ledger_id: 'default', recurrence_pattern: 'none', recurrence_interval: 1, sentiment: 'neutral', reporting_currency: 'MYR', ...row });
    if (r.type !== 'transfer' && r.type !== 'balance_adjustment' && r.currency === 'MYR') {
      r.reporting_amount = r.amount;
      r.fx_rate = 1;
    }
    tx.push(r);
    return r;
  };
  const time = () => `T${String(8 + Math.floor(rand() * 14)).padStart(2, '0')}:${String(Math.floor(rand() * 60)).padStart(2, '0')}`;
  const days: string[] = [];
  for (let d = Date.UTC(2019, 7, 22); d <= Date.UTC(2026, 11, 16); d += 86400000) days.push(new Date(d).toISOString().slice(0, 10));

  const merchants: Record<string, [string[], number, number]> = {
    Groceries: [["Jaya Grocer", "Lotus's", 'AEON', 'Village Grocer', 'NSK'], 40, 260],
    Restaurants: [['Nando’s', 'Sushi King', 'Marini’s on 57', 'Nasi Kandar Pelita', 'Din Tai Fung', 'Mamak with team'], 18, 180],
    Coffee: [['Starbucks', 'ZUS Coffee', 'Tealive', 'Kenangan Coffee', 'Starbucks Pavilion'], 9, 22],
    'Food Delivery': [['GrabFood McDonald’s', 'Foodpanda KFC', 'GrabFood Nasi Lemak', 'ShopeeFood Mixue'], 15, 65],
    Grab: [['Grab to office', 'Grab home', 'Grab to KLCC', 'Grab airport'], 9, 70],
    Petrol: [['Shell', 'Petronas', 'Petron'], 60, 140],
    'Parking & Tolls': [['Parking Pavilion', 'Touch n Go toll', 'Parking Mid Valley'], 3, 25],
    'Public Transport': [['MRT', 'LRT', 'KTM'], 2, 8],
    Clothes: [['Uniqlo', 'H&M', 'Zara', 'Nike'], 50, 400],
    Electronics: [['Apple Store', 'Machines', 'Switch'], 90, 900],
    Home: [['IKEA', 'Mr DIY', 'Muji'], 20, 600],
    'Online Shopping': [['Shopee - phone case', 'Lazada - USB-C cable', 'Shopee - snacks', 'Taobao - desk lamp'], 10, 150],
    Movies: [['GSC', 'TGV'], 18, 60],
    Games: [['Steam', 'PlayStation Store', 'Nintendo eShop'], 20, 250],
    Clinic: [['Clinic visit', 'Dentist'], 40, 300],
    Pharmacy: [['Guardian', 'Watsons', 'Caring Pharmacy'], 10, 90],
    Gifts: [['Birthday gift', 'Wedding angpow', 'CNY angpow'], 50, 500],
    Education: [['Udemy course', 'Books Kinokuniya', 'Coursera'], 30, 300],
  };
  const weights: [string, number][] = [
    ['Groceries', 10], ['Restaurants', 14], ['Coffee', 12], ['Food Delivery', 9], ['Grab', 9], ['Petrol', 4], ['Parking & Tolls', 5],
    ['Public Transport', 4], ['Clothes', 2], ['Electronics', 0.6], ['Home', 1.5], ['Online Shopping', 5], ['Movies', 1.5], ['Games', 1],
    ['Clinic', 0.8], ['Pharmacy', 1.5], ['Gifts', 1], ['Education', 0.5],
  ];
  const total = weights.reduce((s, [, w]) => s + w, 0);
  const choose = () => {
    let r = rand() * total;
    for (const [name, w] of weights) if ((r -= w) <= 0) return name;
    return weights[0][0];
  };
  const spendingAccount = (day: string, name: string) => {
    const options = day < '2021-01-01' ? ['apcard', 'cash', 'capone'] : day < '2021-09-01' ? ['apcard', 'mae', 'cash'] : day < '2023-01-01' ? ['mae', 'tng', 'cash', 'cc_maybank'] : day < '2024-02-01' ? ['ryt', 'tng', 'shopee', 'cc_maybank', 'cc_cimb'] : ['ryt', 'tng', 'cash', 'cc_maybank', 'cc_cimb', 'cc_hsbc', 'cc_uob'];
    if (['Grab', 'Parking & Tolls', 'Public Transport', 'Food Delivery'].includes(name) && options.includes('tng')) return 'tng';
    return pick(options);
  };
  const salaryAccount = (day: string) => (day < '2021-09-01' ? 'apcard' : day < '2023-01-01' ? 'mae' : 'ryt');
  const mainAccount = salaryAccount;
  const cardSpend = new Map<string, number>();

  const splits: Row[] = [];
  for (const day of days) {
    const year = Number(day.slice(0, 4));
    const dom = Number(day.slice(8, 10));
    const month = day.slice(0, 7);
    const scale = 1 + (year - 2019) * 0.07;
    // Everyday spending: about 1.3 entries a day.
    const count = rand() < 0.35 ? 0 : rand() < 0.6 ? 1 : 2;
    for (let i = 0; i < count; i++) {
      const name = choose();
      const [notes, lo, hi] = merchants[name];
      const account = spendingAccount(day, name);
      const amount = money((lo + rand() * (hi - lo)) * scale);
      const foreign = account === 'capone';
      const row = T({ type: 'expense', account_id: account, category_id: C[name], note: pick(notes), date: day + time(), amount, currency: 'MYR' });
      if (foreign) row.account_amount = money(amount * 0.24);
      if (account.startsWith('cc_')) cardSpend.set(account + month, (cardSpend.get(account + month) ?? 0) + amount);
      if (name === 'Restaurants' && rand() < 0.12) {
        const people = ['Mei Ling', 'Jason', 'Farah', 'Kumar'];
        const friend = pick(people);
        const share = money(amount / 2);
        const paid = day < '2026-10-01' || rand() < 0.3;
        splits.push({ id: id('sp'), transaction_id: row.id, person_name: friend, amount: share, is_self: 0, sort_order: 1, paid_at: paid ? day + 'T23:00' : null });
        splits.push({ id: id('sp'), transaction_id: row.id, person_name: null, amount: money(amount - share), is_self: 1, sort_order: 0 });
      }
      if (name === 'Clinic' && rand() < 0.5) {
        row.reimbursable = 1;
        if (day < '2026-11-15') row.reimbursed_at = day + 'T12:00';
      }
    }
    // Salary on the 25th, bonus in March.
    if (dom === 25) {
      const salary = money(Math.round((4200 * Math.pow(1.11, year - 2019 + (Number(day.slice(5, 7)) - 1) / 12)) / 50) * 50);
      T({ type: 'income', account_id: salaryAccount(day), category_id: C.Salary, note: 'Salary - Acme Sdn Bhd', date: day + 'T09:00', amount: salary, currency: 'MYR' });
      T({ type: 'balance_adjustment', account_id: 'epf', note: 'EPF contribution', date: day + 'T09:05', amount: money(salary * 0.24), currency: 'MYR' });
      if (day >= '2023-02-01') {
        T({ type: 'transfer', from_account_id: 'ryt', to_account_id: 'moomoo', note: 'Monthly investing', date: day + 'T10:00', amount: 500, currency: 'MYR' });
        T({ type: 'transfer', from_account_id: 'ryt', to_account_id: 'kdi', note: 'Emergency fund', date: day + 'T10:01', amount: 500, currency: 'MYR' });
      }
      if (day >= '2024-03-01' && month.endsWith('-02') === false && Number(month.slice(5)) % 3 === 0) {
        T({ type: 'transfer', from_account_id: 'ryt', to_account_id: 'ibkr', note: 'Wise to IBKR', date: day + 'T10:05', amount: 2000, currency: 'MYR', to_amount: money(2000 * 0.226) });
      }
    }
    if (day.slice(5) === '03-28' && year >= 2020)
      T({ type: 'income', account_id: salaryAccount(day), category_id: C.Bonus, note: 'Annual bonus', date: day + 'T09:00', amount: money(4000 + (year - 2020) * 1800), currency: 'MYR' });
    // Rent, bills and subscriptions.
    if (dom === 1) {
      T({ type: 'expense', account_id: mainAccount(day), category_id: C.Rent, note: 'Rent - Mont Kiara condo', date: day + 'T08:00', amount: year < 2022 ? 1300 : year < 2024 ? 1600 : 1900, currency: 'MYR' });
      T({ type: 'expense', account_id: mainAccount(day), category_id: C.Internet, note: 'Unifi 300Mbps', date: day + 'T08:10', amount: 139, currency: 'MYR' });
    }
    if (dom === 3) T({ type: 'expense', account_id: mainAccount(day), category_id: C.Phone, note: 'Maxis postpaid', date: day + 'T08:00', amount: 98, currency: 'MYR' });
    if (dom === 14) T({ type: 'expense', account_id: mainAccount(day), category_id: C.Electricity, note: 'TNB electricity', date: day + 'T08:00', amount: money(90 + rand() * 160), currency: 'MYR' });
    if (dom === 7) T({ type: 'expense', account_id: day < '2023-01-01' ? 'mae' : 'cc_maybank', category_id: C.Subscriptions, note: 'Netflix', date: day + 'T07:00', amount: day < '2024-01-01' ? 45 : 55, currency: 'MYR' });
    if (dom === 11) T({ type: 'expense', account_id: day < '2023-01-01' ? 'mae' : 'cc_maybank', category_id: C.Subscriptions, note: 'Spotify Premium', date: day + 'T07:00', amount: day < '2025-01-01' ? 14.9 : 16.9, currency: 'MYR' });
    if (dom === 18 && day >= '2023-05-01') {
      T({ type: 'expense', account_id: 'cc_hsbc', category_id: C.Subscriptions, note: 'ChatGPT Plus', date: day + 'T07:00', amount: 20, currency: 'USD', account_amount: money(20 * 4.45), reporting_amount: money(20 * 4.45), fx_rate: 4.45 });
      cardSpend.set('cc_hsbc' + month, (cardSpend.get('cc_hsbc' + month) ?? 0) + 89);
    }
    if (dom === 20) T({ type: 'expense', account_id: day < '2023-01-01' ? 'mae' : 'ryt', category_id: C.Gym, note: 'Anytime Fitness', date: day + 'T07:00', amount: 159, currency: 'MYR' });
    // Car loan and insurance.
    if (dom === 5 && day >= '2023-06-01') T({ type: 'transfer', from_account_id: 'ryt', to_account_id: 'mx5', note: 'MX5 instalment', date: day + 'T08:30', amount: 1850, currency: 'MYR' });
    if (day.slice(5) === '06-02' && year >= 2023) T({ type: 'expense', account_id: 'ryt', category_id: C['Car Insurance'], note: 'Etiqa car insurance', date: day + 'T10:00', amount: 3100, currency: 'MYR' });
    // Pay each card's previous month in full on its due day.
    for (const card of ['cc_maybank', 'cc_cimb', 'cc_hsbc', 'cc_uob']) {
      const due = t.accounts.find((a) => a.id === card)!.credit_due_day;
      if (dom !== due) continue;
      const prev = new Date(Date.UTC(year, Number(day.slice(5, 7)) - 2, 1)).toISOString().slice(0, 7);
      const owed = money(cardSpend.get(card + prev) ?? 0);
      if (owed > 0) T({ type: 'transfer', from_account_id: mainAccount(day), to_account_id: card, note: 'Card payment', date: day + 'T21:00', amount: owed, currency: 'MYR' });
    }
    // Investment revaluations each quarter end.
    if (['03-31', '06-30', '09-30', '12-31'].includes(day.slice(5)) && day >= '2023-03-31') {
      T({ type: 'balance_adjustment', account_id: 'moomoo', note: 'Revalue', date: day + 'T23:00', amount: money((rand() - 0.25) * 2500), currency: 'MYR' });
      if (day >= '2024-03-31') T({ type: 'balance_adjustment', account_id: 'ibkr', note: 'Revalue', date: day + 'T23:00', amount: money((rand() - 0.2) * 500), currency: 'USD' });
    }
    // Older wallets.
    if (dom === 26 && day < '2021-09-01') T({ type: 'transfer', from_account_id: 'apcard', to_account_id: 'stash', note: 'StashAway', date: day + 'T12:00', amount: 300, currency: 'MYR' });
    if (day === '2024-07-15') T({ type: 'transfer', from_account_id: 'stash', to_account_id: 'luno', note: 'Close StashAway', date: day + 'T12:00', amount: 'auto' as any, currency: 'MYR' });
    if (day === '2021-08-30') T({ type: 'transfer', from_account_id: 'apcard', to_account_id: 'mae', note: 'Move to MAE', date: day + 'T12:00', amount: 'auto' as any, currency: 'MYR' });
    if (day === '2022-12-30') T({ type: 'transfer', from_account_id: 'mae', to_account_id: 'ryt', note: 'Move to Ryt', date: day + 'T12:00', amount: 'auto' as any, currency: 'MYR' });
    if (dom === 15 && day >= '2022-01-01' && day < '2024-02-01') T({ type: 'transfer', from_account_id: mainAccount(day), to_account_id: 'shopee', note: 'Top up ShopeePay', date: day + 'T12:00', amount: 900, currency: 'MYR' });
    if (dom === 10 && day >= '2021-01-01') T({ type: 'transfer', from_account_id: mainAccount(day), to_account_id: 'tng', note: 'Reload TNG', date: day + 'T12:00', amount: 800, currency: 'MYR' });
    if (dom === 2) T({ type: 'transfer', from_account_id: mainAccount(day), to_account_id: 'cash', note: 'ATM withdrawal', date: day + 'T18:00', amount: day < '2021-09-01' ? 700 : 450, currency: 'MYR' });
    if (day === '2021-05-12') T({ type: 'transfer', from_account_id: 'mae', to_account_id: 'binance', note: 'Buy USDT', date: day + 'T20:00', amount: 4000, currency: 'MYR', to_amount: 965 });
    if (day.slice(5) === '12-31' && day >= '2021-12-31') T({ type: 'balance_adjustment', account_id: 'binance', note: 'Revalue', date: day + 'T23:00', amount: money((rand() - 0.35) * 900), currency: 'USD' });
    if (day === '2020-12-28') T({ type: 'transfer', from_account_id: 'apcard', to_account_id: 'capone', note: 'Pay off CapitalOne', date: day + 'T12:00', amount: 'payoff' as any, currency: 'MYR' });
    if (day === '2024-01-31') T({ type: 'transfer', from_account_id: 'shopee', to_account_id: 'ryt', note: 'Cash out ShopeePay', date: day + 'T12:00', amount: 'auto' as any, currency: 'MYR' });
  }
  // Trips.
  const trip = (name: string, start: string, end: string, country: string, account: string, currency: string, rate: number, notes: [string, string, number, number][]) => {
    const album = add('albums', { id: id('al'), name, start_date: start, end_date: end, country_code: country, is_active: 0, ledger_id: 'default', sort_order: 0 });
    let i = 0;
    for (const [note, category, lo, hi] of notes) {
      const local = money(lo + rand() * (hi - lo));
      const myr = money(local * rate);
      const day = new Date(Date.parse(start) + (i++ % 7) * 86400000).toISOString().slice(0, 10);
      const row = T({ type: 'expense', account_id: account, category_id: C[category], note, date: day + time(), amount: local, currency, reporting_amount: myr, fx_rate: rate });
      if (currency !== t.accounts.find((a) => a.id === account)!.currency) row.account_amount = myr;
      add('album_transactions', { id: id('at'), album_id: album.id, transaction_id: row.id, sort_order: i });
    }
  };
  trip('Vietnam 2025', '2025-04-10', '2025-04-18', 'VN', 'vnd', 'VND', 0.000176, [
    ['Pho Hoa Pasteur', 'Restaurants', 90000, 180000], ['Banh mi Huynh Hoa', 'Restaurants', 50000, 90000], ['Grab Saigon', 'Grab', 40000, 160000],
    ['Hotel Hoi An', 'Hotels', 1400000, 2600000], ['Hotel Saigon', 'Hotels', 1600000, 2800000], ['Cu Chi tunnels tour', 'Activities', 600000, 900000],
    ['Egg coffee', 'Coffee', 35000, 60000], ['Ben Thanh market', 'Clothes', 200000, 800000], ['Ha Long Bay cruise', 'Activities', 2500000, 3800000],
    ['Bun cha', 'Restaurants', 60000, 120000], ['Grab Hanoi', 'Grab', 40000, 140000], ['Hotel Hanoi', 'Hotels', 1500000, 2400000],
  ]);
  T({ type: 'transfer', from_account_id: 'ryt', to_account_id: 'vnd', note: 'Money changer', date: '2025-04-08T15:00', amount: 2200, currency: 'MYR', to_amount: 12500000 });
  T({ type: 'expense', account_id: 'cc_cimb', category_id: C.Flights, note: 'AirAsia KUL-SGN', date: '2025-02-02T21:00', amount: 820, currency: 'MYR' });
  trip('Japan 2024', '2024-11-02', '2024-11-11', 'JP', 'cc_cimb', 'JPY', 0.0295, [
    ['Ichiran Shibuya', 'Restaurants', 1200, 2400], ['Hotel Gracery Shinjuku', 'Hotels', 18000, 26000], ['Suica top up', 'Public Transport', 3000, 5000],
    ['Uniqlo Ginza', 'Clothes', 6000, 15000], ['teamLab Planets', 'Activities', 3800, 3800], ['Sushi Dai', 'Restaurants', 5000, 8000],
    ['Shinkansen Kyoto', 'Public Transport', 14000, 14500], ['Ryokan Kyoto', 'Hotels', 35000, 52000], ['Don Quijote', 'Online Shopping', 4000, 12000],
  ]);
  T({ type: 'expense', account_id: 'cc_cimb', category_id: C.Flights, note: 'MAS KUL-NRT', date: '2024-08-20T21:00', amount: 2380, currency: 'MYR' });

  // Settle the 'auto' wallet moves to the wallet's balance at that point.
  const balance = (account: string, upTo: string, start: number) => {
    let b = start;
    for (const r of tx) {
      if (r.date >= upTo || typeof r.amount === 'string') continue;
      const own = r.account_amount ?? r.amount;
      if (r.account_id === account) b += r.type === 'income' || r.type === 'balance_adjustment' ? own : r.type === 'expense' ? -own : 0;
      if (r.from_account_id === account) b -= r.amount;
      if (r.to_account_id === account) b += r.to_amount ?? r.amount;
    }
    return b;
  };
  for (const r of tx.filter((r) => typeof r.amount === 'string').sort((a, b) => (a.date < b.date ? -1 : 1))) {
    if (r.amount === 'payoff') {
      const owed = -money(balance(r.to_account_id, r.date, 0));
      r.to_amount = owed;
      r.amount = money(owed / 0.24);
    } else {
      const start = t.accounts.find((a) => a.id === r.from_account_id)!.starting_balance;
      r.amount = Math.max(money(balance(r.from_account_id, r.date, start)), 1);
    }
  }
  for (const s of splits) add('transaction_splits', s);
  // A deleted entry, which nothing should count.
  T({ type: 'expense', account_id: 'ryt', category_id: C.Electronics, note: 'iPhone 18 Pro (returned)', date: '2026-10-03T13:00', amount: 6499, currency: 'MYR', deleted_at: '2026-10-05T10:00:00.000Z' });

  // Recurring rules for the subscriptions and fixed bills.
  const R = (name: string, type: string, amount: number, extra: Row) =>
    add('recurring_rules', { id: id('rr'), name, type, amount, currency: 'MYR', recurrence_pattern: 'monthly', recurrence_interval: 1, is_active: 1, counts_as_expense: 0, ledger_id: 'default', ...extra });
  R('Netflix', 'expense', 55, { account_id: 'cc_maybank', category_id: C.Subscriptions, next_run_date: '2027-01-07', anchor_day: 7 });
  R('Spotify Premium', 'expense', 16.9, { account_id: 'cc_maybank', category_id: C.Subscriptions, next_run_date: '2027-01-11', anchor_day: 11 });
  R('ChatGPT Plus', 'expense', 20, { currency: 'USD', account_id: 'cc_hsbc', category_id: C.Subscriptions, next_run_date: '2026-12-18', anchor_day: 18 });
  R('Anytime Fitness', 'expense', 159, { account_id: 'ryt', category_id: C.Gym, next_run_date: '2026-12-20', anchor_day: 20 });
  R('Rent', 'expense', 1900, { account_id: 'ryt', category_id: C.Rent, next_run_date: '2027-01-01', anchor_day: 1 });
  R('Unifi', 'expense', 139, { account_id: 'ryt', category_id: C.Internet, next_run_date: '2027-01-01', anchor_day: 1 });
  R('Maxis', 'expense', 98, { account_id: 'ryt', category_id: C.Phone, next_run_date: '2027-01-03', anchor_day: 3 });
  R('Salary', 'income', 9550, { account_id: 'ryt', category_id: C.Salary, next_run_date: '2026-12-25', anchor_day: 25 });
  R('MX5 instalment', 'transfer', 1850, { from_account_id: 'ryt', to_account_id: 'mx5', next_run_date: '2027-01-05', anchor_day: 5 });
  R('Disney+ Hotstar', 'expense', 54.9, { account_id: 'cc_maybank', category_id: C.Subscriptions, next_run_date: '2024-03-02', anchor_day: 2, is_active: 0 });

  // December budget.
  const budget = add('monthly_budgets', { id: 'b-2026-12', month: '2026-12', template_name: 'Monthly', total_amount: 4200, period: 'month', ledger_id: 'default', currency: 'MYR', count_unbudgeted: 1 });
  for (const [name, amount] of [['Food & Drinks', 1500], ['Transport', 450], ['Shopping', 600], ['Entertainment', 250], ['Subscriptions', 200]] as const)
    add('monthly_budget_categories', { id: id('bc'), budget_id: budget.id, category_id: C[name], amount, sort_order: 0 });
  const nov = add('monthly_budgets', { id: 'b-2026-11', month: '2026-11', template_name: 'Monthly', total_amount: 4200, period: 'month', ledger_id: 'default', currency: 'MYR', count_unbudgeted: 1 });
  for (const [name, amount] of [['Food & Drinks', 1500], ['Transport', 450], ['Shopping', 600], ['Entertainment', 250], ['Subscriptions', 200]] as const)
    add('monthly_budget_categories', { id: id('bc'), budget_id: nov.id, category_id: C[name], amount, sort_order: 0 });

  // Wages for the "hours of life" view.
  for (const month of ['2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'])
    add('monthly_wage_settings', { id: 'w-' + month, month, wage_type: 'monthly', wage_amount: 9550, hours_worked_per_week: 45, workdays_per_week: 5, commute_minutes_per_workday: 60, base_hourly_rate: 48.97, true_hourly_rate: 40.81 });
  add('exchange_rates', { id: 'fx-usd', base_currency: 'MYR', quote_currency: 'USD', rate: 0.2247, as_of_date: '2026-12-01', source: 'manual' });
  add('items', { id: 'item-mx5', name: 'Mazda MX5 RF', purchase_price: 238000, currency: 'MYR', purchase_date: '2023-06-01', sort_order: 0, ledger_id: 'default' });
  add('items', { id: 'item-mbp', name: 'MacBook Pro 14', purchase_price: 8999, currency: 'MYR', purchase_date: '2024-11-20', sort_order: 1, ledger_id: 'default' });
  return { tables: t, C };
}

const DAY_MS = 86400000;
const monthIndex = (year: number, month: number) => year * 12 + month - 1;

/**
 * The sample data with every date moved so BASE_DAY falls on `today`: days
 * and stamps move by whole days, month keys (budgets, wages) by whole months.
 * Returns the rows per table, ready for sync_rows.
 */
export function sampleData(today = new Date()) {
  const { tables } = persona();
  const base = Date.parse(BASE_DAY + 'T00:00:00Z');
  const now = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  const days = Math.round((now - base) / DAY_MS);
  const months = monthIndex(today.getUTCFullYear(), today.getUTCMonth() + 1) - monthIndex(2026, 12);
  const shift = (value: unknown) => {
    if (typeof value !== 'string') return value;
    const day = /^(\d{4}-\d\d-\d\d)(.*)$/.exec(value);
    if (day) {
      const moved = new Date(Date.parse(day[1] + 'T00:00:00Z') + days * DAY_MS).toISOString().slice(0, 10);
      return moved + day[2];
    }
    const month = /^(\d{4})-(\d\d)$/.exec(value);
    if (month) {
      const index = monthIndex(Number(month[1]), Number(month[2])) + months;
      return `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, '0')}`;
    }
    return value;
  };
  return Object.fromEntries(
    Object.entries(tables).map(([table, rows]) => [
      table,
      rows.map((row) => Object.fromEntries(Object.entries(row).map(([k, v]) => [k, k === 'id' ? v : shift(v)]))),
    ]),
  ) as Record<string, Record<string, unknown>[]>;
}
