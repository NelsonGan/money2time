/**
 * The Money₂Time app's JSON backup (format version 3). Each table is the app's
 * SQLite table dumped row for row, so field names stay snake_case and booleans
 * stay 0/1. Every field the dashboard does not read is left out; the rest are
 * optional where older backups or partial rows may lack them.
 */

type Row = {
  id: string;
  created_at?: string | null;
  updated_at?: string | null;
  deleted_at?: string | null;
};

export type AccountType =
  | "cash"
  | "debit"
  | "credit"
  | "savings"
  | "investment"
  | "loan"
  | "goal"
  | (string & {});

export type AccountRow = Row & {
  name: string;
  /** A short line under the name, e.g. whose account it is (app migration 101); absent before it. */
  note?: string | null;
  type: AccountType;
  sort_order?: number | null;
  account_group?: string | null;
  currency?: string | null;
  starting_balance?: number | null;
  include_in_totals?: number | null;
  logo_id?: string | null;
  credit_statement_day?: number | null;
  credit_due_day?: number | null;
  /**
   * Days after each statement the bill is due (app migration 084); null or
   * absent means it is due on `credit_due_day`, which such a card also keeps
   * near its real due day for older readers.
   */
  credit_due_days_after_statement?: number | null;
  goal_target_amount?: number | null;
  goal_target_date?: string | null;
  goal_emoji?: string | null;
  goal_achieved_at?: string | null;
  goal_archived_at?: string | null;
  goal_cover_uri?: string | null;
  loan_original_principal?: number | null;
  loan_interest_rate?: number | null;
  loan_term_months?: number | null;
  loan_start_date?: string | null;
  loan_monthly_payment?: number | null;
  loan_payment_day?: number | null;
  loan_archived_at?: string | null;
  loan_total_repayable?: number | null;
  loan_interest_model?: string | null;
  loan_ledger_anchor_date?: string | null;
  loan_rate_changes_json?: string | null;
  /** An everyday account's archive stamp (app migration 080); goals and loans keep their own. */
  archived_at?: string | null;
};

/** One thing an investment account owns (app migration 115). */
export type InvestmentHoldingRow = Row & {
  account_id: string;
  kind: string;
  name: string;
  symbol?: string | null;
  logo_id?: string | null;
  /** `value` when it is tracked by what it is worth rather than by units. */
  unit: string;
  currency: string;
  /** It is its account (gold kept on its own), not one of several in a broker's. */
  solo?: number | boolean | null;
  /** The listed asset it was picked as (`stock/apple`), and `auto` when it follows that asset's market price. */
  asset_id?: string | null;
  price_source?: "manual" | "auto" | (string & {}) | null;
  /** Money put in by itself: how much, how often and from which day. Null for none, absent from an older app. */
  repeat_amount?: number | null;
  repeat_pattern?: string | null;
  repeat_interval?: number | null;
  repeat_anchor_day?: number | null;
  repeat_start_date?: string | null;
  /** Interest it earns by itself (app migration 117): how often, on what terms. Null for none, absent from an older app. */
  interest_every?: string | null;
  interest_effective?: number | boolean | null;
  interest_tax?: number | null;
  interest_paid_out?: number | boolean | null;
  interest_start_date?: string | null;
  interest_matures_on?: string | null;
  interest_renews?: number | boolean | null;
};

/** What a followed asset was worth on a day, as the phone downloaded it. */
export type MarketPriceRow = {
  asset_id: string;
  day: string;
  price: number;
  currency: string;
};

/** A dated line of a holding: see `holdingPosition` for what each type does. */
export type InvestmentEntryRow = Row & {
  holding_id: string;
  type: "buy" | "sell" | "price" | "dividend" | "split" | "move" | "rate" | (string & {});
  date: string;
  quantity?: number | null;
  price: number;
  fee?: number | null;
  /** Signed change to the account's cash, in the account's currency. */
  cash_amount?: number | null;
  /** The transfer that paid for a trade, or the income a dividend was recorded as. */
  transaction_id?: string | null;
  /** Shared by both lines of a move, and by the price that came along. */
  move_id?: string | null;
  /** On units brought from another account: what they had paid out there. */
  move_income?: number | null;
};

export type AccountGroupRow = Row & { name: string; sort_order?: number | null };

export type CategoryRow = Row & {
  name: string;
  type: "expense" | "income" | (string & {});
  parent_id?: string | null;
  icon?: string | null;
  sort_order?: number | null;
};

export type TransactionType = "expense" | "income" | "transfer" | (string & {});

export type TransactionRow = Row & {
  type: TransactionType;
  amount: number;
  currency?: string | null;
  date: string;
  /** Where a drag in the app put the row on its day (`order.ts`); null when never dragged. */
  day_order?: number | null;
  account_id?: string | null;
  from_account_id?: string | null;
  to_account_id?: string | null;
  category_id?: string | null;
  note?: string | null;
  sentiment?: string | null;
  reporting_amount?: number | null;
  /** The main currency when the row was saved, and the rate it was converted at then. */
  reporting_currency?: string | null;
  fx_rate?: number | null;
  to_amount?: number | null;
  account_amount?: number | null;
  reimbursable?: number | null;
  reimbursement_of_id?: string | null;
  reimbursement_transaction_id?: string | null;
  details?: string | null;
  tags?: string | null;
  reimbursed_at?: string | null;
  counts_as_expense?: number | null;
  counts_as_income?: number | null;
  /** The instalment plan (a recurring rule) this row is a payment of. */
  instalment_rule_id?: string | null;
  /**
   * A shared album's bill (the app's migration 090): the group this entry is
   * the user's side of. Such an entry follows from what the group holds, so
   * a change to the bill goes through the group (`module:albumbill`). Absent
   * from an app that predates shared albums.
   */
  album_group_id?: string | null;
  /**
   * Who added the entry in a shared ledger: their Cloud Sync account id, or
   * null for the ledger's owner. Absent from a personal ledger's rows.
   */
  member_id?: string | null;
  /**
   * The shared album's category the entry is under (the app's migration 094,
   * `ALBUM_CATEGORIES`): a bill's, kept after the user leaves the album.
   * Absent from an older app.
   */
  album_category?: string | null;
  /**
   * That category's name and icon when the album added or changed it (the
   * app's migration 097); null for a default as it is, absent from an older app.
   */
  album_category_name?: string | null;
  album_category_icon?: string | null;
  /**
   * Where it happened (the app's migration 098); null when untagged,
   * absent from an older app. Shown, never edited here (`place.ts`).
   */
  latitude?: number | null;
  longitude?: number | null;
  place_name?: string | null;
  place_address?: string | null;
  place_id?: string | null;
  place_category?: string | null;
  /** The receipt photo's path under user-assets/; null or absent when it has none. */
  receipt_uri?: string | null;
  /**
   * Its other receipts, after `receipt_uri`: a JSON array of paths
   * (`["receipts/a.jpg","receipts/b.pdf"]`, the app's migration 109); null or
   * absent for none. Read with `rowReceipts` (`receipts.ts`).
   */
  extra_receipt_uris?: string | null;
};

export type TransactionSplitRow = Row & {
  transaction_id: string;
  person_name?: string | null;
  amount: number;
  is_self?: number | null;
  paid_at?: string | null;
  /** The payback transfer Mark paid wrote, when the money went to another account than the bill's. */
  paid_transaction_id?: string | null;
  /**
   * A part payment: the id of the share's first row it was paid out of (the
   * app's migration 082). Null or absent on every other row, and on every row
   * from an app that predates part payments. A share is every row sharing
   * `part_of_split_id ?? id` (`splitShareKey`).
   */
  part_of_split_id?: string | null;
  /**
   * A bill a friend paid (the app's migration 089): the payer's row carries
   * `is_payer`, and each friend's share of the bill is in `share_amount`
   * while `amount` (what a person owes the user) stays 0. The payer row's
   * `paid_at` is then when the user paid them back. Absent on every row from
   * an app before this. See `lib/backup/split-payer.ts`.
   */
  is_payer?: number | boolean | null;
  share_amount?: number | null;
  /**
   * The Cloud Sync account this person is, once people can be real users.
   * Null or absent today; balances group by it when it is set (`partyKey`).
   */
  member_id?: string | null;
  /** The member of a shared album's group this share is with (migration 090); absent in older backups. */
  album_member_id?: string | null;
  /** The shared album settlement that paid this share (migration 090); absent in older backups. */
  settlement_id?: string | null;
};

export type ExchangeRateRow = Row & {
  base_currency: string;
  quote_currency: string;
  rate: number;
  as_of_date?: string | null;
  /** "manual" when the user typed it; absent from older apps. */
  source?: string | null;
};

export type RecurringRuleRow = Row & {
  name?: string | null;
  type: TransactionType;
  amount: number;
  currency?: string | null;
  account_id?: string | null;
  from_account_id?: string | null;
  to_account_id?: string | null;
  category_id?: string | null;
  note?: string | null;
  recurrence_pattern?: string | null;
  recurrence_interval?: number | null;
  /** The weekdays a weekly rule runs on, "1,2,3,4,5" (the app's migration 125). Absent from older apps. */
  recurrence_weekdays?: string | null;
  next_run_date?: string | null;
  end_date?: string | null;
  is_active?: number | null;
  logo_id?: string | null;
  counts_as_expense?: number | null;
  counts_as_income?: number | null;
  /** Set on an instalment plan only (the app's migration 078). */
  instalment_count?: number | null;
  /**
   * A transfer rule's fee, written beside each run as an expense (the app's
   * migration 088). Absent from older apps: no fee.
   */
  fee_amount?: number | null;
  fee_currency?: string | null;
  fee_side?: string | null;
  fee_category_id?: string | null;
};

export type SettingsRow = Row & {
  currency_code?: string | null;
  currency_symbol?: string | null;
  locale?: string | null;
  week_starts_on?: number | null;
  first_day_of_month?: number | null;
  first_day_overrides_json?: string | null;
  working_hours_per_day?: number | null;
  workday_display_enabled?: number | null;
  reimbursements_count_as_expense?: number | null;
  fx_currencies_json?: string | null;
  /** Tint entries a recurring rule made (the app's migration 086). Absent from older apps: off. */
  highlight_recurring_transactions?: number | null;
  /** Show the longer note on transaction rows (the app's migration 125). Absent from older apps: off. */
  show_transaction_details?: number | null;
  /** Whether investments count in net worth. Missing before the app asked, when they did. */
  include_investments_in_totals?: number | null;
  /** The currency account totals show in; null for the main one. Absent from older apps. */
  totals_currency?: string | null;
  /** How the Items page is sorted (the app's migration 124); null until chosen, absent from older apps. */
  items_sort?: string | null;
  /** Saved offline split-bill friend group presets (the app's migration 103); absent from older apps. */
  split_presets_json?: string | null;
};

export type WageSettingRow = Row & {
  month: string;
  hours_worked_per_week?: number | null;
  workdays_per_week?: number | null;
  commute_minutes_per_workday?: number | null;
  base_hourly_rate?: number | null;
  true_hourly_rate?: number | null;
};

export type AlbumRow = Row & {
  name: string;
  cover_photo_uri?: string | null;
  /** Its own icon, a category icon value (the app's migration 095); absent from an older app. */
  icon?: string | null;
  sort_order?: number | null;
  is_active?: number | null;
  start_date?: string | null;
  end_date?: string | null;
  place_name?: string | null;
  place_admin?: string | null;
  country_code?: string | null;
  /** Hidden in Archived on the Albums page (the app's migration 094); absent from an older app. */
  archived_at?: string | null;
  /** A shared album the user is no longer in: kept read-only on the phone (migration 094). */
  share_ended_at?: string | null;
  /** Offline people this album is split with (JSON array of `{ id, name }`); absent from older apps. */
  split_with_json?: string | null;
  /** A shared album's own exchange rates (`{ base, rates }`, the app's migration 106); absent from older apps. */
  fx_rates_json?: string | null;
};

export type AlbumTransactionRow = Row & {
  album_id: string;
  transaction_id: string;
};

export type ItemRow = Row & {
  name: string;
  icon_id?: string | null;
  purchase_price?: number | null;
  currency?: string | null;
  purchase_date?: string | null;
  end_date?: string | null;
  sale_price?: number | null;
  note?: string | null;
  sort_order?: number | null;
};

export type MonthlyBudgetRow = Row & {
  /** Period key: `YYYY-MM` for a monthly budget (`YYYY-MM-DD` week start, `YYYY` year otherwise). */
  month: string;
  /** Missing on rows written before periods existed, which are monthly. */
  period?: string | null;
  template_name?: string | null;
  total_amount?: number | null;
  template_emoji?: string | null;
  count_unbudgeted?: number | null;
  /** The budget's currency; missing or null for the main currency. */
  currency?: string | null;
  /** One unit of `currency` in the main currency when the budget was made; null without one. */
  fx_rate?: number | null;
};

export type MonthlyBudgetCategoryRow = Row & {
  budget_id: string;
  category_id: string;
  amount: number;
  sort_order?: number | null;
};

/**
 * One person's tax return for one country and year of assessment (the app's
 * migration 102, Tax Relief). The two JSON columns are the setup answers and
 * the "Income & tax paid" figures, read by the app's rules (`src/lib/tax`).
 */
export type TaxProfileRow = Row & {
  ledger_id?: string | null;
  /** ISO 3166-1 alpha-2; `MY` is the only one today. */
  country: string;
  /** Year of assessment: 2026 is YA2026, income earned in 2026. */
  year: number;
  name: string;
  answers_json?: string | null;
  income_json?: string | null;
  /** When the return was marked filed (migration 102); null while still to file. */
  filed_at?: string | null;
  sort_order?: number | null;
};

/** An entry, or an amount typed in, counted toward one line of a tax profile. */
export type TaxClaimRow = Row & {
  profile_id: string;
  /** The line's key (`lifestyle`, `business_expense`). */
  relief_key: string;
  /** The entry it is tagged to, if any; null for an amount typed in. */
  transaction_id?: string | null;
  /**
   * What it claims, in the profile's currency. The app sets it on every claim
   * now (typed, or taken once from the tagged entry); null only on a claim
   * from an older app, which claims its whole entry.
   */
  amount?: number | null;
  /** Its description (the app fills it from a tagged entry's note or category) and date (`YYYY-MM-DD`). */
  label?: string | null;
  date?: string | null;
  note?: string | null;
  /** Its own receipt photo (the app's migration 104); absent from an older app. */
  receipt_uri?: string | null;
  /** Its other receipts, as on a transaction (the app's migration 109); absent from an older app. */
  extra_receipt_uris?: string | null;
};

export type UserAsset = { path: string; base64: string };

export type BackupTables = {
  accounts: AccountRow[];
  account_groups: AccountGroupRow[];
  categories: CategoryRow[];
  transactions: TransactionRow[];
  transaction_splits: TransactionSplitRow[];
  exchange_rates: ExchangeRateRow[];
  recurring_rules: RecurringRuleRow[];
  settings: SettingsRow[];
  monthly_wage_settings: WageSettingRow[];
  albums: AlbumRow[];
  album_transactions: AlbumTransactionRow[];
  items: ItemRow[];
  monthly_budgets: MonthlyBudgetRow[];
  monthly_budget_categories: MonthlyBudgetCategoryRow[];
  /** Tax Relief (the app's migration 102); absent from an older app, which reads as none. */
  tax_profiles?: TaxProfileRow[];
  tax_claims?: TaxClaimRow[];
  /** What investment accounts own (the app's migration 115); absent from an older app. */
  investment_holdings?: InvestmentHoldingRow[];
  investment_entries?: InvestmentEntryRow[];
  /** The prices of what follows the market; absent from an older app. */
  market_prices?: MarketPriceRow[];
  /**
   * Shared albums' groups, sent only to a page that names `shared-albums`
   * (the app's `webDashboardAlbumGroups.ts`); never in a backup, and absent
   * from an older app. See `album-group.ts`.
   */
  web_album_members?: WebAlbumMemberRow[];
  web_album_bills?: WebAlbumBillRow[];
  web_album_settlements?: WebAlbumSettlementRow[];
  web_album_activity?: WebAlbumActivityRow[];
  /** The album's categories, in order; absent from an older app (the eight defaults). */
  web_album_categories?: WebAlbumCategoryRow[];
  /**
   * The open shared ledger's people, sent only by an app that shows Insights
   * per person (the app's `webDashboardLedgerPeople.ts`); never in a backup,
   * and absent outside a shared ledger. See `people.ts`.
   */
  web_ledger_people?: WebLedgerPersonRow[];
};

/** One of a shared ledger's people, as the phone shows them. */
export type WebLedgerPersonRow = {
  /** What an entry's `member_id` counts under: the account id, or `owner`. */
  id: string;
  member_id?: string | null;
  name?: string | null;
  /** The short name the app's chips and legends use. */
  label?: string | null;
  color?: string | null;
  role?: string | null;
  is_self?: boolean | null;
  /** False for someone no longer in the ledger who still has entries. */
  current?: boolean | null;
  sort_order?: number | null;
};

/** One of a shared album's categories, as the album has it now (the app's `AlbumCategoryDef`). */
export type WebAlbumCategoryRow = {
  /** `<albumId>:<key>`. */
  id: string;
  album_id: string;
  key: string;
  /** Null for a default's own name, read in the page's language. */
  name?: string | null;
  /** Null for a default's own icon. */
  icon?: string | null;
  sort_order?: number | null;
};

/** How one of an album's categories looked, before or after a change (null name/icon: a default's own). */
export type WebAlbumCategoryLook = { name: string | null; icon: string | null };

/** A payment that stands in a shared album's group, from one member to another for one bill. */
export type WebAlbumSettlementRow = {
  id: string;
  album_id: string;
  expense_id: string | null;
  from_member: string;
  to_member: string;
  amount: number;
  currency: string;
};

/** A member of a shared album's group. No Cloud Sync account is named. */
export type WebAlbumMemberRow = {
  id: string;
  /** The group's id, which is its album's. */
  album_id: string;
  name: string;
  /** The user's own member. */
  is_self?: number | null;
  /** Still in the album: only they are put on a bill. */
  current?: number | null;
  sort_order?: number | null;
};

export type WebAlbumShare = { memberId: string; amount: number };

/** A bill of a shared album's group, as everyone in it sees it; deleted ones too. */
export type WebAlbumBillRow = {
  id: string;
  album_id: string;
  /** `YYYY-MM-DD`. */
  date: string;
  note?: string | null;
  amount: number;
  currency: string;
  /** Its album category, one of the album's (`web_album_categories`); absent from older apps. */
  category?: string | null;
  paid_by: string;
  shares: WebAlbumShare[];
  deleted?: number | null;
  updated_at?: string | null;
};

/** A bill's fields as the activity log keeps them, before or after a change (the app's `AlbumBillSnapshot`). */
export type WebAlbumBillSnapshot = {
  note: string | null;
  /** Its album category; absent from older apps and from entries logged before bills had one. */
  category?: string | null;
  amount: number;
  currency: string;
  date: string;
  paidBy: string;
  shares: WebAlbumShare[];
};

/** One entry of a shared album's activity log (the app's `AlbumActivity`). */
export type WebAlbumActivityRow = {
  id: string;
  album_id: string;
  kind: string;
  actor_member_id?: string | null;
  expense_id?: string | null;
  member_id?: string | null;
  bill?: { before: WebAlbumBillSnapshot | null; after: WebAlbumBillSnapshot | null } | null;
  rename?: { before: string; after: string } | null;
  payment?: { from: string; to: string; currency: string; amount: number; bills?: string[]; even?: boolean } | null;
  simplify?: boolean | null;
  /** One of the album's categories added (no before), changed, or removed (no after); absent from older apps. */
  category?: { key: string; before: WebAlbumCategoryLook | null; after: WebAlbumCategoryLook | null } | null;
  /** A join that started the album (the owner's); absent from older apps. */
  started?: boolean | null;
  sort_order?: number | null;
  created_at: string;
};

/** Tables and top-level keys the dashboard does not read are carried through untouched. */
export type BackupFile = {
  [key: string]: unknown;
  version: number;
  exportedAt?: string | null;
  userAssets?: UserAsset[];
  tables: BackupTables;
};
