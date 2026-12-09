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
