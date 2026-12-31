// Read tools that answer questions from the whole history in one call, so an
// assistant never pages every transaction: month-end balances, current
// balances with net worth, spending summaries and transaction search.
import { interestNow, type MarketRpc } from './investments';
import type { GroupDb } from '../albumGroups';
import {
  cents,
  categoryName,
  hourlyRate,
  investmentsOf,
  isDay,
  loadBook,
  moneyPutIn,
  MONTH,
  movements,
  parentOf,
  type Account,
  type Book,
  type Tx,
} from './book';
import { cardBill, paybackBills } from './cards';
import { check, type Input } from './input';
import { accrueLoan, loanAccruesInterest, loanProgress, type LoanMovement } from './loans';

const MAX_MONTHS = 360;
type Clock = { now?: Date; live?: boolean; market?: MarketRpc };

function nextMonth(month: string) {
  const [year, index] = month.split('-').map(Number);
  return index === 12 ? `${year + 1}-01` : `${year}-${String(index + 1).padStart(2, '0')}`;
}

function rateNotes(book: Book, accounts: Account[]) {
  // An investment can be priced in another currency than its account's.
  const ids = new Set(accounts.map((a) => a.id));
  const priced = [...accounts, ...book.holdings.filter((h) => ids.has(h.accountId))];
  const used = new Set(priced.map((a) => a.currency).filter((c) => c !== book.currency));
  return Object.fromEntries(
    [...used].map((code) => {
      const rate = book.rates.get(code);
      return [
        code,
        rate
          ? { rate: Number(rate.rate.toPrecision(6)), source: rate.source, asOf: rate.asOf }
          : null,
      ];
    }),
  );
}

// A loan's movements in the owed sense, with their stored dates, for the
// app's interest walk.
function loanMoves(book: Book, id: string): LoanMovement[] {
  const moves: LoanMovement[] = [];
  for (const tx of book.txs)
    for (const [account, delta] of movements(tx, book))
      if (account === id) moves.push({ date: tx.date, delta });
  return moves;
}

function loanInfo(account: Account, balance: number, book: Book) {
  if (account.type !== 'loan') return undefined;
  const raw = account.raw;
  return {
    principal: raw.loan_original_principal ?? null,
    total_repayable: raw.loan_total_repayable ?? null,
    interest_rate: raw.loan_interest_rate ?? null,
    monthly_payment: raw.loan_monthly_payment ?? null,
    payment_day: raw.loan_payment_day ?? null,
    term_months: raw.loan_term_months ?? null,
    start_date: raw.loan_start_date ?? null,
    ...loanProgress(raw, balance, book.today),
  };
}

/** What an investment account owns, for its line in the balances. */
function investmentInfo(book: Book, account: Account, balance: number) {
  const { items, value, income, incomeHeld, realised, ...held } = investmentsOf(book, account);
  // A portfolio's gain is all it is worth over the money put in; one that is a
  // single investment has its cost, as on its page in the app.
  const single = items.length === 1 && items[0]!.holding.solo;
  const invested = single ? held.invested : moneyPutIn(book, account);
  const sold = items.filter(
    ({ own, holding }) =>
      own.quantity === 0 && holding.entries.some((entry) => entry.type === 'sell'),
  );
  return {
    cash: cents(balance - value),
    holdings_value: value,
    invested,
    income,
    gain: cents(single ? value - invested + incomeHeld : balance - invested),
    gain_from_sales: realised,
    holdings: items
      .filter(({ own }) => own.quantity > 0)
      .sort((a, b) => b.value - a.value)
      .map(({ holding, own }) => {
        const interest = interestNow(holding, book.today);
        return {
          id: holding.id,
          name: holding.name,
          symbol: holding.symbol,
          kind: holding.kind,
          currency: holding.currency,
          // Tracked by what it is worth, its units mean nothing to the user.
          ...(holding.unit === 'value'
            ? {}
            : { units: own.quantity, unit: holding.unit, last_price: own.price }),
          ...(holding.follows ? { automatic_price: holding.live === true } : {}),
          ...(interest ? { interest } : {}),
          price_date: own.priceDay,
          value: own.value,
          invested: own.invested,
          income: own.income,
          gain: own.gain,
          gain_from_sales: own.realised,
        };
      }),
    // Nothing is left of these but what they made.
    ...(sold.length > 0
      ? {
          sold: sold.map(({ holding, own }) => ({
            id: holding.id,
            name: holding.name,
            symbol: holding.symbol,
            kind: holding.kind,
            currency: holding.currency,
            income: own.income,
            gain_from_sales: own.realised,
          })),
        }
      : {}),
  };
}

/** Says why investments the user has are missing from net worth. */
function investmentsLeftOut(book: Book): string {
  return book.investmentsCounted || !book.accounts.some(({ type }) => type === 'investment')
    ? ''
    : ' Investments are left out (include_in_totals 0) because Include in Net Assets is off in the investment settings of the app (settings.include_investments_in_totals). Say so when you give net worth.';
}

export async function balanceHistory(db: GroupDb, input: Input, clock: Clock = {}) {
  const book = await loadBook(db, input, clock);
  const now = book.monthOf(book.today);
  const { fromMonth, toMonth = now } = input;
  check(
    (fromMonth === undefined || (typeof fromMonth === 'string' && MONTH.test(fromMonth))) &&
      typeof toMonth === 'string' &&
      MONTH.test(toMonth),
    'Use YYYY-MM for fromMonth and toMonth',
  );
  check(fromMonth === undefined || fromMonth <= toMonth, 'fromMonth must be on or before toMonth');
  // Oldest first in each holding, which can be from before anything else recorded.
  const first = [
    ...book.txs.slice(-1).map((tx) => tx.month),
    ...book.holdings.flatMap(({ entries: [oldest] }) =>
      oldest ? [book.monthOf(String(oldest.date).slice(0, 10))] : [],
    ),
  ].reduce((a, b) => (a < b ? a : b), toMonth);
  const start = (fromMonth as string | undefined) ?? first;
  const months: string[] = [];
  for (let month = start; month <= toMonth; month = nextMonth(month)) {
    months.push(month);
    check(
      months.length <= MAX_MONTHS,
      `Ask for up to ${MAX_MONTHS} months at a time. Use fromMonth and toMonth.`,
    );
  }
  // Per account, the change in each month, oldest first.
  const ends = months.map((m) => book.monthEnd(m));
  const changes = new Map<string, number[]>();
  const opening = new Map<string, number>();
  for (const account of book.accounts) {
    changes.set(
      account.id,
      months.map(() => 0),
    );
    opening.set(account.id, Number(account.raw.starting_balance) || 0);
  }
  const position = new Map(months.map((m, i) => [m, i]));
  for (const tx of book.txs) {
    if (tx.month > toMonth) continue;
    const index = tx.month < start ? -1 : position.get(tx.month)!;
    for (const [id, delta] of movements(tx, book)) {
      if (index < 0) opening.set(id, opening.get(id)! + delta);
      else changes.get(id)![index] += delta;
    }
  }
  const netWorth = months.map(() => 0);
  const assets = months.map(() => 0);
  const liabilities = months.map(() => 0);
  let unconverted = false;
  const accounts = book.accounts.map((account) => {
    let running = opening.get(account.id)!;
    // A loan that charges interest is walked to each month end with the
    // interest charged by then, never past today, as the app's asset history.
    const moves = loanAccruesInterest(account.raw) ? loanMoves(book, account.id) : null;
    const balances = moves
      ? ends.map((end) => {
          const until = end < book.today ? end : book.today;
          return accrueLoan(
            account.raw,
            moves.filter((m) => m.date.slice(0, 10) <= until),
            until,
          );
        })
      : changes.get(account.id)!.map((delta, i) => {
          running += delta;
          if (account.type !== 'investment') return cents(running);
          // Its entries only know its cash; what it owned that day is on top.
          const { cash, value } = investmentsOf(book, account, ends[i]);
          return cents(running + cash + value);
        });
    if (account.counted) {
      balances.forEach((balance, i) => {
        // With no rate the app counts the account's own balance.
        let base = book.toBase(balance, account.currency);
        if (base == null) {
          unconverted = true;
          base = balance;
        }
        (account.liability ? liabilities : assets)[i] += base;
        netWorth[i] += account.liability ? -base : base;
      });
    }
    return {
      id: account.id,
      name: account.name,
      type: account.type,
      currency: account.currency,
      liability: account.liability,
      include_in_totals: account.counted ? 1 : 0,
      ...(account.archived ? { archived: true } : {}),
      balances,
    };
  });
  return {
    currency: book.currency,
    months,
    month_ends: ends,
    net_worth: netWorth.map(cents),
    assets: assets.map(cents),
    liabilities: liabilities.map(cents),
    rates: rateNotes(
      book,
      book.accounts.filter((a) => a.counted),
    ),
    accounts,
    notes:
      `balances[i] is each account's balance on month_ends[i], in its own currency, as the app shows it (cards and loans list what is owed). net_worth, assets and liabilities are in ${book.currency}, count only include_in_totals accounts, and convert every month at today's rates, as the app's asset history does.${investmentsLeftOut(book)}` +
      (unconverted
        ? ' Some accounts have no rate and count at their own balance, as the app does.'
        : ''),
  };
}

/** The user's own day, which nothing synced tells: it can be a day either side of this server's. */
function userClock(today: unknown, clock: Clock): Clock {
  if (today === undefined) return clock;
  check(isDay(today), 'Use YYYY-MM-DD for today');
  const now = new Date(today + 'T12:00:00Z');
  const here = (clock.now ?? new Date()).toISOString().slice(0, 10);
  check(
    Math.abs(Date.parse(today) - Date.parse(here)) <= 86_400_000,
    `today is the user's current date, and it is ${here} in UTC`,
  );
  return { ...clock, now };
}

export async function accountBalances(db: GroupDb, input: Input, clock: Clock = {}) {
  const book = await loadBook(db, input, userClock(input.today, clock));
  const { includeArchived = false } = input;
  check(typeof includeArchived === 'boolean', 'Invalid includeArchived');
  const balance = new Map(book.accounts.map((a) => [a.id, Number(a.raw.starting_balance) || 0]));
  const last = new Map<string, string>();
  for (const tx of book.txs) {
    for (const [id, delta] of movements(tx, book)) {
      balance.set(id, balance.get(id)! + delta);
      if (!last.has(id)) last.set(id, tx.day);
    }
  }
  const bills = book.accounts.some((a) => a.type === 'credit' && a.raw.credit_statement_day)
    ? await paybackBills(db, book)
    : new Map();
  let assets = 0;
  let liabilities = 0;
  const unconverted: string[] = [];
  // A loan the lender charges interest on is walked as the app does.
  const ownOf = (account: Account) => {
    if (loanAccruesInterest(account.raw))
      return accrueLoan(account.raw, loanMoves(book, account.id), book.today);
    if (account.type !== 'investment') return cents(balance.get(account.id)!);
    const { cash, value } = investmentsOf(book, account);
    return cents(balance.get(account.id)! + cash + value);
  };
  const accounts = book.accounts
    .map((account) => ({ account, own: ownOf(account) }))
    .filter(({ account, own }) => includeArchived || !account.archived || Math.abs(own) >= 0.005)
    .map(({ account, own }) => {
      const loan = loanInfo(account, own, book);
      // Net worth counts the balance, as the app's totals do; a flat loan's
      // left_to_pay (with the whole term's interest) is shown, not counted.
      // With no rate the app counts the account's own balance.
      const base = book.toBase(own, account.currency);
      if (base == null && account.counted) unconverted.push(account.name);
      if (account.counted) {
        if (account.liability) liabilities += base ?? own;
        else assets += base ?? own;
      }
      const raw = account.raw;
      return {
        id: account.id,
        name: account.name,
        type: account.type,
        group: account.group,
        currency: account.currency,
        balance: own,
        ...(account.currency !== book.currency
          ? { [`balance_${book.currency}`]: base == null ? null : cents(base) }
          : {}),
        include_in_totals: account.counted ? 1 : 0,
        ...(account.archived ? { archived: true } : {}),
        last_activity: last.get(account.id) ?? null,
        ...(account.type === 'credit'
          ? {
              statement_day: raw.credit_statement_day ?? null,
              due_day: raw.credit_due_day ?? null,
              ...(raw.credit_due_days_after_statement != null
                ? { due_days_after_statement: raw.credit_due_days_after_statement }
                : {}),
              ...cardBill(book, account, own, bills),
            }
          : {}),
        ...(loan ? { loan } : {}),
        ...(account.type === 'investment'
          ? { investment: investmentInfo(book, account, own) }
          : {}),
        ...(raw.goal_target_amount != null
          ? {
              goal: {
                target: raw.goal_target_amount,
                target_date: raw.goal_target_date ?? null,
                progress:
                  Number(raw.goal_target_amount) > 0
                    ? cents((own / Number(raw.goal_target_amount)) * 100)
                    : null,
                // A goal of 0 is not met just by existing, as in the app.
                achieved:
                  raw.goal_achieved_at != null ||
                  (Number(raw.goal_target_amount) > 0 && own >= Number(raw.goal_target_amount)),
              },
            }
          : {}),
        ...(raw.note ? { note: raw.note } : {}),
      };
    });
  return {
    currency: book.currency,
    as_of: book.today,
    net_worth: cents(assets - liabilities),
    assets: cents(assets),
    liabilities: cents(liabilities),
    rates: rateNotes(book, book.accounts),
    accounts,
    notes: `balance is in the account currency; cards and loans show what is owed, and every entry counts, future-dated ones too, as in the app. A card's balance is payable plus outstanding, the app's Balance Payable and Outstanding Balance: what is still owed of the statement of last_statement_date, which has that day's entries on it, and what was spent since. Compare a bank statement with these, not with balance. Without a statement_day all of it is outstanding. The split is for the date as_of, which is today in UTC unless today was given. A flat-rate loan also shows left_to_pay, what remains of its total repayable with interest. An investment account's balance is its cash plus its holdings at their last price, of price_date: the market's, checked every half hour, for one with automatic_price true, and otherwise what the user recorded; automatic_price false means the market had no price to give and the last recorded one is used. Each holding is in its own currency. For a portfolio (any investment account but one set up as a single investment, however many things it holds), invested is the money put in: what came from outside, less what went back out, each transfer as it arrived; its gain is its whole balance less that, so it has what sales made, dividends, interest and fees in it. For a holding, and a single investment, invested is what is still held cost, gain is on that with what it paid out, and gain_from_sales is what selling made, after fees, and is not part of that gain. So the gains of a portfolio's holdings need not add up to its own. sold lists what was sold entirely. net_worth, assets and liabilities are in ${book.currency} and count only include_in_totals accounts.${investmentsLeftOut(book)}${includeArchived ? '' : ' Archived accounts with no balance are hidden.'}${unconverted.length ? ` No rate for ${unconverted.join(', ')}: counted at the account's own balance, as the app does.` : ''}`,
  };
}

// --------------------------------------------------------------- filters --

const KINDS = ['spending', 'income', 'expense', 'transfer', 'balance_adjustment', 'all'] as const;
type Kind = (typeof KINDS)[number];

function filtersOf(book: Book, input: Input) {
  const {
    fromDate,
    toDate,
    kind = 'all',
    category,
    account,
    trip,
    search,
    minAmount,
    maxAmount,
    reimbursable,
    recurring,
  } = input;
  for (const date of [fromDate, toDate])
    check(date === undefined || isDay(date), 'Use YYYY-MM-DD for fromDate and toDate');
  check(
    fromDate === undefined || toDate === undefined || String(fromDate) <= String(toDate),
    'fromDate must be on or before toDate',
  );
  check(KINDS.includes(kind as Kind), 'kind is one of ' + KINDS.join(', '));
  // Each filter takes ids or names (any case), one or a list.
  const resolve = (value: unknown, entries: [string, string][], label: string) => {
    if (value === undefined) return null;
    const wanted = Array.isArray(value) ? value : [value];
    check(wanted.length <= 50, `Give up to 50 values for ${label}`);
    check(wanted.length > 0 && wanted.every((v) => typeof v === 'string'), 'Invalid ' + label);
    const ids = new Set<string>();
    for (const v of wanted as string[]) {
      const needle = v.trim().toLowerCase();
      check(needle, `Empty ${label}`);
      let matches = entries.filter(([id, name]) => id === v || name.toLowerCase() === needle);
      // Else a part of one name, e.g. "Vietnam" for "Vietnam 2025".
      if (!matches.length) {
        const partial = entries.filter(([, name]) => name.toLowerCase().includes(needle));
        const distinct = [...new Set(partial.map(([, name]) => name))];
        check(distinct.length < 2, `"${v}" matches ${distinct.join(', ')}. Use one exact name.`);
        matches = partial;
      }
      check(
        matches.length,
        `Unknown ${label} "${v}". Known: ${[...new Set(entries.map(([, n]) => n))].slice(0, 80).join(', ')}`,
      );
      for (const [id] of matches) ids.add(id);
    }
    return ids;
  };
  const categories = resolve(
    category,
    [...book.categories.values()].map((c) => [c.id, c.name]),
    'category',
  );
  // A parent category includes its subcategories, as the app's reports do.
  if (categories)
    for (const c of book.categories.values())
      if (c.parentId && categories.has(c.parentId)) categories.add(c.id);
  const accounts = resolve(
    account,
    book.accounts.map((a) => [a.id, a.name]),
    'account',
  );
  const albumIds = resolve(
    trip,
    [...book.albums].map(([id, a]) => [id, a.name]),
    'trip',
  );
  const inAlbums =
    albumIds && new Set([...albumIds].flatMap((id) => [...book.albums.get(id)!.ids]));
  check(
    search === undefined ||
      (typeof search === 'string' && search.trim().length > 0 && search.length <= 200),
    'Invalid search',
  );
  const terms =
    typeof search === 'string'
      ? search
          .toLowerCase()
          .split('|')
          .map((s) => s.trim())
          .filter(Boolean)
      : null;
  for (const value of [minAmount, maxAmount])
    check(value === undefined || typeof value === 'number', 'Amounts are numbers');
  for (const value of [reimbursable, recurring])
    check(value === undefined || typeof value === 'boolean', 'Expected true or false');
  return (tx: Tx) => {
    if (fromDate !== undefined && tx.day < String(fromDate)) return false;
    if (toDate !== undefined && tx.day > String(toDate)) return false;
    if (kind === 'spending' && !tx.spending) return false;
    if (kind === 'income' && !tx.earning) return false;
    if (kind !== 'all' && kind !== 'spending' && kind !== 'income' && tx.type !== kind)
      return false;
    if (categories && !(tx.categoryId && categories.has(tx.categoryId))) return false;
    if (
      accounts &&
      ![tx.accountId, tx.fromAccountId, tx.toAccountId].some((id) => id && accounts.has(id))
    )
      return false;
    if (inAlbums && !inAlbums.has(tx.id)) return false;
    if (terms) {
      const text = `${tx.note}\n${tx.details}\n${tx.place}`.toLowerCase();
      if (!terms.some((term) => text.includes(term))) return false;
    }
    const size = Math.abs(tx.value);
    if (typeof minAmount === 'number' && size < minAmount) return false;
    if (typeof maxAmount === 'number' && size > maxAmount) return false;
    if (reimbursable !== undefined && tx.reimbursable !== reimbursable) return false;
    if (recurring !== undefined && tx.recurring !== recurring) return false;
    return true;
  };
}

function view(book: Book, tx: Tx) {
  const name = (id: string | null) => (id ? (book.accountById.get(id)?.name ?? null) : null);
  const album = [...book.albums.values()].find((a) => a.ids.has(tx.id));
  return {
    id: tx.id,
    rev: tx.rev,
    date: tx.date,
    type: tx.type,
    amount: tx.amount,
    currency: tx.currency,
    ...(tx.currency !== book.currency || tx.value !== tx.amount
      ? { [book.currency]: cents(tx.value) }
      : {}),
    ...(tx.type === 'transfer'
      ? { from: name(tx.fromAccountId), to: name(tx.toAccountId) }
      : { account: name(tx.accountId) }),
    ...(tx.categoryId ? { category: categoryName(book, tx.categoryId) } : {}),
    ...(tx.note ? { note: tx.note } : {}),
    ...(tx.place ? { place: tx.place } : {}),
    ...(album ? { trip: album.name } : {}),
    ...(tx.reimbursable ? { reimbursable: true, reimbursed: tx.reimbursed } : {}),
    ...(tx.reimbursable && !tx.reimbursed && tx.paidBack > 0
      ? { paid_back: cents(tx.paidBack), still_owed: cents(Math.max(0, tx.amount - tx.paidBack)) }
      : {}),
    ...(tx.type === 'transfer' && tx.spending ? { counts_as_spending: true } : {}),
    ...(tx.type === 'transfer' && tx.earning ? { counts_as_income: true } : {}),
  };
}

export async function findTransactions(db: GroupDb, input: Input, clock: Clock = {}) {
  const book = await loadBook(db, input, { ...clock, live: false });
  const { sort = 'newest', limit = 25, offset = 0 } = input;
  check(
    ['newest', 'oldest', 'largest', 'smallest'].includes(String(sort)),
    'sort is newest, oldest, largest or smallest',
  );
  check(Number.isInteger(limit) && Number(limit) >= 1 && Number(limit) <= 200, 'limit is 1 to 200');
  check(Number.isInteger(offset) && Number(offset) >= 0, 'Invalid offset');
  const keep = filtersOf(book, input);
  const found = book.txs.filter(keep);
  const size = (tx: Tx) => Math.abs(tx.value);
  if (sort === 'oldest') found.reverse();
  if (sort === 'largest') found.sort((a, b) => size(b) - size(a));
  if (sort === 'smallest') found.sort((a, b) => size(a) - size(b));
  const page = found.slice(Number(offset), Number(offset) + Number(limit));
  const total = found.reduce((sum, tx) => sum + tx.value, 0);
  const kind = input.kind ?? 'all';
  return {
    currency: book.currency,
    matched: found.length,
    // A sum across kinds, or of transfers, means nothing.
    ...(kind !== 'all' && kind !== 'transfer' ? { [`total_${book.currency}`]: cents(total) } : {}),
    transactions: page.map((tx) => view(book, tx)),
    next_offset: Number(offset) + page.length < found.length ? Number(offset) + page.length : null,
  };
}

// --------------------------------------------------------------- summary --

const GROUPS = [
  'category',
  'subcategory',
  'account',
  'trip',
  'note',
  'type',
  'year',
  'month',
  'week',
  'day',
  'weekday',
] as const;
type Group = (typeof GROUPS)[number];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function keyOf(book: Book, tx: Tx, group: Group): [string, string] {
  switch (group) {
    case 'category': {
      const id = parentOf(book, tx.categoryId);
      return [
        id ?? 'none',
        id
          ? (categoryName(book, id) ?? 'Uncategorized')
          : tx.type === 'transfer'
            ? 'Transfers'
            : 'Uncategorized',
      ];
    }
    case 'subcategory':
      return [
        tx.categoryId ?? 'none',
        categoryName(book, tx.categoryId) ??
          (tx.type === 'transfer' ? 'Transfers' : 'Uncategorized'),
      ];
    case 'account': {
      // As the app attributes them: income to the receiving account, spending
      // (and a plain transfer) to the sending one.
      const id =
        tx.type !== 'transfer' ? tx.accountId : tx.earning ? tx.toAccountId : tx.fromAccountId;
      return [id ?? 'none', (id && book.accountById.get(id)?.name) || 'No account'];
    }
    case 'trip': {
      for (const [id, album] of book.albums) if (album.ids.has(tx.id)) return [id, album.name];
      return ['none', 'No trip'];
    }
    case 'note': {
      const note = tx.note || '(no note)';
      return [note.toLowerCase(), note];
    }
    case 'type':
      return [tx.type, tx.type];
    case 'year':
      return [tx.month.slice(0, 4), tx.month.slice(0, 4)];
    case 'month':
      return [tx.month, tx.month];
    case 'week': {
      const date = new Date(tx.day + 'T00:00:00Z');
      date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7));
      const monday = date.toISOString().slice(0, 10);
      return [monday, 'week of ' + monday];
    }
    case 'day':
      return [tx.day, tx.day];
    case 'weekday': {
      const index = new Date(tx.day + 'T00:00:00Z').getUTCDay();
      return [String((index + 6) % 7), WEEKDAYS[index]];
    }
  }
}

// Text matches can catch more than meant ("grab" finds GrabFood); show where
// they fell so the assistant can narrow to a category.
function matchedCategories(book: Book, found: Tx[]) {
  const by = new Map<string, { category: string; total: number; count: number }>();
  for (const tx of found) {
    const name =
      categoryName(book, tx.categoryId) ?? (tx.type === 'transfer' ? 'Transfers' : 'Uncategorized');
    const entry = by.get(name) ?? { category: name, total: 0, count: 0 };
    entry.total += tx.value;
    entry.count += 1;
    by.set(name, entry);
  }
  return [...by.values()]
    .sort((a, b) => b.total - a.total)
    .slice(0, 10)
    .map((e) => ({ ...e, total: cents(e.total) }));
}

export async function summarizeTransactions(db: GroupDb, input: Input, clock: Clock = {}) {
  const book = await loadBook(db, input, clock);
  const { kind = 'spending', groupBy = [], top = 0, limit = 100 } = input;
  const groups = (Array.isArray(groupBy) ? groupBy : [groupBy]) as Group[];
  check(
    groups.length <= 2 && groups.every((g) => GROUPS.includes(g)),
    'groupBy is up to two of ' + GROUPS.join(', '),
  );
  check(Number.isInteger(top) && Number(top) >= 0 && Number(top) <= 50, 'top is 0 to 50');
  check(Number.isInteger(limit) && Number(limit) >= 1 && Number(limit) <= 500, 'limit is 1 to 500');
  const keep = filtersOf(book, { ...input, kind });
  const found = book.txs.filter(keep);
  let total = 0;
  let hours = 0;
  let unconverted = 0;
  const buckets = new Map<
    string,
    { first: string; keys: Record<string, string>; total: number; count: number; hours: number }
  >();
  for (const tx of found) {
    if (!tx.converted) unconverted += 1;
    const value = tx.value;
    const h = hourlyRate(book, tx.month);
    const txHours = h > 0 ? value / h : 0;
    total += value;
    hours += txHours;
    if (!groups.length) continue;
    const parts = groups.map((g) => keyOf(book, tx, g));
    const id = parts.map(([k]) => k).join('\u0000');
    let bucket = buckets.get(id);
    if (!bucket) {
      bucket = {
        first: parts[0][0],
        keys: Object.fromEntries(groups.map((g, i) => [g, parts[i][1]])),
        total: 0,
        count: 0,
        hours: 0,
      };
      buckets.set(id, bucket);
    }
    bucket.total += value;
    bucket.count += 1;
    bucket.hours += txHours;
  }
  const timeFirst =
    groups.length > 0 && ['year', 'month', 'week', 'day', 'weekday'].includes(groups[0]);
  // Periods in order, each one's groups largest first; otherwise largest first.
  const ordered = [...buckets.values()].sort((x, y) =>
    timeFirst ? x.first.localeCompare(y.first) || y.total - x.total : y.total - x.total,
  );
  const withHours = book.wages.length > 0;
  const days = (() => {
    // Only for a period the user named; a trip or merchant has no daily rate.
    if (typeof input.fromDate !== 'string') return null;
    const from = input.fromDate;
    const to =
      typeof input.toDate === 'string'
        ? input.toDate < book.today
          ? input.toDate
          : book.today
        : book.today;
    if (!from || from > to) return null;
    return Math.round((Date.parse(to) - Date.parse(from)) / 86400000) + 1;
  })();
  return {
    currency: book.currency,
    kind,
    from: input.fromDate ?? found.at(-1)?.day ?? null,
    to: input.toDate ?? null,
    total: cents(total),
    count: found.length,
    ...(days ? { days_elapsed: days, per_day: cents(total / days) } : {}),
    ...(withHours ? { hours_of_work: cents(hours) } : {}),
    ...(groups.length
      ? {
          groups: ordered.slice(0, Number(limit)).map((b) => ({
            ...b.keys,
            total: cents(b.total),
            count: b.count,
            ...(withHours ? { hours_of_work: cents(b.hours) } : {}),
          })),
          ...(ordered.length > Number(limit)
            ? { more_groups: ordered.length - Number(limit) }
            : {}),
        }
      : {}),
    ...(Number(top) > 0
      ? {
          largest: [...found]
            .sort((a, b) => Math.abs(b.value) - Math.abs(a.value))
            .slice(0, Number(top))
            .map((tx) => view(book, tx)),
        }
      : {}),
    ...(input.search !== undefined && !groups.some((g) => g === 'category' || g === 'subcategory')
      ? { matched_categories: matchedCategories(book, found) }
      : {}),
    // Counted at the amount entered, as the app does without a rate.
    ...(unconverted ? { unconverted_entries: unconverted } : {}),
    notes: `Amounts are in ${book.currency}. ${
      kind === 'spending'
        ? 'Spending counts expenses and transfers marked as spending, as the app does; a refund logged as a negative expense lowers it.'
        : kind === 'income'
          ? 'Income counts income entries and transfers marked as income, as the app does.'
          : ''
    } Months are the user's financial months. A category includes its subcategories.${withHours ? ' hours_of_work divides each amount by the hourly wage set for its month.' : ''}`,
  };
}

// ------------------------------------------------------------- directory --

/** Ids and names to refer to, for filters and writes, in one small read. */
export async function directory(db: GroupDb, groups: ReadonlySet<string> = new Set()) {
  const live = "json_extract(data,'$.deleted_at') IS NULL";
  const read = (table: string) => ({
    sql: `SELECT data FROM sync_rows WHERE table_name='${table}' AND ${live}`,
    args: [],
  });
  const [ledgers, accounts, categories, albums] = (
    await db.queryAll([read('ledgers'), read('accounts'), read('categories'), read('albums')])
  ).map((rows) => rows.map((row) => JSON.parse(String(row.data)) as Record<string, unknown>));
  const several = ledgers.length > 1;
  const ledger = (row: Record<string, unknown>) =>
    several ? { ledger_id: row.ledger_id ?? 'default' } : {};
  const order = (a: Record<string, unknown>, b: Record<string, unknown>) =>
    Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0) ||
    String(a.name).localeCompare(String(b.name));
  const names = new Map(categories.map((c) => [c.id, c.name]));
  return {
    ledgers: ledgers.map((l) => ({
      id: l.id,
      name: l.name ?? null,
      currency: l.currency_code ?? null,
    })),
    accounts: accounts.sort(order).map((a) => ({
      id: a.id,
      name: a.name,
      type: a.type,
      currency: a.currency,
      ...(a.account_group ? { group: a.account_group } : {}),
      ...(a.archived_at || a.loan_archived_at || a.goal_archived_at ? { archived: true } : {}),
      ...ledger(a),
    })),
    // Top-level categories with their subcategories nested.
    categories: categories
      .sort(order)
      .filter((c) => !c.parent_id || !names.has(c.parent_id))
      .map((c) => {
        const children = categories.filter((child) => child.parent_id === c.id);
        return {
          id: c.id,
          name: c.name,
          type: c.type,
          ...(children.length
            ? { subcategories: children.map((child) => ({ id: child.id, name: child.name })) }
            : {}),
          ...ledger(c),
        };
      }),
    trips: albums.sort(order).map((a) => ({
      id: a.id,
      name: a.name,
      // Shared with friends: group_details reads it.
      ...(groups.has(String(a.id)) ? { group: true } : {}),
      ...(a.start_date ? { start: a.start_date } : {}),
      ...(a.end_date ? { end: a.end_date } : {}),
      ...ledger(a),
    })),
  };
}

// ---------------------------------------------------------------- splits --

/**
 * Who owes whom from split bills, as the app's Settle Up: a friend's unpaid
 * share of a bill the user paid, and the user's unpaid share of a bill a
 * friend paid. A share in another currency converts at the bill's own rate.
 */
export async function splitBalances(db: GroupDb, input: Input, clock: Clock = {}) {
  const book = await loadBook(db, input, clock);
  const [rows] = await db.queryAll([
    {
      sql: "SELECT data,rev FROM sync_rows WHERE table_name='transaction_splits' AND json_extract(data,'$.deleted_at') IS NULL",
      args: [],
    },
  ]);
  const { includePaid = false } = input;
  check(typeof includePaid === 'boolean', 'Invalid includePaid');
  const txById = new Map(book.txs.map((tx) => [tx.id, tx]));
  const splits = rows
    .map(
      (row) =>
        ({
          ...(JSON.parse(String(row.data)) as Record<string, unknown>),
          __rev: String(row.rev),
        }) as Record<string, unknown>,
    )
    .filter((split) => txById.has(String(split.transaction_id)));
  // A share in another currency converts at the bill's own saved rate, so it
  // never drifts; else the latest rate; else as it is (the app's Settle Up).
  const base = (share: number, tx: Tx) =>
    cents(
      tx.currency === book.currency
        ? share
        : tx.fxRate != null
          ? share * tx.fxRate
          : (book.toBase(share, tx.currency) ?? share),
    );
  type Open = {
    split_id: unknown;
    rev: string;
    transaction_id: string;
    date: string;
    note: string;
    amount: number;
    currency: string;
    base: number;
    paid?: string;
  };
  const people = new Map<
    string,
    {
      person: string;
      owes_you: number;
      you_owe: number;
      owes_you_items: Open[];
      you_owe_items: Open[];
    }
  >();
  const entry = (name: unknown) => {
    const person = String(name ?? '').trim() || '(unnamed)';
    const key = person.toLocaleLowerCase();
    let found = people.get(key);
    if (!found)
      people.set(
        key,
        (found = { person, owes_you: 0, you_owe: 0, owes_you_items: [], you_owe_items: [] }),
      );
    return found;
  };
  const byTx = new Map<string, Record<string, unknown>[]>();
  for (const split of splits) {
    const list = byTx.get(String(split.transaction_id)) ?? [];
    list.push(split);
    byTx.set(String(split.transaction_id), list);
  }
  for (const [txId, list] of byTx) {
    const tx = txById.get(txId)!;
    // A shared trip group's bills settle in its album, not here.
    if (tx.shared) continue;
    // The split row to mark paid (paid_at) with write_changes.
    const item = (split: Record<string, unknown>, amount: number, paid: unknown): Open => ({
      split_id: split.id,
      rev: String(split.__rev),
      transaction_id: txId,
      date: tx.day,
      note: tx.note,
      amount: cents(amount),
      currency: tx.currency,
      base: base(amount, tx),
      ...(paid ? { paid: String(paid).slice(0, 10) } : {}),
    });
    const payer = list.find((s) => s.is_payer && !s.is_self && !s.part_of_split_id);
    if (payer) {
      // A friend paid: the user owes them their own share.
      const self = list.find((s) => s.is_self);
      const share = Number(self ? self.amount : tx.amount) || 0;
      if (share > 0 && (!payer.paid_at || includePaid)) {
        const person = entry(payer.person_name);
        if (!payer.paid_at) person.you_owe += base(share, tx);
        person.you_owe_items.push(item(payer, share, payer.paid_at));
      }
    }
    for (const split of list) {
      const share = Number(split.amount) || 0;
      if (split.is_self || share <= 0 || split === payer) continue;
      if (split.paid_at && !includePaid) continue;
      const person = entry(split.person_name);
      if (!split.paid_at) person.owes_you += base(share, tx);
      person.owes_you_items.push(item(split, share, split.paid_at));
    }
  }
  const list = [...people.values()]
    .map((p) => ({
      person: p.person,
      net: cents(p.owes_you - p.you_owe),
      owes_you: cents(p.owes_you),
      you_owe: cents(p.you_owe),
      ...(p.owes_you_items.length ? { owes_you_items: p.owes_you_items.slice(0, 50) } : {}),
      ...(p.you_owe_items.length ? { you_owe_items: p.you_owe_items.slice(0, 50) } : {}),
    }))
    .filter((p) => includePaid || p.owes_you || p.you_owe)
    .sort((a, b) => Math.abs(b.net) - Math.abs(a.net));
  return {
    currency: book.currency,
    owed_to_you: cents(list.reduce((s, p) => s + p.owes_you, 0)),
    you_owe: cents(list.reduce((s, p) => s + p.you_owe, 0)),
    people: list,
    notes: `Unpaid shares from split bills, in ${book.currency}; net is positive when the person owes you. To mark a share paid, update its transaction_splits row (split_id, rev) with paid_at. Groups (trips shared with friends) are not included: group_details has their balances.`,
  };
}

// --------------------------------------------------------------- budgets --

/**
 * One month's budget against spending, as the app's Budget screen
 * (features/budget/lib/budgetMath.ts): a line on a top-level category rolls
 * up its subcategories; spending in a trip counts toward the total but no
 * line; unbudgeted spending counts toward the total when the budget says so.
 */
export async function budgetStatus(db: GroupDb, input: Input, clock: Clock = {}) {
  const [budgetRows, lineRows] = await db.queryAll([
    {
      sql: "SELECT data FROM sync_rows WHERE table_name='monthly_budgets' AND json_extract(data,'$.deleted_at') IS NULL",
      args: [],
    },
    {
      sql: "SELECT data FROM sync_rows WHERE table_name='monthly_budget_categories' AND json_extract(data,'$.deleted_at') IS NULL",
      args: [],
    },
  ]);
  const allBudgets = budgetRows.map(
    (row) => JSON.parse(String(row.data)) as Record<string, unknown>,
  );
  // Budget currencies need a rate even when no account or entry uses them.
  const book = await loadBook(db, input, {
    ...clock,
    currencies: allBudgets.map((b) => String(b.currency ?? '')),
  });
  const { month = book.monthOf(book.today) } = input;
  check(typeof month === 'string' && MONTH.test(month), 'Use YYYY-MM for month');
  const budgets = allBudgets.filter(
    (b) =>
      String(b.ledger_id ?? 'default') === book.ledgerId &&
      (b.period == null || b.period === 'month'),
  );
  const budget = budgets.find((b) => b.month === month);
  if (!budget)
    return {
      month,
      currency: book.currency,
      budget: null,
      months_with_budgets: budgets
        .map((b) => String(b.month))
        .sort()
        .slice(-24),
      notes: 'No monthly budget for this month. Weekly and yearly budgets are not covered.',
    };
  const code =
    typeof budget.currency === 'string' && /^[A-Z]{3}$/.test(budget.currency)
      ? budget.currency
      : book.currency;
  // One unit of the budget currency in the ledger one: frozen with the budget, else latest.
  const rate =
    code === book.currency
      ? 1
      : Number(budget.fx_rate) > 0
        ? Number(budget.fx_rate)
        : (book.toBase(1, code) ?? null);
  const lines = lineRows
    .map((row) => JSON.parse(String(row.data)) as Record<string, unknown>)
    .filter(
      // As the app, a line on a deleted category is dropped.
      (line) =>
        line.budget_id === budget.id &&
        book.categories.get(String(line.category_id))?.deleted === false,
    );
  const lineIds = new Set(lines.map((line) => String(line.category_id)));
  const inTrip = new Map<string, string>();
  for (const [, album] of book.albums) for (const id of album.ids) inTrip.set(id, album.name);
  const spentBy = new Map<string, number>();
  const trips = new Map<string, number>();
  let budgeted = 0;
  let unbudgeted = 0;
  let unconverted = 0;
  for (const tx of book.txs) {
    if (!tx.spending || tx.month !== month) continue;
    const category = tx.categoryId ? book.categories.get(tx.categoryId) : undefined;
    const live = category && !category.deleted ? category : null;
    const root = live ? (live.parentId ?? live.id) : null;
    const value =
      code === book.currency
        ? tx.value
        : tx.currency === code
          ? tx.type === 'transfer'
            ? Math.abs(tx.amount)
            : tx.amount
          : rate
            ? tx.value / rate
            : null;
    if (value == null) {
      unconverted += 1;
      continue;
    }
    const trip = inTrip.get(tx.id);
    if (trip) {
      trips.set(trip, (trips.get(trip) ?? 0) + value);
      continue;
    }
    if (root && lineIds.has(root)) budgeted += value;
    else unbudgeted += value;
    if (live) spentBy.set(live.id, (spentBy.get(live.id) ?? 0) + value);
  }
  const tripSpent = [...trips.values()].reduce((s, v) => s + v, 0);
  const countUnbudgeted = budget.count_unbudgeted !== 0;
  const spent = budgeted + tripSpent + (countUnbudgeted ? unbudgeted : 0);
  const total = Number(budget.total_amount) || 0;
  const start = book.monthEnd(
    (() => {
      const [y, m] = month.split('-').map(Number);
      return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`;
    })(),
  );
  const first = new Date(Date.parse(start) + 86400000).toISOString().slice(0, 10);
  const last = book.monthEnd(month);
  const days = Math.round((Date.parse(last) - Date.parse(first)) / 86400000) + 1;
  const elapsed = Math.min(
    Math.max(Math.round((Date.parse(book.today) - Date.parse(first)) / 86400000) + 1, 0),
    days,
  );
  return {
    month,
    currency: code,
    period: { start: first, end: last, days, days_elapsed: elapsed, days_left: days - elapsed },
    budget: cents(total),
    spent: cents(spent),
    remaining: cents(total - spent),
    percent_used: total ? cents((spent / total) * 100) : null,
    ...(elapsed > 0 && elapsed < days
      ? {
          on_pace_for: cents((spent / elapsed) * days),
          safe_per_day_left: cents(Math.max(total - spent, 0) / (days - elapsed)),
        }
      : {}),
    lines: lines
      .map((line) => {
        const category = book.categories.get(String(line.category_id))!;
        let used = spentBy.get(category.id) ?? 0;
        if (!category.parentId)
          for (const child of book.categories.values())
            if (child.parentId === category.id) used += spentBy.get(child.id) ?? 0;
        const amount = Number(line.amount) || 0;
        return {
          category: category.name,
          budget: amount,
          spent: cents(used),
          remaining: cents(amount - used),
          percent_used: amount ? cents((used / amount) * 100) : null,
        };
      })
      .sort((a, b) => (b.percent_used ?? 0) - (a.percent_used ?? 0)),
    unbudgeted: cents(unbudgeted),
    count_unbudgeted: countUnbudgeted,
    ...(trips.size ? { trips: [...trips].map(([trip, v]) => ({ trip, spent: cents(v) })) } : {}),
    ...(unconverted ? { unconverted_entries: unconverted } : {}),
    notes: `In ${code}. spent counts budgeted lines, trips${countUnbudgeted ? ' and unbudgeted spending' : ''}, as the app's Budget screen does. Lines on a parent category include its subcategories.`,
  };
}

// ------------------------------------------------------------- recurring --

// The app's average month, a Gregorian year over twelve (utils/recurringRules.ts).
const DAYS_PER_MONTH = 365.2425 / 12;
const PER_MONTH: Record<string, number> = {
  daily: DAYS_PER_MONTH,
  weekly: DAYS_PER_MONTH / 7,
  monthly: 1,
  yearly: 1 / 12,
};

/** Subscriptions, bills, salary and repeating transfers, with what they cost a month. */
export async function listRecurring(db: GroupDb, input: Input, clock: Clock = {}) {
  const { includeInactive = false, dueBefore } = input;
  check(typeof includeInactive === 'boolean', 'Invalid includeInactive');
  check(dueBefore === undefined || isDay(dueBefore), 'Use YYYY-MM-DD for dueBefore');
  const [rows] = await db.queryAll([
    {
      sql: "SELECT data FROM sync_rows WHERE table_name='recurring_rules' AND json_extract(data,'$.deleted_at') IS NULL",
      args: [],
    },
  ]);
  const parsed = rows.map((row) => JSON.parse(String(row.data)) as Record<string, unknown>);
  // A rule's or fee's currency needs a rate even when no account uses it.
  const book = await loadBook(db, input, {
    ...clock,
    currencies: parsed.flatMap((r) => [String(r.currency ?? ''), String(r.fee_currency ?? '')]),
  });
  const name = (id: unknown) =>
    typeof id === 'string' ? (book.accountById.get(id)?.name ?? null) : null;
  let spending = 0;
  let income = 0;
  const rules = parsed
    .filter((r) => String(r.ledger_id ?? 'default') === book.ledgerId)
    .filter((r) => includeInactive || r.is_active !== 0)
    .filter(
      (r) =>
        dueBefore === undefined ||
        (!!r.next_run_date && String(r.next_run_date).slice(0, 10) <= String(dueBefore)),
    )
    .map((r) => {
      // As the app's Plans page (apps/web dashboard/views/plans.tsx).
      const every = Math.max(1, Number(r.recurrence_interval) || 1);
      const pattern = String(r.recurrence_pattern ?? 'monthly');
      // The app's `parseWeekdays`: several days of the week, or the run date's own.
      const weekdays =
        pattern === 'weekly' && typeof r.recurrence_weekdays === 'string'
          ? WEEKDAYS.filter((_, day) =>
              String(r.recurrence_weekdays).split(',').includes(String(day)),
            )
          : [];
      const runsPerWeek = Math.max(1, weekdays.length);
      const perMonth = ((PER_MONTH[pattern] ?? 1) * runsPerWeek) / every;
      const amount = Number(r.amount) || 0;
      const currency = String(r.currency || book.currency);
      const base = book.toBase(amount, currency) ?? amount;
      const monthly = base * perMonth;
      // A transfer's fee is an expense on every run, unless a loan pays it.
      const payer = r.fee_side === 'to' ? r.to_account_id : r.from_account_id;
      const fee =
        r.type === 'transfer' &&
        Number(r.fee_amount) > 0 &&
        typeof r.fee_currency === 'string' &&
        r.fee_currency !== '' &&
        typeof payer === 'string' &&
        book.accountById.has(payer) &&
        book.accountById.get(payer)!.type !== 'loan'
          ? (book.toBase(Number(r.fee_amount), r.fee_currency) ?? Number(r.fee_amount))
          : 0;
      const active = r.is_active !== 0;
      if (active) {
        if (r.type === 'income' || (r.type === 'transfer' && r.counts_as_income === 1))
          income += monthly;
        else if (r.type === 'expense' || (r.type === 'transfer' && r.counts_as_expense === 1))
          spending += monthly;
        spending += fee * perMonth;
      }
      return {
        id: r.id,
        name: r.name,
        type: r.type,
        amount,
        currency,
        ...(currency !== book.currency ? { [book.currency]: cents(base) } : {}),
        every:
          every === 1
            ? pattern.replace(/ly$/, '').replace('dai', 'day')
            : `${every} ${pattern.replace(/ly$/, '').replace('dai', 'day')}s`,
        ...(weekdays.length > 1 ? { on: weekdays } : {}),
        per_month: cents(monthly),
        next: r.next_run_date ? String(r.next_run_date).slice(0, 10) : null,
        ...(r.end_date ? { ends: String(r.end_date).slice(0, 10) } : {}),
        ...(r.type === 'transfer'
          ? { from: name(r.from_account_id), to: name(r.to_account_id) }
          : {
              account: name(r.account_id),
              category: categoryName(book, (r.category_id as string) ?? null),
            }),
        ...(r.instalment_count ? { instalments: r.instalment_count } : {}),
        ...(fee ? { fee_per_month: cents(fee * perMonth) } : {}),
        ...(active ? {} : { active: false }),
        ...(r.note ? { note: r.note } : {}),
      };
    })
    .sort((a, b) => String(a.next ?? '9999').localeCompare(String(b.next ?? '9999')));
  return {
    currency: book.currency,
    monthly_spending: cents(spending),
    monthly_income: cents(income),
    rules,
    notes: `per_month is the ${book.currency} cost of one month at today's rates. monthly_spending counts active expense rules, transfers marked as spending and transfer fees, as the app's Plans page does.${includeInactive ? '' : ' Inactive rules are hidden; includeInactive lists cancelled ones.'}`,
  };
}
