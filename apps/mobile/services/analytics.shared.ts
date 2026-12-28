/**
 * Shared types and event name constants for product analytics.
 *
 * Canonical tracking contract: the "Analytics" section of the repository README. Update its tables
 * in the same change as event names, payloads, routing or usage milestones.
 *
 * Event names follow a consistent `Category Action` naming convention
 * so they sort naturally inside PostHog. GA4 receives a namespaced snake-case
 * form produced by `toGa4EventName`.
 *
 * Every event goes to GA4, which is free and unsampled. PostHog's free tier is
 * one million events a month, so it only receives the events in
 * `POSTHOG_EVENTS`: installs, activation, daily engagement, feature adoption,
 * every step of the path to a Pro purchase, and low-volume moments worth a
 * funnel or a cohort. Per-use telemetry for frequent actions stays in GA4, and
 * PostHog sees those actions through the daily-capped `Feature Used` and
 * `Daily Transaction Logged` events instead. A new event has to be placed in one
 * of the two groups below, and that placement is the decision about whether it
 * fits the PostHog budget (see "PostHog event budget" in the README).
 */

import type { RevenueCatPeriodType } from './revenueCat.shared';

// Event name constants

/**
 * Sent to PostHog and GA4. Keep this list to events that answer "where do new
 * users come from, do they activate, do they come back, which features do they
 * take up, and what gets them to pay", and that fire a bounded number of times
 * per user. A per-use event for a frequent action does not belong here even if
 * the feature matters: every use is in GA4, PostHog gets one `Feature Used` per
 * feature per day, and the Pro gate it eventually hits already arrives as
 * `Pro Paywall Viewed` with the gate as its `source`. RiceCal ad clicks are an
 * explicitly approved per-tap exception for measuring promotional engagement.
 */
export const POSTHOG_EVENTS = {
  // Approved promotional engagement: one event per explicit Settings ad tap.
  RICECAL_AD_CLICKED: 'RiceCal Ad Clicked',

  // Install and activation. One-off per user.
  /** A fresh install's first launch. */
  FIRST_APP_OPEN: 'First App Open',
  ONBOARDING_STARTED: 'Onboarding Started',
  /** A step with no outcome event of its own (`basics`, `wage`) is finished. */
  ONBOARDING_STEP_COMPLETED: 'Onboarding Step Completed',
  ONBOARDING_COMPLETED: 'Onboarding Completed',
  ONBOARDING_SOURCE_SELECTED: 'Onboarding Source Selected',
  ONBOARDING_NOTIFICATIONS_ENABLED: 'Onboarding Notifications Enabled',
  ONBOARDING_NOTIFICATIONS_SKIPPED: 'Onboarding Notifications Skipped',
  ONBOARDING_BACKUP_ENABLED: 'Onboarding Backup Enabled',
  ONBOARDING_BACKUP_SKIPPED: 'Onboarding Backup Skipped',
  /** The first expense or income a user logs: the activation moment for a tracker. */
  FIRST_TRANSACTION_CREATED: 'First Transaction Created',
  /** Setting a wage is what unlocks the time view, the app's core idea. */
  WAGE_CONFIG_UPDATED: 'Wage Config Updated',

  // Engagement, capped at once per local calendar day so DAU, retention and
  // habit questions cost at most a few events per active user per day.
  /** The first time the app comes to the foreground on a day: DAU and retention. */
  DAILY_APP_OPEN: 'Daily App Open',
  /** The first expense or income logged on a day: the habit a tracker lives on. */
  DAILY_TRANSACTION_LOGGED: 'Daily Transaction Logged',
  /** The first use of a feature (`DailyFeature`) on a day: feature stickiness. */
  FEATURE_USED: 'Feature Used',

  // Product usage, as milestones rather than per use: each fires at most once
  // per feature or threshold, and only on installs tracked from their first
  // launch (see `UsageState`), so a "first" is never a first since an update.
  /** The first use of a product feature (`ProductFeature`) on this install. */
  FEATURE_FIRST_USED: 'Feature First Used',
  /** The install's logged expenses and incomes reached a `TRANSACTION_MILESTONES` count. */
  TRANSACTION_MILESTONE_REACHED: 'Transaction Milestone Reached',

  // The path to a Pro purchase. `Pro Paywall Viewed` is the top of the funnel
  // and its `source` names the gate or call to action that opened it.
  PRO_PAYWALL_VIEWED: 'Pro Paywall Viewed',
  /** The paywall finished loading with nothing to buy: a purchase is impossible. */
  PRO_PLANS_UNAVAILABLE: 'Pro Plans Unavailable',
  PRO_PURCHASE_STARTED: 'Pro Purchase Started',
  PRO_PURCHASE_COMPLETED: 'Pro Purchase Completed',
  PRO_TRIAL_REMINDER: 'Pro Trial Reminder',
  PRO_PURCHASE_PENDING: 'Pro Purchase Pending',
  PRO_PURCHASE_CANCELLED: 'Pro Purchase Cancelled',
  PRO_PURCHASE_FAILED: 'Pro Purchase Failed',
  PRO_RESTORE_STARTED: 'Pro Restore Started',
  PRO_RESTORE_COMPLETED: 'Pro Restore Completed',
  PRO_RESTORE_FAILED: 'Pro Restore Failed',
  /**
   * A limit that blocks the user without opening the paywall. Gates that open
   * it straight away are recorded by `Pro Paywall Viewed` alone.
   */
  PRO_LIMIT_HIT: 'Pro Limit Hit',
  PRO_CANCEL_SUB_PROMPT_ACTIONED: 'Pro Cancel Sub Prompt Actioned',
  PRO_REDUNDANT_SUB_CANCEL_TAPPED: 'Pro Redundant Sub Cancel Tapped',

  // AI receipt scanning: outcome quality, joined to the Worker's `$ai_generation`
  // traces in PostHog AI observability.
  RECEIPT_SCAN_COMPLETED: 'Receipt Scan Completed',
  RECEIPT_SCAN_FAILED: 'Receipt Scan Failed',
  RECEIPT_SPLIT_ABANDONED: 'Receipt Split Abandoned',

  // AI notification auto-review: opt-in, batch outcomes and corrections, joined
  // to the Worker's `notification_review` `$ai_generation` traces.
  NOTIFICATION_AI_REVIEW_TOGGLED: 'Notification AI Review Toggled',
  NOTIFICATION_AI_REVIEW_COMPLETED: 'Notification AI Review Completed',
  NOTIFICATION_AI_REVIEW_FAILED: 'Notification AI Review Failed',
  NOTIFICATION_AI_REVIEW_UNDONE: 'Notification AI Review Undone',

  // Sharing a settlement receipt puts the app in front of someone new.
  SETTLE_UP_RECEIPT_SHARED: 'Settle Up Receipt Shared',

  // Android payment-alert setup funnel, one event per step reached.
  AUTOLOG_ALERTS_SETUP: 'Autolog Alerts Setup',

  // Rare payoff moments, worth correlating with retention.
  GOAL_ACHIEVED: 'Goal Achieved',
  LOAN_PAID_OFF: 'Loan Paid Off',

  // Data migration in and out: switching from another app, or starting over.
  DATA_IMPORTED: 'Data Imported',
  STATEMENT_IMPORT_COMPLETED: 'Statement Import Completed',
  /** `scope` tells a full reset (which replays onboarding) from the narrower ones. */
  DATA_RESET: 'Data Reset',

  // Data-safety health and the opt-in prompt.
  AUTO_BACKUP_FAILED: 'Auto Backup Failed',
  CLOUD_BACKUP_PROMPT_SHOWN: 'Cloud Backup Prompt Shown',
  CLOUD_BACKUP_PROMPT_CTA_TAPPED: 'Cloud Backup Prompt CTA Tapped',
  CLOUD_BACKUP_PROMPT_DISMISSED: 'Cloud Backup Prompt Dismissed',

  // Cloud Sync: first visit, the post-purchase offer, sign-in and turning it on.
  /** Once per install; `status` is what the screen first shows. */
  CLOUD_SYNC_SCREEN_VIEWED: 'Cloud Sync Screen Viewed',
  CLOUD_SYNC_PROMPT_SHOWN: 'Cloud Sync Prompt Shown',
  CLOUD_SYNC_PROMPT_ACCEPTED: 'Cloud Sync Prompt Accepted',
  CLOUD_SYNC_PROMPT_DISMISSED: 'Cloud Sync Prompt Dismissed',
  CLOUD_SYNC_SIGNED_IN: 'Cloud Sync Signed In',
  CLOUD_SYNC_ENABLED: 'Cloud Sync Enabled',
  CLOUD_SYNC_ACCOUNT_DELETED: 'Cloud Sync Account Deleted',

  // Shared ledgers: a Pro user shares a ledger, invites people, they join.
  SHARED_LEDGER_CREATED: 'Shared Ledger Created',
  /** The owner copies the ledger's invite link from the Sharing page. */
  SHARED_LEDGER_INVITE_CREATED: 'Shared Ledger Invite Created',
  /** The owner makes a new invite link; the old one stops working. */
  SHARED_LEDGER_INVITE_RESET: 'Shared Ledger Invite Reset',
  /** `is_pro`: whether the person joining is Pro (members need not be). */
  SHARED_LEDGER_JOINED: 'Shared Ledger Joined',
  SHARED_LEDGER_MEMBER_REMOVED: 'Shared Ledger Member Removed',
  SHARED_LEDGER_LEFT: 'Shared Ledger Left',
  SHARED_LEDGER_STOPPED: 'Shared Ledger Stopped',
  /**
   * An entry in a shared ledger is saved as someone else's than it would be
   * by default (the editor's Belongs to). `mode`: `create` or `edit`.
   */
  SHARED_LEDGER_ENTRY_ASSIGNED: 'Shared Ledger Entry Assigned',

  // Satisfaction: the happy/unhappy pre-prompt is a continuous NPS-like signal.
  REVIEW_PREPROMPT_SHOWN: 'Review Preprompt Shown',
  REVIEW_PREPROMPT_HAPPY: 'Review Preprompt Happy',
  REVIEW_PREPROMPT_UNHAPPY: 'Review Preprompt Unhappy',
  REVIEW_PREPROMPT_DISMISSED: 'Review Preprompt Dismissed',
  REVIEW_PREPROMPT_FEEDBACK_OPENED: 'Review Preprompt Feedback Opened',
  REVIEW_PREPROMPT_FEEDBACK_DECLINED: 'Review Preprompt Feedback Declined',

  // Wrapped (15 December to 31 January): do people play it, stay to the end and
  // share it. Nothing it says about them is ever a property.
  YEAR_WRAPPED_OPENED: 'Year Wrapped Opened',
  YEAR_WRAPPED_FINISHED: 'Year Wrapped Finished',
  YEAR_WRAPPED_SHARED: 'Year Wrapped Shared',

  // Help-seeking: which tutorials people need, and from where.
  TUTORIAL_OPENED: 'Tutorial Opened',

  // A Pro-only personalization people choose deliberately.
  APP_ICON_CHANGED: 'App Icon Changed',

  // Demand for a country Tax Relief does not support yet: which to build next.
  TAX_COUNTRY_REQUESTED: 'Tax Country Requested',

  // An over-the-air bundle that failed its first launch, so the device went
  // back to the previous bundle by itself (automatic rollback). Rare, and each
  // one means a broken release: worth a PostHog alert.
  OTA_UPDATE_RECOVERED: 'OTA Update Recovered',
} as const;

/** Per-use product telemetry and data maintenance, which only GA4 receives. */
export const GA4_ONLY_EVENTS = {
  // Home-screen widget deep-link opens
  WIDGET_OPENED: 'Widget Opened',
  // Which of the widgets' settings people use
  WIDGETS_CUSTOMIZED: 'Widgets Customized',

  // Live-earnings Live Activity (Lock Screen / Dynamic Island)
  LIVE_EARNINGS_STARTED: 'Live Earnings Started',
  LIVE_EARNINGS_STOPPED: 'Live Earnings Stopped',

  // Transactions
  VOICE_TRANSACTION_CREATED: 'Voice Transaction Created',
  AUTOLOG_TRANSACTION_CREATED: 'Autolog Transaction Created',
  BACK_TAP_TRIGGERED: 'Back Tap Triggered',
  TRANSFER_FEE_ADDED: 'Transfer Fee Added',

  // Automatic payment alerts (bank and wallet notifications, Log Notification)
  AUTOLOG_ALERTS_DRAINED: 'Autolog Alerts Drained',
  TRANSACTION_DELETED: 'Transaction Deleted',
  TRANSACTIONS_BULK_DELETED: 'Transactions Bulk Deleted',

  // Receipt scanning
  RECEIPT_SCAN_STARTED: 'Receipt Scan Started',
  RECEIPT_SCAN_SAVED: 'Receipt Scan Saved',

  // Itemized receipt split (Split by Item)
  RECEIPT_SPLIT_STARTED: 'Receipt Split Started',
  RECEIPT_SPLIT_SAVED: 'Receipt Split Saved',
  RECEIPT_SPLIT_REOPENED: 'Receipt Split Reopened',

  // Split bills (Pay First)
  /** A transaction gained a share owed by someone else, on create or on edit. */
  SPLIT_BILL_CREATED: 'Split Bill Created',
  /** Split Bill's Split by changed how the bill is divided (amount, percentage, shares, adjustment). */
  SPLIT_METHOD_CHOSEN: 'Split Method Chosen',
  SPLIT_MARKED_PAID: 'Split Marked Paid',
  /** Part of a share was paid back; the rest is still owed. */
  SPLIT_PART_PAID: 'Split Part Paid',
  SPLIT_MARKED_UNPAID: 'Split Marked Unpaid',
  /** The user paid a friend back for a bill that friend paid. */
  SPLIT_DEBT_PAID: 'Split Debt Paid',
  /** That payment was undone, so the user owes it again. */
  SPLIT_DEBT_REOPENED: 'Split Debt Reopened',
  /** Settle up on a person's page cleared everything open with them, both ways. */
  SETTLE_UP_COMPLETED: 'Settle Up Completed',
  SETTLE_UP_QR_SET: 'Settle Up Payment QR Set',

  // Reimbursements
  REIMBURSEMENT_FLAGGED: 'Reimbursement Flagged',
  REIMBURSEMENT_MARKED_PAID: 'Reimbursement Marked Paid',
  REIMBURSEMENT_REOPENED: 'Reimbursement Reopened',
  REIMBURSEMENT_COUNT_SETTING_CHANGED: 'Reimbursement Count Setting Changed',
  /** The pending reimbursements were exported as a spreadsheet to share. */
  REIMBURSEMENTS_EXPORTED: 'Reimbursements Exported',

  // Receipts
  /** The Receipts page's receipts were exported as a ZIP to share. */
  RECEIPTS_EXPORTED: 'Receipts Exported',

  // Tax Relief
  TAX_PROFILE_CREATED: 'Tax Profile Created',
  TAX_CLAIMS_ADDED: 'Tax Claims Added',
  TAX_RECEIPT_SNAPPED: 'Tax Receipt Snapped',
  TAX_RETURN_FILED: 'Tax Return Filed',

  // Accounts
  ACCOUNT_CREATED: 'Account Created',
  ACCOUNT_DELETED: 'Account Deleted',
  ACCOUNT_ARCHIVED: 'Account Archived',
  ACCOUNT_UNARCHIVED: 'Account Unarchived',
  ACCOUNT_CARD_DESIGN_CHOSEN: 'Account Card Design Chosen',
  CARD_DESIGN_UPLOADED: 'Card Design Uploaded',

  // Savings goals
  GOAL_CREATED: 'Goal Created',
  GOAL_UPDATED: 'Goal Updated',
  GOAL_DEPOSIT_OPENED: 'Goal Deposit Opened',
  GOAL_WITHDRAW_OPENED: 'Goal Withdraw Opened',
  GOAL_ARCHIVED: 'Goal Archived',
  GOAL_UNARCHIVED: 'Goal Unarchived',

  // Loans
  LOAN_CREATED: 'Loan Created',
  LOAN_PAYMENT_RECORDED: 'Loan Payment Recorded',
  LOAN_ARCHIVED: 'Loan Archived',
  LOAN_UNARCHIVED: 'Loan Unarchived',

  // Investment accounts
  INVESTMENT_ADDED: 'Investment Added',
  INVESTMENT_TRADED: 'Investment Traded',
  INVESTMENT_CONTRIBUTION_SAVED: 'Investment Contribution Saved',
  INVESTMENT_INTEREST_SAVED: 'Investment Interest Saved',
  INVESTMENT_PRICES_UPDATED: 'Investment Prices Updated',
  INVESTMENT_PRICING_CHANGED: 'Investment Pricing Changed',
  INVESTMENT_INSIGHTS_OPENED: 'Investment Insights Opened',

  // Categories
  CATEGORY_CREATED: 'Category Created',
  CATEGORY_DELETED: 'Category Deleted',

  // Albums
  ALBUM_CREATED: 'Album Created',
  ALBUM_UPDATED: 'Album Updated',
  ALBUM_DELETED: 'Album Deleted',
  ALBUM_ARCHIVED: 'Album Archived',
  ALBUM_LOCATION_SET: 'Album Location Set',
  ALBUM_LOCATIONS_OPENED: 'Album Locations Opened',
  // Transaction locations. `source` is how the place was chosen:
  // current | search | recent | nearby | pin | auto (a new expense tagged on open).
  TRANSACTION_LOCATION_SET: 'Transaction Location Set',
  // `source`: settings | offer (the one-time offer after a first entry).
  TRANSACTION_LOCATIONS_TOGGLED: 'Transaction Locations Toggled',
  SPENDING_MAP_OPENED: 'Spending Map Opened',
  // The one-time "Turn on Locations?" offer is on screen; once per install at most.
  LOCATIONS_OFFER_SHOWN: 'Locations Offer Shown',
  // Album members and shared albums
  ALBUM_SHARED: 'Album Shared',
  ALBUM_SHARE_STOPPED: 'Album Share Stopped',
  ALBUM_JOINED: 'Album Joined',
  ALBUM_LEFT: 'Album Left',
  ALBUM_MEMBER_REMOVED: 'Album Member Removed',
  ALBUM_BILL_SAVED: 'Album Bill Saved',
  ALBUM_PAYMENT_RECORDED: 'Album Payment Recorded',
  ALBUM_PAYMENT_UNDONE: 'Album Payment Undone',
  ALBUM_SIMPLIFY_DEBTS_SET: 'Album Simplify Debts Set',
  ALBUM_EXCHANGE_RATE_SET: 'Album Exchange Rate Set',
  ALBUM_OWN_SPENDING_SET: 'Album Own Spending Set',
  // A group's push notification (a bill or payment with the user) is tapped.
  GROUP_NOTIFICATION_OPENED: 'Group Notification Opened',
  ALBUM_CATEGORY_CHANGED: 'Album Category Changed',
  ALBUM_CURRENCIES_ADDED: 'Album Currencies Added',
  ALBUM_BILL_ACCOUNT_SET: 'Album Bill Account Set',
  ALBUM_PAYMENT_ACCOUNT_SET: 'Album Payment Account Set',
  ALBUM_ACTIVITY_OPENED: 'Album Activity Opened',

  // Budgets
  BUDGET_TEMPLATE_CREATED: 'Budget Template Created',
  BUDGET_TEMPLATE_UPDATED: 'Budget Template Updated',
  BUDGET_TEMPLATE_DELETED: 'Budget Template Deleted',
  BUDGET_DEFAULT_CHANGED: 'Budget Default Changed',
  BUDGET_MONTH_CREATED: 'Budget Month Created',
  BUDGET_MONTH_UPDATED: 'Budget Month Updated',
  BUDGET_MONTH_DELETED: 'Budget Month Deleted',

  // Items (owned things priced by cost per day)
  ITEM_CREATED: 'Item Created',

  // Ledgers (separate books, Pro)
  LEDGER_CREATED: 'Ledger Created',
  LEDGER_SWITCHED: 'Ledger Switched',
  LEDGER_DELETED: 'Ledger Deleted',

  // Recurring rules
  RECURRING_RULE_CREATED: 'Recurring Rule Created',
  RECURRING_RULE_UPDATED: 'Recurring Rule Updated',
  RECURRING_RULE_DELETED: 'Recurring Rule Deleted',
  /** The tint on entries a recurring rule made was switched on or off. */
  RECURRING_HIGHLIGHT_TOGGLED: 'Recurring Highlight Toggled',
  /** Another look was picked for the Recurring page's calendar. */
  RECURRING_CALENDAR_DESIGN_CHANGED: 'Recurring Calendar Design Changed',

  // Instalment plans (a purchase paid off in parts)
  INSTALMENT_PLAN_CREATED: 'Instalment Plan Created',
  INSTALMENT_PLAN_UPDATED: 'Instalment Plan Updated',
  INSTALMENT_PLAN_DELETED: 'Instalment Plan Deleted',
  INSTALMENT_PAYMENT_PAID_EARLY: 'Instalment Payment Paid Early',
  INSTALMENT_PLAN_PAID_OFF: 'Instalment Plan Paid Off',

  // Tutorials. `source` says whether a website link or the settings list
  // opened them, which the screen view alone cannot.
  TUTORIAL_LIST_OPENED: 'Tutorial List Opened',

  // Settings with a product question behind them
  DISPLAY_MODE_TOGGLED: 'Display Mode Toggled',
  /** The bottom bar's pages were added, removed, reordered or reset. */
  NAV_TABS_CHANGED: 'Nav Tabs Changed',
  /** The Money tab's pages were put in another order. */
  MONEY_PAGES_REORDERED: 'Money Pages Reordered',

  // Auto-backup
  AUTO_BACKUP_RESTORED: 'Auto Backup Restored',
  CLOUD_SYNC_SIGNED_OUT: 'Cloud Sync Signed Out',
  CLOUD_SYNC_FAILED: 'Cloud Sync Failed',
  AUTO_BACKUP_DELETED: 'Auto Backup Deleted',
  AUTO_BACKUP_SETTING_TOGGLED: 'Auto Backup Setting Toggled',
  AUTO_BACKUP_TARGET_CHANGED: 'Auto Backup Target Changed',

  // Web Dashboard
  WEB_DASHBOARD_LINKED: 'Web Dashboard Linked',
  WEB_DASHBOARD_UNLINKED: 'Web Dashboard Unlinked',
  WEB_DASHBOARD_SENT: 'Web Dashboard Sent',
  WEB_DASHBOARD_SEND_FAILED: 'Web Dashboard Send Failed',
  /** A batch of changes made in the browser, saved or refused by this phone. */
  WEB_DASHBOARD_EDITED: 'Web Dashboard Edited',
  WEB_DASHBOARD_OPENED: 'Web Dashboard Opened',

  // Review prompt
  REVIEW_PROMPT_MANUAL_OPENED: 'Review Prompt Manual Opened',

  // Over-the-air updates: the first launch of a newly downloaded bundle, once
  // per bundle per device. Every device sends one for each release, so it
  // stays out of PostHog's budget; PostHog sees adoption through the
  // `ota_bundle_id` super property instead.
  OTA_UPDATE_APPLIED: 'OTA Update Applied',
} as const;

export const AnalyticsEvents = { ...POSTHOG_EVENTS, ...GA4_ONLY_EVENTS } as const;

export type AnalyticsEventName = (typeof AnalyticsEvents)[keyof typeof AnalyticsEvents];

export const POSTHOG_EVENT_NAMES: ReadonlySet<string> = new Set(Object.values(POSTHOG_EVENTS));

/** Whether PostHog receives this event. GA4 receives every event. */
export function isPostHogEvent(eventName: AnalyticsEventName): boolean {
  return POSTHOG_EVENT_NAMES.has(eventName);
}

// Common property types

export type AnalyticsProperties = Record<string, string | number | boolean | null | undefined>;

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Whole days between the install and `now`, counted in 24-hour periods so day
 * 0 is the first 24 hours whatever the time zone. Null when the install date is
 * unknown or unreadable, and never negative, so a clock that moved backwards
 * reads as day 0 rather than as a date before the install.
 */
export function daysSinceInstall(
  firstAppOpen: string | null | undefined,
  now: number = Date.now(),
): number | null {
  if (!firstAppOpen) return null;
  const installedAt = Date.parse(firstAppOpen);
  if (!Number.isFinite(installedAt)) return null;
  return Math.max(0, Math.floor((now - installedAt) / DAY_MS));
}

// Product usage milestones

/**
 * The event that marks a real use of each feature reported by
 * `Feature First Used` and `Feature Used`. Features are capabilities, not
 * screens: opening a screen is already a GA4 `screen_view`. Insights is the one
 * screen-shaped exception (`SCREEN_FEATURES`), because reading it is the use.
 */
const FEATURE_BY_EVENT = {
  [POSTHOG_EVENTS.RECEIPT_SCAN_COMPLETED]: 'receipt_scan',
  [POSTHOG_EVENTS.NOTIFICATION_AI_REVIEW_COMPLETED]: 'notification_ai',
  [GA4_ONLY_EVENTS.VOICE_TRANSACTION_CREATED]: 'voice_entry',
  [GA4_ONLY_EVENTS.AUTOLOG_TRANSACTION_CREATED]: 'autolog',
  [GA4_ONLY_EVENTS.BACK_TAP_TRIGGERED]: 'back_tap',
  [GA4_ONLY_EVENTS.WIDGET_OPENED]: 'widget',
  [GA4_ONLY_EVENTS.LIVE_EARNINGS_STARTED]: 'live_earnings',
  [GA4_ONLY_EVENTS.DISPLAY_MODE_TOGGLED]: 'time_display',
  [GA4_ONLY_EVENTS.SPLIT_BILL_CREATED]: 'split_bill',
  [GA4_ONLY_EVENTS.RECEIPT_SPLIT_SAVED]: 'split_by_item',
  [POSTHOG_EVENTS.SETTLE_UP_RECEIPT_SHARED]: 'settle_up_share',
  [GA4_ONLY_EVENTS.REIMBURSEMENT_FLAGGED]: 'reimbursements',
  [GA4_ONLY_EVENTS.TAX_PROFILE_CREATED]: 'tax_relief',
  [GA4_ONLY_EVENTS.RECURRING_RULE_CREATED]: 'recurring',
  [GA4_ONLY_EVENTS.INSTALMENT_PLAN_CREATED]: 'instalments',
  [GA4_ONLY_EVENTS.GOAL_CREATED]: 'goals',
  [GA4_ONLY_EVENTS.LOAN_CREATED]: 'loans',
  [GA4_ONLY_EVENTS.INVESTMENT_ADDED]: 'investments',
  [GA4_ONLY_EVENTS.BUDGET_TEMPLATE_CREATED]: 'budgets',
  [GA4_ONLY_EVENTS.ALBUM_CREATED]: 'albums',
  [GA4_ONLY_EVENTS.ITEM_CREATED]: 'items',
  [GA4_ONLY_EVENTS.LEDGER_CREATED]: 'ledgers',
  [GA4_ONLY_EVENTS.TRANSACTION_LOCATION_SET]: 'locations',
} as const satisfies Partial<Record<AnalyticsEventName, string>>;

export type ProductFeature = (typeof FEATURE_BY_EVENT)[keyof typeof FEATURE_BY_EVENT];

const PRODUCT_FEATURES: ReadonlySet<string> = new Set(Object.values(FEATURE_BY_EVENT));

/** The feature an event is a use of, or null when it is not one. */
export function featureUsedBy(
  eventName: AnalyticsEventName,
  properties?: AnalyticsProperties,
): ProductFeature | null {
  const feature: ProductFeature | undefined = (
    FEATURE_BY_EVENT as Partial<Record<AnalyticsEventName, ProductFeature>>
  )[eventName];
  if (!feature) return null;
  // Three of these events also fire for something that is not a use: switching
  // back to money, unflagging a reimbursement, and the live-earnings reminder
  // notification, which opens through the widget link.
  if (feature === 'time_display' && properties?.mode !== 'time') return null;
  if (feature === 'reimbursements' && properties?.reimbursable !== true) return null;
  if (feature === 'widget' && properties?.source === 'schedule') return null;
  return feature;
}

/**
 * Screens whose visit is itself the use of a feature. Only `Feature Used` (daily)
 * reports these; they never count as a `Feature First Used` product feature.
 */
const SCREEN_FEATURES = {
  insights: 'insights',
} as const satisfies Record<string, string>;

/** Anything `Feature Used` can report: a product feature or a screen feature. */
export type DailyFeature = ProductFeature | (typeof SCREEN_FEATURES)[keyof typeof SCREEN_FEATURES];

/** The feature visiting `screen` is a use of, or null. */
export function featureViewedOn(screen: string | null | undefined): DailyFeature | null {
  if (!screen) return null;
  return (SCREEN_FEATURES as Record<string, DailyFeature>)[screen] ?? null;
}

/** Logged expense and income counts that `Transaction Milestone Reached` reports. */
export const TRANSACTION_MILESTONES: readonly number[] = [10, 50, 100, 250, 500, 1000];

/**
 * What analytics remembers about this install's product usage, on the device.
 *
 * `fromInstall` is set by `First App Open`, so it is true only on installs
 * tracked since their first launch, and only those send `Feature First Used`
 * and `Transaction Milestone Reached`. On an install that predates them, the
 * first use seen after updating is not a first use, and a transaction count
 * would start from zero. Every install still lists its features on the
 * PostHog person profile (`features_used`), which costs one `$set` event each
 * time the list grows.
 */
export interface UsageState {
  fromInstall: boolean;
  features: ProductFeature[];
  /** Expenses and incomes logged in the app, counted only when `fromInstall`. */
  loggedTransactions: number;
}

export const USAGE_STATE_STORAGE_KEY = '@m2t/analytics_usage/v1';

export const EMPTY_USAGE_STATE: UsageState = {
  fromInstall: false,
  features: [],
  loggedTransactions: 0,
};

/**
 * Read a stored `UsageState`. Anything unreadable falls back to the empty
 * state, whose `fromInstall: false` sends no events rather than wrong ones.
 */
export function parseUsageState(raw: string | null): UsageState {
  if (!raw) return EMPTY_USAGE_STATE;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return EMPTY_USAGE_STATE;
  }
  if (!value || typeof value !== 'object') return EMPTY_USAGE_STATE;
  const { fromInstall, features, loggedTransactions } = value as Record<string, unknown>;
  return {
    fromInstall: fromInstall === true,
    features: Array.isArray(features)
      ? features.filter(
          (feature): feature is ProductFeature =>
            typeof feature === 'string' && PRODUCT_FEATURES.has(feature),
        )
      : [],
    loggedTransactions:
      typeof loggedTransactions === 'number' && Number.isFinite(loggedTransactions)
        ? Math.max(0, Math.floor(loggedTransactions))
        : 0,
  };
}

// Daily engagement

/**
 * What analytics remembers about today's engagement on this install, so the
 * daily events fire once per local calendar day however often the user opens
 * the app, logs or uses a feature. Lifetime counters ride on those events, so a
 * cohort of "users on their 30th active day" needs no extra event.
 */
export interface DailyState {
  /** The local day (`YYYY-MM-DD`) the flags below describe. */
  day: string | null;
  opened: boolean;
  transactionLogged: boolean;
  features: DailyFeature[];
  /** Days with a `Daily App Open` on this install. */
  activeDays: number;
  /** Days with a `Daily Transaction Logged` on this install. */
  loggingDays: number;
  /** The previous day with a `Daily App Open`, for `days_since_last_active`. */
  lastActiveDay: string | null;
}

export const DAILY_STATE_STORAGE_KEY = '@m2t/analytics_daily/v1';

export const EMPTY_DAILY_STATE: DailyState = {
  day: null,
  opened: false,
  transactionLogged: false,
  features: [],
  activeDays: 0,
  loggingDays: 0,
  lastActiveDay: null,
};

/** The device's local calendar day as `YYYY-MM-DD`. */
export function localDayKey(now: Date = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

/** Whole calendar days from `from` to `to`, both `YYYY-MM-DD`; null when unreadable. */
export function daysBetween(from: string | null, to: string): number | null {
  if (!from) return null;
  const start = Date.parse(`${from}T00:00:00Z`);
  const end = Date.parse(`${to}T00:00:00Z`);
  if (!Number.isFinite(start) || !Number.isFinite(end)) return null;
  return Math.max(0, Math.round((end - start) / DAY_MS));
}

function readCount(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
}

const DAY_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** Read a stored `DailyState`; anything unreadable is a fresh state. */
export function parseDailyState(raw: string | null): DailyState {
  if (!raw) return EMPTY_DAILY_STATE;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return EMPTY_DAILY_STATE;
  }
  if (!value || typeof value !== 'object') return EMPTY_DAILY_STATE;
  const state = value as Record<string, unknown>;
  const dayKey = (candidate: unknown) =>
    typeof candidate === 'string' && DAY_KEY_PATTERN.test(candidate) ? candidate : null;
  return {
    day: dayKey(state.day),
    opened: state.opened === true,
    transactionLogged: state.transactionLogged === true,
    features: Array.isArray(state.features)
      ? state.features.filter(
          (feature): feature is DailyFeature => typeof feature === 'string' && feature.length > 0,
        )
      : [],
    activeDays: readCount(state.activeDays),
    loggingDays: readCount(state.loggingDays),
    lastActiveDay: dayKey(state.lastActiveDay),
  };
}

/** The state for `today`: unchanged on the same day, today's flags cleared on a new one. */
export function rollDailyState(state: DailyState, today: string): DailyState {
  if (state.day === today) return state;
  return { ...state, day: today, opened: false, transactionLogged: false, features: [] };
}

/** Claim today's `Daily App Open`; null when today already has one. */
export function claimDailyAppOpen(
  state: DailyState,
  today: string,
): [DailyState, { active_days: number; days_since_last_active: number | null } | null] {
  const current = rollDailyState(state, today);
  if (current.opened) return [current, null];
  const activeDays = current.activeDays + 1;
  return [
    { ...current, opened: true, activeDays, lastActiveDay: today },
    { active_days: activeDays, days_since_last_active: daysBetween(current.lastActiveDay, today) },
  ];
}

/** Claim today's `Daily Transaction Logged`; null when today already has one. */
export function claimDailyTransaction(
  state: DailyState,
  today: string,
): [DailyState, { logging_days: number } | null] {
  const current = rollDailyState(state, today);
  if (current.transactionLogged) return [current, null];
  const loggingDays = current.loggingDays + 1;
  return [{ ...current, transactionLogged: true, loggingDays }, { logging_days: loggingDays }];
}

/** Claim today's `Feature Used` for `feature`; false when today already has it. */
export function claimDailyFeature(
  state: DailyState,
  today: string,
  feature: DailyFeature,
): [DailyState, boolean] {
  const current = rollDailyState(state, today);
  if (current.features.includes(feature)) return [current, false];
  return [{ ...current, features: [...current.features, feature] }, true];
}

const GA4_EVENT_NAME_LIMIT = 40;
const GA4_PARAMETER_NAME_LIMIT = 40;
const GA4_PARAMETER_VALUE_LIMIT = 100;
const GA4_USER_PROPERTY_NAME_LIMIT = 24;
const GA4_USER_PROPERTY_VALUE_LIMIT = 36;
const GA4_MAX_PARAMETERS_PER_EVENT = 25;

function toSnakeCase(value: string): string {
  return value
    .trim()
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1_$2')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

/** Map an event display name to a valid, clearly namespaced GA4 custom name. */
export function toGa4EventName(eventName: string): string {
  const normalized = toSnakeCase(eventName) || 'event';
  return `m2t_${normalized}`.slice(0, GA4_EVENT_NAME_LIMIT);
}

function toGa4PropertyName(name: string, limit: number): string {
  let normalized = toSnakeCase(name) || 'property';
  if (!/^[a-z]/.test(normalized) || /^(firebase|google|ga)_/.test(normalized)) {
    normalized = `m2t_${normalized}`;
  }
  return normalized.slice(0, limit);
}

export type Ga4EventParameters = Record<string, string | number>;

/** Remove unsupported values and enforce GA4's standard property limits. */
export function toGa4EventParameters(properties?: AnalyticsProperties): Ga4EventParameters {
  const result: Ga4EventParameters = {};
  if (!properties) return result;

  for (const [rawName, rawValue] of Object.entries(properties)) {
    if (rawValue == null || Object.keys(result).length >= GA4_MAX_PARAMETERS_PER_EVENT) continue;
    const name = toGa4PropertyName(rawName, GA4_PARAMETER_NAME_LIMIT);
    if (typeof rawValue === 'string') {
      result[name] = rawValue.slice(0, GA4_PARAMETER_VALUE_LIMIT);
    } else if (typeof rawValue === 'boolean') {
      result[name] = rawValue ? 1 : 0;
    } else if (Number.isFinite(rawValue)) {
      result[name] = rawValue;
    }
  }

  return result;
}

export type Ga4UserProperties = Record<string, string>;

/** GA4 user properties accept strings and have tighter 24/36 character limits. */
export function toGa4UserProperties(
  properties: Record<string, string | number | boolean | null | undefined>,
): Ga4UserProperties {
  const result: Ga4UserProperties = {};
  for (const [rawName, rawValue] of Object.entries(properties)) {
    if (rawValue == null || Object.keys(result).length >= 25) continue;
    const name = toGa4PropertyName(rawName, GA4_USER_PROPERTY_NAME_LIMIT);
    result[name] = String(rawValue).slice(0, GA4_USER_PROPERTY_VALUE_LIMIT);
  }
  return result;
}

/**
 * PostHog person properties. Unlike event properties these are a
 * last-write-wins store on the person: a key we stop sending keeps whatever
 * value it last had. So anything that must be *current* has to be written on
 * every sync, never conditionally — see `buildProAnalyticsProfile`. Each write
 * is a billable `$set` event, so the native module only sends keys whose value
 * changed since the last write it stored on the device.
 */
export type AnalyticsUserProperties = Record<string, string | number | boolean>;

// Super-property keys set once per session / user

/**
 * Stable user state, registered on every PostHog event (locally, at no cost)
 * and mirrored to GA4 user properties. The visible screen is not one:
 * `trackEvent` stamps `current_screen` on each event instead.
 */
export interface AnalyticsSuperProperties {
  is_pro?: boolean;
  pro_plan?: ProPlan;
  pro_period_type?: ProPeriodType;
  currency_code?: string;
  locale?: string;
  theme_mode?: string;
  theme_color?: string;
  display_mode?: 'money' | 'time';
}

// Pro subscription profile

/**
 * Which Pro plan the user is on. `other` covers an active entitlement whose
 * product identifier we don't recognise (a promo/test product, or a new SKU
 * added in RevenueCat before this mapping caught up) — it reads as Pro, just
 * not as one of the three shipping plans.
 */
export type ProPlan = 'free' | 'monthly' | 'annual' | 'lifetime' | 'other';

/**
 * Where the active entitlement is in its billing life, straight from the
 * store: `trial` is a free trial that has not charged yet. `none` means no
 * active entitlement, and `unknown` an active one the store did not describe.
 */
export type ProPeriodType = RevenueCatPeriodType | 'none' | 'unknown';

/**
 * Resolve the plan from the store product identifier. Matches by substring
 * rather than an exact SKU list on purpose: the identifiers differ between the
 * App Store and Play, and per-region/promo variants get suffixed, so an exact
 * list would silently degrade real subscribers to `other`.
 */
export function resolveProPlan(
  isPro: boolean,
  activeProductIdentifier: string | null | undefined,
): ProPlan {
  if (!isPro) return 'free';
  const id = activeProductIdentifier?.toLowerCase() ?? '';
  if (id.includes('lifetime')) return 'lifetime';
  if (id.includes('annual') || id.includes('year')) return 'annual';
  if (id.includes('month')) return 'monthly';
  return 'other';
}

export interface ProAnalyticsSource {
  isPro: boolean;
  activatedAt?: string | null;
  activeProductIdentifier?: string | null;
  expirationDate?: string | null;
  hasRenewingSubscription?: boolean;
  periodType?: RevenueCatPeriodType | null;
}

export interface ProAnalyticsProfile {
  /** Written to the PostHog person profile — the answer to "who is Pro today". */
  userProperties: AnalyticsUserProperties;
  /** Registered as super-properties so every *event* is segmentable by Pro. */
  superProperties: AnalyticsSuperProperties;
  /**
   * Stable fingerprint of the above. Pro state is re-fetched on every
   * foreground, which hands us a fresh object each time; comparing this instead
   * of the object keeps us from re-sending an identical profile on every
   * resume.
   */
  signature: string;
}

/**
 * Build the PostHog person profile for a user's Pro state.
 *
 * `is_pro`, `pro_plan`, `pro_period_type` and `pro_renewing` are written
 * unconditionally, because they must reflect *now* and a People profile never
 * forgets a key we stop sending. The three historical fields are written only
 * when known, and are deliberately allowed to go stale: once a subscription
 * lapses, "the plan they last held" and "when it ran out" are the interesting
 * facts, and blanking them would throw away the churn analysis they exist for.
 */
export function buildProAnalyticsProfile(source: ProAnalyticsSource): ProAnalyticsProfile {
  const { isPro, activatedAt, activeProductIdentifier, expirationDate } = source;
  const plan = resolveProPlan(isPro, activeProductIdentifier);
  // A trial that has not converted yet reads as Pro everywhere else, so this is
  // the only place a trial user can be told apart from a paying one.
  const periodType: ProPeriodType = isPro ? (source.periodType ?? 'unknown') : 'none';

  const userProperties: AnalyticsUserProperties = {
    is_pro: isPro,
    pro_plan: plan,
    pro_period_type: periodType,
    pro_renewing: source.hasRenewingSubscription ?? false,
  };

  if (activeProductIdentifier) userProperties.pro_product_id = activeProductIdentifier;
  if (activatedAt) userProperties.pro_since = activatedAt;
  if (expirationDate) userProperties.pro_expires_at = expirationDate;

  return {
    userProperties,
    superProperties: { is_pro: isPro, pro_plan: plan, pro_period_type: periodType },
    signature: JSON.stringify(userProperties),
  };
}
