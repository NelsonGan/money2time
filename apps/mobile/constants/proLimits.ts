export const PRO_LIMITS = {
  FREE_MAX_ACCOUNTS: 6,
  /** Free users can have this many investment accounts, on top of the accounts above. */
  FREE_MAX_INVESTMENT_ACCOUNTS: 3,
  /** Free users can own this many investments at once in each portfolio; sold ones do not count. */
  FREE_MAX_PORTFOLIO_HOLDINGS: 3,
  FREE_MAX_CATEGORIES: 9,
  FREE_MAX_RECURRING_RULES: 5,
  FREE_MAX_WAGE_ENTRIES: 5,
  /** Free users can upload this many custom account logos. */
  FREE_MAX_CUSTOM_LOGOS: 2,
  /** Free users can add this many sub-currencies for multi-currency tracking. */
  FREE_MAX_SUBCURRENCIES: 1,
  /** Free users can hold-to-record this many times total (lifetime, not per-day). */
  FREE_VOICE_TOTAL_USES: 15,
  /** Free users can create this many albums (trips). */
  FREE_MAX_ALBUMS: 3,
  /** Free users can track this many cost-per-day items. */
  FREE_MAX_ITEMS: 5,
  /** Free users can create this many budget templates. */
  FREE_MAX_BUDGET_TEMPLATES: 1,
  /** Free users can have this many non-archived savings goals at once. */
  FREE_MAX_SAVINGS_GOALS: 2,
  /** Free users can track this many non-archived loans at once. */
  FREE_MAX_LOANS: 1,
  /** Free users can have this many instalment plans still being paid at once. */
  FREE_MAX_INSTALMENT_PLANS: 2,
  /** Free users can keep this many tax profiles (one return for one year). */
  FREE_MAX_TAX_PROFILES: 1,
  /** Free users can claim this many transactions toward tax relief, across profiles. */
  FREE_MAX_TAX_CLAIMS: 10,
  /** Free users can attach this many receipt images in total (across all transactions). */
  FREE_MAX_RECEIPTS: 30,
  /**
   * Free users can scan this many receipts in total, for life (it was per
   * calendar month from 2026-11-20 to 2026-11-27), enforced by the
   * receipt-scanner Worker (`FREE_LIMIT` / `FREE_INTERVAL`).
   */
  FREE_MAX_RECEIPT_SCANS: 20,
  /**
   * Pro users can scan this many receipts per calendar month (server-enforced).
   * The paywall advertises Pro scans as unlimited; this fair-use cap only
   * surfaces in the limit-reached alert if a Pro user actually hits it.
   */
  PRO_MAX_RECEIPT_SCANS: 500,
  /**
   * Free users can have AI auto-review this many notifications in total —
   * lifetime (server-enforced, NOTIFICATION_FREE_LIMIT in the Worker). Pro is
   * advertised as unlimited; the Worker keeps a monthly fair-use cap.
   */
  FREE_MAX_NOTIFICATION_AI_REVIEWS: 40,
  /** Free users can have this many unsettled split bills at once (counted per transaction). */
  FREE_MAX_UNSETTLED_SPLIT_BILLS: 3,
  /** Free users can save this many friend groups (split presets); Pro has no limit. */
  FREE_MAX_FRIEND_GROUPS: 2,
  /**
   * Free users can auto-log this many tap-to-pay transactions from the iOS
   * Shortcuts automation (lifetime, not per-month). Enforced in the App Intent
   * via the catalog's `remaining`, never at drain time — a transaction that has
   * already been captured must not be dropped on the way in.
   */
  FREE_MAX_AUTO_LOGS: 100,
} as const;

export const PRO_TREND_TYPES = [
  'expense_trend',
  'income_trend',
  'category_trend',
  'expense_sentiment',
  'asset_history',
] as const;

export type ProTrendType = (typeof PRO_TREND_TYPES)[number];
