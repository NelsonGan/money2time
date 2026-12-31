import type { RecurringCalendarDesign } from '~/constants/recurringCalendarDesigns';
import type { AlbumCategoryKey } from '~/features/albums/lib/groupPlan';
import type { InterestTerms } from '~/features/investments/lib/interest';

export type DisplayMode = 'money' | 'time';
export type ThemeMode = 'system' | 'light' | 'dark';
export type ThemeColor =
  | 'sage'
  | 'ocean'
  | 'terracotta'
  | 'slate'
  | 'amber'
  | 'indigo'
  | 'emerald'
  | 'rosewood';
export type WageType = 'hourly' | 'monthly' | 'yearly';
/**
 * The month cycle: the day of the month (1..28) a financial "month" starts on
 * by default, plus the months the user pinned to a different day. See
 * `utils/financialMonth` for the arithmetic and `MonthCycleScreen` for the UI.
 */
export interface MonthCycle {
  /** Day (1..28) every month starts on unless it is overridden. */
  defaultDay: number;
  /** `YYYY-MM` -> start day, for the months the user customized. */
  overrides: Readonly<Record<string, number>>;
}
/**
 * What every month-bucketing helper takes. A bare number is the plain "same day
 * every month" cycle, which is what their own defaults and the tests use.
 */
export type MonthCycleInput = number | MonthCycle;
/**
 * Which artwork the app's own chrome draws: the soft-clay illustrations in
 * `assets/clay-icons/` (default), or the flat Lucide line icons that preceded
 * them. Category icons, insight-type art and mascots are unaffected.
 */
export type IconStyle = 'clay' | 'flat';
/**
 * Home-screen icon variant. The artwork, the OS-facing alternate-icon names and
 * the picker order all live in `~/constants/appIcons`; the union is here so the
 * DB layer can validate a row without pulling the artwork in.
 */
export type AppIconId =
  | 'classic'
  | 'purse'
  | 'party'
  | 'love'
  | 'nice'
  | 'detective'
  | 'chill'
  | 'sleepy'
  | 'piggy'
  | 'cards';
export type BackupTarget = 'local' | 'icloud' | 'googleDrive';
export type ExchangeRateSource = 'api' | 'manual';

export interface ExchangeRate {
  id: string;
  baseCurrency: string;
  quoteCurrency: string;
  /** 1 base = `rate` quote. */
  rate: number;
  /** Date the rate is valid for (YYYY-MM-DD), as reported by the source. */
  asOfDate: string;
  source: ExchangeRateSource;
  updatedAt: string;
}

/**
 * In-memory snapshot of cached exchange rates, all expressed relative to a
 * single canonical `base` currency. Held by AppContext so conversions stay
 * synchronous and usable inside memos.
 */
export interface RateTable {
  base: string;
  /** quoteCurrency -> rate (1 base = rate quote). Always includes base -> 1. */
  rates: Record<string, number>;
  /** Most recent `asOfDate` across the cached rates, or null when empty. */
  asOfDate: string | null;
}

export interface RateRefreshResult {
  ok: boolean;
  asOfDate: string | null;
  error: string | null;
}

/** 0 = Sunday, matching `Date.getDay()` and `settings.weekStartsOn`. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/**
 * Auto-start schedule for the live-earnings Live Activity: a Pro feature that
 * raises the card at the start of a shift without anything being tapped.
 *
 * `Activity.request()` is foreground-only, so the app itself still cannot do
 * that; what does is an APNs push-to-start sent by the live-earnings Worker
 * (iOS 17.2+). Below that, the same schedule falls back to a local reminder
 * the user taps. `features/widgets/lib/syncLiveEarningsAutoStart.ts` decides
 * which, and arms exactly one.
 */
export interface LiveEarningsSchedule {
  enabled: boolean;
  /** Weekdays the shift starts on, ascending and deduplicated. */
  days: Weekday[];
  /** Local time of day. */
  hour: number;
  minute: number;
  /**
   * Length of a session started by hand, stored as fractional hours at
   * one-minute precision. Clamped to the iOS one-minute..eight-hour window.
   * Persisted so the screen reopens on the length last used.
   */
  hours: number;
  /**
   * Length of a *scheduled* shift, in fractional hours at minute precision,
   * within the same one-minute..eight-hour window.
   *
   * Deliberately its own field rather than sharing `hours`: an ad-hoc start
   * ("two hours of overtime this Saturday") and a recurring shift ("I work
   * nine to five") are different facts, and one control driving both meant
   * picking a short manual session silently rewrote every scheduled day.
   */
  shiftHours: number;
}

/** When a card bill reminder can fire, in days before the due date (0: on it). */
export type BillDueDaysBefore = 7 | 3 | 1 | 0;

/** Which days before a bill, and at what time of day (local), to remind about it. */
export interface BillDueSchedule {
  /** Days before the due date, longest first; 0 is the due date itself. */
  daysBefore: BillDueDaysBefore[];
  hour: number;
  minute: number;
}

/** One credit card set apart from the default card bill reminders. */
export interface BillDueCardPref {
  /** False: no reminders for this card. */
  enabled: boolean;
  /** Its own days and time; null follows the default. */
  custom: BillDueSchedule | null;
}

export interface NotificationPreferences {
  dailyCheckin: {
    enabled: boolean;
    hour: number;
    minute: number;
  };
  recurringAlert: {
    enabled: boolean;
  };
  /**
   * Reminders before a credit card's bill is due, for every card with a due
   * date that still owes something (see `billDueRemindersFor`): one for each
   * of `daysBefore`, at `hour`:`minute` that day, unless the card is set
   * apart in `cards`. The phone's own, like the rest of these settings.
   */
  billDue: BillDueSchedule & {
    enabled: boolean;
    /** Cards set apart from the default, by account id; a card not here follows it. */
    cards: Record<string, BillDueCardPref>;
  };
  /**
   * Push notifications from the user's groups (shared albums): someone else
   * added a bill they are on, or recorded a payment they made or got. Sent
   * by the notifications Worker to the phones signed in to the account.
   */
  groupActivity: {
    enabled: boolean;
  };
  /**
   * Recap of the week that just closed. Fires on the first day of the week
   * (`settings.weekStartsOn`), so the period it reports on is always complete;
   * only the time of day is configurable here.
   */
  weeklyReview: {
    enabled: boolean;
    hour: number;
    minute: number;
  };
  /**
   * The same, one zoom out: fires on the first day of the financial month
   * (`settings.firstDayOfMonth`) for the month that just closed.
   */
  monthlyReview: {
    enabled: boolean;
    hour: number;
    minute: number;
  };
  /**
   * Auto-start schedule for the live-earnings Live Activity: the card comes
   * up on the chosen weekdays at the chosen time, with nothing tapped.
   *
   * It still lives here, alongside the notification preferences, because the
   * fallback for a device that cannot be pushed to (iOS below 17.2) IS a
   * notification on exactly this schedule - and because moving it now would
   * strand the blob every install has already written. What owns its lifecycle
   * is `syncLiveEarningsAutoStart`, not `syncScheduledNotifications`.
   */
  liveEarningsStart: LiveEarningsSchedule;
}

export interface ProcessedRecurringRule {
  name: string;
  type: string;
  amount: number;
  currency: string;
}

export type AccountType = 'debit' | 'credit' | 'goal' | 'loan' | 'investment';

/**
 * How a loan's interest is worked out, and so what an early or extra
 * repayment is worth.
 *
 * - `flat`: interest is computed once, on the whole amount borrowed, for the
 *   whole term, and added to the debt up front (Malaysian hire purchase, most
 *   personal loans). What is owed falls by exactly what is paid, so paying
 *   ahead clears the debt sooner but saves no interest.
 * - `reducing`: interest is charged each rest period on what is still owed
 *   (Malaysian house loans, and mortgages generally). Every ringgit of
 *   principal repaid early stops accruing interest for the rest of the term,
 *   so overpaying genuinely costs less.
 *
 * Null on a loan that predates the column, which reads as `flat`: that is the
 * only model the app modelled before, so an upgraded loan keeps its numbers.
 */
export type LoanInterestModel = 'flat' | 'reducing';

/**
 * A change to the rate a loan is charged at, effective from a day. A variable
 * (reducing balance) loan collects one of these each time its owner records a
 * new rate that applies from today rather than rewriting the loan's history.
 */
export interface LoanRateChange {
  /** First day (YYYY-MM-DD) the rate applies from. */
  from: string;
  /** Annual rate on the reducing balance, as a percentage. */
  annualRatePercent: number;
}
export type TransactionType = 'expense' | 'income' | 'transfer' | 'balance_adjustment';
export type RecurringTransactionType = Exclude<TransactionType, 'balance_adjustment'>;
export type RecurrencePattern = 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly';
export type CategoryType = 'expense' | 'income';
export type TransactionSentiment = 'happy' | 'neutral' | 'sad';

export interface WageConfig {
  wageType: WageType;
  wageAmount: number;
  hoursWorkedPerWeek: number;
  workdaysPerWeek: number;
  commuteMinutesPerWorkday: number;
}

export interface MonthlyWageSettings {
  id: string;
  month: string; // YYYY-MM
  wageType: WageType;
  wageAmount: number;
  hoursWorkedPerWeek: number;
  workdaysPerWeek: number;
  commuteMinutesPerWorkday: number;
  baseHourlyRate: number;
  trueHourlyRate: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

/**
 * Day index used by `Date.getDay()` — 0 = Sunday, 1 = Monday, …, 6 = Saturday.
 * We only expose Sunday or Monday in the UI today; other values are reserved.
 */
export type WeekStartsOn = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface UserSettings {
  id: string;
  appUserId: string;
  locale: string;
  currencyCode: string;
  currencySymbol: string;
  displayMode: DisplayMode;
  /** Render time equivalents as configured working days instead of total hours. */
  workdayDisplayEnabled: boolean;
  /** Number of working hours represented by one displayed working day. */
  workingHoursPerDay: number;
  hapticsEnabled: boolean;
  /** Settings > Display > Locations. Off by default; device-local. */
  transactionLocationsEnabled: boolean;
  /** With Locations on, a new expense starts tagged with where you are. */
  transactionLocationAutoTag: boolean;
  themeMode: ThemeMode;
  themeColor: ThemeColor;
  /** Clay illustrations (default) or the flat line icons, for the app's chrome. */
  iconStyle: IconStyle;
  /** Home-screen icon variant the user picked (Pro-only beyond 'classic'). */
  appIcon: AppIconId;
  /** Persisted country filter for the account-logo picker (country slug), or null. */
  accountLogoCountry: string | null;
  subscriptionLogoCountry: string | null;
  /** User-chosen display name, or null when unset. */
  profileName: string | null;
  /** Relative path of the user's avatar within the user-assets store, or null. */
  profileAvatarUri: string | null;
  onboardingCompleted: boolean;
  weekStartsOn: WeekStartsOn;
  /**
   * Day of the month (1..28) that a financial "month" starts on by default.
   * Defaults to 1 (plain calendar months). When higher, Insights, Budgets, the
   * Calendar tab and monthly wages group by the shifted period, labelled by the
   * month it starts in (see `utils/financialMonth`).
   *
   * Read this only where the scalar default is genuinely what is wanted (the
   * monthly-review notification trigger and its copy). Everything that buckets
   * or ranges by month reads `monthCycleOf(settings)`, which also honours the
   * per-month exceptions below.
   */
  firstDayOfMonth: number;
  /**
   * Per-month exceptions to `firstDayOfMonth`, as raw JSON keyed `YYYY-MM`.
   * Stored form only: read it through `monthCycleOf(settings)`, which parses it
   * together with the default day into the `MonthCycle` every month-bucketing
   * helper takes.
   */
  firstDayOverridesJson: string | null;
  /** When true (Pro-only), the app requires biometric/device auth to open. */
  biometricLockEnabled: boolean;
  /**
   * Grace period in seconds before the app re-locks after going to the
   * background. `0` means lock immediately. Only relevant when
   * `biometricLockEnabled` is true.
   */
  biometricLockDelaySeconds: number;
  autoBackupEnabled: boolean;
  autoBackupTarget: BackupTarget;
  lastAutoBackupAt: string | null;
  lastAutoBackupError: string | null;
  /** When true, exchange rates auto-refresh once per day. */
  autoFxRefreshEnabled: boolean;
  /** ISO timestamp of the last successful FX rate refresh, or null. */
  lastRateFetchAt: string | null;
  lastRateFetchError: string | null;
  /** JSON array of currency codes the user has added on the Multi currency page. */
  fxCurrenciesJson: string | null;
  /**
   * ISO timestamp of the user's first app open. Set to `now` on a fresh install;
   * for upgrading users it is backfilled to their earliest transaction date
   * (floored at 2026-03-01) on first load. Null only until that backfill runs.
   */
  firstAppOpen: string | null;
  /**
   * Relative path (within the user-assets store) of the user's own payment QR
   * image (PayNow / PromptPay / UPI / PayPal.me / etc.), or null when unset.
   * Resolve to a file uri with `getPaymentQrUri`. Shared onto split-bill
   * payback receipts so friends can pay the user back directly.
   */
  paymentQrUri: string | null;
  /**
   * Account new split-bill payback rows default to (the "paid to" account on
   * the Settle Up screen). Null until the user picks one; consumers fall back
   * to the first account so the effective default is never empty.
   */
  defaultPaybackAccountId: string | null;
  /** Whether a reimbursable expense still counts as spending. */
  reimbursementsCountAsExpense: boolean;
  /** Whether transaction rows show their account (name and logo). */
  showTransactionAccount: boolean;
  /** Whether transaction rows show the time they happened, when they have one. Off by default. */
  showTransactionTime: boolean;
  /** Whether rows in a shared ledger name whose entry it is (the photo on the icon stays). */
  showTransactionPerson: boolean;
  /** Whether transaction rows show their longer note (`details`). Off by default. */
  showTransactionDetails: boolean;
  /** The Accounts page lists investments too, besides their own tab. Off by default. */
  showInvestmentsInAccounts: boolean;
  /** Investments count in Net Assets, those left out of totals one by one aside. Off by default. */
  includeInvestmentsInTotals: boolean;
  /** The currency the totals on Accounts and Investments show in; null for the main one (`useTotalsCurrency`). */
  totalsCurrency: string | null;
  /** Whether account pickers show each account's balance under its name. */
  showAccountPickerBalances: boolean;
  /** The assets pages' eye, on its second step: every amount is masked (`amountMaskOf`). */
  hideAccountBalances: boolean;
  /** The same eye on its first step: only the figures at the top of the page are masked. */
  hideNetAssets: boolean;
  /**
   * Whether entries a recurring rule made (`isRecurringRunTransaction`) get a
   * tinted background in the transaction lists. Off by default.
   */
  highlightRecurringTransactions: boolean;
  /** The look of the Recurring page's calendar, picked in Recurring settings. */
  recurringCalendarDesign: RecurringCalendarDesign;
  /** The bottom bar's tabs as stored. Null means the default set; read with parseNavTabs. */
  navTabsJson: string | null;
  /** The order of the Money tab's pages as stored. Null means the usual one; read with parseMoneyPages. */
  moneyPagesJson: string | null;
  /** The Money tab opens on the page it was left on, not the first one. Off by default. */
  stayOnMoneyPage: boolean;
  /** How the Items page is sorted. Null until the user picks; read with itemsSortOf. */
  itemsSort: ItemsSort | null;
  /** How the home screen widgets look and what they show, as stored. Null means the usual; read with widgetPrefsOf. */
  widgetPrefsJson: string | null;
  /** Saved offline split-bill friend presets as stored JSON. Null means none. */
  splitPresetsJson?: string | null;
  /**
   * The ledger open on this phone ('default' when none is chosen). The
   * settings the open ledger owns (currency, default payback account) are
   * already its own here: see `settingsRepository.get`.
   */
  activeLedgerId: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface QuickEntryPrefs {
  /** Override which user category to use for each keyword bucket. */
  categoryMap: Partial<Record<string, string>>;
  /** Fallback category id used when no keyword/history match. */
  defaultExpenseCategoryId: string | null;
  defaultIncomeCategoryId: string | null;
  /**
   * Account to use as the default for new quick-entry transactions (both
   * voice and text). Falls back to the user's last-used / first account
   * when null.
   */
  defaultAccountId: string | null;
  /**
   * Currency new quick-entry transactions are recorded in. When null, falls
   * back to the entry account's own currency. Lets the user enter a foreign
   * currency (e.g. spend EUR from an MYR account) and have it persist.
   */
  defaultCurrency: string | null;
  /** When true, voice entries are saved immediately without a confirmation sheet. */
  voiceSkipConfirmation: boolean;
  /** Total lifetime number of voice sessions the user has started. Free-tier limit. */
  voiceUsageCount: number;
  /**
   * Total lifetime number of transactions logged by the iOS auto-log App Intent.
   * Free-tier limit. Lives here rather than in its own prefs blob so it needs no
   * DB migration, alongside `voiceUsageCount` which is metered the same way.
   */
  autoLogUsageCount: number;
  /**
   * When true, the full transaction editor stays open after Save in create
   * mode: the transaction is created, note/amount reset, and focus returns to
   * the amount numpad so multiple transactions can be added back-to-back.
   */
  bulkCreateEnabled: boolean;
  /**
   * When true, tapping the + button opens the add-options sheet (Quick / Full /
   * Scan / Voice). When false, the + button runs `addPrimaryAction` on tap and
   * `addSecondaryAction` on hold.
   */
  addUseActionSheet: boolean;
  /** Action for a tap on the + button when the options sheet is disabled. */
  addPrimaryAction: AddButtonAction;
  /** Action for a press-and-hold on the + button when the sheet is disabled. */
  addSecondaryAction: AddButtonAction | 'none';
  /**
   * Entry flow the New Transaction intent opens. Shares `AddButtonAction` with
   * the + button so both are configured through the same AddActionSheet. Named
   * for Back Tap because that was its only trigger at the time; any shortcut or
   * automation can run the intent. iOS-only; ignored elsewhere.
   */
  backTapAction: AddButtonAction;
  /**
   * When true, the Log Card Payment intent's Category picker offers
   * subcategories as well as roots. Off by default: Shortcuts renders the
   * picker as one flat list with no hierarchy, so subcategories bury the roots
   * most taps actually want. iOS-only; ignored elsewhere.
   */
  autoLogIncludeSubcategories: boolean;
  /**
   * When true, a receipt scanned to log a transaction or to split a bill keeps
   * its image attached. Off by default: the scan still reads the amount and
   * merchant, but the photo is discarded rather than stored.
   */
  saveScannedReceipts: boolean;
  /**
   * When true, the Log Screenshot automation keeps the captured screenshot as
   * the transaction's receipt image. Off by default: the screenshot is read for
   * its amount and merchant, then discarded. iOS-only; ignored elsewhere.
   */
  autoLogSaveScreenshot: boolean;
  /**
   * When true (the default), an auto-logged card payment with no category
   * preset in its automation is categorized from the merchant name, using the
   * same keyword → category mapping as quick entry (`categoryMap`). The intent
   * then skips the on-pay category prompt entirely. Turn off to fall back to
   * the automation's own "Ask Each Time" prompt. iOS-only; ignored elsewhere.
   */
  autoLogAutoCategorize: boolean;
}

/**
 * An action the + button can trigger (tap or hold).
 * - `quick`: compact quick-add sheet
 * - `full`: full transaction editor
 * - `scan`: scan a receipt
 * - `voice`: voice quick-add
 * - `split`: open a new expense straight into the split-bill editor
 * - `splitScan`: scan a receipt straight into the Split-by-Item editor
 */
export const ADD_BUTTON_ACTIONS = ['quick', 'full', 'scan', 'voice', 'split', 'splitScan'] as const;
export type AddButtonAction = (typeof ADD_BUTTON_ACTIONS)[number];

export const DEFAULT_QUICK_ENTRY_PREFS: QuickEntryPrefs = {
  categoryMap: {},
  defaultExpenseCategoryId: null,
  defaultIncomeCategoryId: null,
  defaultAccountId: null,
  defaultCurrency: null,
  voiceSkipConfirmation: false,
  voiceUsageCount: 0,
  autoLogUsageCount: 0,
  bulkCreateEnabled: false,
  addUseActionSheet: true,
  addPrimaryAction: 'quick',
  addSecondaryAction: 'none',
  backTapAction: 'quick',
  autoLogIncludeSubcategories: false,
  saveScannedReceipts: false,
  autoLogSaveScreenshot: false,
  autoLogAutoCategorize: true,
};

export interface Account {
  id: string;
  name: string;
  /**
   * A short line the user writes under the name, such as whose account it is
   * in a ledger shared by two. Null or absent = none.
   */
  note?: string | null;
  sortOrder?: number;
  type: AccountType;
  accountGroup: string | null;
  /** Bundled bank/institution logo id (`<countrySlug>/<brandSlug>`), or null. */
  logoId?: string | null;
  /**
   * Artwork behind the account's card: a bundled template id
   * (`<genre>/<name>`) or a `custom:card-designs/…` upload. Null or unknown
   * renders the plain colour card. Resolve with `resolveCardDesign`.
   */
  cardDesign?: string | null;
  creditStatementDay: number | null;
  /**
   * Day of the month a credit card's bill is due. When
   * `creditDueDaysAfterStatement` is set it is only that rule's day for
   * readers that predate it (older app versions, backups, Web Dashboard pages).
   */
  creditDueDay: number | null;
  /**
   * Days after each statement date the bill is due, for cards whose bank
   * counts the grace period in days. Null (the default) means the bill is due
   * on `creditDueDay` each month. Read through `getCreditCycleDates`.
   */
  creditDueDaysAfterStatement?: number | null;
  currency: string;
  startingBalance: number;
  includeInTotals: boolean;
  /** Savings-goal target amount in the account currency; > 0 when type is 'goal', else null. */
  goalTargetAmount?: number | null;
  /** Optional goal deadline (YYYY-MM-DD); must be in the future when set. */
  goalTargetDate?: string | null;
  /** Goal display emoji; display sites fall back to 🎯 when null. */
  goalEmoji?: string | null;
  /**
   * Optional cover photo, stored as a path relative to the user-assets root
   * (e.g. `goal-covers/9f3c.jpg`). Resolve it with `getGoalCoverUri` rather
   * than handing the raw value to an <Image>. Null = no photo, which every
   * goal surface still has to render.
   */
  goalCoverUri?: string | null;
  /** High-water achievement stamp (ISO); set once when balance first reaches the target. */
  goalAchievedAt?: string | null;
  /** Null = active goal. Set to hide the goal from the rail and pickers. */
  goalArchivedAt?: string | null;
  /**
   * How this loan's interest is worked out. Null on a loan saved before the
   * column and on every non-loan account; read through `loanInterestModelOf`
   * rather than compared directly, so the null default lives in one place.
   */
  loanInterestModel?: LoanInterestModel | null;
  /** Amount originally borrowed, in the account currency; > 0 when type is 'loan', else null. */
  loanOriginalPrincipal?: number | null;
  /** Contractual monthly repayment in the account currency; > 0 when type is 'loan'. */
  loanMonthlyPayment?: number | null;
  /** Day of month (1-28) the repayment is due. */
  loanPaymentDay?: number | null;
  /** Effective annual interest rate as a percentage (e.g. 4.5). Null when interest-free. */
  loanInterestRate?: number | null;
  /** Contract length in months; the monthly instalment is derived from it. */
  loanTermMonths?: number | null;
  /** What the loan costs in total, when the agreement states it. */
  loanTotalRepayable?: number | null;
  /** Contract start date (YYYY-MM-DD). */
  loanStartDate?: string | null;
  /**
   * The day (YYYY-MM-DD) `startingBalance` describes, from which interest is
   * walked forward. Null on a loan saved before the column, which anchors on
   * the day it was created; read through `loanLedgerAnchor`.
   */
  loanLedgerAnchorDate?: string | null;
  /**
   * Rate changes recorded over the loan's life, oldest first. Empty or null
   * means the contract rate applied throughout; read through `loanRateChangesOf`.
   */
  loanRateChanges?: LoanRateChange[] | null;
  /** Gate for the one-shot payoff celebration; cleared if the loan is drawn down again. */
  loanPaidOffAt?: string | null;
  /** Null = active loan. Set to hide the loan from the stack and pickers. */
  loanArchivedAt?: string | null;
  /**
   * Whether a repayment into this loan is counted as spending. Null on a loan
   * created before the setting existed, which reads as **off** — its recurring
   * rule predates the column and is not counted either, and the two must agree.
   */
  loanCountAsExpense?: boolean | null;
  /** The category a counted repayment is filed under. */
  loanPaymentCategoryId?: string | null;
  /**
   * Null = live. Set when an everyday (debit or credit) account is archived:
   * it leaves the accounts stack and the account pickers, and keeps its
   * transactions and balance. Loans and goals use `loanArchivedAt` and
   * `goalArchivedAt`; ask `isAccountArchived` rather than reading any of the
   * three directly.
   */
  archivedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

/** What a holding is, in the order the pickers show them. */
export const INVESTMENT_KINDS = [
  'stock',
  'etf',
  'savings',
  'crypto',
  'metal',
  'fund',
  'retirement',
  'bond',
  'property',
  'other',
] as const;
export type InvestmentKind = (typeof INVESTMENT_KINDS)[number];

/**
 * What one unit of a holding is. `value` is for things with no unit to count
 * (a robo-advisor, a house): the user keeps what it is worth instead. See
 * `holdingPosition`.
 */
export const INVESTMENT_UNITS = ['share', 'coin', 'gram', 'ounce', 'unit', 'value'] as const;
export type InvestmentUnit = (typeof INVESTMENT_UNITS)[number];

export const PRICE_SOURCES = ['manual', 'auto'] as const;
type PriceSource = (typeof PRICE_SOURCES)[number];

/** What one unit of an asset was worth on a day, as the market-data Worker said. */
export interface MarketPrice {
  assetId: string;
  /** Local day, YYYY-MM-DD. */
  day: string;
  price: number;
  currency: string;
  /** When the provider saw it. */
  asOf: string;
}

/** Money put into a holding by itself, such as EPF from a salary (lib/contributions). */
export interface InvestmentContribution {
  /** Names what it adds, on every phone alike, and stays when the investment moves. */
  id: string;
  /** In the holding's currency. */
  amount: number;
  /** The account that pays; null when that is not tracked. */
  moneyAccountId: string | null;
  pattern: Exclude<RecurrencePattern, 'none'>;
  interval: number;
  /** The day of the month it returns to after a shorter one, as a recurring rule's. */
  anchorDay: number | null;
  /** Local day of the first, YYYY-MM-DD. The rest follow from it (`dueContributions`). */
  startDate: string;
}

/** One thing an investment account owns. Its units and worth come from its entries. */
export interface InvestmentHolding {
  id: string;
  accountId: string;
  kind: InvestmentKind;
  name: string;
  /** Ticker or coin symbol, as an exchange or a price feed knows it. */
  symbol: string | null;
  /** A bundled asset logo, an account logo, or a `custom:account-logos/…` upload. */
  logoId: string | null;
  unit: InvestmentUnit;
  /** The currency it is priced in, which need not be the account's. */
  currency: string;
  /** It is its account, rather than one of several in it: see `soloHoldingOf`. */
  solo: boolean;
  /** The listed asset it was picked as (constants/investmentAssets); null for one typed in. */
  assetId: string | null;
  /** Whether its price is typed or follows the asset's on the market (lib/autoPrice). */
  priceSource: PriceSource;
  /** Only something tracked by its worth has one. */
  contribution?: InvestmentContribution | null;
  /** How it earns interest by itself; null when it does not. Only something tracked by its worth does. */
  interest?: InterestTerms | null;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

/**
 * What a line of a holding's history can be:
 * - `buy` and `sell` move units for money (`quantity` at `price` each);
 * - `price` is what a unit was worth that day;
 * - `dividend` is money it paid out (interest and rent too): `price` is all of
 *   it, and the income entry it made is `transactionId`. `quantity` is 0, or the
 *   same amount when it stayed in something tracked by its worth;
 * - `split` turns every `price` units into `quantity` (10 for 1: 10 and 1);
 * - `move` takes units to another account, or brings them from one: `quantity`
 *   is below or above zero, and `price` what each had cost;
 * - `rate` is the yearly rate it earns from that day on, in percent, as `price`
 *   (lib/interest). `quantity` is interest earned and not paid yet where it was
 *   moved from, else 0.
 */
export const INVESTMENT_ENTRY_TYPES = [
  'buy',
  'sell',
  'price',
  'dividend',
  'split',
  'move',
  'rate',
] as const;
export type InvestmentEntryType = (typeof INVESTMENT_ENTRY_TYPES)[number];

/** One line of a holding's history. */
export interface InvestmentEntry {
  id: string;
  holdingId: string;
  type: InvestmentEntryType;
  /** Local day, YYYY-MM-DD. */
  date: string;
  /** Units moved, or the amount of money when tracked by worth; see `INVESTMENT_ENTRY_TYPES`. */
  quantity: number;
  /**
   * Per unit, in the holding's currency. Tracked by worth: 1 on a trade, and
   * the whole worth on a price.
   */
  price: number;
  fee: number;
  /** Signed change to the account's cash, in the account's currency; null when the money is not tracked. */
  cashAmount: number | null;
  /** The transfer that brought the money from, or took it to, another account; a dividend's income. */
  transactionId: string | null;
  /** Shared by both lines of a move, and by the price that came along with it. */
  moveId: string | null;
  /** On a move: what the units had paid out by then, which goes with them. */
  moveIncome: number | null;
  /** Who wrote the row: `manual`, or a price feed's own name. */
  source: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

/** Pace of a goal against its target date. Null when no target date is set. */
export type GoalPace = 'onTrack' | 'behind' | 'achieved';

/** Derived progress numbers for one savings goal, in the goal's own currency. */
export interface GoalProgress {
  /** Current balance (may be negative after over-withdrawal). */
  saved: number;
  target: number;
  /** saved / target, clamped at 0 below; may exceed 1 when over-saved. */
  ratio: number;
  /** Pace against the target date; null when no target date is set and not achieved. */
  pace: GoalPace | null;
  /** Monthly-equivalent auto-save contribution rate, or null when no active rule targets the goal. */
  monthlyRate: number | null;
  /** Projected completion (YYYY-MM-DD) at monthlyRate, or null (no rate, or already achieved). */
  projectedDate: string | null;
  /** Amount per month needed to hit the target date, or null (no date, or achieved). */
  requiredMonthly: number | null;
}

/** An account of type 'goal' together with its derived progress. */
export interface GoalWithProgress {
  account: Account;
  progress: GoalProgress;
}

/** Derived progress numbers for one loan, in the loan's own currency. */
export interface LoanProgress {
  /** Amount still owed, floored at 0 (an overpayment reads as fully repaid). */
  remaining: number;
  /** Amount borrowed, as entered. */
  principal: number;
  /** principal - remaining, floored at 0. */
  paid: number;
  /** paid / principal, clamped to [0, 1]. 1 when the principal is unusable. */
  paidRatio: number;
  /**
   * How full the progress bar reads. Counted in instalments once the term is
   * known, because "31 of 108 paid" is what a borrower checks; it falls back
   * to {@link paidRatio} on a loan with no term (an import, say).
   */
  progressRatio: number;
  /** Instalments in the whole contract; null when no term is recorded. */
  instalmentsTotal: number | null;
  /**
   * Instalments the balance says are behind them, as a whole number. Null
   * without both a term and a finite projection. Overpaying moves this faster
   * than the calendar does, which is the honest reading: it is how many
   * instalments' worth of debt is gone, not how many months have passed.
   */
  instalmentsPaid: number | null;
  /**
   * Cash handed over so far: {@link instalmentsPaid} at the contractual
   * instalment. This is the figure a statement shows, interest included, and
   * so the one that pairs with {@link remainingWithInterest}. Null whenever
   * {@link instalmentsPaid} is, or there is no instalment to multiply by.
   */
  paidSoFar: number | null;
  /**
   * What is still to hand over. With the agreement's total this is exact
   * (total less {@link paidSoFar}, so the two pair to the cent); without one it
   * falls back to {@link remainingWithInterest}, then to {@link remaining}.
   */
  leftToPay: number;
  /**
   * What repaying ahead of the contract's schedule has saved, both sides
   * measured from today. Zero on a reducing balance loan running to schedule;
   * null on a flat one, where paying ahead saves no interest at all, and null
   * whenever the contract is too incomplete to work it out.
   */
  interestSaved: number | null;
  /** True once the balance has reached zero, or the payoff stamp is set. */
  isPaidOff: boolean;
  /** Next repayment due date (YYYY-MM-DD), or null when no payment day is set. */
  nextDueDate: string | null;
  /** Whole repayments left at the current amount and rate; null when it never amortizes. */
  paymentsRemaining: number | null;
  /** Projected final payment (YYYY-MM-DD), or null when there is no finite projection. */
  projectedPayoffDate: string | null;
  /** Estimated interest still to pay; null without a rate or a finite projection. */
  estimatedInterestRemaining: number | null;
  /**
   * Everything still to hand over: `remaining` plus `estimatedInterestRemaining`.
   * Null whenever that estimate is, where `remaining` is already the full figure.
   */
  remainingWithInterest: number | null;
  /** False when the repayment is smaller than one month's interest (the balance grows). */
  paymentCoversInterest: boolean;
}

export interface AccountGroup {
  id: string;
  name: string;
  sortOrder?: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface Category {
  id: string;
  name: string;
  sortOrder?: number;
  type: CategoryType;
  parentId: string | null;
  icon: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface Album {
  id: string;
  name: string;
  coverPhotoUri: string | null;
  /**
   * The album's icon, a category icon value (constants/categoryIcons.ts): its
   * line in the category lists and its card show it. Null is none.
   */
  icon: string | null;
  isActive: boolean;
  /** Manual start-date override (YYYY-MM-DD); null falls back to first transaction. */
  startDate: string | null;
  /** Manual end-date override (YYYY-MM-DD); null falls back to last transaction. */
  endDate: string | null;
  /** Real-world location; all null when the album has no place set. */
  latitude: number | null;
  longitude: number | null;
  /** GeoNames id of the resolved place, kept so it can be re-resolved later. */
  placeId: string | null;
  /** Display place name, e.g. "Tokyo". */
  placeName: string | null;
  /** admin1 region, e.g. "Tokyo" / "California"; nullable. */
  placeAdmin: string | null;
  /** ISO 3166-1 alpha-2 country code, e.g. "JP". */
  countryCode: string | null;
  /** Archived: out of the Albums page's list, still a line in the category lists. */
  archivedAt: string | null;
  /**
   * A shared album the user is no longer in (left, taken out, ended, signed
   * out): kept as it was, archived and read-only, until they are back in it.
   */
  shareEndedAt: string | null;
  /** Offline people this album is split with (not shared); empty when none. */
  splitWith?: AlbumPerson[];
  /**
   * A shared album's own exchange rates, over the app's: 1 `base` = `rates[c]`
   * of each currency (features/albums/lib/albumRates.ts). Null when none.
   */
  fxRates?: AlbumRates | null;
  sortOrder?: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

/** Exchange rates an album keeps over the app's (`Album.fxRates`). */
export interface AlbumRates {
  /** The main currency they convert into. */
  base: string;
  /** 1 base = rate of each currency. */
  rates: Record<string, number>;
}

/** A friend added to an offline (non-shared) album for bill splitting. */
export interface AlbumPerson {
  id: string;
  name: string;
}

/** A saved offline split-bill friend group preset. */
export interface SplitPreset {
  id: string;
  name: string;
  members: string[];
}

/** A person of a shared album's group. */
export interface AlbumMember {
  id: string;
  /** The group's id, which is the album's id. */
  groupId: string;
  name: string;
  /** The Cloud Sync account of someone who joined; null is a placeholder. */
  userId: string | null;
  /** Their own spending (bills only they are on) is theirs alone to see (`privateSpending`). */
  hidesOwnSpending?: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

/** One member's share of a group's bill. */
export interface AlbumShare {
  memberId: string;
  amount: number;
}

/** A bill of a shared album's group, as every phone in it sees it. */
export interface AlbumExpense {
  /** Also the id of each phone's own entry for it. */
  id: string;
  groupId: string;
  date: string;
  note: string | null;
  amount: number;
  currency: string;
  /** Its album category, the same for everyone (`ALBUM_CATEGORIES`). */
  category: AlbumCategoryKey;
  /** The member who paid. */
  paidBy: string;
  shares: AlbumShare[];
  /** The Cloud Sync account that last wrote it. */
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

/** A payment from one member of a group to another, for one bill. */
export interface AlbumSettlement {
  id: string;
  groupId: string;
  expenseId: string | null;
  fromMember: string;
  toMember: string;
  amount: number;
  currency: string;
  date: string;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

/** What a shared album's activity entry records. */
export type AlbumActivityKind =
  | 'bill_added'
  | 'bill_edited'
  | 'bill_deleted'
  | 'bill_restored'
  | 'payment_recorded'
  | 'payment_undone'
  | 'member_joined'
  | 'member_left'
  | 'member_renamed'
  | 'simplify_changed'
  | 'cover_changed'
  | 'category_changed';

/** How one of an album's categories looked, before or after a change (null name/icon: a default's own). */
export interface AlbumCategoryLook {
  name: string | null;
  icon: string | null;
}

/** A bill's fields as the activity log keeps them, before or after a change. */
export interface AlbumBillSnapshot {
  note: string | null;
  /** Its album category; none in an entry logged before bills had one. */
  category?: AlbumCategoryKey | null;
  amount: number;
  currency: string;
  date: string;
  paidBy: string;
  shares: AlbumShare[];
}

/** One entry of a shared album's activity log, written with the change it records. */
export interface AlbumActivity {
  id: string;
  groupId: string;
  kind: AlbumActivityKind;
  /** The member who made the change. */
  actorMemberId: string | null;
  /** The bill it is about. */
  expenseId: string | null;
  /** The member it is about (joined, left, renamed). */
  memberId: string | null;
  /** A bill's fields before and after (added: no before; deleted: no after). */
  bill: { before: AlbumBillSnapshot | null; after: AlbumBillSnapshot | null } | null;
  rename: { before: string; after: string } | null;
  /** Payments recorded or undone together between two members. */
  payment: {
    from: string;
    to: string;
    currency: string;
    amount: number;
    bills: string[];
    /** Recorded by the app to close an even group (Simplify). */
    even: boolean;
  } | null;
  /** One of the album's categories added (no before), changed, or removed (no after). */
  category: {
    key: AlbumCategoryKey;
    before: AlbumCategoryLook | null;
    after: AlbumCategoryLook | null;
  } | null;
  /** Simplify group debts, as it was switched. */
  simplify: boolean | null;
  /** A join that started the album: the owner's, as they shared it. */
  started: boolean;
  sortOrder: number;
  createdAt: string;
}

/** The location fields of an album, written together as a unit. */
export interface AlbumLocation {
  latitude: number;
  longitude: number;
  placeId: string | null;
  placeName: string;
  placeAdmin: string | null;
  countryCode: string | null;
}

/** An album that has a real-world location (latitude/longitude non-null). */
export type LocatedAlbum = Album & { latitude: number; longitude: number };

export function isLocatedAlbum(album: Album): album is LocatedAlbum {
  return album.latitude != null && album.longitude != null;
}

/** A city row from the offline GeoNames place database. */
export interface City {
  id: string;
  name: string;
  admin: string | null;
  countryCode: string;
  countryName: string;
  latitude: number;
  longitude: number;
  population: number;
}

export interface AlbumStats {
  /** Sum of expense transactions in the album, in the reporting currency. */
  totalSpent: number;
  transactionCount: number;
  /** Effective start date (manual override, else first transaction), or null. */
  startDate: string | null;
  /** Effective end date (manual override, else last transaction), or null. */
  endDate: string | null;
}

/**
 * A tracked possession whose effective daily cost (price ÷ days owned) shrinks
 * the longer it is kept. Standalone — items never create transactions.
 */
/** Newest purchase first, or the order the items were dragged into. */
export type ItemsSort = 'date' | 'custom';

export interface Item {
  id: string;
  name: string;
  /** Item-icon library id or a `custom:` uploaded-image id; null = package fallback. */
  iconId: string | null;
  /** What was paid for it, in `currency`. */
  purchasePrice: number;
  currency: string;
  /** Acquisition date (YYYY-MM-DD). */
  purchaseDate: string;
  /** Retire/sell date (YYYY-MM-DD); null = still owned (active). Day-counting stops here. */
  endDate: string | null;
  /** Optional resale value; net cost = purchasePrice − salePrice. */
  salePrice: number | null;
  note: string | null;
  sortOrder?: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface ItemStats {
  /** Whether the item is still being counted (no end date). */
  isActive: boolean;
  /** Whole days owned (clamped to ≥ 1). For inactive items this freezes at the end date. */
  daysOwned: number;
  /** purchasePrice − (salePrice ?? 0). What it has cost net of any resale. */
  netCost: number;
  /** netCost ÷ daysOwned, in the item's currency. */
  dailyCost: number;
  /** Work-time per day implied by dailyCost, in hours; null when no wage is set. */
  dailyWorkHours: number | null;
}

export interface ItemWithStats extends Item, ItemStats {}

/** One category's share of a budget template's total. */
export interface BudgetTemplateAllocation {
  id: string;
  /** Root (top-level) expense category id. */
  categoryId: string;
  amount: number;
  sortOrder: number;
}

/** How often a budget repeats. */
export type BudgetPeriod = 'week' | 'month' | 'year';

/**
 * A reusable budget definition for one period length: a total amount fully
 * allocated across root expense categories. Each week's, month's or year's
 * budget is a frozen copy of a template taken at creation time — editing a
 * template never rewrites created budgets.
 */
export interface BudgetTemplate {
  id: string;
  name: string;
  /** Optional emoji shown next to the template name. */
  emoji: string | null;
  /** How often a budget made from this template repeats. */
  period: BudgetPeriod;
  /**
   * The currency the amounts are in. Null = the ledger's main currency (read
   * it through `budgetCurrencyOf`).
   */
  currency: string | null;
  totalAmount: number;
  /** Exactly one live template of each period is the default while that period has any. */
  isDefault: boolean;
  /** Whether spend in categories without a budget line counts toward the total. */
  countUnbudgeted: boolean;
  sortOrder: number;
  allocations: BudgetTemplateAllocation[];
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

/** One category line of a period's frozen budget. */
export interface PeriodBudgetLine {
  id: string;
  categoryId: string;
  amount: number;
  sortOrder: number;
}

/** A single week's, month's or year's budget — a frozen copy of a template at creation time. */
export interface PeriodBudget {
  id: string;
  period: BudgetPeriod;
  /**
   * The period's key: 'YYYY-MM-DD' (its first day) for a week, 'YYYY-MM' for a
   * (financial) month, 'YYYY' for a calendar year.
   */
  periodKey: string;
  /** Provenance only; the template may have been renamed or deleted since. */
  templateId: string | null;
  templateName: string | null;
  templateEmoji: string | null;
  totalAmount: number;
  /** Frozen from the template: whether unbudgeted spend counts toward the total. */
  countUnbudgeted: boolean;
  /** Frozen from the template. Null = the ledger's main currency. */
  currency: string | null;
  /**
   * 1 unit of `currency` in the main currency, frozen when the budget was made
   * (or its currency changed). Spending in other currencies is valued through
   * it. Null for a main-currency budget, or when no rate was known then.
   */
  fxRate: number | null;
  lines: PeriodBudgetLine[];
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

/** Depletion of one budget line for a period (subcategory spend rolled up). */
export interface BudgetCategoryProgress {
  categoryId: string;
  budgeted: number;
  spent: number;
  /** budgeted − spent; negative when over. */
  remaining: number;
  /** spent / budgeted; 0 when budgeted is 0. */
  usageRatio: number;
  isOver: boolean;
  /**
   * Optional per-subcategory lines nested under a root line. Child spend is
   * that category's own (no roll-up); the parent still rolls everything up.
   */
  children: BudgetCategoryProgress[];
}

/** Expense spend in a category with no budget line (null = uncategorized). */
export interface UnbudgetedCategorySpend {
  categoryId: string | null;
  spent: number;
}

/** Everything the budget page / widgets need for one period, computed in one pass. */
/** An album's spending in a budget's period: it counts toward the total, never a category's line. */
export interface AlbumBudgetSpend {
  albumId: string;
  spent: number;
}

export interface BudgetSummary {
  totalBudget: number;
  /**
   * Spend counted against the budget: budgeted + albums' + unbudgeted when
   * the budget counts unbudgeted spend, budgeted + albums' otherwise.
   */
  totalSpent: number;
  budgetedSpent: number;
  unbudgetedSpent: number;
  /** Spending in albums, which always counts toward the total. */
  albumSpent: number;
  /** Frozen from the template: whether unbudgetedSpent is part of totalSpent. */
  countUnbudgeted: boolean;
  /** totalBudget − totalSpent; negative when the period is over budget. */
  remaining: number;
  /** max(0, −remaining). */
  exceededBy: number;
  /** totalSpent / totalBudget; 0 when there is no budget total. */
  usageRatio: number;
  categories: BudgetCategoryProgress[];
  unbudgeted: UnbudgetedCategorySpend[];
  /** Each album's spending, biggest first. */
  albums: AlbumBudgetSpend[];
  /**
   * Expenses left out because they are in another currency than the budget's
   * and no exchange rate was known to convert them. 0 for a main-currency budget.
   */
  unconvertedCount: number;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  currency: string;
  /**
   * Frozen reporting-currency snapshot, captured at write time. Null for
   * transfers and legacy rows. `reportingAmount = amount * fxRate`.
   */
  reportingCurrency: string | null;
  reportingAmount: number | null;
  fxRate: number | null;
  /** Credited amount in the to-account's currency for cross-currency transfers. */
  toAmount: number | null;
  /**
   * Frozen value in the owning account's currency, set when `currency` differs
   * from the account currency (e.g. an EUR expense in an MYR account). Null when
   * they match — use `amount` directly for account-currency math.
   */
  accountAmount: number | null;
  date: string;
  accountId: string | null;
  fromAccountId: string | null;
  toAccountId: string | null;
  categoryId: string | null;
  note: string | null;
  /**
   * A longer free-text note, kept apart from `note` (which is the row's
   * title). Searched alongside it. Null when empty.
   */
  details: string | null;
  /** Space-separated, normalized hashtags, e.g. "#work #travel". */
  tags?: string | null;
  /**
   * Relative path (within the user-assets store) of an optional receipt image,
   * e.g. `receipts/9f3c.jpg`. Resolve to a file uri with `getReceiptUri`. Null
   * when no receipt is attached. The first of the entry's receipts.
   */
  receiptUri: string | null;
  /**
   * The entry's receipts after the first (photos or PDFs), in the order added
   * (migration 109). Empty for most entries. Read every receipt with
   * `allReceipts(receiptUri, extraReceiptUris)` (utils/receiptList.ts).
   */
  extraReceiptUris: string[];
  recurrencePattern: RecurrencePattern;
  recurrenceInterval: number;
  recurrenceEndDate: string | null;
  recurrenceParentId: string | null;
  sentiment: TransactionSentiment;
  /** The "to be reimbursed" tick. Only ever set on an expense. */
  reimbursable: boolean;
  /** Set when the money came back; null while the reimbursement is pending. */
  reimbursedAt: string | null;
  /** Account the refund landed in. */
  reimbursementAccountId: string | null;
  /** The income row written for the refund, so unmarking can remove it. */
  reimbursementTransactionId: string | null;
  /**
   * On a refund row, the expense it pays back. This is what
   * `countsTowardSpending` reads to drop a refund out of the totals alongside
   * its expense, so income is never left inflated against expense.
   */
  reimbursementOfId: string | null;
  /**
   * Mutually exclusive reporting choices. Both default to false. Balances
   * and statements always use the underlying transfer (see utils/spending).
   */
  countsAsExpense: boolean;
  countsAsIncome?: boolean;
  /**
   * On a transfer fee's expense row, the transfer it was charged on. The fee
   * is an ordinary expense on the account that paid it, so balances and
   * totals count it without knowing about fees. See `features/transactions/lib/transferFee.ts`.
   */
  feeOfId: string | null;
  /**
   * Where a dragged row sits on its day; a drag never changes `date`. Below
   * `TIE_KEY_MIN` a slot (a time of day the row is shown at), from it up a tie
   * key (an epoch time ordering it among rows at its own time, newest first).
   * Null means the default: by time, then most recently created first. See
   * `utils/transactionSorting.ts`.
   */
  dayOrder: number | null;
  /**
   * The instalment plan (a recurring rule with `instalmentCount`) this row is
   * a payment of, or null. Set by the plan's runner, its early-payment and
   * payoff actions, and turning a saved expense into a plan (which makes it
   * payment 1); the editor never writes it.
   */
  instalmentRuleId: string | null;
  /**
   * Which payment of that plan this is, 1-based. 0 marks the one payment that
   * paid off everything left (`INSTALMENT_PAYOFF_NUMBER`).
   */
  instalmentNumber: number | null;
  /**
   * Shared ledgers: the Cloud Sync account that added the entry. Set once.
   * Null means the ledger's owner, which covers every entry made before the
   * ledger was shared.
   */
  createdBy: string | null;
  /**
   * Shared ledgers: the account the entry belongs to, for per-person spending.
   * Starts as `createdBy` and can be changed. Null means the ledger's owner.
   */
  memberId: string | null;
  /**
   * Shared albums: the group whose bill this entry is the user's side of
   * (the group's expense has this entry's id). Null on every other entry.
   */
  albumGroupId: string | null;
  /**
   * A shared album's category of the bill this entry is the user's side of
   * (or of the bill a payment of theirs was for); kept once the album is no
   * longer shared. Shown in place of the entry's own category.
   */
  albumCategory: AlbumCategoryKey | null;
  /**
   * That category's name and icon when the album added or changed it; null
   * for a default as it is (its name then reads in the user's language).
   */
  albumCategoryName: string | null;
  albumCategoryIcon: string | null;
  /** Where it happened; null when untagged. */
  latitude: number | null;
  longitude: number | null;
  /** The name rows and the map show: a place ("Starbucks") or a street. */
  placeName: string | null;
  /** The address under the name, one line, without the country. */
  placeAddress: string | null;
  /** Apple's place id for a searched place; null for a spot. */
  placeId: string | null;
  /** Apple's PoiCategory ("Cafe") for the place's icon; null if none. */
  placeCategory: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

/** The location fields of a transaction, written and cleared together. */
export interface TransactionLocation {
  latitude: number;
  longitude: number;
  placeName: string;
  placeAddress: string | null;
  placeId: string | null;
  placeCategory: string | null;
}

/** All-null location fields, for clearing a transaction's location. */
export const NO_TRANSACTION_LOCATION = {
  latitude: null,
  longitude: null,
  placeName: null,
  placeAddress: null,
  placeId: null,
  placeCategory: null,
} as const;

export interface TransactionWithRelations extends Transaction {
  /** The live plan's number of payments, for the row's "4/12" pill. */
  instalmentCount?: number | null;
  accountName?: string | null;
  fromAccountName?: string | null;
  toAccountName?: string | null;
  categoryName?: string | null;
  categoryParentId?: string | null;
  categoryParentName?: string | null;
  categoryIcon?: string | null;
  splits?: TransactionSplit[];
  splitsSummary?: TransactionSplitsSummary;
}

export interface TransactionSplit {
  id: string;
  transactionId: string;
  personName: string | null;
  amount: number;
  isSelf: boolean;
  paybackAccountId: string | null;
  paidAt: string | null;
  paidTransactionId: string | null;
  /**
   * Set on a part payment: the id of the share's first row, the one the
   * payment was paid out of. Null on every other row. A share is every row
   * sharing `partOfSplitId ?? id` (`splitShareKey`).
   */
  partOfSplitId: string | null;
  /**
   * This friend paid the bill, so the user owes them the Me row's amount
   * (migration 089). False on every row of a bill the user paid. The row's
   * `paidAt` is then when the user paid them back, and `paybackAccountId`
   * the account it was paid from. See features/transactions/lib/splitPayer.ts.
   */
  isPayer: boolean;
  /**
   * A friend's share of a bill another friend paid. `amount` is what a person
   * owes the user, which is nothing on such a bill, so it stays 0 there and
   * the share lives here. Null on a bill the user paid.
   */
  shareAmount: number | null;
  /**
   * The Cloud Sync account this person is, once they are a real user (a
   * member of a shared group). Null for a name typed on the bill, which is
   * every row today. Balances group a person by this when it is set, else by
   * their name (`debtPartyOf`).
   */
  memberId: string | null;
  /** The member of a shared album's group this share is with, else null. */
  albumMemberId: string | null;
  /**
   * The group settlement a paid row came from or was sent as (a shared
   * album's bill), so one payment is applied once. Null on every other row.
   */
  settlementId: string | null;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface TransactionSplitsSummary {
  /** Shares to settle: the friends who owe, or 1 on a bill a friend paid. */
  count: number;
  paidCount: number;
  unpaidAmount: number;
  totalOwed: number;
  /** A friend paid this bill, so the one share is what the user owes them. */
  youOwe: boolean;
}

/** Where a receipt split's itemized detail originated. */
export type ReceiptSplitSource = 'scan' | 'manual';

/** One person's portion of a single receipt line item. */
export interface ReceiptSplitItemShare {
  id: string;
  itemId: string;
  personName: string;
  isSelf: boolean;
  /** Integer portion weight; equal shares are weight 1 each. */
  weight: number;
}

/** One line item on an itemized receipt split (amount is tax-inclusive). */
export interface ReceiptSplitItem {
  id: string;
  name: string;
  quantity: number;
  lineTotal: number;
  /** A delivery or packing fee rather than something bought. */
  isFee: boolean;
  sortOrder: number;
  shares: ReceiptSplitItemShare[];
}

/**
 * The itemized detail behind a split-by-item transaction. The computed
 * per-person totals live on ordinary `TransactionSplit` bridge rows; this
 * record is the item/assignment source of truth. Item amounts are in
 * `currency` (the parent transaction's currency) and already include any
 * applied tax/service — the receipt total is just their sum.
 */
export interface ReceiptSplit {
  id: string;
  transactionId: string;
  currency: string;
  merchant: string | null;
  receiptDate: string | null;
  source: ReceiptSplitSource;
  receiptImageUri: string | null;
  items: ReceiptSplitItem[];
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

/**
 * Which way a share is owed: `owes_you` on a bill the user paid (the person
 * owes the user), `you_owe` on a bill that person paid (the user owes them).
 */
export type DebtDirection = 'owes_you' | 'you_owe';

/** One split a person owes or has paid, tied back to its parent transaction. */
export interface PersonDebtBill {
  /** The row Mark paid acts on: the friend's own row, or for `you_owe` the payer's. */
  splitId: string;
  direction: DebtDirection;
  transactionId: string;
  /** Parent transaction date (ISO / YYYY-MM-DD). */
  date: string;
  /** The split amount, in the parent transaction's own entered currency. */
  amount: number;
  currency: string;
  /** `amount` converted to the reporting currency (frozen fxRate when available). */
  reportingAmount: number;
  /** Denormalized parent fields for display. */
  note: string | null;
  categoryName: string | null;
  categoryIcon: string | null;
  /** Account the payback lands in (split's own, falling back to the parent's). */
  paybackAccountId: string | null;
  /**
   * Whether the bill was paid from an account. Without one a payback moves no
   * money between accounts, so the Mark paid sheet asks for none.
   */
  billHasAccount?: boolean;
  paidAt: string | null;
  /**
   * The whole share this row belongs to, paid in parts or not (native
   * currency): `shareTotal` is everything the person owed on the bill,
   * `sharePaid` what they have paid back so far.
   */
  shareTotal: number;
  sharePaid: number;
  /** The share this row belongs to (`splitShareKey`): a share paid in parts
   *  has several rows, its payments and at most one still owed. */
  shareKey: string;
}

/**
 * The balance between the user and one person, rolled up across every
 * transaction: what they owe the user, what the user owes them, and the net.
 */
export interface PersonDebt {
  /** Grouping key: trimmed + case-folded name, or the unnamed sentinel. */
  key: string;
  /** Display name (from the most recent bill), or null when the split was unnamed. */
  name: string | null;
  /** Their Cloud Sync account once people can be real users; null for a name. */
  memberId: string | null;
  /** What they still owe the user, in the reporting currency. */
  totalReporting: number;
  /** What they have paid the user back, in the reporting currency. */
  paidReporting: number;
  /** What the user still owes them (bills they paid), in the reporting currency. */
  owedReporting: number;
  /** What the user has paid them back, in the reporting currency. */
  owedPaidReporting: number;
  /**
   * `totalReporting - owedReporting`: positive when they owe the user on
   * balance, negative when the user owes them.
   */
  netReporting: number;
  /** What they still owe the user per currency, for tabs that span currencies. */
  byCurrency: { currency: string; amount: number }[];
  /** What the user still owes them per currency. */
  owedByCurrency: { currency: string; amount: number }[];
  /** The net per currency, signed as `netReporting`; currencies that cancel out are left out. */
  netByCurrency: { currency: string; amount: number }[];
  bills: PersonDebtBill[];
  /** Oldest unpaid bill date, or oldest paid bill when everything is settled. */
  oldestDate: string;
  /** All shares for this person, paid and unpaid. */
  billCount: number;
  /** Shares still owed either way, used for the outstanding count and actions. */
  unpaidBillCount: number;
  /** Of those, the shares the user owes them. */
  youOweCount: number;
}

/** The whole Balances roll-up; totals count unpaid shares only. */
export interface SettleUpSummary {
  people: PersonDebt[];
  /** Grand total owed to the user across everyone, in the reporting currency. */
  totalReporting: number;
  /** Grand total the user owes across everyone, in the reporting currency. */
  owedReporting: number;
  /** `totalReporting - owedReporting`. */
  netReporting: number;
  /**
   * The same split after netting each person: what the people who owe the user
   * on balance owe, and what the user owes the people they owe on balance.
   * These are the two figures Balances shows, since a person is settled with
   * one payment either way.
   */
  owedToYouReporting: number;
  youOweReporting: number;
  /**
   * The user's net in each currency, signed as `netReporting`, never converted:
   * an album shows its balance this way. Currencies that cancel out are left
   * out; the reporting currency first, then by code (`currencyOrder`).
   */
  netByCurrency: { currency: string; amount: number }[];
  /** People with any paid or unpaid share. */
  personCount: number;
  /** Unpaid shares only. */
  billCount: number;
  reportingCurrency: string;
}

/** One person's share of a single transaction (paid or unpaid). */
export interface TransactionDebtSplit {
  splitId: string;
  direction: DebtDirection;
  /**
   * Person who owes (or, for `you_owe`, the payer the user owes), or null
   * when the split was never named.
   */
  personName: string | null;
  /** The split amount, in the parent transaction's own entered currency. */
  amount: number;
  currency: string;
  /** `amount` converted to the reporting currency (frozen fxRate when available). */
  reportingAmount: number;
  /** Account the payback lands in (split's own, falling back to the parent's). */
  paybackAccountId: string | null;
  /**
   * Whether the bill was paid from an account. Without one a payback moves no
   * money between accounts, so the Mark paid sheet asks for none.
   */
  billHasAccount?: boolean;
  paidAt: string | null;
  /**
   * The whole share this row belongs to, paid in parts or not (native
   * currency): `shareTotal` is everything the person owed on the bill,
   * `sharePaid` what they have paid back so far.
   */
  shareTotal: number;
  sharePaid: number;
  /** The share this row belongs to (`splitShareKey`): a share paid in parts
   *  has several rows, its payments and at most one still owed. */
  shareKey: string;
}

/** Someone else's share of a bill a friend paid: shown, never owed to the user. */
export interface TransactionDebtParticipant {
  splitId: string;
  personName: string | null;
  /** The key their balance is grouped under (`debtPartyOf`). */
  partyKey: string;
  /** Their share, in the bill's currency. */
  amount: number;
  /** The friend who paid the bill. */
  isPayer: boolean;
}

/** A split bill: shares owed to the user, or the user's own share of a bill a friend paid. */
export interface TransactionDebt {
  transactionId: string;
  /**
   * Who paid: null when the user did, else the friend (`name` null when
   * unnamed) and the key their balance is grouped under.
   */
  paidBy: { name: string | null; key: string } | null;
  /** On a bill a friend paid: the whole bill and everyone else's share of it. */
  billTotalNative: number | null;
  participants: TransactionDebtParticipant[];
  /** Transaction date (ISO / YYYY-MM-DD). */
  date: string;
  note: string | null;
  categoryName: string | null;
  categoryIcon: string | null;
  currency: string;
  /** Total still owed on this bill, in the reporting currency. */
  totalReporting: number;
  /** Total still owed on this bill, in the transaction's own currency. */
  totalNative: number;
  /** Already paid shares, in the transaction's currency. */
  paidNative: number;
  /** Most recent payment date, when at least one share has been paid. */
  latestPaidAt: string | null;
  splits: TransactionDebtSplit[];
  /** All shares on the transaction, paid and unpaid. */
  splitCount: number;
  unpaidSplitCount: number;
}

/** The Balances roll-up grouped by transaction instead of by person. */
export interface SettleUpByTransactionSummary {
  transactions: TransactionDebt[];
  /** Grand total owed to the user across every bill, in the reporting currency. */
  totalReporting: number;
  /** Grand total the user owes across every bill, in the reporting currency. */
  owedReporting: number;
  /** Bills with any paid or unpaid share. */
  transactionCount: number;
  /** Unpaid shares only. */
  splitCount: number;
  reportingCurrency: string;
}

export interface RecurringTransactionRule {
  id: string;
  name: string;
  type: RecurringTransactionType;
  amount: number;
  currency: string;
  /** Credited amount in the to-account's currency for cross-currency transfer rules. */
  toAmount: number | null;
  accountId: string | null;
  fromAccountId: string | null;
  toAccountId: string | null;
  categoryId: string | null;
  note: string | null;
  /** Subscription logo id: `<country>/<brand>` from the bundled catalog, or a `custom:` upload. */
  logoId: string | null;
  recurrencePattern: Exclude<RecurrencePattern, 'none'>;
  recurrenceInterval: number;
  /**
   * The days of the week a weekly rule runs on (0 for Sunday), when it is more
   * than one. Null means the next run date's own weekday. See Weekdays in
   * utils/recurringRules.ts.
   */
  recurrenceWeekdays: number[] | null;
  /** The next run as an app that knows weekdays last set it: see `weekdayRunToResume`. */
  weekdayNextRun?: string | null;
  nextRunDate: string;
  /**
   * The day of the month (1 to 31) a monthly or yearly rule returns to after a
   * shorter month, so the 31st runs on February 28 and then on March 31. Null
   * means the next run date's own day. See `nextRunAfter` in utils/recurringRules.ts.
   */
  anchorDay: number | null;
  endDate: string | null;
  isActive: boolean;
  /**
   * Stamped onto every transfer this rule generates, so a loan's auto-repayment
   * counts as spending without the engine reading the account back.
   */
  countsAsExpense: boolean;
  countsAsIncome?: boolean;
  /**
   * Set on an instalment plan only (null on every ordinary rule): how many
   * payments the plan has, what they add up to, and when the first one falls.
   * `amount` is then the regular payment; the last one takes the leftover
   * cents. See `features/instalments/lib/instalmentPlan.ts`.
   */
  instalmentCount: number | null;
  instalmentTotal: number | null;
  instalmentStartDate: string | null;
  /** Shared ledgers: the account the rule's entries belong to; null = the owner. */
  memberId: string | null;
  /**
   * A transfer rule's fee (null on every other rule and on a transfer without
   * one): each run writes it beside the transfer as its own expense row, the
   * way the editor saves a one-off transfer's fee. `feeAmount` is in
   * `feeCurrency`, the paying account's currency when it was set; `feeSide`
   * is the account that pays it. See `features/transactions/lib/transferFee.ts`.
   */
  feeAmount: number | null;
  feeCurrency: string | null;
  feeSide: 'from' | 'to' | null;
  feeCategoryId: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface DateRange {
  start: string;
  end: string;
}

export interface TransactionFilters {
  search: string;
  dateRange: DateRange | null;
  accountId: string | null;
  excludedAccountIds: string[];
  type: TransactionType | 'all';
  incomeCategoryId: string | null;
  expenseCategoryId: string | null;
  excludedIncomeCategoryIds: string[];
  excludedExpenseCategoryIds: string[];
  categoryId: string | null;
  minAmount: number | null;
  maxAmount: number | null;
  sortBy: 'date_desc' | 'date_asc' | 'amount_desc' | 'amount_asc';
}

export interface AccountBalance {
  accountId: string;
  balance: number;
  income: number;
  expense: number;
  transfersIn: number;
  transfersOut: number;
  /** The account's native currency (the currency `balance` is denominated in). */
  currency: string;
  /**
   * `balance` converted to the reporting currency at the latest cached rate, or
   * null when no rate is available for this currency.
   */
  convertedBalance: number | null;
  /**
   * Investment accounts only: the part of `balance` that is uninvested cash.
   * The rest is what the holdings are worth.
   */
  cash?: number;
}

export interface AppState {
  isLoading: boolean;
  settings: UserSettings;
  currentMonthWage: MonthlyWageSettings | null;
  accountGroups: AccountGroup[];
  recurringRules: RecurringTransactionRule[];
  accounts: Account[];
  categories: Category[];
  transactions: TransactionWithRelations[];
}

// Payment alerts (shown to users as Notifications): bank and wallet notifications
// (Android), and the Log Notification Shortcuts action (iOS), turned into transactions. The pipeline lives in
// features/autoLog/.

/**
 * How an alert reached the app. `apple_pay` rows are written by the Log Card
 * Payment drain so an alert for the same tap can be recognized as a duplicate.
 */
export type PaymentAlertChannel =
  | 'android_notification'
  | 'ios_alert'
  | 'paste'
  | 'share_text'
  | 'apple_pay';

export type PaymentAlertKind =
  | 'spend'
  | 'income'
  | 'refund'
  | 'transfer'
  | 'otp'
  | 'promo'
  | 'declined'
  | 'balance'
  | 'unknown';

export type PaymentAlertConfidence = 'high' | 'medium' | 'low';

/** What the parser read out of one alert. */
export interface PaymentAlertParse {
  kind: PaymentAlertKind;
  amount: number | null;
  /** ISO code from text or scanner account fallback; null on ambiguous legacy parses. */
  currency: string | null;
  /** The symbol or code next to the amount as written (`$`, `RM`, `USD`). */
  currencyToken: string | null;
  /** A second amount in another currency, e.g. the billed amount of a foreign spend. */
  secondary: { amount: number; currency: string } | null;
  /** Merchant, payee or payer. */
  counterparty: string | null;
  /** The word that introduced the counterparty (`at`, `to`, `from`, …). */
  counterpartyLeadIn: string | null;
  /** Category name returned by the notification scanner; absent on legacy captures. */
  category?: string | null;
  /** Account currency supplied to the scanner; cached results require the same fallback. */
  scanCurrency?: string;
  confidence: PaymentAlertConfidence;
  /** Short machine-readable parsing signals. */
  signals: string[];
  parserVersion: number;
}

/** How sure the binding is about the account; only `certain` may auto-log. */
export type AccountBindingCertainty = 'certain' | 'likely' | 'guess' | 'none';

export type AccountBindingReason =
  | 'preset'
  | 'identifier'
  | 'identifier_source'
  | 'source_single'
  | 'source_history'
  | 'logo'
  | 'name'
  | 'default'
  | 'ambiguous'
  | 'none';

export type PaymentAlertCategoryOrigin = 'preset' | 'keyword' | 'scanner' | 'default' | 'fallback';

export type PaymentAlertStatus =
  | 'pending'
  | 'logged'
  | 'dismissed'
  | 'ignored'
  | 'duplicate'
  | 'failed';

/** Processing reason; legacy values remain readable for previously stored captures. */
export type PaymentAlertReason =
  | 'auto'
  | 'mode_review'
  | 'low_confidence'
  | 'account_uncertain'
  | 'possible_duplicate'
  | 'limit_reached'
  | 'income'
  | 'refund'
  | 'transfer'
  | 'otp'
  | 'promo'
  | 'declined'
  | 'balance'
  | 'authorization_hold'
  | 'no_amount'
  | 'ignore_phrase'
  | 'duplicate'
  | 'source_disabled'
  | 'user'
  | 'superseded';

/** Everything the pipeline worked out for one alert, stored with the capture. */
export interface PaymentAlertResolution {
  parse: PaymentAlertParse;
  /** Currency used by the expense, including account fallback for ambiguous symbols. */
  currency?: string | null;
  accountId: string | null;
  certainty: AccountBindingCertainty;
  bindingReason: AccountBindingReason;
  /** The identifier that bound the account (`1234`, `Visa Platinum`). */
  identifier: string | null;
  /** Legacy binding details, retained for stored-capture compatibility. */
  candidateAccountIds: string[];
  categoryId: string | null;
  categoryOrigin: PaymentAlertCategoryOrigin | null;
  draftType: TransactionType | null;
  /** The two sides of a top-up or withdrawal draft, when known. */
  transferFromAccountId: string | null;
  transferToAccountId: string | null;
}

/** One alert as stored in `auto_log_captures`. */
export interface PaymentAlertCapture {
  id: string;
  channel: PaymentAlertChannel;
  /** Android package or iOS "From" value; old captures may use a legacy channel key. */
  sourceKey: string;
  sourceLabel: string | null;
  /** When the alert was posted (UTC ISO); the transaction is dated here. */
  capturedAt: string;
  /** Android `StatusBarNotification.key`, which tracks updates to one notification. */
  nativeKey: string | null;
  /** Raw text; nulled by the retention sweep. */
  title: string | null;
  body: string | null;
  status: PaymentAlertStatus;
  reason: PaymentAlertReason | null;
  resolution: PaymentAlertResolution | null;
  parserVersion: number;
  transactionId: string | null;
  duplicateOf: string | null;
  dedupeKey: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

/** A configured alert source: an Android app, or an iOS automation's "From". */
export interface PaymentAlertSource {
  channel: PaymentAlertChannel;
  sourceKey: string;
  label: string;
  enabled: boolean;
  /** Account explicitly selected for this app or automation. */
  accountId: string | null;
  ignorePhrases: string[];
  addedAt: string;
}

/** `settings.auto_log_prefs_json`. Parse with `parsePaymentAlertPrefs`. */
export interface PaymentAlertPrefs {
  version: 1;
  /** Master switch for alert capture on this device. */
  alertsEnabled: boolean;
  /** Keyed by `paymentAlertSourceKey(channel, sourceKey)`. */
  sources: Record<string, PaymentAlertSource>;
  /** Phrases that make any alert ignored. */
  ignorePhrases: string[];
  /** AI auto-review of captured notifications (opt-in). */
  aiReview: NotificationAiReviewPrefs;
}

/**
 * Which transaction types AI auto-review may log on their own; others stay for
 * the user. `none` logs neither: only transfers (`pairTransfers`) are logged.
 */
export type NotificationAiLogTypes = 'both' | 'expense' | 'income' | 'none';

/**
 * There is no account choice: auto-review logs a notification to the account
 * its app or shortcut is linked to, and never sends one without a linked account.
 */
export interface NotificationAiReviewPrefs {
  enabled: boolean;
  logTypes: NotificationAiLogTypes;
  /**
   * Skip a payment already logged from another notification: the same alert
   * posted again, or a second alert for it. On unless the user turns it off.
   */
  skipDuplicates: boolean;
  /**
   * Pair an expense from one app with the same amount arriving in another
   * account from another app minutes apart, and log them as one transfer
   * between the two accounts. On unless the user turns it off; the Transfers
   * choice beside Expenses and Income in the settings.
   */
  pairTransfers: boolean;
}

/**
 * A separate book of accounts, categories and transactions (Personal, Work, …).
 * Every install has the default ledger, which holds its original data.
 */
export interface Ledger {
  id: string;
  /** Null on the default ledger until the user renames it; show `ledgerDisplayName`. */
  name: string | null;
  /** A tagged icon value like a category's (`emoji:…` or a bundled id); null = default. */
  emoji: string | null;
  /** The ledger's reporting currency. Null on the default ledger: it uses the settings row. */
  currencyCode: string | null;
  currencySymbol: string | null;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

/** The quick-entry fields that name a ledger's own accounts, categories or currency. */
export const LEDGER_QUICK_ENTRY_KEYS = [
  'categoryMap',
  'defaultExpenseCategoryId',
  'defaultIncomeCategoryId',
  'defaultAccountId',
  'defaultCurrency',
] as const satisfies readonly (keyof QuickEntryPrefs)[];

/**
 * `ledgers.prefs_json`: a non-default ledger's own copy of the settings that
 * point at its data or shape its months. The default ledger keeps these in the
 * settings row.
 */
export interface LedgerPrefs {
  defaultPaybackAccountId?: string | null;
  /** The currency its Accounts and Investments totals show in; null follows its main one. */
  totalsCurrency?: string | null;
  /**
   * The ledger's month cycle (`settings.first_day_of_month` and
   * `first_day_overrides_json` for the default ledger). Absent on a ledger
   * from before cycles were per ledger: it reads the settings row's, and is
   * given that value before the settings row's changes (migration 076).
   */
  firstDayOfMonth?: number;
  firstDayOverridesJson?: string | null;
  quickEntry?: Partial<Pick<QuickEntryPrefs, (typeof LEDGER_QUICK_ENTRY_KEYS)[number]>>;
  /** The account each payment-alert source logs into, keyed like `PaymentAlertPrefs.sources`. */
  paymentAlertAccounts?: Record<string, string | null>;
  insightsPrefsJson?: string | null;
}
