// One ledger's accounts, categories and transactions, read once and shaped
// the way the app counts them, for the read tools that answer questions
// (balances, spending, search) without the assistant paging raw rows.
// The rules follow the app and the Web Dashboard (apps/web backup/model.ts):
// - Spending is expenses plus transfers marked counts_as_expense, in the
//   ledger currency (reporting_amount, else converted). When reimbursements
//   do not count, a reimbursable expense and the income that repaid it drop
//   out of spending and income, never out of balances.
// - A date's month is its financial month (the user's custom month start).
// - Balances sum each account's own amounts: income, expenses and
//   adjustments use account_amount, a transfer leaves its source at face
//   value and reaches its destination at to_amount.
import type { GroupDb } from '../albumGroups';
import { check } from './input';
import {
  dayBefore,
  type InvestmentHolding,
  joinInterest,
  joinMarketPrices,
  type MarketRpc,
  movedUnits,
  position,
  putInByLines,
  readHoldings,
} from './investments';

const live = "json_extract(data,'$.deleted_at') IS NULL";
export const DAY = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
/** A real calendar day, YYYY-MM-DD (no 2026-02-31). */
export const isDay = (value: unknown): value is string =>
  typeof value === 'string' &&
  DAY.test(value) &&
  new Date(value + 'T00:00:00Z').toISOString().startsWith(value);
export const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

type Json = Record<string, unknown>;
const num = (value: unknown) => (typeof value === 'number' ? value : Number(value ?? 0) || 0);
const str = (value: unknown) => (value == null ? null : String(value));
export const cents = (value: number) => Math.round(value * 100) / 100 || 0;

export interface Account {
  id: string;
  name: string;
  type: string;
  currency: string;
  group: string | null;
  liability: boolean;
  /** Counts in net worth: an investment also needs the setting for them all. */
  counted: boolean;
  archived: boolean;
  sortOrder: number;
  raw: Json;
}
export interface Category {
  id: string;
  name: string;
  type: string;
  parentId: string | null;
  deleted: boolean;
}
export interface Tx {
  id: string;
  /** The row's revision, for an edit. */
  rev: string;
  type: 'income' | 'expense' | 'transfer' | 'balance_adjustment';
  date: string;
  day: string;
  month: string;
  /** As entered, in `currency`. */
  amount: number;
  currency: string;
  /**
   * In the ledger currency, signed as the app sums it. With no saved amount
   * and no rate it is the amount as entered, as the app counts it then.
   */
  value: number;
  /** What was saved of it in the ledger's currency then, and that currency. */
  reported: { amount: number; currency: string } | null;
  /** False when `value` is the entered amount for want of a rate. */
  converted: boolean;
  /** The rate saved with the entry into the ledger currency, if any. */
  fxRate: number | null;
  /** A bill in a shared trip group, which settles in its album. */
  shared: boolean;
  accountId: string | null;
  fromAccountId: string | null;
  toAccountId: string | null;
  /** In the account's currency. */
  own: number;
  /** What a transfer adds to its destination, in that account's currency. */
  received: number;
  categoryId: string | null;
  note: string;
  details: string;
  place: string;
  spending: boolean;
  earning: boolean;
  reimbursable: boolean;
  reimbursed: boolean;
  /** What has come back so far, in its own currency. */
  paidBack: number;
  recurring: boolean;
  /** An old one-account transfer: shown as an adjustment, moves no balance. */
  legacy: boolean;
}
export interface Rate {
  /** Ledger currency for one unit of the currency. */
  rate: number;
  source: 'manual' | 'live' | 'transactions';
  asOf: string | null;
}
export interface Book {
  ledgerId: string;
  currency: string;
  today: string;
  accounts: Account[];
  accountById: Map<string, Account>;
  categories: Map<string, Category>;
  txs: Tx[];
  albums: Map<string, { name: string; ids: Set<string> }>;
  wages: { month: string; rate: number }[];
  monthOf: (day: string) => string;
  monthEnd: (month: string) => string;
  rates: Map<string, Rate>;
  toBase: (amount: number, currency: string) => number | null;
  /** The app's setting for whether investments count in net worth. */
  investmentsCounted: boolean;
  /** What the investment accounts own. */
  holdings: InvestmentHolding[];
  /** What the units of each move between accounts were worth, by its id. */
  moves: ReadonlyMap<string, number>;
}

/** The user's month cycle, as apps/web backup/dates.ts: a month starts on its first day (1 to 31). */
function cycle(settings: Json) {
  const clamp = (day: unknown) =>
    typeof day === 'number' && Number.isInteger(day) ? Math.min(31, Math.max(1, day)) : 1;
  let overrides: Record<string, number> = {};
  try {
    const parsed = JSON.parse(String(settings.first_day_overrides_json ?? '{}'));
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) overrides = parsed;
  } catch {
    overrides = {};
  }
  const firstDay = (year: number, month: number) => {
    const key = `${year}-${String(month).padStart(2, '0')}`;
    const day = clamp(
      typeof overrides[key] === 'number' ? overrides[key] : settings.first_day_of_month,
    );
    return Math.min(day, new Date(Date.UTC(year, month, 0)).getUTCDate());
  };
  const shift = (year: number, month: number, by: number) => {
    const index = year * 12 + month - 1 + by;
    return [Math.floor(index / 12), (index % 12) + 1] as const;
  };
  const key = (year: number, month: number) => `${year}-${String(month).padStart(2, '0')}`;
  return {
    monthOf(day: string) {
      const [y, m, d] = day.split('-').map(Number);
      if (d >= firstDay(y, m)) return key(y, m);
      return key(...shift(y, m, -1));
    },
    monthEnd(month: string) {
      const [y, m] = month.split('-').map(Number);
      const [ny, nm] = shift(y, m, 1);
      const end = new Date(Date.UTC(ny, nm - 1, firstDay(ny, nm) - 1));
      return end.toISOString().slice(0, 10);
    },
  };
}

const TX_COLUMNS = [
  'type',
  'date',
  'amount',
  'currency',
  'account_id',
  'from_account_id',
  'to_account_id',
  'account_amount',
  'to_amount',
  'reporting_amount',
  'reporting_currency',
  'fx_rate',
  'category_id',
  'note',
  'details',
  'place_name',
  'counts_as_expense',
  'counts_as_income',
  'reimbursable',
  'reimbursed_at',
  'reimbursement_of_id',
  'instalment_rule_id',
  'album_group_id',
  'ledger_id',
];

// Live rates, cached by the Workers runtime for a few hours. The app uses
// the same blended feed (apps/mobile/services/exchangeRates.ts).
async function liveRates(base: string, wanted: string[]) {
  const currencies = wanted.filter((c) => c !== base && /^[A-Z]{3}$/.test(c));
  if (!currencies.length || !/^[A-Z]{3}$/.test(base)) return new Map<string, Rate>();
  const quotes = [...new Set([base, ...currencies])].filter((c) => c !== 'USD').sort();
  const url = `https://api.frankfurter.dev/v2/rates?base=USD&quotes=${quotes.join(',')}`;
  try {
    const cache = (globalThis as { caches?: { default?: Cache } }).caches?.default;
    let response = cache ? await cache.match(url) : undefined;
    if (!response) {
      response = await fetch(url, { signal: AbortSignal.timeout(4000) });
      if (!response.ok) return new Map<string, Rate>();
      if (cache) {
        const copy = new Response(response.clone().body, response);
        copy.headers.set('Cache-Control', 'public, max-age=21600');
        await cache.put(url, copy);
      }
    }
    const records = (await response.json()) as {
      base: string;
      quote: string;
      rate: number;
      date: string;
    }[];
    const perUsd = new Map<string, { rate: number; date: string }>([
      ['USD', { rate: 1, date: '' }],
    ]);
    for (const r of Array.isArray(records) ? records : [])
      if (r?.base === 'USD' && r.rate > 0) perUsd.set(r.quote, { rate: r.rate, date: r.date });
    const baseLeg = perUsd.get(base);
    const rates = new Map<string, Rate>();
    if (!baseLeg) return rates;
    for (const currency of currencies) {
      const leg = perUsd.get(currency);
      if (leg)
        rates.set(currency, {
          rate: baseLeg.rate / leg.rate,
          source: 'live',
          asOf: leg.date || baseLeg.date || null,
        });
    }
    return rates;
  } catch {
    return new Map<string, Rate>();
  }
}

export async function loadBook(
  db: GroupDb,
  input: { ledgerId?: unknown },
  options: { now?: Date; live?: boolean; currencies?: string[]; market?: MarketRpc } = {},
): Promise<Book> {
  const { ledgerId = 'default' } = input;
  check(typeof ledgerId === 'string' && ledgerId.length > 0, 'Invalid ledgerId');
  const rows = (table: string, extra = '') => ({
    sql: `SELECT data FROM sync_rows WHERE table_name='${table}'${extra}`,
    args: [],
  });
  const [
    settingsRows,
    ledgerRows,
    accountRows,
    categoryRows,
    txRows,
    albumRows,
    linkRows,
    wageRows,
    rateRows,
    planRows,
    holdingRows,
    holdingEntryRows,
  ] = await db.queryAll([
    rows('settings', " AND row_id='primary'"),
    rows('ledgers', ` AND ${live}`),
    rows('accounts', ` AND ${live}`),
    // Deleted categories too: the app still counts their entries.
    rows('categories'),
    {
      sql: `SELECT row_id AS id,rev,${TX_COLUMNS.map((c) => `json_extract(data,'$.${c}') AS ${c}`).join(',')}
          FROM sync_rows WHERE table_name='transactions' AND ${live}`,
      args: [],
    },
    rows('albums', ` AND ${live}`),
    rows('album_transactions', ` AND ${live}`),
    rows('monthly_wage_settings', ` AND ${live}`),
    rows('exchange_rates'),
    // Instalment plans, deleted ones too: their payments are not recurring runs.
    {
      sql: "SELECT row_id FROM sync_rows WHERE table_name='recurring_rules' AND json_extract(data,'$.instalment_count')>0",
      args: [],
    },
    rows('investment_holdings', ` AND ${live}`),
    rows('investment_entries', ` AND ${live}`),
  ]);
  const parse = (list: { data?: unknown }[]) =>
    list.map((row) => JSON.parse(String(row.data)) as Json);
  const settings = parse(settingsRows)[0] ?? {};
  const ledger = parse(ledgerRows).find((row) => row.id === ledgerId);
  check(ledger || ledgerId === 'default', 'Unknown ledger. Read the ledgers table for ids.');
  const currency = String(ledger?.currency_code || settings.currency_code || 'USD');
  const inLedger = (row: Json) => String(row.ledger_id ?? 'default') === ledgerId;
  // Another ledger keeps its own month start once it has one.
  let prefs: Json = {};
  try {
    const parsed = JSON.parse(String(ledger?.prefs_json ?? '{}'));
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) prefs = parsed;
  } catch {
    prefs = {};
  }
  const { monthOf, monthEnd } = cycle(
    ledgerId !== 'default' && typeof prefs.firstDayOfMonth === 'number'
      ? {
          first_day_of_month: prefs.firstDayOfMonth,
          first_day_overrides_json:
            typeof prefs.firstDayOverridesJson === 'string' ? prefs.firstDayOverridesJson : null,
        }
      : settings,
  );

  // A phone on an app from before the setting has none, and counts them.
  const investmentsCounted = settings.include_investments_in_totals !== 0;
  const accounts: Account[] = parse(accountRows)
    .filter(inLedger)
    .map((row) => ({
      id: String(row.id),
      name: String(row.name ?? ''),
      type: String(row.type ?? 'debit'),
      currency: String(row.currency || currency),
      group: str(row.account_group),
      liability: row.type === 'credit' || row.type === 'loan',
      counted: row.include_in_totals !== 0 && (row.type !== 'investment' || investmentsCounted),
      archived:
        row.archived_at != null || row.loan_archived_at != null || row.goal_archived_at != null,
      sortOrder: num(row.sort_order),
      raw: row,
    }))
    .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
  const accountById = new Map(accounts.map((a) => [a.id, a]));
  const categories = new Map<string, Category>(
    parse(categoryRows)
      .filter(inLedger)
      .map((row) => [
        String(row.id),
        {
          id: String(row.id),
          name: String(row.name ?? ''),
          type: String(row.type ?? 'expense'),
          parentId: str(row.parent_id),
          deleted: row.deleted_at != null,
        },
      ]),
  );
  // A subcategory whose parent was deleted stands on its own, as in the app.
  for (const category of categories.values()) {
    const parent = category.parentId ? categories.get(category.parentId) : undefined;
    if (category.parentId && (!parent || parent.deleted)) category.parentId = null;
  }

  // Rates: manual ones the user set, then live, then the latest rate the
  // user's own entries imply.
  const rates = new Map<string, Rate>();
  for (const row of parse(rateRows)) {
    if (row.base_currency !== currency || !(num(row.rate) > 0)) continue;
    rates.set(String(row.quote_currency), {
      rate: 1 / num(row.rate),
      source: 'manual',
      asOf: str(row.as_of_date),
    });
  }
  const implied = new Map<string, Rate>();
  const imply = (code: unknown, rate: number, day: string) => {
    if (typeof code !== 'string' || code === currency || !(rate > 0) || !Number.isFinite(rate))
      return;
    const seen = implied.get(code);
    if (!seen || (seen.asOf ?? '') < day)
      implied.set(code, { rate, source: 'transactions', asOf: day });
  };
  const ownCurrency = (id: unknown) =>
    typeof id === 'string' ? accountById.get(id)?.currency : undefined;

  const reimbursementsCount = settings.reimbursements_count_as_expense !== 0;
  const rawTxs = txRows.filter((row) => String(row.ledger_id ?? 'default') === ledgerId);
  for (const row of rawTxs) {
    const day = String(row.date ?? '').slice(0, 10);
    const amount = num(row.amount);
    if (row.currency !== currency && row.reporting_amount != null && amount)
      imply(row.currency, num(row.reporting_amount) / amount, day);
    if (row.currency === currency && row.account_amount != null && num(row.account_amount))
      imply(ownCurrency(row.account_id), amount / num(row.account_amount), day);
    if (row.type === 'transfer' && row.to_amount != null && num(row.to_amount)) {
      if (row.currency === currency)
        imply(ownCurrency(row.to_account_id), amount / num(row.to_amount), day);
      else if (ownCurrency(row.to_account_id) === currency)
        imply(row.currency, num(row.to_amount) / amount, day);
    }
  }
  const typed = readHoldings(
    parse(holdingRows).filter(inLedger),
    parse(holdingEntryRows),
    new Map(accounts.map((account) => [account.id, account.name])),
  );
  // A tool that values them passes the market; without it they are worth what was typed last.
  const following = typed.filter(({ follows, entries }) => follows && entries.length > 0);
  const marketPrices =
    options.market && following.length > 0
      ? await options.market
          .daily(
            [...new Set(following.map(({ follows }) => follows!))],
            // A day more than owned: see `joinMarketPrices`.
            dayBefore(
              following.map(({ entries }) => String(entries[0]!.date).slice(0, 10)).sort()[0]!,
            ),
            '9999-12-31',
          )
          .catch(() => [])
      : [];
  const foreign = new Set(
    [...accounts, ...typed, ...marketPrices].map((a) => a.currency).filter((c) => c !== currency),
  );
  // An entry with its ledger-currency amount saved needs no rate.
  for (const row of rawTxs)
    if (
      typeof row.currency === 'string' &&
      row.currency !== currency &&
      row.reporting_amount == null
    )
      foreign.add(row.currency);
  for (const code of options.currencies ?? []) if (code !== currency) foreign.add(code);
  // Only real codes are worth a rate (a budget in the main currency has none).
  for (const code of foreign) if (!/^[A-Z]{3}$/.test(code)) foreign.delete(code);
  const wanted = [...foreign].filter((c) => !rates.has(c));
  if (options.live !== false && wanted.length)
    for (const [code, rate] of await liveRates(currency, wanted)) rates.set(code, rate);
  for (const [code, rate] of implied) if (!rates.has(code)) rates.set(code, rate);
  const toBase = (amount: number, code: string) => {
    if (code === currency) return amount;
    const rate = rates.get(code)?.rate;
    return rate ? amount * rate : null;
  };
  const now = options.now ?? new Date();
  const holdings = typed.map((holding) =>
    joinInterest(
      joinMarketPrices(holding, marketPrices, (from, to) => {
        if (from === to) return 1;
        const [base, unit] = [toBase(1, from), toBase(1, to)];
        return base && unit ? base / unit : null;
      }),
      now.toISOString().slice(0, 10),
    ),
  );

  const plans = new Set(planRows.map((row) => String(row.row_id)));
  // A claim can come back in parts, each an income that points at the expense.
  const paidBack = new Map<string, number>();
  for (const row of rawTxs) {
    if (!row.reimbursement_of_id || row.type !== 'income') continue;
    const key = `${row.reimbursement_of_id}:${row.currency || currency}`;
    paidBack.set(key, (paidBack.get(key) ?? 0) + num(row.amount));
  }
  const txs: Tx[] = [];
  for (const row of rawTxs) {
    const date = String(row.date ?? '');
    const day = date.slice(0, 10);
    if (!DAY.test(day)) continue;
    let type = String(row.type) as Tx['type'];
    const legacy =
      type === 'transfer' && !!row.account_id && !row.from_account_id && !row.to_account_id;
    if (legacy) type = 'balance_adjustment';
    if (!['income', 'expense', 'transfer', 'balance_adjustment'].includes(type)) type = 'expense';
    const amount = num(row.amount);
    const code = String(row.currency || currency);
    const back = type === 'expense' ? (paidBack.get(`${row.id}:${code}`) ?? 0) : 0;
    const reported =
      row.reporting_amount != null ? num(row.reporting_amount) : toBase(amount, code);
    const raw = reported ?? amount;
    const value = type === 'transfer' ? Math.abs(raw) : raw;
    const excluded =
      !reimbursementsCount &&
      ((type === 'expense' && !!num(row.reimbursable)) || !!row.reimbursement_of_id);
    // A run an ordinary rule made is named rr:<ruleId>:..., as the app's
    // isRecurringRunTransaction reads it; an instalment plan's are not runs.
    const run = /^rr:([^:]+):/.exec(String(row.id));
    const recurring = !row.instalment_rule_id && !!run && !plans.has(run[1]);
    txs.push({
      id: String(row.id),
      rev: String(row.rev),
      type,
      date,
      day,
      month: monthOf(day),
      amount,
      currency: code,
      value,
      reported:
        row.reporting_amount != null && row.reporting_currency
          ? { amount: num(row.reporting_amount), currency: String(row.reporting_currency) }
          : null,
      converted: reported != null,
      fxRate: row.reporting_currency === currency && num(row.fx_rate) > 0 ? num(row.fx_rate) : null,
      shared: row.album_group_id != null,
      accountId: str(row.account_id),
      fromAccountId: str(row.from_account_id),
      toAccountId: str(row.to_account_id),
      own: row.account_amount != null ? num(row.account_amount) : amount,
      received: row.to_amount != null ? num(row.to_amount) : amount,
      categoryId: str(row.category_id),
      note: String(row.note ?? '').trim(),
      details: String(row.details ?? '').trim(),
      place: String(row.place_name ?? '').trim(),
      spending:
        (type === 'expense' || (type === 'transfer' && num(row.counts_as_expense) === 1)) &&
        !excluded,
      earning:
        (type === 'income' ||
          (type === 'transfer' &&
            !num(row.counts_as_expense) &&
            num(row.counts_as_income) === 1)) &&
        !excluded,
      reimbursable: type === 'expense' && !!num(row.reimbursable),
      // Two phones can each record a part offline, which covers it unstamped.
      reimbursed: row.reimbursed_at != null || (back > 0 && amount - back < 0.005),
      paidBack: back,
      recurring,
      legacy,
    });
  }
  txs.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.id < b.id ? 1 : -1));

  const albums = new Map<string, { name: string; ids: Set<string> }>();
  for (const row of parse(albumRows).filter(inLedger))
    albums.set(String(row.id), { name: String(row.name ?? ''), ids: new Set() });
  for (const link of parse(linkRows))
    albums.get(String(link.album_id))?.ids.add(String(link.transaction_id));

  const wageByMonth = new Map<string, { month: string; rate: number; updated: string }>();
  for (const row of parse(wageRows)) {
    const parts = /^(\d{4})-(\d{1,2})/.exec(String(row.month ?? ''));
    if (!parts) continue;
    const month = `${parts[1]}-${parts[2].padStart(2, '0')}`;
    const rate = num(row.true_hourly_rate ?? row.base_hourly_rate);
    const seen = wageByMonth.get(month);
    if (!seen || String(row.updated_at ?? '') > seen.updated)
      wageByMonth.set(month, { month, rate, updated: String(row.updated_at ?? '') });
  }
  const wages = [...wageByMonth.values()]
    .sort((a, b) => (a.month < b.month ? -1 : 1))
    .map(({ month, rate }) => ({ month, rate }));
  return {
    ledgerId,
    currency,
    today: now.toISOString().slice(0, 10),
    accounts,
    accountById,
    categories,
    txs,
    albums,
    wages,
    monthOf,
    monthEnd,
    rates,
    toBase,
    investmentsCounted,
    holdings,
    moves: movedUnits(holdings),
  };
}

/** Between any two currencies, through the ledger's; the amount as it is without a rate, as in the app. */
function convert(book: Book, amount: number, from: string, to: string) {
  if (from === to) return amount;
  const base = book.toBase(amount, from);
  const unit = book.toBase(1, to);
  return base == null || !unit ? amount : cents(base / unit);
}

/**
 * What an investment account's holdings come to on a day (now, when left out:
 * the user's day can be ahead of this server's), in its currency:
 * its balance is the cash its entries add up to, plus `cash`, plus `value`.
 */
export function investmentsOf(book: Book, account: Account, until?: string) {
  const items = book.holdings
    .filter((holding) => holding.accountId === account.id)
    .map((holding) => {
      const own = position(holding, until);
      return { holding, own, value: convert(book, own.value, holding.currency, account.currency) };
    });
  const total = (figure: 'invested' | 'income' | 'incomeHeld' | 'realised') =>
    cents(
      items.reduce(
        (sum, { own, holding }) =>
          sum + convert(book, own[figure], holding.currency, account.currency),
        0,
      ),
    );
  return {
    items,
    cash: items.reduce((sum, { own }) => sum + own.cash, 0),
    value: cents(items.reduce((sum, { value }) => sum + value, 0)),
    invested: total('invested'),
    income: total('income'),
    incomeHeld: total('incomeHeld'),
    realised: total('realised'),
  };
}

/**
 * The money put into a portfolio, in its currency: its starting balance and
 * transfers as they arrived, in less out, and what its lines brought from outside.
 */
export function moneyPutIn(book: Book, account: Account): number {
  let putIn = num(account.raw.starting_balance);
  const incomes = new Map<unknown, Tx>();
  for (const tx of book.txs) {
    if (tx.type === 'income') incomes.set(tx.id, tx);
    if (tx.type !== 'transfer') continue;
    for (const [id, delta] of movements(tx, book)) if (id === account.id) putIn += delta;
  }
  const paidOut = (transactionId: unknown) => {
    const income = incomes.get(transactionId);
    if (!income?.accountId) return null;
    if (income.accountId === account.id) return 0;
    if (book.accountById.get(income.accountId)?.currency === account.currency) return income.own;
    if (income.currency === account.currency) return income.amount;
    return income.reported?.currency === account.currency ? income.reported.amount : null;
  };
  for (const holding of book.holdings)
    if (holding.accountId === account.id)
      putIn += putInByLines(
        holding,
        book.moves,
        (amount) => convert(book, amount, holding.currency, account.currency),
        paidOut,
      );
  return cents(putIn);
}

/** The wage of the latest month at or before this one, as the app's hours use it. */
export function hourlyRate(book: Book, month: string) {
  if (!book.wages.length) return 0;
  let rate = book.wages[0].rate;
  for (const wage of book.wages) {
    if (wage.month <= month) rate = wage.rate;
    else break;
  }
  return rate;
}

/** Each account's own-currency change from one entry: assets gain, liabilities owe. */
export function movements(tx: Tx, book: Book): [string, number][] {
  const out: [string, number][] = [];
  // As the app sums balances, only a real adjustment moves one on its own.
  if (tx.legacy) return out;
  const add = (id: string | null, assetDelta: number, adjustment = false) => {
    const account = id ? book.accountById.get(id) : undefined;
    if (!account || !assetDelta) return;
    out.push([account.id, account.liability && !adjustment ? -assetDelta : assetDelta]);
  };
  if (tx.type === 'balance_adjustment') add(tx.accountId, tx.own, true);
  else if (tx.type === 'income') add(tx.accountId, tx.own);
  else if (tx.type === 'expense') add(tx.accountId, -tx.own);
  else if (tx.type === 'transfer') {
    add(tx.fromAccountId, -tx.amount);
    add(tx.toAccountId, tx.received);
  }
  return out;
}

export function categoryName(book: Book, id: string | null) {
  return id ? (book.categories.get(id)?.name ?? null) : null;
}
export function parentOf(book: Book, id: string | null) {
  if (!id) return null;
  const category = book.categories.get(id);
  return category ? (category.parentId ?? category.id) : null;
}
