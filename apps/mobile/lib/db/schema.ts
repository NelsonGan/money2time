import { customType, integer, primaryKey, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import { assetRefsInColumnValue, receiptListColumnValue } from '~/utils/receiptList';

/**
 * A list of receipt paths kept as a JSON array in a TEXT column (NULL for
 * none): see utils/receiptList.ts. Read leniently, so a bad value is no list.
 */
const receiptList = customType<{ data: string[]; driverData: string | null }>({
  dataType: () => 'text',
  toDriver: (value) => receiptListColumnValue(value),
  fromDriver: (value) => assetRefsInColumnValue(value),
});

export const accountsTable = sqliteTable('accounts', {
  id: text('id').primaryKey(),
  // The ledger this row belongs to (migration 075). No default here on
  // purpose, so every insert must name its ledger (lib/db/ledgerScope.ts).
  ledgerId: text('ledger_id').notNull(),
  name: text('name').notNull(),
  // A short line shown under the name (migration 101), e.g. whose account it
  // is in a shared ledger. Null = none.
  note: text('note'),
  sortOrder: integer('sort_order').notNull().default(0),
  type: text('type').notNull(),
  accountGroup: text('account_group'),
  logoId: text('logo_id'),
  // Card artwork: a bundled template id or a `custom:card-designs/…` upload.
  // Null = the plain colour card. See constants/cardDesigns.ts.
  cardDesign: text('card_design'),
  creditStatementDay: integer('credit_statement_day'),
  creditDueDay: integer('credit_due_day'),
  // Days after each statement the bill is due (migration 084). Null = due on
  // the fixed day of the month in `creditDueDay`; see `getCreditCycleDates`.
  creditDueDaysAfterStatement: integer('credit_due_days_after_statement'),
  currency: text('currency').notNull(),
  startingBalance: real('starting_balance').notNull().default(0),
  includeInTotals: integer('include_in_totals', { mode: 'boolean' }).notNull().default(true),
  // Savings-goal fields (type = 'goal'); all null on non-goal accounts.
  goalTargetAmount: real('goal_target_amount'),
  goalTargetDate: text('goal_target_date'),
  goalEmoji: text('goal_emoji'),
  // Optional cover photo, as a path relative to the user-assets root
  // (e.g. `goal-covers/9f3c.jpg`). Null when the goal has no photo.
  goalCoverUri: text('goal_cover_uri'),
  // High-water achievement stamp; persisted so the celebration fires once.
  goalAchievedAt: text('goal_achieved_at'),
  // Null = active goal. Set to hide from the Goals rail and account pickers.
  goalArchivedAt: text('goal_archived_at'),
  // Loan fields (type = 'loan'); all null on non-loan accounts.
  // How interest is worked out: 'flat' (fixed at signing) or 'reducing'
  // (charged monthly on what is still owed). Null on a loan predating the
  // column, which reads as 'flat'.
  loanInterestModel: text('loan_interest_model'),
  loanOriginalPrincipal: real('loan_original_principal'),
  loanMonthlyPayment: real('loan_monthly_payment'),
  loanPaymentDay: integer('loan_payment_day'),
  /** Annual interest rate as a percentage; null when not modelled. */
  loanInterestRate: real('loan_interest_rate'),
  /** Contract length in months; the instalment is derived from it. */
  loanTermMonths: integer('loan_term_months'),
  loanTotalRepayable: real('loan_total_repayable'),
  /** Contract start date (YYYY-MM-DD); fixes the payment day and payoff date. */
  loanStartDate: text('loan_start_date'),
  // The day the starting balance describes, which is where the interest walk
  // begins. Null on a loan saved before the column (anchored on created_at).
  loanLedgerAnchorDate: text('loan_ledger_anchor_date'),
  // JSON array of { from: 'YYYY-MM-DD', annualRatePercent } rate changes,
  // oldest first, for a variable rate loan. Null or empty = one rate throughout.
  loanRateChangesJson: text('loan_rate_changes_json'),
  // Gate for the one-shot payoff celebration, persisted so it survives a
  // restart. Cleared if the loan is drawn down again. Never read as state:
  // whether a loan is settled is derived from its balance.
  loanPaidOffAt: text('loan_paid_off_at'),
  // Null = active loan. Set to hide from the accounts stack and pickers.
  loanArchivedAt: text('loan_archived_at'),
  // Whether repayments into this loan count as spending in the analytics
  // readouts. Null on a loan predating the column (treated as the default,
  // on); always null on non-loan accounts.
  loanCountAsExpense: integer('loan_count_as_expense', { mode: 'boolean' }),
  // The category a counted repayment is filed under, so it lands in the
  // breakdown and depletes a budget line like any other expense.
  loanPaymentCategoryId: text('loan_payment_category_id'),
  // Null = live. Set to archive an everyday (debit/credit) account: hidden
  // from the accounts stack and pickers, transactions kept. Loans and goals
  // archive through their own stamps above; read via `isAccountArchived`.
  archivedAt: text('archived_at'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
});

export const accountGroupsTable = sqliteTable('account_groups', {
  id: text('id').primaryKey(),
  // The ledger this row belongs to (migration 075). No default here on
  // purpose, so every insert must name its ledger (lib/db/ledgerScope.ts).
  ledgerId: text('ledger_id').notNull(),
  name: text('name').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
});

export const categoriesTable = sqliteTable('categories', {
  id: text('id').primaryKey(),
  // The ledger this row belongs to (migration 075). No default here on
  // purpose, so every insert must name its ledger (lib/db/ledgerScope.ts).
  ledgerId: text('ledger_id').notNull(),
  name: text('name').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  type: text('type').notNull(),
  parentId: text('parent_id'),
  icon: text('icon').notNull(),
  isDefault: integer('is_default', { mode: 'boolean' }).notNull().default(false),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
});

export const transactionsTable = sqliteTable('transactions', {
  id: text('id').primaryKey(),
  // The ledger this row belongs to (migration 075). No default here on
  // purpose, so every insert must name its ledger (lib/db/ledgerScope.ts).
  ledgerId: text('ledger_id').notNull(),
  type: text('type').notNull(),
  amount: real('amount').notNull(),
  currency: text('currency').notNull(),
  // Frozen reporting-currency snapshot taken at write time so historical
  // aggregates never drift when FX rates move. Null for transfers / legacy rows.
  reportingCurrency: text('reporting_currency'),
  reportingAmount: real('reporting_amount'),
  fxRate: real('fx_rate'),
  // Credited amount (in the to-account's currency) for cross-currency transfers.
  toAmount: real('to_amount'),
  // Frozen value in the owning account's currency, set when the entered
  // currency differs from the account currency. Null when they match.
  accountAmount: real('account_amount'),
  date: text('date').notNull(),
  accountId: text('account_id'),
  fromAccountId: text('from_account_id'),
  toAccountId: text('to_account_id'),
  categoryId: text('category_id'),
  note: text('note'),
  // Longer free-text note kept beside `note` (which doubles as the title).
  details: text('details'),
  tags: text('tags'),
  // Relative path (within the user-assets store) of an optional receipt image,
  // e.g. `receipts/9f3c.jpg`. Null when no receipt is attached.
  receiptUri: text('receipt_uri'),
  // The entry's receipts after the first, a JSON array (migration 109).
  extraReceiptUris: receiptList('extra_receipt_uris'),
  recurrencePattern: text('recurrence_pattern').notNull().default('none'),
  recurrenceInterval: integer('recurrence_interval').notNull().default(1),
  recurrenceEndDate: text('recurrence_end_date'),
  recurrenceParentId: text('recurrence_parent_id'),
  sentiment: text('sentiment').notNull().default('neutral'),
  // Reimbursements. `reimbursable` is the tick on the expense; the rest is
  // filled in once the money comes back. `reimbursementTransactionId` points at
  // the income row written for the refund, and `reimbursementOfId` is that
  // row's pointer back to the expense.
  reimbursable: integer('reimbursable', { mode: 'boolean' }).notNull().default(false),
  reimbursedAt: text('reimbursed_at'),
  reimbursementAccountId: text('reimbursement_account_id'),
  reimbursementTransactionId: text('reimbursement_transaction_id'),
  reimbursementOfId: text('reimbursement_of_id'),
  // A transfer the user asked to be counted as spending (a loan repayment).
  // Analytics only: balances and asset history always count the row as the
  // transfer it is. See utils/spending.ts.
  countsAsExpense: integer('counts_as_expense', { mode: 'boolean' }).notNull().default(false),
  countsAsIncome: integer('counts_as_income', { mode: 'boolean' }).notNull().default(false),
  // On the expense row of a fee charged on a transfer: the transfer it was
  // charged on (migration 085). The fee is an ordinary expense otherwise.
  feeOfId: text('fee_of_id'),
  // Position among the day's rows set by a drag; null means "order by
  // created_at". See utils/transactionSorting.ts.
  dayOrder: real('day_order'),
  // The instalment plan (a recurring rule) this row is a payment of, and which
  // payment (0 = the payoff). Migration 078.
  instalmentRuleId: text('instalment_rule_id'),
  instalmentNumber: integer('instalment_number'),
  // Shared ledgers (migration 079): the Cloud Sync account that added the row
  // and the one it belongs to. NULL means the ledger's owner.
  createdBy: text('created_by'),
  memberId: text('member_id'),
  // Shared albums (migration 090): the group whose bill this entry is the
  // user's side of; the bill is the album_expenses row with this entry's id.
  albumGroupId: text('album_group_id'),
  // Migration 094: a shared album's category of the bill this entry is the
  // user's side of, kept once the album is no longer shared.
  albumCategory: text('album_category'),
  // Migration 097: that category's name and icon when the album added or
  // changed it (NULL for a default as it is), kept with the key.
  albumCategoryName: text('album_category_name'),
  albumCategoryIcon: text('album_category_icon'),
  // Migration 098: where it happened, when the user tagged it. All NULL
  // for an untagged entry.
  latitude: real('latitude'),
  longitude: real('longitude'),
  placeName: text('place_name'),
  placeAddress: text('place_address'),
  placeId: text('place_id'),
  placeCategory: text('place_category'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
});

export const recurringRulesTable = sqliteTable('recurring_rules', {
  id: text('id').primaryKey(),
  // The ledger this row belongs to (migration 075). No default here on
  // purpose, so every insert must name its ledger (lib/db/ledgerScope.ts).
  ledgerId: text('ledger_id').notNull(),
  name: text('name').notNull(),
  type: text('type').notNull(),
  amount: real('amount').notNull(),
  currency: text('currency').notNull(),
  // Credited amount (in the to-account's currency) for cross-currency transfer rules.
  toAmount: real('to_amount'),
  accountId: text('account_id'),
  fromAccountId: text('from_account_id'),
  toAccountId: text('to_account_id'),
  categoryId: text('category_id'),
  note: text('note'),
  // Subscription-service logo: a bundled catalog id `<country>/<brand>` or a
  // `custom:` user-asset id. See constants/subscriptionLogos.ts.
  logoId: text('logo_id'),
  recurrencePattern: text('recurrence_pattern').notNull(),
  recurrenceInterval: integer('recurrence_interval').notNull().default(1),
  // The days of the week a weekly rule runs on, "1,2,3,4,5" with 0 for Sunday
  // (migration 125). Null is the run date's own weekday.
  recurrenceWeekdays: text('recurrence_weekdays'),
  // Such a rule's next run as an app that knows weekdays last set it (migration
  // 125): see `weekdayRunToResume` in utils/recurringRules.ts.
  weekdayNextRun: text('weekday_next_run'),
  nextRunDate: text('next_run_date').notNull(),
  // The day of the month (1 to 31) a monthly or yearly rule keeps returning to
  // (migration 077). Null until set; see utils/recurringRules.ts `nextRunAfter`.
  anchorDay: integer('anchor_day'),
  endDate: text('end_date'),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  // Stamped onto every transfer this rule generates. Loan auto-repayment only.
  countsAsExpense: integer('counts_as_expense', { mode: 'boolean' }).notNull().default(false),
  countsAsIncome: integer('counts_as_income', { mode: 'boolean' }).notNull().default(false),
  // Set on an instalment plan only (migration 078): the number of payments,
  // their total and the first payment's date. Null on an ordinary rule.
  instalmentCount: integer('instalment_count'),
  instalmentTotal: real('instalment_total'),
  instalmentStartDate: text('instalment_start_date'),
  // The person the rule's entries belong to in a shared ledger (migration 079);
  // NULL means the ledger's owner. Copied onto each run.
  memberId: text('member_id'),
  // A transfer rule's fee (migration 088), written beside each run as its own
  // expense row. Null amount (or 0) means no fee. See
  // features/transactions/lib/transferFee.ts.
  feeAmount: real('fee_amount'),
  feeCurrency: text('fee_currency'),
  feeSide: text('fee_side'),
  feeCategoryId: text('fee_category_id'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
});

export const settingsTable = sqliteTable('settings', {
  id: text('id').primaryKey(),
  appUserId: text('app_user_id').notNull(),
  locale: text('locale').notNull().default('en'),
  currencyCode: text('currency_code').notNull().default('USD'),
  currencySymbol: text('currency_symbol').notNull().default('$'),
  displayMode: text('display_mode').notNull().default('money'),
  workdayDisplayEnabled: integer('workday_display_enabled', { mode: 'boolean' })
    .notNull()
    .default(false),
  workingHoursPerDay: real('working_hours_per_day').notNull().default(8),
  hapticsEnabled: integer('haptics_enabled', { mode: 'boolean' }).notNull().default(true),
  // Migration 098: Settings > Display > Locations (off by default) and
  // whether a new expense starts tagged with where the phone is. Device-local.
  transactionLocationsEnabled: integer('transaction_locations_enabled', { mode: 'boolean' })
    .notNull()
    .default(false),
  transactionLocationAutoTag: integer('transaction_location_auto_tag', { mode: 'boolean' })
    .notNull()
    .default(true),
  themeMode: text('theme_mode').notNull().default('system'),
  themeColor: text('theme_color').notNull().default('rosewood'),
  // 'clay' | 'flat' — which artwork the app's own chrome draws. See
  // components/ui/ClayIcon.tsx.
  iconStyle: text('icon_style').notNull().default('clay'),
  // Home-screen icon variant id. See constants/appIcons.ts.
  appIcon: text('app_icon').notNull().default('classic'),
  accountLogoCountry: text('account_logo_country'),
  // Country tab the recurring-payment logo picker opens on. Tracked apart from
  // accountLogoCountry so browsing Japanese streaming services doesn't move the
  // bank picker off the user's own country.
  subscriptionLogoCountry: text('subscription_logo_country'),
  profileName: text('profile_name'),
  profileAvatarUri: text('profile_avatar_uri'),
  insightsPrefsJson: text('insights_prefs_json'),
  notificationPrefsJson: text('notification_prefs_json'),
  quickEntryPrefsJson: text('quick_entry_prefs_json'),
  calendarPrefsJson: text('calendar_prefs_json'),
  onboardingCompleted: integer('onboarding_completed', { mode: 'boolean' })
    .notNull()
    .default(false),
  // Retained only for backup compatibility. Migration 063 retires simple mode.
  userMode: text('user_mode').notNull().default('power'),
  weekStartsOn: integer('week_starts_on').notNull().default(1),
  firstDayOfMonth: integer('first_day_of_month').notNull().default(1),
  // Per-month exceptions to firstDayOfMonth, as a JSON object keyed by
  // `YYYY-MM` (`{"2026-03":15}`). Null when every month follows the default.
  firstDayOverridesJson: text('first_day_overrides_json'),
  biometricLockEnabled: integer('biometric_lock_enabled', { mode: 'boolean' })
    .notNull()
    .default(false),
  biometricLockDelaySeconds: integer('biometric_lock_delay_seconds').notNull().default(900),
  autoBackupEnabled: integer('auto_backup_enabled', { mode: 'boolean' }).notNull().default(true),
  autoBackupTarget: text('auto_backup_target').notNull().default('local'),
  lastAutoBackupAt: text('last_auto_backup_at'),
  lastAutoBackupError: text('last_auto_backup_error'),
  autoFxRefreshEnabled: integer('auto_fx_refresh_enabled', { mode: 'boolean' })
    .notNull()
    .default(true),
  lastRateFetchAt: text('last_rate_fetch_at'),
  lastRateFetchError: text('last_rate_fetch_error'),
  fxCurrenciesJson: text('fx_currencies_json'),
  // ISO timestamp of the user's first app open. Set to `now` on fresh installs;
  // backfilled from the earliest transaction date for upgrading users.
  firstAppOpen: text('first_app_open'),
  // Relative path of the user's own payment QR image within the user-assets
  // store (e.g. `payment-qr/9f3c.png`), attached once and composited onto
  // split-bill payback receipts.
  paymentQrUri: text('payment_qr_uri'),
  // Default account new split-bill payback rows are attributed to (chosen on
  // the Settle Up screen). Null until the user picks one.
  defaultPaybackAccountId: text('default_payback_account_id'),
  // Whether a reimbursable expense still counts as spending. On by default.
  reimbursementsCountAsExpense: integer('reimbursements_count_as_expense', { mode: 'boolean' })
    .notNull()
    .default(true),
  // Whether transaction rows show their account (name and logo). On by default.
  showTransactionAccount: integer('show_transaction_account', { mode: 'boolean' })
    .notNull()
    .default(true),
  // Migration 106: whether transaction rows show the time they happened (rows
  // that have one). Off by default.
  showTransactionTime: integer('show_transaction_time', { mode: 'boolean' })
    .notNull()
    .default(false),
  // Migration 114: whether rows in a shared ledger name whose entry it is. On by default.
  showTransactionPerson: integer('show_transaction_person', { mode: 'boolean' })
    .notNull()
    .default(true),
  // Migration 125: whether transaction rows show their longer note. Off by default.
  showTransactionDetails: integer('show_transaction_details', { mode: 'boolean' })
    .notNull()
    .default(false),
  // Whether the Accounts page lists investments too, besides their own tab. Off
  // by default since migration 118 (the column itself was made with 1).
  showInvestmentsInAccounts: integer('show_investments_in_accounts', { mode: 'boolean' })
    .notNull()
    .default(false),
  // Migration 118: whether investments count in Net Assets. Off by default.
  includeInvestmentsInTotals: integer('include_investments_in_totals', { mode: 'boolean' })
    .notNull()
    .default(false),
  // Migration 120: the currency the totals on Accounts and Investments show in.
  // Null follows the main currency.
  totalsCurrency: text('totals_currency'),
  // Whether account pickers show each account's balance. On by default.
  showAccountPickerBalances: integer('show_account_picker_balances', { mode: 'boolean' })
    .notNull()
    .default(true),
  // The assets pages' eye, on its second step: every amount is masked. Off by
  // default.
  hideAccountBalances: integer('hide_account_balances', { mode: 'boolean' })
    .notNull()
    .default(false),
  // The same eye on its first step: only the figures at the top of the page
  // are masked. Off by default.
  hideNetAssets: integer('hide_net_assets', { mode: 'boolean' }).notNull().default(false),
  // Whether entries a recurring rule made get a tinted background in the
  // transaction lists. Off by default.
  highlightRecurringTransactions: integer('highlight_recurring_transactions', { mode: 'boolean' })
    .notNull()
    .default(false),
  // The look of the Recurring page's calendar (migration 119). See
  // constants/recurringCalendarDesigns.ts, which reads the removed `spiral`.
  recurringCalendarDesign: text('recurring_calendar_design').notNull().default('spiral'),
  // The bottom bar's tabs, in order. Null means the default set; parse with
  // parseNavTabs.
  navTabsJson: text('nav_tabs_json'),
  // The order of the Money tab's pages (migration 121). Null means the usual one;
  // parse with parseMoneyPages.
  moneyPagesJson: text('money_pages_json'),
  /** The Money tab opens on the page it was left on, not the first one. Off by default. */
  stayOnMoneyPage: integer('stay_on_money_page', { mode: 'boolean' }).notNull().default(false),
  // How the Items page is sorted (migration 124). Null means not chosen; read with
  // itemsSortOf.
  itemsSort: text('items_sort'),
  // How the home screen widgets look and what they show (migration 123). Null
  // means the usual; parse with widgetPrefsOf.
  widgetPrefsJson: text('widget_prefs_json'),
  // Saved offline split-bill friend group presets (`[{ id, name, members }]`).
  splitPresetsJson: text('split_presets_json'),
  // Payment alerts: Android apps, selected accounts and capture preferences.
  // Null means defaults. Parse with parsePaymentAlertPrefs.
  autoLogPrefsJson: text('auto_log_prefs_json'),
  // The ledger open on this phone; null means the default ledger. Device-local.
  activeLedgerId: text('active_ledger_id'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
});

export const exchangeRatesTable = sqliteTable('exchange_rates', {
  id: text('id').primaryKey(),
  baseCurrency: text('base_currency').notNull(),
  quoteCurrency: text('quote_currency').notNull(),
  rate: real('rate').notNull(),
  asOfDate: text('as_of_date').notNull(),
  source: text('source').notNull().default('api'),
  updatedAt: text('updated_at').notNull(),
});

export const transactionSplitsTable = sqliteTable('transaction_splits', {
  id: text('id').primaryKey(),
  transactionId: text('transaction_id').notNull(),
  personName: text('person_name'),
  amount: real('amount').notNull(),
  isSelf: integer('is_self', { mode: 'boolean' }).notNull().default(false),
  paybackAccountId: text('payback_account_id'),
  paidAt: text('paid_at'),
  paidTransactionId: text('paid_transaction_id'),
  // A part payment's row points at the share it was paid out of (migration 082).
  partOfSplitId: text('part_of_split_id'),
  // A bill a friend paid for (migration 089): the payer's row carries
  // `isPayer`, and each friend's share of the bill is in `shareAmount` while
  // `amount` (what a person owes the user) stays 0. Null on every other row.
  isPayer: integer('is_payer', { mode: 'boolean' }),
  shareAmount: real('share_amount'),
  // The Cloud Sync account this person is, once they are a real user (a member
  // of a shared group). Null for a name typed on the bill, which is every row
  // today; balances group by it when set. See features/transactions/lib/debtParty.ts.
  memberId: text('member_id'),
  // Shared albums (migration 090): the group member this share is with, and
  // the group settlement a paid row came from or was sent as.
  albumMemberId: text('album_member_id'),
  settlementId: text('settlement_id'),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
});

export const albumsTable = sqliteTable('albums', {
  id: text('id').primaryKey(),
  // The ledger this row belongs to (migration 075). No default here on
  // purpose, so every insert must name its ledger (lib/db/ledgerScope.ts).
  ledgerId: text('ledger_id').notNull(),
  name: text('name').notNull(),
  coverPhotoUri: text('cover_photo_uri'),
  // Migration 095: the album's icon, a category icon value
  // (constants/categoryIcons.ts); NULL or '' is none.
  icon: text('icon'),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(false),
  // Optional manual overrides; when null the range falls back to the first/last
  // transaction date in the album.
  startDate: text('start_date'),
  endDate: text('end_date'),
  // Optional real-world location. "Located" = latitude is non-null.
  latitude: real('latitude'),
  longitude: real('longitude'),
  placeId: text('place_id'),
  placeName: text('place_name'),
  placeAdmin: text('place_admin'),
  countryCode: text('country_code'),
  // Migration 090. `[{ id, name }]`: the people an album that is not shared
  // is split with.
  splitWithJson: text('split_with_json'),
  // Migration 094: archived (out of the Albums page's list), and a shared
  // album the user is no longer in, kept as it was (read-only).
  archivedAt: text('archived_at'),
  shareEndedAt: text('share_ended_at'),
  // Migration 106: a shared album's own exchange rates, over the app's
  // (features/albums/lib/albumRates.ts).
  fxRatesJson: text('fx_rates_json'),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
});

// A shared album's group (migration 090). `ledgerId` is the group's id, which
// is the album's id: the column Cloud Sync routes a row by, so these rows go
// to the group's own cloud database. No ledger has that id.
export const albumMembersTable = sqliteTable('album_members', {
  id: text('id').primaryKey(),
  ledgerId: text('ledger_id').notNull(),
  name: text('name').notNull(),
  // The Cloud Sync account of someone who joined; null is a placeholder.
  userId: text('user_id'),
  // Migration 122: their own spending is left out for everyone else.
  hideOwnSpending: integer('hide_own_spending', { mode: 'boolean' }),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
});

export const albumExpensesTable = sqliteTable('album_expenses', {
  id: text('id').primaryKey(),
  ledgerId: text('ledger_id').notNull(),
  date: text('date').notNull(),
  note: text('note'),
  amount: real('amount').notNull(),
  currency: text('currency').notNull(),
  // Its album category (`ALBUM_CATEGORIES` in features/albums/lib/
  // groupPlan.ts), with that category's English name and icon, which older
  // apps match against their own categories.
  categoryKey: text('category_key'),
  categoryName: text('category_name'),
  categoryIcon: text('category_icon'),
  // The member who paid, and `[{ memberId, amount }]` for each share.
  paidBy: text('paid_by').notNull(),
  sharesJson: text('shares_json').notNull(),
  createdBy: text('created_by'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
});

export const albumSettlementsTable = sqliteTable('album_settlements', {
  id: text('id').primaryKey(),
  ledgerId: text('ledger_id').notNull(),
  // The bill the payment is for.
  expenseId: text('expense_id'),
  fromMember: text('from_member').notNull(),
  toMember: text('to_member').notNull(),
  amount: real('amount').notNull(),
  currency: text('currency').notNull(),
  date: text('date').notNull(),
  createdBy: text('created_by'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
});

// What a group has agreed on (migration 091): one row per group, `id` and
// `ledgerId` both the group's id.
export const albumGroupsTable = sqliteTable('album_groups', {
  id: text('id').primaryKey(),
  ledgerId: text('ledger_id').notNull(),
  simplifyDebts: integer('simplify_debts', { mode: 'boolean' }).notNull().default(false),
  /** The group's cover (migration 092): NULL never set, '' removed. */
  coverPhotoUri: text('cover_photo_uri'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
});

// A shared album's activity log (migration 093), written by the Worker only.
export const albumActivityTable = sqliteTable('album_activity', {
  id: text('id').primaryKey(),
  ledgerId: text('ledger_id').notNull(),
  kind: text('kind').notNull(),
  actorMemberId: text('actor_member_id'),
  actorUserId: text('actor_user_id'),
  expenseId: text('expense_id'),
  memberId: text('member_id'),
  dataJson: text('data_json'),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
});

// A shared album's categories (migration 097): a default changed, removed or
// moved, or one the album added. With none, the album has the defaults.
export const albumCategoriesTable = sqliteTable('album_categories', {
  id: text('id').primaryKey(),
  ledgerId: text('ledger_id').notNull(),
  key: text('key').notNull(),
  name: text('name'),
  icon: text('icon'),
  sortOrder: integer('sort_order').notNull().default(0),
  createdBy: text('created_by'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
});

export const albumTransactionsTable = sqliteTable('album_transactions', {
  id: text('id').primaryKey(),
  albumId: text('album_id').notNull(),
  transactionId: text('transaction_id').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
});

export const itemsTable = sqliteTable('items', {
  id: text('id').primaryKey(),
  // The ledger this row belongs to (migration 075). No default here on
  // purpose, so every insert must name its ledger (lib/db/ledgerScope.ts).
  ledgerId: text('ledger_id').notNull(),
  name: text('name').notNull(),
  // Item-icon library id or a `custom:` uploaded-image id; null = package fallback.
  iconId: text('icon_id'),
  purchasePrice: real('purchase_price').notNull().default(0),
  currency: text('currency').notNull(),
  purchaseDate: text('purchase_date').notNull(),
  // Null = still owned (active). Set when the item is retired/sold; day-counting stops here.
  endDate: text('end_date'),
  // Optional resale value; net cost = purchasePrice - salePrice.
  salePrice: real('sale_price'),
  note: text('note'),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
});

export const budgetTemplatesTable = sqliteTable('budget_templates', {
  id: text('id').primaryKey(),
  // The ledger this row belongs to (migration 075). No default here on
  // purpose, so every insert must name its ledger (lib/db/ledgerScope.ts).
  ledgerId: text('ledger_id').notNull(),
  name: text('name').notNull(),
  // Optional emoji shown next to the template name (category-style picker).
  emoji: text('emoji'),
  totalAmount: real('total_amount').notNull().default(0),
  // Exactly one live template of each period has is_default = 1 while that
  // period has any template.
  isDefault: integer('is_default', { mode: 'boolean' }).notNull().default(false),
  // Whether spending in categories without a budget line counts toward the
  // month's total (the original behavior).
  countUnbudgeted: integer('count_unbudgeted', { mode: 'boolean' }).notNull().default(true),
  // How often a budget made from the template repeats: 'week', 'month' or 'year'.
  period: text('period').notNull().default('month'),
  // The budget's currency; null = the ledger's main currency (migration 081).
  currency: text('currency'),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
});

export const budgetTemplateCategoriesTable = sqliteTable('budget_template_categories', {
  id: text('id').primaryKey(),
  templateId: text('template_id').notNull(),
  categoryId: text('category_id').notNull(),
  amount: real('amount').notNull().default(0),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
});

// One budget per week, month or year (the table predates weekly and yearly
// budgets, hence its name).
export const monthlyBudgetsTable = sqliteTable('monthly_budgets', {
  id: text('id').primaryKey(),
  // The ledger this row belongs to (migration 075). No default here on
  // purpose, so every insert must name its ledger (lib/db/ledgerScope.ts).
  ledgerId: text('ledger_id').notNull(),
  // 'week', 'month' or 'year'.
  period: text('period').notNull().default('month'),
  // The period's key: 'YYYY-MM-DD' (first day) for a week, 'YYYY-MM' for a
  // month, 'YYYY' for a year. A partial unique index allows one live row per
  // period and key; soft-deleted rows double as tombstones so auto-create
  // never resurrects a period the user deleted.
  month: text('month').notNull(),
  // Provenance only — the source template may be renamed or deleted later.
  templateId: text('template_id'),
  templateName: text('template_name'),
  templateEmoji: text('template_emoji'),
  // Frozen at creation; never rewritten when the template changes.
  totalAmount: real('total_amount').notNull().default(0),
  countUnbudgeted: integer('count_unbudgeted', { mode: 'boolean' }).notNull().default(true),
  // Frozen from the template; null = the ledger's main currency (migration 081).
  currency: text('currency'),
  // 1 unit of `currency` in the main currency when the budget was made; null
  // for a main-currency budget or when no rate was known.
  fxRate: real('fx_rate'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
});

export const monthlyBudgetCategoriesTable = sqliteTable('monthly_budget_categories', {
  id: text('id').primaryKey(),
  budgetId: text('budget_id').notNull(),
  categoryId: text('category_id').notNull(),
  amount: real('amount').notNull().default(0),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
});

export const receiptSplitsTable = sqliteTable('receipt_splits', {
  id: text('id').primaryKey(),
  transactionId: text('transaction_id').notNull(),
  currency: text('currency').notNull(),
  merchant: text('merchant'),
  receiptDate: text('receipt_date'),
  source: text('source').notNull().default('manual'),
  receiptImageUri: text('receipt_image_uri'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
});

export const receiptSplitItemsTable = sqliteTable('receipt_split_items', {
  id: text('id').primaryKey(),
  receiptSplitId: text('receipt_split_id').notNull(),
  name: text('name').notNull(),
  quantity: real('quantity').notNull().default(1),
  lineTotal: real('line_total').notNull().default(0),
  // Migration 125: a delivery or packing fee rather than something bought.
  isFee: integer('is_fee', { mode: 'boolean' }).notNull().default(false),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
});

export const receiptSplitItemSharesTable = sqliteTable('receipt_split_item_shares', {
  id: text('id').primaryKey(),
  receiptSplitId: text('receipt_split_id').notNull(),
  itemId: text('item_id').notNull(),
  personName: text('person_name').notNull(),
  isSelf: integer('is_self', { mode: 'boolean' }).notNull().default(false),
  weight: integer('weight').notNull().default(1),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
});

export const monthlyWageSettingsTable = sqliteTable('monthly_wage_settings', {
  id: text('id').primaryKey(),
  month: text('month').notNull(),
  wageType: text('wage_type').notNull(),
  wageAmount: real('wage_amount').notNull(),
  hoursWorkedPerWeek: real('hours_worked_per_week').notNull(),
  workdaysPerWeek: integer('workdays_per_week').notNull(),
  commuteMinutesPerWorkday: integer('commute_minutes_per_workday').notNull(),
  baseHourlyRate: real('base_hourly_rate').notNull(),
  trueHourlyRate: real('true_hourly_rate').notNull(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
});

// Every payment alert the pipeline saw. See lib/db/migrations/067_payment_alerts.ts.
export const autoLogCapturesTable = sqliteTable('auto_log_captures', {
  id: text('id').primaryKey(),
  // The ledger this row belongs to (migration 075). No default here on
  // purpose, so every insert must name its ledger (lib/db/ledgerScope.ts).
  ledgerId: text('ledger_id').notNull(),
  channel: text('channel').notNull(),
  sourceKey: text('source_key').notNull(),
  sourceLabel: text('source_label'),
  capturedAt: text('captured_at').notNull(),
  // Android StatusBarNotification.key, which tracks updates to one notification.
  nativeKey: text('native_key'),
  // Raw alert text; nulled by the retention sweep.
  title: text('title'),
  body: text('body'),
  status: text('status').notNull().default('pending'),
  reason: text('reason'),
  // JSON PaymentAlertResolution: what the parser read and what was decided.
  resolutionJson: text('resolution_json'),
  parserVersion: integer('parser_version').notNull().default(0),
  transactionId: text('transaction_id'),
  duplicateOf: text('duplicate_of'),
  dedupeKey: text('dedupe_key'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
});

export type AccountRow = typeof accountsTable.$inferSelect;
export type AccountGroupRow = typeof accountGroupsTable.$inferSelect;
export type CategoryRow = typeof categoriesTable.$inferSelect;
export type TransactionRow = typeof transactionsTable.$inferSelect;
export type RecurringRuleRow = typeof recurringRulesTable.$inferSelect;
export type TransactionSplitRow = typeof transactionSplitsTable.$inferSelect;
export type SettingsRow = typeof settingsTable.$inferSelect;
export type MonthlyWageSettingsRow = typeof monthlyWageSettingsTable.$inferSelect;
export type ExchangeRateRow = typeof exchangeRatesTable.$inferSelect;
export type AlbumRow = typeof albumsTable.$inferSelect;
export type AlbumTransactionRow = typeof albumTransactionsTable.$inferSelect;
export type AlbumMemberRow = typeof albumMembersTable.$inferSelect;
export type AlbumExpenseRow = typeof albumExpensesTable.$inferSelect;
export type AlbumSettlementRow = typeof albumSettlementsTable.$inferSelect;
export type AlbumActivityRow = typeof albumActivityTable.$inferSelect;
export type AlbumCategoryRow = typeof albumCategoriesTable.$inferSelect;
export type ItemRow = typeof itemsTable.$inferSelect;
export type BudgetTemplateRow = typeof budgetTemplatesTable.$inferSelect;
export type BudgetTemplateCategoryRow = typeof budgetTemplateCategoriesTable.$inferSelect;
export type MonthlyBudgetRow = typeof monthlyBudgetsTable.$inferSelect;
export type MonthlyBudgetCategoryRow = typeof monthlyBudgetCategoriesTable.$inferSelect;
export type ReceiptSplitRow = typeof receiptSplitsTable.$inferSelect;
export type ReceiptSplitItemRow = typeof receiptSplitItemsTable.$inferSelect;
export type ReceiptSplitItemShareRow = typeof receiptSplitItemSharesTable.$inferSelect;
export type AutoLogCaptureRow = typeof autoLogCapturesTable.$inferSelect;

// Separate books (Personal, Work, …). See lib/db/migrations/075_ledgers_and_cloud_sync.ts.
// The 'default' row holds every install's original data; its null currency
// means "use the settings row", so the default ledger reads exactly as before.
export const ledgersTable = sqliteTable('ledgers', {
  id: text('id').primaryKey(),
  name: text('name'),
  emoji: text('emoji'),
  currencyCode: text('currency_code'),
  currencySymbol: text('currency_symbol'),
  // JSON LedgerPrefs: this ledger's own defaults (payback account, quick entry).
  prefsJson: text('prefs_json'),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
});
export type LedgerRow = typeof ledgersTable.$inferSelect;

// Each person's name and photo in a shared ledger (migration 079). Synced with
// the ledger; each account writes only its own row, `<ledger id>:<user id>`.
export const ledgerProfilesTable = sqliteTable('ledger_profiles', {
  id: text('id').primaryKey(),
  ledgerId: text('ledger_id').notNull(),
  userId: text('user_id').notNull(),
  // 'owner' or 'member', as that person's phone last knew it.
  role: text('role').notNull().default('member'),
  name: text('name'),
  // The person's Settings photo, a user-asset path synced as the ledger's image.
  avatarUri: text('avatar_uri'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
});
export type LedgerProfileRow = typeof ledgerProfilesTable.$inferSelect;

// Tax Relief (migration 102): one person's return for one country and year of
// assessment, and what the user claimed toward each of its lines.
export const taxProfilesTable = sqliteTable('tax_profiles', {
  id: text('id').primaryKey(),
  // The ledger this row belongs to. No default, as for every root table. In
  // a shared ledger the return syncs with the ledger, for everyone in it
  // (migration 102's note predates that: it once stayed on the personal channel).
  ledgerId: text('ledger_id').notNull(),
  // ISO 3166-1 alpha-2; `MY` is the only one supported today.
  country: text('country').notNull(),
  // Year of assessment (YA2026 = income earned in 2026).
  year: integer('year').notNull(),
  name: text('name').notNull(),
  // Setup answers and the "Income & tax paid" figures, as JSON objects.
  answersJson: text('answers_json').notNull().default('{}'),
  incomeJson: text('income_json').notNull().default('{}'),
  // When the return was marked filed; null while still to file.
  filedAt: text('filed_at'),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
});
export type TaxProfileRow = typeof taxProfilesTable.$inferSelect;

export const taxClaimsTable = sqliteTable('tax_claims', {
  id: text('id').primaryKey(),
  profileId: text('profile_id').notNull(),
  // The line it counts toward: a relief or a business/rental income or expense.
  reliefKey: text('relief_key').notNull(),
  // The entry claimed, or null for an amount typed in (then label and date).
  transactionId: text('transaction_id'),
  // The part claimed, in the profile's currency; null claims the whole entry.
  amount: real('amount'),
  label: text('label'),
  date: text('date'),
  note: text('note'),
  // The claim's first receipt (`receipts/x.jpg` or `.pdf`); an entry's own stays on the entry.
  receiptUri: text('receipt_uri'),
  // Its receipts after the first, a JSON array of paths (migration 109).
  extraReceiptUris: receiptList('extra_receipt_uris'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
});
export type TaxClaimRow = typeof taxClaimsTable.$inferSelect;

// Investment accounts (migration 115): what an account of type 'investment'
// owns, and each holding's dated buys, sells and prices. Units, cost and worth
// are derived from the entries (features/investments/lib/investmentMath.ts).
export const investmentHoldingsTable = sqliteTable('investment_holdings', {
  id: text('id').primaryKey(),
  // The ledger this row belongs to. No default, as for every root table.
  ledgerId: text('ledger_id').notNull(),
  accountId: text('account_id').notNull(),
  kind: text('kind').notNull(),
  name: text('name').notNull(),
  symbol: text('symbol'),
  logoId: text('logo_id'),
  unit: text('unit').notNull(),
  // The currency it is priced in, which need not be the account's.
  currency: text('currency').notNull(),
  // It is its account, rather than one of several in it.
  solo: integer('solo', { mode: 'boolean' }).notNull().default(false),
  // The listed asset it was picked as; null for one typed in.
  assetId: text('asset_id'),
  // 'manual', or 'auto' when it follows that asset's market price.
  priceSource: text('price_source').notNull().default('manual'),
  // Money put in by itself (migration 116); a null amount for none.
  repeatId: text('repeat_id'),
  repeatMoveId: text('repeat_move_id'),
  repeatAmount: real('repeat_amount'),
  repeatAccountId: text('repeat_account_id'),
  repeatPattern: text('repeat_pattern'),
  repeatInterval: integer('repeat_interval'),
  repeatAnchorDay: integer('repeat_anchor_day'),
  repeatStartDate: text('repeat_start_date'),
  // Interest it earns by itself (migration 117); null `interest_every` for none.
  interestEvery: text('interest_every'),
  interestEffective: integer('interest_effective', { mode: 'boolean' }).notNull().default(false),
  interestTax: real('interest_tax'),
  interestPaidOut: integer('interest_paid_out', { mode: 'boolean' }).notNull().default(false),
  interestStartDate: text('interest_start_date'),
  interestMaturesOn: text('interest_matures_on'),
  interestRenews: integer('interest_renews', { mode: 'boolean' }).notNull().default(false),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
});
export type InvestmentHoldingRow = typeof investmentHoldingsTable.$inferSelect;

export const investmentEntriesTable = sqliteTable('investment_entries', {
  id: text('id').primaryKey(),
  holdingId: text('holding_id').notNull(),
  type: text('type').notNull(),
  date: text('date').notNull(),
  quantity: real('quantity').notNull().default(0),
  price: real('price').notNull(),
  fee: real('fee').notNull().default(0),
  // Signed change to the account's cash, in the account's currency; null when
  // the money is not tracked.
  cashAmount: real('cash_amount'),
  // The transfer that funded a buy, or paid out a sale.
  transactionId: text('transaction_id'),
  // Shared by the lines one move wrote.
  moveId: text('move_id'),
  // On a move: what the units had paid out by then, which goes with them.
  moveIncome: real('move_income'),
  // 'manual', or the price feed that wrote it.
  source: text('source').notNull().default('manual'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
});
export type InvestmentEntryRow = typeof investmentEntriesTable.$inferSelect;

// What followed assets were worth each day (migration 115). Downloaded, never synced.
export const marketPricesTable = sqliteTable(
  'market_prices',
  {
    assetId: text('asset_id').notNull(),
    day: text('day').notNull(),
    price: real('price').notNull(),
    currency: text('currency').notNull(),
    asOf: text('as_of').notNull(),
  },
  (table) => [primaryKey({ columns: [table.assetId, table.day] })],
);
