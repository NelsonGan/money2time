// Only user rows cross the MCP boundary. Sync metadata, device preferences,
// other people's databases, media storage and credentials stay private.
import { ADD_PICTURE, iconKindOf, iconValue } from './icons';
import { INTEREST_SCHEDULES, INTEREST_SOURCE } from './interest.generated';
import {
  assetLogo,
  followedAsset,
  hasMarketPrice,
  joinInterest,
  marketAssets,
  position,
  rankOf,
  readHoldings,
  similarAssets,
} from './investments';
import type { GroupDb } from '../albumGroups';
import { affectsAmounts, prepareAmounts } from './amounts';
import {
  check,
  InputError,
  naming,
  object,
  recordOf,
  type Input,
  type Value,
  type Row,
  type Table,
  type Plan,
  type Change,
  type GroupChange,
} from './input';
import { type Groups, refuseGroupAlbums, refuseGroupEdits } from './groupRows';
import { schema } from './schema.generated';

type Statement = Parameters<GroupDb['transaction']>[0][number];
type Fields = Record<string, readonly [string, boolean, Value?]>;
export function tableOf(value: unknown): Table {
  check(typeof value === 'string' && Object.hasOwn(schema, value), 'Unknown personal table');
  return value as Table;
}
const fieldsOf = (table: Table): Fields => schema[table].fields;
/** Values the app no longer has, still stored on phones, and what it shows for them. */
const replaced: Record<string, readonly [from: Value, to: Value]> = {
  recurring_calendar_design: ['spiral', 'poster'],
};
function current<T>(field: string, value: T): T | Value {
  const [from, to] = replaced[field] ?? [];
  return to !== undefined && value === from ? to : value;
}
function visible(table: Table, data: Row): Row {
  return Object.fromEntries(
    Object.entries(data)
      .filter(([k]) => Object.hasOwn(fieldsOf(table), k))
      .map(([k, value]) => [k, current(k, value)]),
  );
}

function validDay(day: unknown): day is string {
  return (
    typeof day === 'string' &&
    /^\d{4}-\d\d-\d\d$/.test(day) &&
    Number.isFinite(Date.parse(day)) &&
    new Date(day).toISOString().startsWith(day)
  );
}

export async function readRows(db: GroupDb, input: Input) {
  const table = tableOf(input.table);
  const {
    limit = 50,
    after = '',
    where = {},
    fromDate,
    toDate,
    includeDeleted = false,
    fields,
  } = input;
  check(typeof limit === 'number' && Number.isInteger(limit) && limit >= 1 && limit <= 100);
  check(typeof after === 'string' && object(where) && typeof includeDeleted === 'boolean');
  check(Object.keys(where).length <= 32, 'Supply up to 32 filters');
  check(
    fields === undefined ||
      (Array.isArray(fields) &&
        fields.length > 0 &&
        fields.length <= 64 &&
        fields.every(
          (f) => f === 'rev' || (typeof f === 'string' && Object.hasOwn(fieldsOf(table), f)),
        )),
    'Unknown field in fields. Fields of ' + table + ': ' + Object.keys(fieldsOf(table)).join(', '),
  );
  // A phone leaves out what was never set, so a field asked for by name says so:
  // null, or what the phone takes it as.
  const unset = (field: string, data: Row) =>
    data[field] === undefined ? current(field, fieldsOf(table)[field][2] ?? null) : data[field];
  // Only the requested columns, plus id so each row can still be addressed.
  const pick = fields && new Set<string>(['id', ...(fields as string[])]);
  let sql = 'SELECT row_id,data,rev FROM sync_rows WHERE table_name=? AND row_id>?';
  const args: Value[] = [table, after];
  if (!includeDeleted) sql += " AND json_extract(data,'$.deleted_at') IS NULL";
  for (const [column, value] of Object.entries(where)) {
    check(
      Object.hasOwn(fieldsOf(table), column) &&
        (value === null || typeof value === 'string' || typeof value === 'number'),
      'Invalid filter on ' +
        column +
        '. Fields of ' +
        table +
        ': ' +
        Object.keys(fieldsOf(table)).join(', '),
    );
    // As it reads: a phone leaves out what was never set.
    const fallback = fieldsOf(table)[column][2] ?? null;
    const stored = 'COALESCE(json_extract(data,?),?)';
    args.push('$.' + column, fallback);
    if (replaced[column]) {
      sql += ` AND COALESCE(NULLIF(${stored},?),?) IS ?`;
      args.push(...replaced[column]);
    } else sql += ` AND ${stored} IS ?`;
    args.push(value);
  }
  for (const [op, date] of [
    ['>=', fromDate],
    ['<=', toDate],
  ]) {
    if (date === undefined) continue;
    check(
      table === 'transactions' && validDay(date),
      'Date filters require transactions and YYYY-MM-DD',
    );
    sql += " AND substr(json_extract(data,'$.date'),1,10) " + op + ' ?';
    args.push(date);
  }
  if (typeof fromDate === 'string' && typeof toDate === 'string')
    check(fromDate <= toDate, 'fromDate must be on or before toDate');
  const [page] = await db.queryAll([
    { sql: sql + ' ORDER BY row_id LIMIT ?', args: [...args, limit + 1] },
  ]);
  const rows = page.slice(0, limit).map((row) => {
    const data = visible(table, JSON.parse(String(row.data)));
    return {
      rev: row.rev,
      data: pick
        ? Object.fromEntries([...pick].filter((k) => k !== 'rev').map((k) => [k, unset(k, data)]))
        : data,
    };
  });
  return { rows, next: page.length > limit ? page[limit - 1].row_id : null };
}

const reserved = new Set([
  'id',
  'created_at',
  'updated_at',
  'deleted_at',
  'created_by',
  'member_id',
  'album_group_id',
  'album_member_id',
  'settlement_id',
  // When a group ended for the user: the app's to say.
  'share_ended_at',
  'repeat_id',
  'repeat_move_id',
]);
const operations = ['create', 'update', 'delete', 'restore'];
// Keep the values advertised to clients and accepted on writes together.
const choices: Record<string, readonly Value[]> = {
  'accounts.type': ['debit', 'credit', 'goal', 'loan', 'investment'],
  'investment_holdings.kind': [
    'stock',
    'etf',
    'crypto',
    'metal',
    'savings',
    'fund',
    'retirement',
    'bond',
    'property',
    'other',
  ],
  'investment_holdings.unit': ['share', 'coin', 'gram', 'ounce', 'unit', 'value'],
  'investment_holdings.price_source': ['manual', 'auto'],
  'investment_holdings.interest_every': [...INTEREST_SCHEDULES],
  'investment_holdings.repeat_pattern': ['daily', 'weekly', 'monthly', 'yearly'],
  'investment_entries.type': ['buy', 'sell', 'price', 'dividend', 'split', 'move', 'rate'],
  // `transfer` marks a line the app wrote for a transfer; it takes it away with the transfer.
  'investment_entries.source': ['manual', INTEREST_SOURCE, 'transfer'],
  'categories.type': ['expense', 'income'],
  'transactions.type': ['income', 'expense', 'transfer', 'balance_adjustment'],
  'recurring_rules.type': ['income', 'expense', 'transfer'],
  'recurring_rules.recurrence_pattern': ['daily', 'weekly', 'monthly', 'yearly'],
  fee_side: ['from', 'to'],
  recurrence_pattern: ['none', 'daily', 'weekly', 'monthly', 'yearly'],
  sentiment: ['happy', 'neutral', 'sad'],
  loan_interest_model: ['flat', 'reducing'],
  period: ['week', 'month', 'year'],
  wage_type: ['hourly', 'monthly', 'yearly'],
  display_mode: ['money', 'time'],
  theme_mode: ['system', 'light', 'dark'],
  icon_style: ['clay', 'flat'],
  recurring_calendar_design: ['poster', 'kuda', 'journal', 'graph', 'midnight'],
  items_sort: ['date', 'custom'],
  week_starts_on: [0, 1, 2, 3, 4, 5, 6],
  'exchange_rates.source': ['manual'],
};
const flags = new Set([
  'haptics_enabled',
  'auto_fx_refresh_enabled',
  'reimbursements_count_as_expense',
  'workday_display_enabled',
  'show_transaction_account',
  'show_account_picker_balances',
  'hide_account_balances',
  'highlight_recurring_transactions',
  'hide_net_assets',
  'show_transaction_time',
  'show_transaction_details',
  'show_transaction_person',
  'show_investments_in_accounts',
  'include_investments_in_totals',
  'stay_on_money_page',
  'include_in_totals',
  'loan_count_as_expense',
  'is_default',
  'is_active',
  'reimbursable',
  'counts_as_expense',
  'counts_as_income',
  'is_self',
  'is_fee',
  'is_payer',
  'count_unbudgeted',
  'solo',
  'interest_effective',
  'interest_paid_out',
  'interest_renews',
]);
function options(table: Table, field: string) {
  if (flags.has(field)) return [0, 1];
  return choices[table + '.' + field] ?? choices[field];
}
const guidance: Partial<Record<Table, string>> = {
  accounts: `When changing currency, convert the starting balance, goal or loan amounts, every affected transaction and the cash_amount of every investment entry of the account in the same batch. For a large history use the app currency editor. logo_id is the logo of its bank or broker, and for an investment on its own that of what it is: look it up with find_icons, as for card_design (the art on its card) and goal_emoji (the icon of a goal). For a photo of a goal, ${ADD_PICTURE} gives a path for goal_cover_uri.`,
  categories: `icon is an id from find_icons (kind category_icon), an emoji such as emoji:🍜, or a picture from ${ADD_PICTURE}. Choose one that fits the name; an empty text is no icon.`,
  albums: `A trip. icon takes what a category icon does, and cover_photo_uri a picture from ${ADD_PICTURE} (use trip_cover). One marked group in the directory is shared with friends: group_details reads it, and its bills, payments and settings are in group_bills, group_payments and group_settings.`,
  items: `icon_id is an id from find_icons (kind item_icon) or a picture from ${ADD_PICTURE}. sort_order is the place in the custom order of the Items page, lowest first. By date it only orders items bought on the same day, so to reorder, number the items from 0 and set items_sort to custom in the same batch. Leave sort_order out of a new item, which then goes first in that order.`,
  settings:
    'items_sort is how the Items page is sorted: date (newest purchase first) or custom (by sort_order). While it is null the user has not chosen: the page is by date, or custom once an item has a sort_order of 0 or more.',
  transactions:
    'Use local dates and major currency units. Income and expenses use account_id. For a different account currency supply account_amount. For a different ledger currency supply reporting_amount or fx_rate. When the currencies match, one conversion suffices. Transfers use from_account_id and to_account_id with the source currency and to_amount for a different destination currency. tags are hashtags separated by spaces, such as #work #trip. To attach receipt files, call upload_receipts, then set receipt_uri and extra_receipt_uris (a JSON array) to the paths it returns. A bill with an album_group_id, and the payments of its shares, belong to a group (a trip shared with others): their amount, date, note, category and shares are the same for everyone in it, so change those with group_bills and group_payments. To move an expense into a group, create a group_bills row with its transaction_id.',
  tax_claims:
    'To attach receipt files, call upload_receipts first, then set receipt_uri to the first path and extra_receipt_uris to a JSON array of the rest.',
  investment_holdings:
    'One thing an account of type investment owns, priced in its own currency. Units, cost and worth come from its investment_entries. unit value means it has no units and is tracked by its total worth: see investment_entries. solo 1 means it is the account rather than one of several in a broker: the account then holds nothing else, and its own name and logo are the ones shown, so rename the account and set logo_id on it too. logo_id is filled in for an asset_id of the list in the app; for anything else find one with find_icons (kind investment_logo), or leave it out for the icon of its kind. To take it to another account, record a move instead of changing account_id. price_source auto has its price follow the market: asset_id is then one of market_assets below, such as stock/apple (the ticker beside it is not part of the id), with the same kind, and a unit other than value. Anything not listed there has no market price: use manual and record price rows. The market price is converted to the currency of the holding. For auto, do not record price rows; when changing it to manual, also create a price row with its current price. The repeat_ fields add money by themselves to one with unit value, such as a monthly EPF contribution: repeat_amount in the currency of the holding, repeat_pattern and repeat_interval (monthly and 1), repeat_start_date for the first one, from which the rest follow (the app never moves it, and adds those already past), repeat_anchor_day for its day of the month, and repeat_account_id for the account that pays, null when the money is not tracked. The app adds each as a buy when it is due. The interest_ fields are for one with unit value that earns interest by itself: a fixed deposit, a savings or digital bank account, a money market fund (kind savings). interest_every is how often it is added, interest_effective 1 when the rate is an APY or AER, interest_tax the percent withheld, interest_paid_out 1 when it is paid elsewhere instead of staying in, and interest_start_date and interest_matures_on a fixed term, which starts again with interest_renews 1. It also needs its rate: an investment_entries row of type rate on the day it was opened. The app works the interest out from these and never saves it, so do not record it as dividends or prices.',
  investment_entries:
    'A dated buy or sell (quantity, price per unit, fee) or a price (quantity 0), in the currency of the holding. To record a new price, create a price row for that day. When the unit of the holding is value, a buy or sell has the amount of money as quantity and 1 as price, and the price of a price row is the total worth that day. cash_amount is the signed change to the cash of the account in its currency: negative for a buy (quantity times price, plus the fee), positive for a sell (less the fee), null when the money is not tracked. A sell or move cannot take more than is held on its day, and a purchase cannot be deleted, reduced or dated later while a later sell or move needs its units: change those in the same batch. transaction_id is the transfer that moved the money, into this account for a negative cash_amount and out of it for a positive one: change the two together, delete both or neither, and use a transaction for one entry only. A dividend is money paid out (interest and rent too): price is all of it, quantity 0, and transaction_id the income entry it was recorded as, if any, which needs a category_id. When the unit of the holding is value and the money stayed in it, as EPF, ASB or a fixed deposit credits it, quantity is the same amount as price and there is no transaction_id: that makes the holding worth that much more, so do not record a price row for it too, and when a price row of that same day has it in already, delete one of the two. A rate is the yearly rate in percent it earns from that date on, as price, with quantity 0: add a new one when the rate changes, and leave the old ones, which the interest before it is worked out from. On a holding that earns interest by itself, a dividend with source interest is what was really paid on a day interest was due, in place of the amount worked out for it; any other comes on top, such as a bonus. A split turns every price units into quantity: 10 for 1 is quantity 10, price 1. A move takes units to another account at what they cost: one row with a quantity below zero, and one above zero in the other holding, which has the same unit and currency, on the same date, both with the cost per unit as price, what those units had paid out as move_income, and one new move_id of your own. A price row for the units that arrived can carry the move_id too. Create, change or delete them together, and when you correct what was bought or paid out before a move, correct its price and move_income too.',
  recurring_rules: `Income and expenses require both account_id and category_id. Transfers use from_account_id and to_account_id. Set the first occurrence in next_run_date. A weekly rule that runs on several days lists them in recurrence_weekdays, 0 for Sunday: "1,2,3,4,5" skips weekends; null is next_run_date's own weekday. weekday_next_run is the app's own record: leave it out. logo_id is the logo of a subscription such as Netflix, from find_icons (kind subscription_logo) or ${ADD_PICTURE}.`,
  monthly_budgets:
    'Use month for the period key: YYYY-MM-DD for a week start, YYYY-MM for a month, YYYY for a year.',
  monthly_wage_settings: 'Use YYYY-MM for month. Provide both base and true hourly rates.',
  account_groups:
    'Accounts store the group name in account_group. When renaming or deleting a group, update those accounts together.',
};
export function describe(table: Table) {
  const fields = fieldsOf(table);
  return {
    guidance: guidance[table],
    operations:
      table === 'settings'
        ? ['update']
        : operations.filter((op) => op !== 'restore' || fields.deleted_at),
    fields: Object.fromEntries(
      Object.entries(fields).map(([name, [type, required, fallback]]) => [
        name,
        {
          type,
          required,
          default:
            table === 'exchange_rates' && name === 'source' ? 'manual' : current(name, fallback),
          managed: reserved.has(name),
          choices: options(table, name),
          references: references[name],
          // What to ask find_icons for.
          icon_kind: iconKindOf(table, name),
        },
      ]),
    ),
    unique: schema[table].unique,
    ...(table === 'investment_holdings' ? { market_assets: marketAssets() } : {}),
  };
}

function validImage(value: unknown) {
  return (
    typeof value === 'string' &&
    /^(?:avatars|receipts|album-covers|payment-qr|goal-covers)\/[a-zA-Z0-9_-]+\.[a-zA-Z0-9]+$/.test(
      value,
    )
  );
}

function validateValue(table: Table, field: string, value: unknown, columns: Fields) {
  check(
    Object.hasOwn(columns, field) && !reserved.has(field),
    (reserved.has(field) ? 'Managed field: ' : 'Unknown field: ') +
      field +
      (Object.hasOwn(columns, field + '_id') && !reserved.has(field + '_id')
        ? `. Did you mean ${field}_id?`
        : '') +
      (!Object.hasOwn(columns, field)
        ? '. Fields of ' +
          table +
          ': ' +
          Object.keys(columns)
            .filter((c) => !reserved.has(c))
            .join(', ')
        : ''),
  );
  const [type, required] = columns[field];
  if (value === null && !required) return;
  const allowed = options(table, field);
  if (allowed)
    check(allowed.includes(value as Value), 'Invalid ' + field + '. Choose ' + allowed.join(', '));
  if (type === 'text') {
    check(
      typeof value === 'string' && value.length <= 16384 && !value.includes('\0'),
      'Expected text for ' + field,
    );
    if (field.endsWith('_uri')) check(validImage(value), 'Use an existing Money2Time image path');
    if (field === 'name') check(value.trim(), 'Missing name');
    if (field.endsWith('_json') || field === 'extra_receipt_uris') {
      try {
        const parsed = JSON.parse(value);
        check(parsed && typeof parsed === 'object');
        if (field === 'extra_receipt_uris')
          check(Array.isArray(parsed) && parsed.every(validImage));
      } catch {
        throw new InputError('Invalid JSON for ' + field);
      }
    }
    if (field === 'currency' || field.endsWith('_currency') || field === 'currency_code')
      check(/^[A-Z]{3}$/.test(value), 'Use a three-letter currency');
    if (field === 'date' || field.endsWith('_date')) {
      const day = value.slice(0, 10);
      check(
        /^\d{4}-\d\d-\d\d(?:T\d\d:\d\d(?::\d\d(?:\.\d{1,3})?)?)?$/.test(value) &&
          Number.isFinite(Date.parse(value)) &&
          validDay(day) &&
          !value.includes('T24:'),
        'Use a valid local date',
      );
    }
  } else
    check(
      typeof value === 'number' &&
        Number.isFinite(value) &&
        (type !== 'integer' || Number.isSafeInteger(value)),
      'Expected ' + type + ' for ' + field,
    );
}

// As apps/mobile/features/transactions/lib/tags.ts reads them: anything else in
// the column is no tag there, and is not shown.
const HASHTAG = /(^|\s)(#[\p{L}\p{N}_][\p{L}\p{M}\p{N}_-]*)(?=\s|$)/gu;
function tagsValue(value: string): string | null {
  const tags = new Set<string>();
  const rest = value.replace(HASHTAG, (_, space: string, tag: string) => {
    tags.add(tag.normalize().toLowerCase());
    return space;
  });
  check(
    !rest.trim(),
    'tags are hashtags separated by spaces, such as "#work #trip": letters, digits, _ and - after each #',
  );
  return [...tags].join(' ') || null;
}

/**
 * The phone can hold a negative amount (money taken back out of an income, say),
 * or 0 (a bill paid back in full), so one it already holds can be corrected or kept.
 */
function validAmount(row: Row, before: Row | null) {
  const amount = Number(row.amount);
  if (amount > 0) return true;
  return (
    before !== null &&
    before.type === row.type &&
    (amount === before.amount || (amount < 0 && Number(before.amount) < 0))
  );
}

function validateRow(table: Table, row: Row, before: Row | null) {
  if (table === 'settings') {
    if (row.first_day_of_month != null)
      check(
        Number(row.first_day_of_month) >= 1 && Number(row.first_day_of_month) <= 31,
        'Invalid first day',
      );
    if (row.working_hours_per_day != null)
      check(
        Number(row.working_hours_per_day) > 0 && Number(row.working_hours_per_day) <= 24,
        'Invalid working hours',
      );
  }
  if (table === 'transactions' || table === 'albums') {
    check(
      (row.latitude == null) === (row.longitude == null) &&
        Math.abs(Number(row.latitude ?? 0)) <= 90 &&
        Math.abs(Number(row.longitude ?? 0)) <= 180,
      'Supply latitude and longitude together within range',
    );
  }
  if (table === 'categories')
    check(row.parent_id !== row.id, 'A category cannot be its own parent');
  if (table === 'monthly_wage_settings')
    check(/^\d{4}-(0[1-9]|1[0-2])$/.test(String(row.month)), 'Use YYYY-MM');
  if (table === 'monthly_budgets') {
    const key = String(row.month);
    check(
      row.period === 'week'
        ? validDay(key)
        : row.period === 'year'
          ? /^\d{4}$/.test(key)
          : /^\d{4}-(0[1-9]|1[0-2])$/.test(key),
      'Use the period key in month: YYYY-MM-DD for a week, YYYY-MM for a month, YYYY for a year',
    );
  }
  if (table === 'investment_holdings') {
    check(
      row.price_source !== 'auto' || followedAsset(row) !== null,
      'price_source auto needs an asset_id that starts with the kind, such as stock/apple, and a unit with a price (gram or ounce for a metal)',
    );
    const repeats = row.repeat_amount != null;
    check(
      repeats
        ? row.unit === 'value' &&
            Number(row.repeat_amount) > 0 &&
            row.repeat_pattern != null &&
            Number(row.repeat_interval) >= 1 &&
            validDay(row.repeat_start_date)
        : ['account_id', 'pattern', 'interval', 'anchor_day', 'start_date'].every(
            (field) => row[`repeat_${field}`] == null,
          ),
      'A repeating contribution needs unit value, a repeat_amount above zero, repeat_pattern, repeat_interval and repeat_start_date (YYYY-MM-DD). To stop it, set every repeat_ field to null',
    );
    const earns = row.interest_every != null;
    const [from, until] = [row.interest_start_date, row.interest_matures_on];
    check(
      earns
        ? row.unit === 'value' &&
            (row.interest_tax == null ||
              (Number(row.interest_tax) >= 0 && Number(row.interest_tax) < 100)) &&
            (from == null) === (until == null) &&
            (from == null || (validDay(from) && validDay(until) && String(until) > String(from)))
        : [from, until, row.interest_tax].every((value) => value == null) &&
            ![row.interest_effective, row.interest_paid_out, row.interest_renews].some(Boolean),
      'Interest needs unit value and interest_every. A fixed term has both interest_start_date and a later interest_matures_on (YYYY-MM-DD), other money neither; interest_tax is a percent from 0 to below 100. To stop it, add a rate row of 0 instead of clearing these, or the interest already earned goes too',
    );
    check(
      until != null || (row.interest_every !== 'maturity' && !row.interest_renews),
      'interest_every maturity and interest_renews need a fixed term: set interest_start_date and interest_matures_on',
    );
    const anchor = row.repeat_anchor_day;
    check(
      anchor == null || (Number.isInteger(anchor) && Number(anchor) >= 1 && Number(anchor) <= 31),
      'repeat_anchor_day is a day of the month, 1 to 31',
    );
  }
  if (table === 'investment_entries') {
    check(validDay(row.date), 'Use YYYY-MM-DD for date');
    check(Number(row.price) >= 0 && Number(row.fee ?? 0) >= 0, 'Invalid price or fee');
    const units = Number(row.quantity);
    const trades = row.type === 'buy' || row.type === 'sell';
    check(
      row.type === 'price' || (row.type === 'rate' && row.move_id == null)
        ? !units
        : row.type === 'dividend'
          ? !units || (units === Number(row.price) && row.transaction_id == null)
          : row.type === 'move'
            ? units !== 0
            : row.type === 'rate'
              ? units >= 0
              : units > 0,
      'A buy, sell or split needs a quantity above zero, a move one that is not zero, a price or rate a quantity of 0, and a dividend a quantity of 0, or of its price when it was kept in and has no transaction_id',
    );
    check(
      (row.type !== 'dividend' && row.type !== 'split') || Number(row.price) > 0,
      'A dividend needs the amount paid out as price, a split the old number of units as price',
    );
    check(
      row.source !== INTEREST_SOURCE || row.type === 'dividend',
      'Only a dividend has source interest',
    );
    check(
      row.type !== 'rate' || Number(row.price) <= 200,
      'The price of a rate is the yearly rate in percent, such as 3.55',
    );
    check(
      trades || (!Number(row.fee ?? 0) && row.cash_amount == null),
      'Only a buy or sell has a fee or cash_amount',
    );
    check(
      trades || row.type === 'dividend' || row.transaction_id == null,
      'A price, split or move has no transaction_id',
    );
    check(
      row.type !== 'buy' || Number(row.cash_amount ?? 0) <= 0,
      'A buy takes cash: use a cash_amount below zero',
    );
    // One whose fee is more than it made takes some too.
    const made = Math.round((units * Number(row.price) - Number(row.fee ?? 0)) * 100);
    check(
      row.type !== 'sell' ||
        !Number(row.cash_amount ?? 0) ||
        Math.sign(Number(row.cash_amount)) === Math.sign(made),
      'A sell brings cash in: use a cash_amount above zero, or below it when the fee is more than the sale made',
    );
    check(
      !trades || row.transaction_id == null || Number(row.cash_amount ?? 0) !== 0,
      'A buy or sell with a transaction_id needs its cash_amount',
    );
    check(
      row.type === 'move'
        ? String(row.move_id ?? '').trim() !== ''
        : row.type === 'price' || row.type === 'rate' || row.move_id == null,
      'Both rows of a move need the same move_id, and only a price or rate that came with it can have it too',
    );
    check(
      row.type === 'move' ? Number(row.move_income ?? 0) >= 0 : row.move_income == null,
      'Only a move has move_income, and never below zero',
    );
  }
  if (table === 'exchange_rates')
    check(row.source === 'manual' && Number(row.rate) > 0, 'Only positive manual rates sync');
  if (table === 'transactions' || table === 'recurring_rules') {
    check(
      validAmount(row, before) || (row.type === 'balance_adjustment' && table === 'transactions'),
      `Invalid amount ${row.amount}: use one above zero, and type for the direction (expense for money out, income for money in). Only an entry that already has a negative amount can keep one`,
    );
    check(
      !row.counts_as_income || (row.type === 'transfer' && !row.counts_as_expense),
      'Choose one transfer reporting type',
    );
    if (row.type === 'transfer') {
      check(
        row.account_id == null && row.account_amount == null,
        'Clear account_id and account_amount for transfers',
      );
      check(
        row.from_account_id && row.to_account_id && row.from_account_id !== row.to_account_id,
        'Select two different accounts',
      );
    } else {
      // A bill someone else paid is on no account until the user pays their share.
      check(
        row.account_id || (before && before.account_id == null && before.type === row.type),
        'Select an account',
      );
      check(
        row.from_account_id == null && row.to_account_id == null && row.to_amount == null,
        'Clear transfer fields for non-transfers',
      );
    }
    check(Number(row.recurrence_interval) > 0, 'Invalid recurrence');
    if (table === 'recurring_rules') {
      if (row.recurrence_weekdays != null)
        check(
          row.recurrence_pattern === 'weekly' &&
            /^[0-6](,[0-6]){1,6}$/.test(String(row.recurrence_weekdays)) &&
            new Set(String(row.recurrence_weekdays).split(',')).size ===
              String(row.recurrence_weekdays).split(',').length &&
            String(row.recurrence_weekdays)
              .split(',')
              .includes(String(new Date(String(row.next_run_date).slice(0, 10)).getUTCDay())),
          'recurrence_weekdays needs a weekly rule, two or more different days from 0 (Sunday) to 6, and next_run_date on one of them',
        );
      if (row.type !== 'transfer')
        check(row.category_id, 'Supply category_id for recurring income or expense');
      if (row.anchor_day != null)
        check(Number(row.anchor_day) >= 1 && Number(row.anchor_day) <= 31, 'Invalid anchor_day');
      if (row.is_active && row.end_date)
        check(
          String(row.next_run_date).slice(0, 10) <= String(row.end_date).slice(0, 10),
          'end_date precedes the next run',
        );
    }
  }
}

/**
 * A new item goes above the others, as itemsRepository.create numbers it. One at
 * the column's default of 0 would read as dragged there, and turn a page the
 * user never sorted from date order to custom (the app's itemOrder.ts).
 */
async function putNewItemsOnTop(db: GroupDb, changes: Change[], items: { values: Input }[]) {
  const added = changes.flatMap(({ table, op, after }, index) =>
    table === 'items' && op === 'create' && after
      ? [{ after, placed: Object.hasOwn(items[index].values, 'sort_order') }]
      : [],
  );
  if (added.every(({ placed }) => placed)) return;
  const [rows] = await db.queryAll([
    {
      sql: `SELECT COALESCE(json_extract(data,'$.ledger_id'),'default') AS ledger,
        MIN(json_extract(data,'$.sort_order')) AS lowest
        FROM sync_rows WHERE table_name='items' AND ${live} GROUP BY 1`,
      args: [],
    },
  ]);
  const lowest = new Map(rows.map((row) => [row.ledger, Number(row.lowest ?? 0)]));
  for (const { after, placed } of added) {
    const least = lowest.get(after.ledger_id);
    if (!placed) after.sort_order = (least ?? 0) - 1;
    const own = Number(after.sort_order);
    lowest.set(after.ledger_id, least === undefined ? own : Math.min(least, own));
  }
}

/** `groups`: the albums that are groups, where the caller looked them up. */
export async function plan(db: GroupDb, input: unknown, groups: Groups = new Map()): Promise<Plan> {
  check(
    Array.isArray(input) && input.length > 0 && input.length <= 20,
    'Propose between 1 and 20 changes',
  );
  const seen = new Set<string>();
  const readItem = (item: unknown) => {
    check(
      object(item) &&
        Object.keys(item).every((k) => ['id', 'table', 'op', 'rev', 'values'].includes(k)),
      'Unknown change property',
    );
    const table = tableOf(item.table);
    const { op, values = {}, rev = null } = item;
    check(
      typeof op === 'string' && describe(table).operations.includes(op) && object(values),
      'Unsupported operation',
    );
    const id = item.id ?? (op === 'create' ? crypto.randomUUID() : null);
    check(
      typeof id === 'string' && id.length > 0 && id.length <= 256 && !id.includes('\0'),
      'Missing id',
    );
    if (op === 'create') check(/^[a-zA-Z0-9_-]{1,64}$/.test(id) && rev === null, 'Invalid new id');
    else check(typeof rev === 'string' && rev, 'Read the row and supply its current rev');
    check(!seen.has(table + ':' + id), 'Duplicate target');
    seen.add(table + ':' + id);
    check(!(table === 'ledgers' && id === 'default' && op === 'delete'), 'Keep the default ledger');
    if (op === 'delete' || op === 'restore')
      check(!Object.keys(values).length, 'Unexpected values');
    if (op === 'update') check(Object.keys(values).length, 'Supply changed fields');
    return { op, table, id, values, rev };
  };
  const items = input.map((item, index) =>
    naming(
      `Change ${index + 1}${object(item) && typeof item.id === 'string' ? ` (${String(item.table)} ${item.id})` : ''}`,
      () => readItem(item),
    ),
  );
  const current = await db.queryAll(
    items.map(({ table, id }) => ({
      sql: 'SELECT data,rev FROM sync_rows WHERE table_name=? AND row_id=?',
      args: [table, id],
    })),
  );
  const readChange = ({ op, table, id, values, rev }: (typeof items)[number], index: number) => {
    const existing = current[index][0];
    check((existing?.rev ?? null) === rev, 'Stale revision. Read again.');
    const before: Row | null = existing ? JSON.parse(String(existing.data)) : null;
    check(!before || before.id === id, 'Invalid stored row');
    check((before?.deleted_at != null) === (op === 'restore'), 'Check whether the row was deleted');
    const columns = fieldsOf(table);
    let after: Row | null = { ...before, id };
    if (!before) {
      for (const [field, [, required, fallback]] of Object.entries(columns)) {
        if (fallback !== undefined) after[field] = fallback;
        else if (required && !reserved.has(field))
          check(Object.hasOwn(values, field), 'Missing ' + field);
      }
      if (table === 'exchange_rates') after.source = 'manual';
    }
    for (const [field, value] of Object.entries(values)) {
      validateValue(table, field, value, columns);
      check(
        !before || field !== 'ledger_id' || value === before.ledger_id,
        'Cannot move a row between ledgers',
      );
      check(
        !before ||
          table !== 'investment_holdings' ||
          field !== 'account_id' ||
          value === before.account_id,
        'Record a move to take an investment to another account',
      );
      check(
        !before ||
          table !== 'investment_holdings' ||
          (field !== 'unit' && field !== 'currency') ||
          value === before[field],
        'An investment keeps its unit and currency, which its whole history is in: add it again with the right ones',
      );
      const drawn = iconKindOf(table, field);
      after[field] =
        drawn && typeof value === 'string' && value !== before?.[field]
          ? iconValue(table, drawn, value)
          : table === 'transactions' && field === 'tags' && typeof value === 'string'
            ? value === before?.tags
              ? value
              : tagsValue(value)
            : (value as Value);
    }
    if (op === 'delete') {
      if (columns.deleted_at) after.deleted_at = 'on approval';
      else after = null;
    } else {
      if (op === 'restore') after.deleted_at = null;
      // Picked from the app's list, it comes with its logo.
      if (table === 'investment_holdings' && !before && !Object.hasOwn(values, 'logo_id'))
        after.logo_id = assetLogo(after.asset_id);
      if (table === 'accounts' && before && after.currency !== before.currency) {
        for (const field of [
          'starting_balance',
          'goal_target_amount',
          'loan_original_principal',
          'loan_monthly_payment',
          'loan_total_repayable',
        ]) {
          if (before[field])
            check(Object.hasOwn(values, field), 'Convert ' + field + ' to the new currency');
        }
      }
      // Started anew, it is not the one this holding had, which may go on elsewhere.
      if (
        table === 'investment_holdings' &&
        after.repeat_amount != null &&
        before?.repeat_amount == null
      ) {
        after.repeat_id = crypto.randomUUID();
        after.repeat_move_id = null;
      }
      // The app's own record of a weekday rule's next run follows one set here, or
      // it would read the change as weeks an older app stepped over.
      if (
        table === 'recurring_rules' &&
        (after.next_run_date !== before?.next_run_date ||
          after.recurrence_weekdays !== before?.recurrence_weekdays)
      ) {
        after.weekday_next_run = after.recurrence_weekdays == null ? null : after.next_run_date;
      }
      validateRow(table, after, before);
      // From its old start, another rhythm would add days long past.
      check(
        table !== 'investment_holdings' ||
          before?.repeat_amount == null ||
          after.repeat_amount == null ||
          after.repeat_start_date !== before.repeat_start_date ||
          ['pattern', 'interval', 'anchor_day'].every(
            (field) => after?.[`repeat_${field}`] === before[`repeat_${field}`],
          ),
        'When changing how often a contribution repeats, set repeat_start_date to its next day too',
      );
      // One that already follows an asset the list has since lost can still be edited.
      if (
        table === 'investment_holdings' &&
        after.price_source === 'auto' &&
        !hasMarketPrice(after.asset_id) &&
        (before?.asset_id !== after.asset_id || before?.price_source !== 'auto')
      ) {
        const similar = similarAssets(after);
        throw new InputError(
          `No market price for ${String(after.asset_id)}. ` +
            (similar.length > 0 ? `Did you mean ${similar.join(', ')}? ` : '') +
            'Choose from market_assets in describe_data for investment_holdings, or use price_source manual',
        );
      }
    }
    return { table, id, op, rev, before, after };
  };
  const changes = items.map((item, index) => naming(recordOf(item), () => readChange(item, index)));
  await putNewItemsOnTop(db, changes, items);
  await refuseGroupEdits(db, changes, (change, run) => naming(recordOf(change), run));
  refuseGroupAlbums(changes, groups);
  const { short, miscounted } = await investmentHistory(db, changes);
  check(
    !miscounted,
    `${miscounted} has unit value, so it is counted in money: a buy or sell has the amount as quantity and 1 as price, and there is no split. For what it is worth, record a price`,
  );
  check(
    !short,
    `This leaves a sell or move of ${short} taking out more than is held on its day. Read its investment_entries and check the quantity and date, or change the later entries in the same batch`,
  );
  return {
    changes,
    dependencies: await prepareAmounts(
      db,
      changes,
      items.map((item) => item.values),
    ),
  };
}

const historyOf = (ids: Value[]) => ({
  sql: `SELECT data,rev FROM sync_rows WHERE table_name='investment_entries' AND ${live}
    AND json_extract(data,'$.holding_id') IN (${ids.map(() => '?').join(',')}) ORDER BY row_id`,
  args: ids,
});

/**
 * What these changes do to the history of the investments they touch. `short`
 * names one they leave selling or moving out more than there is by then, as the
 * app refuses to; one that already was (its history has yet to arrive from a
 * phone) may stay so, not get worse. `miscounted` names one counted in money
 * that they give units. `unchanged` holds while that history is still the one
 * this read.
 */
const TERMS = [
  ...['interest_every', 'interest_effective', 'interest_tax', 'interest_paid_out'],
  ...['interest_start_date', 'interest_matures_on', 'interest_renews'],
];

/**
 * The new investment entries in the order they are saved, each a moment after the
 * one before it: a day's lines count in that order.
 */
const savingOrder = (changes: Change[]) =>
  changes
    .filter(({ table, op }) => table === 'investment_entries' && op === 'create')
    .sort((a, b) => rankOf(a.after!) - rankOf(b.after!))
    .map(({ id }) => id);

async function investmentHistory(
  db: GroupDb,
  changes: Change[],
): Promise<{ short: string | null; miscounted: string | null; unchanged: Statement | null }> {
  const lines = changes.filter(({ table }) => table === 'investment_entries');
  // Other terms are another interest, which may have been sold or moved since.
  const terms = changes.filter(
    (change) =>
      change.table === 'investment_holdings' && change.op === 'update' && touches(change, ...TERMS),
  );
  const ids = [
    ...new Set([
      ...lines.flatMap(({ before, after }) =>
        [before?.holding_id, after?.holding_id].filter((id) => typeof id === 'string'),
      ),
      ...terms.map(({ id }) => id),
    ]),
  ];
  if (ids.length === 0) return { short: null, miscounted: null, unchanged: null };
  const history = historyOf(ids);
  const [holdingRows, entryRows] = await db.queryAll([
    {
      sql: `SELECT data FROM sync_rows WHERE table_name='investment_holdings' AND row_id IN (${ids.map(() => '?').join(',')})`,
      args: ids,
    },
    history,
  ]);
  const parse = (rows: Record<string, unknown>[]) =>
    rows.map((row) => JSON.parse(String(row.data)) as Row);
  const saved = new Map(parse(holdingRows).map((row) => [row.id, row]));
  const holdings = new Map(saved);
  for (const { table, id, after } of changes)
    if (table === 'investment_holdings' && after) holdings.set(id, after);
  const before = parse(entryRows);
  const changed = new Set<Value>(lines.map(({ id }) => id));
  // A new line is saved after everything already there, and after the ones before it.
  const order = savingOrder(changes);
  const after = [
    ...before.filter(({ id }) => !changed.has(id)),
    ...lines.flatMap(({ op, id, after: row }) =>
      op === 'delete' || !row
        ? []
        : [
            {
              ...row,
              created_at: row.created_at ?? `9999${String(order.indexOf(id)).padStart(4, '0')}`,
            },
          ],
    ),
  ];
  // What it earned can be taken out too. The user's day can be ahead of this server's.
  const today = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
  const read = (owned: Map<Value, Row>, entries: Row[]) =>
    readHoldings([...owned.values()], entries, new Map()).map((holding) =>
      joinInterest(holding, today),
    );
  const missing = new Map(read(saved, before).flatMap((holding) => [...position(holding).short]));
  const broken = read(holdings, after).find((holding) =>
    [...position(holding).short].some(([id, by]) => by > (missing.get(id) ?? 0) * (1 + 1e-9)),
  );
  // Its trades are amounts at a price of 1, or 0 for money it was given, which cost nothing.
  const given = (row: Row) => row.price === 0 && row.cash_amount == null && !row.fee;
  const wrong = lines.find(
    (line) =>
      line.op !== 'delete' &&
      line.after &&
      holdings.get(line.after.holding_id)?.unit === 'value' &&
      touches(line, 'type', 'price', 'quantity', 'holding_id', 'cash_amount', 'fee') &&
      (line.after.type === 'split' ||
        (line.after.type === 'sell' && line.after.price !== 1) ||
        (line.after.type === 'buy' && line.after.price !== 1 && !given(line.after))),
  );
  return {
    short: broken ? JSON.stringify(broken.name) : null,
    miscounted: wrong ? JSON.stringify(holdings.get(wrong.after!.holding_id)?.name ?? '') : null,
    unchanged: {
      sql: `(SELECT group_concat(rev) FROM (${history.sql})) IS ?`,
      args: [...ids, entryRows.map(({ rev }) => String(rev)).join(',') || null],
    },
  };
}

/** Every change as the user is shown it: what everyone in a group will see first. */
export function preview({ changes, group }: Pick<Plan, 'changes' | 'group'>): GroupChange[] {
  return [
    ...(group?.shown ?? []),
    ...changes
      .filter((change) => !change.follows)
      .map(({ table, id, op, before, after }) => ({
        table,
        id,
        op,
        before: before && visible(table, before),
        after: after && visible(table, after),
      })),
  ];
}

// What the assistant shows the user before approval. An edit lists the
// fields it changes plus enough of the row to recognise it, instead of the
// whole row twice; creates and deletes keep the whole row.
const CONTEXT = [
  ...['date', 'type', 'amount', 'currency', 'note', 'name', 'person_name', 'month'],
  'group',
];
export function agentPreview(batch: Pick<Plan, 'changes' | 'group'>) {
  return preview(batch).map((change) => {
    if (change.op !== 'update' || !change.before || !change.after) return change;
    const { before, after } = change;
    const keys = Object.keys({ ...before, ...after }).filter(
      (k) => k !== 'updated_at' && (before[k] !== after[k] || CONTEXT.includes(k)),
    );
    const pick = (row: Row) =>
      Object.fromEntries(keys.filter((k) => k in row).map((k) => [k, row[k]]));
    return { ...change, before: pick(before), after: pick(after) };
  });
}

// Run consistency checks inside the same Turso write transaction, after
// all rows, so a batch can create related rows or remove dependencies.
const references: Record<string, Table> = {
  ledger_id: 'ledgers',
  account_id: 'accounts',
  from_account_id: 'accounts',
  repeat_account_id: 'accounts',
  to_account_id: 'accounts',
  reimbursement_account_id: 'accounts',
  default_payback_account_id: 'accounts',
  recurrence_parent_id: 'transactions',
  reimbursement_transaction_id: 'transactions',
  reimbursement_of_id: 'transactions',
  instalment_rule_id: 'recurring_rules',
  paid_transaction_id: 'transactions',
  part_of_split_id: 'transaction_splits',
  payback_account_id: 'accounts',
  category_id: 'categories',
  parent_id: 'categories',
  fee_category_id: 'categories',
  loan_payment_category_id: 'categories',
  transaction_id: 'transactions',
  fee_of_id: 'transactions',
  album_id: 'albums',
  template_id: 'budget_templates',
  budget_id: 'monthly_budgets',
  receipt_split_id: 'receipt_splits',
  item_id: 'receipt_split_items',
  profile_id: 'tax_profiles',
  holding_id: 'investment_holdings',
};
const live = "json_extract(data,'$.deleted_at') IS NULL";

// An investment entry (e), its holding (h) and the transaction it names (t).
const LINKED_ENTRY = `sync_rows e
  JOIN sync_rows h ON h.table_name='investment_holdings' AND h.row_id=json_extract(e.data,'$.holding_id')
  JOIN sync_rows t ON t.table_name='transactions' AND t.row_id=json_extract(e.data,'$.transaction_id')
    AND json_extract(t.data,'$.deleted_at') IS NULL
  WHERE e.table_name='investment_entries' AND json_extract(e.data,'$.deleted_at') IS NULL`;
// Money for a buy comes into the investment account by transfer and is spent
// there; a sale's goes out of it. A dividend is income, under a category.
const LINK_FITS = `CASE WHEN json_extract(e.data,'$.type')='dividend'
  THEN json_extract(t.data,'$.type') IS 'income' AND json_extract(t.data,'$.category_id') IS NOT NULL
  ELSE json_extract(t.data,'$.type') IS 'transfer' AND json_extract(h.data,'$.account_id') IS
    CASE WHEN json_extract(e.data,'$.cash_amount')<0
      THEN json_extract(t.data,'$.to_account_id') ELSE json_extract(t.data,'$.from_account_id') END
  END`;

/** Whether any of `fields` is different, a new or restored row counting as all of them. */
const touches = ({ op, before, after }: Change, ...fields: string[]) =>
  op !== 'update' || fields.some((field) => (before?.[field] ?? null) !== (after?.[field] ?? null));

/** What keeps investment entries true to each other and to the money they moved. */
function investmentConstraints(change: Change): Statement[] {
  const { table, id, before, after, op } = change;
  const checks: Statement[] = [];
  if (table === 'transactions' && op !== 'delete') {
    if (touches(change, 'type', 'from_account_id', 'to_account_id', 'category_id'))
      checks.push({
        sql: `NOT EXISTS (SELECT 1 FROM ${LINKED_ENTRY} AND t.row_id=? AND NOT (${LINK_FITS}))`,
        args: [id],
      });
    return checks;
  }
  // Only an investment account counts what it holds.
  if (table === 'accounts' && op === 'update' && touches(change, 'type')) {
    checks.push({
      sql: `NOT EXISTS (SELECT 1 FROM sync_rows WHERE table_name='investment_holdings' AND ${live}
        AND json_extract(data,'$.account_id')=?) OR ?='investment'`,
      args: [id, after?.type ?? null],
    });
    return checks;
  }
  if (table === 'investment_holdings' && op !== 'delete' && touches(change, 'account_id')) {
    checks.push({
      sql: `EXISTS (SELECT 1 FROM sync_rows WHERE table_name='accounts' AND row_id=? AND ${live}
        AND json_extract(data,'$.type')='investment')`,
      args: [after?.account_id ?? null],
    });
  }
  if (
    table === 'investment_holdings' &&
    op !== 'delete' &&
    after?.repeat_amount != null &&
    touches(change, 'repeat_amount', 'repeat_account_id', 'repeat_start_date')
  ) {
    // The app stops one whose accounts are archived.
    for (const account of [after.account_id, after.repeat_account_id]) {
      if (account == null) continue;
      checks.push({
        sql: `NOT EXISTS (SELECT 1 FROM sync_rows WHERE table_name='accounts' AND row_id=?
          AND COALESCE(json_extract(data,'$.archived_at'),json_extract(data,'$.goal_archived_at'),
            json_extract(data,'$.loan_archived_at')) IS NOT NULL)`,
        args: [account],
      });
    }
  }
  if (table !== 'investment_entries') return checks;
  // The money it moved goes with it, as in the app, unless another entry has it now.
  const paid = before?.transaction_id;
  if (paid != null && (op === 'delete' || after?.transaction_id !== paid)) {
    checks.push({
      sql: `NOT EXISTS (SELECT 1 FROM sync_rows WHERE table_name='transactions' AND row_id=? AND ${live})
        OR EXISTS (SELECT 1 FROM sync_rows WHERE table_name='investment_entries' AND ${live}
          AND json_extract(data,'$.transaction_id')=?)`,
      args: [paid, paid],
    });
  }
  // Only something with no units can be worth more by what it paid, or earn by itself.
  const rate = op !== 'delete' && after?.type === 'rate';
  if (rate || (op !== 'delete' && after?.type === 'dividend' && Number(after.quantity) > 0)) {
    checks.push({
      sql: `EXISTS (SELECT 1 FROM sync_rows WHERE table_name='investment_holdings' AND row_id=?
        AND json_extract(data,'$.unit')='value'
        ${rate ? "AND json_extract(data,'$.interest_every') IS NOT NULL" : ''})`,
      args: [after!.holding_id ?? null],
    });
  }
  // A day has one rate of its own, beside any that came with a move.
  if (rate && after!.move_id == null) {
    checks.push({
      sql: `NOT EXISTS (SELECT 1 FROM sync_rows WHERE table_name='investment_entries' AND row_id<>?
        AND ${live} AND json_extract(data,'$.type')='rate' AND json_extract(data,'$.holding_id')=?
        AND json_extract(data,'$.date')=? AND json_extract(data,'$.move_id') IS NULL)`,
      args: [id, after!.holding_id ?? null, after!.date ?? null],
    });
  }
  if (
    op !== 'delete' &&
    after?.transaction_id != null &&
    touches(change, 'transaction_id', 'type', 'cash_amount', 'holding_id')
  ) {
    checks.push(
      {
        sql: `EXISTS (SELECT 1 FROM ${LINKED_ENTRY} AND e.row_id=? AND ${LINK_FITS})`,
        args: [id],
      },
      {
        sql: `NOT EXISTS (SELECT 1 FROM sync_rows WHERE table_name='investment_entries' AND row_id<>?
          AND ${live} AND json_extract(data,'$.transaction_id')=?)`,
        args: [id, after.transaction_id],
      },
    );
  }
  // Both lines of a move or neither, and with them the price it brought, which
  // is for the units that arrived. A copy of a ledger has the same ids.
  const placed = ['type', 'date', 'holding_id', 'move_id'];
  for (const row of [before, after]) {
    if (row?.move_id == null) continue;
    // What a price says is its own; what a line of a move says is both's.
    const shared = row.type === 'move' ? ['quantity', 'price', 'move_income'] : [];
    if (!touches(change, ...placed, ...shared)) continue;
    checks.push({
      sql: `(SELECT COUNT(*)=0 OR (SUM(move)=2 AND ABS(SUM(CASE WHEN move THEN units ELSE 0 END))<1e-9
          AND COUNT(DISTINCT CASE WHEN move THEN holding END)=2
          AND COUNT(DISTINCT CASE WHEN move THEN price END)=1
          AND COUNT(DISTINCT CASE WHEN move THEN income END)=1
          AND COUNT(DISTINCT CASE WHEN move THEN kept_in END)=1
          AND COUNT(DISTINCT day)=1
          AND COUNT(DISTINCT CASE WHEN units>=0 THEN holding END)=1)
        FROM (SELECT json_extract(e.data,'$.type')='move' AS move,
            json_extract(e.data,'$.quantity') AS units,
            json_extract(e.data,'$.holding_id') AS holding,
            json_extract(e.data,'$.price') AS price,
            json_extract(e.data,'$.date') AS day,
            json_extract(h.data,'$.unit')||' '||json_extract(h.data,'$.currency') AS kept_in,
            COALESCE(json_extract(e.data,'$.move_income'),0) AS income
          FROM sync_rows e JOIN sync_rows h
            ON h.table_name='investment_holdings' AND h.row_id=json_extract(e.data,'$.holding_id')
          WHERE e.table_name='investment_entries' AND json_extract(e.data,'$.deleted_at') IS NULL
            AND json_extract(e.data,'$.move_id')=?
            AND json_extract(h.data,'$.ledger_id') IS (SELECT json_extract(data,'$.ledger_id')
              FROM sync_rows WHERE table_name='investment_holdings' AND row_id=?)))`,
      args: [row.move_id, row.holding_id],
    });
  }
  return checks;
}

function constraints(change: Change): Statement[] {
  const { table, id, after, op, before } = change;
  const checks = investmentConstraints(change);
  if (table === 'account_groups' && before && (op === 'delete' || before.name !== after?.name)) {
    // The phone stores the name, not the group's id, on each account.
    checks.push({
      sql: `NOT EXISTS (SELECT 1 FROM sync_rows WHERE table_name='accounts' AND ${live}
        AND json_extract(data,'$.ledger_id')=? AND json_extract(data,'$.account_group')=?)`,
      args: [before.ledger_id, before.name],
    });
  }
  if (!after || op === 'delete') {
    for (const [column, target] of Object.entries(references)) {
      if (target !== table) continue;
      const sources = Object.keys(schema).filter((t) =>
        Object.hasOwn(fieldsOf(tableOf(t)), column),
      );
      if (!sources.length) continue;
      checks.push({
        sql: `NOT EXISTS (SELECT 1 FROM sync_rows WHERE table_name IN (${sources.map(() => '?').join(',')}) AND json_extract(data,?)=? AND ${live})`,
        args: [...sources, '$.' + column, id],
      });
    }
    return checks;
  }
  if (table === 'account_groups') {
    checks.push({
      sql: `NOT EXISTS (SELECT 1 FROM sync_rows WHERE table_name='account_groups' AND row_id<>?
        AND ${live} AND json_extract(data,'$.ledger_id')=?
        AND lower(json_extract(data,'$.name'))=lower(?))`,
      args: [id, after.ledger_id, after.name],
    });
  }
  for (const [column, target] of Object.entries(references)) {
    // A member's share the phone has yet to make, under the id it will have.
    if (change.follows && column === 'part_of_split_id') continue;
    const value = after[column];
    if (value == null || !Object.hasOwn(fieldsOf(table), column)) continue;
    if (before && before[column] === value && op === 'update' && column !== 'ledger_id') continue;
    const sameLedger = after.ledger_id && fieldsOf(target).ledger_id;
    checks.push({
      sql: `EXISTS (SELECT 1 FROM sync_rows WHERE table_name=? AND row_id=? AND ${live}${sameLedger ? " AND json_extract(data,'$.ledger_id')=?" : ''})`,
      args: [target, value, ...(sameLedger ? [after.ledger_id] : [])],
    });
  }
  // Join rows have no ledger_id of their own. Both parents must belong
  // to the same ledger, including when only one link is being changed.
  const parents = Object.keys(references).filter(
    (column) =>
      after[column] != null &&
      Object.hasOwn(fieldsOf(table), column) &&
      fieldsOf(references[column]).ledger_id,
  );
  if (!fieldsOf(table).ledger_id && parents.length > 1) {
    const [first, ...others] = parents;
    for (const other of others) {
      checks.push({
        sql: `EXISTS (SELECT 1 FROM sync_rows a JOIN sync_rows b
          ON json_extract(a.data,'$.ledger_id')=json_extract(b.data,'$.ledger_id')
          WHERE a.table_name=? AND a.row_id=? AND b.table_name=? AND b.row_id=?)`,
        args: [references[first], after[first], references[other], after[other]],
      });
    }
  }
  if (
    table === 'receipt_split_item_shares' ||
    (table === 'transaction_splits' && after.part_of_split_id && !change.follows)
  ) {
    const receipt = table === 'receipt_split_item_shares';
    checks.push({
      sql: 'EXISTS (SELECT 1 FROM sync_rows WHERE table_name=? AND row_id=? AND json_extract(data,?)=?)',
      args: receipt
        ? ['receipt_split_items', after.item_id, '$.receipt_split_id', after.receipt_split_id]
        : ['transaction_splits', after.part_of_split_id, '$.transaction_id', after.transaction_id],
    });
  }
  if (table === 'categories' && after.parent_id) {
    checks.push({
      sql: `EXISTS (SELECT 1 FROM sync_rows WHERE table_name='categories' AND row_id=?
        AND json_extract(data,'$.parent_id') IS NULL AND json_extract(data,'$.type')=?)
        AND NOT EXISTS (SELECT 1 FROM sync_rows WHERE table_name='categories'
        AND json_extract(data,'$.parent_id')=? AND ${live})`,
      args: [after.parent_id, after.type, id],
    });
  }
  if (
    (table === 'transactions' || table === 'recurring_rules') &&
    after.category_id &&
    (op !== 'update' ||
      before?.type !== after.type ||
      before?.category_id !== after.category_id ||
      before?.counts_as_income !== after.counts_as_income)
  ) {
    checks.push({
      sql: "EXISTS (SELECT 1 FROM sync_rows WHERE table_name='categories' AND row_id=? AND json_extract(data,'$.type')=?)",
      args: [
        after.category_id,
        after.type === 'income' || after.counts_as_income ? 'income' : 'expense',
      ],
    });
  }
  for (const index of schema[table].unique) {
    if (index.columns.some((c) => after[c] == null)) continue;
    checks.push({
      sql: `NOT EXISTS (SELECT 1 FROM sync_rows WHERE table_name=? AND row_id<>? AND ${index.live ? live : '1'} AND ${index.columns.map(() => 'json_extract(data,?)=?').join(' AND ')})`,
      args: [table, id, ...index.columns.flatMap((c) => ['$.' + c, after[c]])],
    });
  }
  return checks;
}

// Same rollback signal as albumGroups.writeGroup and hranaDb.transaction.
function guard({ sql, args }: Statement): Statement {
  return { sql: `SELECT CASE WHEN ${sql} THEN 1 ELSE abs(-9223372036854775807 - 1) END`, args };
}

/**
 * What ties an expense to others outside a group: a share of a split bill, the
 * payment of one, or a receipt split by item. Takes its id three times.
 */
export const TIED_ENTRY = `SELECT 1 FROM sync_rows WHERE json_extract(data,'$.deleted_at') IS NULL AND (
  (table_name='transaction_splits' AND json_extract(data,'$.paid_transaction_id')=?)
  OR (table_name='transaction_splits' AND json_extract(data,'$.transaction_id')=?
    AND COALESCE(json_extract(data,'$.is_self'),0)=0 AND json_extract(data,'$.album_member_id') IS NULL)
  OR (table_name='receipt_splits' AND json_extract(data,'$.transaction_id')=?))`;

/** Whether this very save is in: for when its answer was lost. Null when that cannot be read. */
async function landed(db: GroupDb, changes: Change[], save: string): Promise<boolean | null> {
  const written = changes.find(({ after }) => after);
  if (!written) return null;
  try {
    const [[row]] = await db.queryAll([
      {
        sql: 'SELECT rev FROM sync_rows WHERE table_name=? AND row_id=?',
        args: [written.table, written.id],
      },
    ]);
    return String(row?.rev ?? '').endsWith(save);
  } catch {
    return null;
  }
}

/**
 * Saves the changes, all or none; false when something they were planned from
 * is no longer so. `rehearse` runs all of it, every check included, and saves
 * nothing: whether it would save now.
 */
export async function apply(
  db: GroupDb,
  { changes, dependencies }: Plan,
  { rehearse = false } = {},
): Promise<boolean> {
  // Its history can have changed on a phone since this was proposed.
  const { short, unchanged } = await investmentHistory(db, changes);
  if (short) return false;
  // Nor may its bill have joined a shared trip, or been paid there, since.
  try {
    await refuseGroupEdits(
      db,
      changes.filter((change) => !change.follows),
      (_, run) => run(),
    );
  } catch (error) {
    if (error instanceof InputError) return false;
    throw error;
  }
  const now = Date.now(),
    stamp = new Date(now).toISOString();
  // Nor may it change between that check and this write.
  const statements: Statement[] = unchanged ? [guard(unchanged)] : [];
  for (const { table, id, rev } of [...changes, ...dependencies]) {
    statements.push(
      guard({
        sql: '(SELECT rev FROM sync_rows WHERE table_name=? AND row_id=?) IS ?',
        args: [table, id, rev],
      }),
    );
  }
  // A currency change must account for existing entries, including ones
  // created by a phone after the agent read the history. Only transactions
  // with a newly validated monetary change can participate in the conversion.
  for (const change of changes) {
    if (
      change.table !== 'accounts' ||
      change.op !== 'update' ||
      change.before?.currency === change.after?.currency
    )
      continue;
    const converted = changes.filter(
      (c) => (c.op === 'delete' && c.table === 'transactions') || affectsAmounts(c),
    );
    statements.push(
      guard({
        sql: `NOT EXISTS (SELECT 1 FROM sync_rows WHERE table_name='transactions' AND ${live}
        AND ? IN (json_extract(data,'$.account_id'),json_extract(data,'$.from_account_id'),json_extract(data,'$.to_account_id'))
        ${converted.length ? 'AND row_id NOT IN (' + converted.map(() => '?').join(',') + ')' : ''})`,
        args: [change.id, ...converted.map((c) => c.id)],
      }),
    );
    // What trades did to its cash is in its currency too.
    const cash = changes.filter(
      (c) =>
        c.table === 'investment_entries' &&
        (c.op === 'delete' || c.before?.cash_amount !== c.after?.cash_amount),
    );
    statements.push(
      guard({
        sql: `NOT EXISTS (SELECT 1 FROM sync_rows e JOIN sync_rows h
          ON h.table_name='investment_holdings' AND h.row_id=json_extract(e.data,'$.holding_id')
          WHERE e.table_name='investment_entries' AND json_extract(e.data,'$.deleted_at') IS NULL
          AND json_extract(h.data,'$.deleted_at') IS NULL AND json_extract(h.data,'$.account_id')=?
          AND COALESCE(json_extract(e.data,'$.cash_amount'),0)<>0
          ${cash.length ? 'AND e.row_id NOT IN (' + cash.map(() => '?').join(',') + ')' : ''})`,
        args: [change.id, ...cash.map((c) => c.id)],
      }),
    );
  }
  const order = savingOrder(changes);
  const save = `.${crypto.randomUUID().slice(0, 8)}.mcp`;
  for (const change of changes) {
    const { table, id, after, op } = change;
    if (after) {
      const row: Row = { ...after, updated_at: stamp };
      if (op === 'create' && fieldsOf(table).created_at)
        row.created_at =
          table === 'investment_entries'
            ? new Date(now + order.indexOf(id)).toISOString()
            : // What the user said of a payment is dated by its plan (`SAID_AT`).
              ((change.follows && after.created_at) ?? stamp);
      if (op === 'delete') row.deleted_at = stamp;
      const values = [
        JSON.stringify(row),
        now.toString(36) + '.' + crypto.randomUUID() + save,
        'mcp',
        now,
        table,
        id,
      ];
      statements.push({
        sql:
          op === 'create'
            ? 'INSERT INTO sync_rows(data,rev,origin,updated_at,table_name,row_id) VALUES (?,?,?,?,?,?)'
            : 'UPDATE sync_rows SET data=?,rev=?,origin=?,updated_at=? WHERE table_name=? AND row_id=?',
        args: values,
      });
    } else
      statements.push({
        sql: 'DELETE FROM sync_rows WHERE table_name=? AND row_id=?',
        args: [table, id],
      });
  }
  statements.push(...changes.flatMap(constraints).map(guard));
  // An expense moved into a group may have been split since that was proposed.
  for (const { table, id, op, follows } of changes)
    if (follows && table === 'transactions' && op === 'update')
      statements.push(guard({ sql: `NOT EXISTS (${TIED_ENTRY})`, args: [id, id, id] }));
  try {
    return await db.transaction(statements, { rehearse });
  } catch (error) {
    if (!rehearse && (await landed(db, changes, save))) return true;
    throw error;
  }
}
