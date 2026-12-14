import type {
  Account,
  AccountBalance,
  Category,
  MonthCycleInput,
  PeriodBudget,
  RecurringTransactionRule,
  TransactionWithRelations,
  WeekStartsOn,
} from '~/types';

/**
 * Everything the assistant's tools read, taken from the app's loaded state.
 * The tools are pure functions of this, so they give the numbers the app's
 * own screens give (the same spending rules, currency and month cycle) and run
 * unchanged in tests and in the evaluation harness.
 */
export interface AssistantData {
  /** Today as a local day key (YYYY-MM-DD). */
  today: string;
  /** Reporting currency code (settings.currencyCode). */
  currency: string;
  currencySymbol: string;
  monthCycle: MonthCycleInput;
  weekStartsOn: WeekStartsOn;
  /** Settings › Reimbursements: refunded expenses still count as spending. */
  reimbursementsCountAsExpense: boolean;
  transactions: readonly TransactionWithRelations[];
  accounts: readonly Account[];
  accountBalances: readonly AccountBalance[];
  categories: readonly Category[];
  periodBudgets: readonly PeriodBudget[];
  recurringRules: readonly RecurringTransactionRule[];
  /** Converts an amount to the reporting currency (latest rate; the amount itself without one). */
  toReporting: (amount: number, currency: string) => number;
  /** The user's hourly value on a date in the reporting currency, or 0 when no wage is set. */
  hourlyRateForDate: (dateIso: string) => number;
  /** The group (album) an entry belongs to, shown as its own line the way Insights does. */
  albumOf?: (transactionId: string) => { id: string; name: string; icon?: string | null } | null;
  /** Every album and group on this ledger, archived ones too (get_albums, the albums filter). */
  albums?: readonly AssistantAlbum[];
  /**
   * Entries whose split bills a shared group settles, which the Balances page
   * leaves out (the app's `getAlbumOwnedTransactionIds`). Without it, every
   * group's entries.
   */
  settledInGroups?: ReadonlySet<string>;
  /**
   * Each shared group's own records (get_group): every member's bills, not
   * only the user's entries, and who owes whom as its Balances tab shows it.
   */
  groups?: readonly AssistantGroup[];
}

/** A member of a shared group. */
export interface AssistantGroupMember {
  id: string;
  /** As the group shows it; the user's own reads as "You" in their language. */
  name: string;
  /** The user. */
  self: boolean;
  /** Left the group: their bills stay. */
  left: boolean;
}

/** A bill of a shared group, in its own currency. */
export interface AssistantGroupBill {
  id: string;
  /** YYYY-MM-DD. */
  date: string;
  title: string | null;
  /** The group's own category, by its name. */
  category: string;
  amount: number;
  currency: string;
  /** The member who paid it. */
  paidBy: string;
  /** Each member's part of it. */
  shares: readonly { memberId: string; amount: number }[];
}

/**
 * A shared group (an album shared with others), as its page shows it: the
 * whole group's bills, payments and debts, each in its own currency.
 */
export interface AssistantGroup {
  /** The album's id. */
  id: string;
  name: string;
  members: readonly AssistantGroupMember[];
  /** Its bills that still stand. */
  bills: readonly AssistantGroupBill[];
  /** Payments between members that still stand (Settle up, Record a payment). */
  payments: readonly {
    date: string;
    from: string;
    to: string;
    amount: number;
    currency: string;
    /** The bill it paid towards, by its title (or category); null for a payment on no bill. */
    bill: string | null;
  }[];
  /** Who owes whom now: the Balances tab's lines (simplified when the group has that on). */
  debts: readonly { from: string; to: string; amount: number; currency: string }[];
  /** "Simplify group debts" is on: fewer payments than each pair's own debts. */
  simplified: boolean;
  /** Converts an amount in `currency` into the app's reporting currency, honoring the album's custom rates. */
  toReporting?: (amount: number, currency: string) => number;
}

/** An album (the user's own) or a group (shared), as the assistant reads it. */
export interface AssistantAlbum {
  id: string;
  name: string;
  icon: string | null;
  kind: 'album' | 'group';
  archived: boolean;
  /** New entries go to it (Albums › Auto-add). */
  autoAdd: boolean;
  /** Its own date overrides (YYYY-MM-DD), else null: the entries' dates are used. */
  startDate: string | null;
  endDate: string | null;
  placeName: string | null;
  /** Its live entries. */
  transactionIds: readonly string[];
}

/** How a column's values read: the client formats each the way the app does. */
export type ColumnFormat =
  | 'text'
  | 'money'
  | 'signed_money'
  | 'hours'
  | 'count'
  | 'percent'
  | 'date'
  | 'month'
  | 'week'
  | 'weekday';

export interface Column {
  key: string;
  format: ColumnFormat;
}

export type Cell = string | number | boolean | null;

/** A row; keys starting with `_` are for the app (ids, icons) and never reach the model. */
export type Row = Record<string, Cell>;

/** Where a dataset can be opened in the app, for the chart card's "Open" link. */
export type OpenTarget =
  | {
      screen: 'insights';
      insight?:
        | 'expense_breakdown'
        | 'income_breakdown'
        | 'expense_trend'
        | 'income_trend'
        | 'savings_rate'
        | 'asset_history';
    }
  | { screen: 'budget' }
  | { screen: 'recurring' }
  | { screen: 'accounts' }
  | { screen: 'albums'; tab: 'albums' | 'groups' }
  /** A group's (album's) own page. */
  | { screen: 'album'; id: string }
  | { screen: 'transaction'; id: string };

/**
 * A tool's answer. The model reads it as compact JSON (columns then rows) and
 * refers to it by `ref` in the charts it asks for; the app draws those charts
 * from this same object, so every number on screen comes from the device.
 */
export interface Dataset {
  ref: string;
  /** What the rows are, which picks the default chart. */
  kind:
    | 'breakdown'
    | 'series'
    | 'comparison'
    | 'transactions'
    | 'budget'
    | 'accounts'
    | 'recurring'
    | 'cashflow';
  columns: Column[];
  rows: Row[];
  /** Totals and facts about the whole result (period, total, count, averages). */
  meta: Record<string, Cell>;
  /**
   * A time series split by a group (`split_by`): the row keys holding each
   * group's amount, biggest first. The rows' `value` is still the total.
   */
  series?: SeriesInfo[];
  open?: OpenTarget;
}

/** One group of a split series: its row key (the group's name) and how to draw it. */
export interface SeriesInfo {
  key: string;
  icon?: string | null;
  album?: boolean;
  categoryId?: string | null;
  /** The groups past the limit, added up. */
  other?: boolean;
}

export interface ToolError {
  error: string;
  /** Valid values the model can retry with (category or account names). */
  hint?: string;
}

export type ToolOutput = Dataset | ToolError;

export function isToolError(output: ToolOutput): output is ToolError {
  return 'error' in output;
}
