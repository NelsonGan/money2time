import { useCallback } from 'react';

import { PRO_LIMITS } from '~/constants/proLimits';
import { useIsPro } from '~/context/ProContext';
import { I18n } from '~/lib/i18n';
import { requestOpenPaywall } from '~/services/paywallNavigation';

type LimitType =
  | 'accounts'
  | 'investment_accounts'
  | 'portfolio_holdings'
  | 'categories'
  | 'recurring'
  | 'wage_entries'
  | 'custom_logos'
  | 'custom_item_images'
  | 'subcurrencies'
  | 'albums'
  | 'items'
  | 'budget_templates'
  | 'receipts'
  | 'split_bills'
  | 'friend_groups'
  | 'goals'
  | 'loans'
  | 'instalments'
  | 'tax_profiles'
  | 'tax_claims';

const LIMIT_MAP: Record<LimitType, number> = {
  accounts: PRO_LIMITS.FREE_MAX_ACCOUNTS,
  investment_accounts: PRO_LIMITS.FREE_MAX_INVESTMENT_ACCOUNTS,
  portfolio_holdings: PRO_LIMITS.FREE_MAX_PORTFOLIO_HOLDINGS,
  categories: PRO_LIMITS.FREE_MAX_CATEGORIES,
  recurring: PRO_LIMITS.FREE_MAX_RECURRING_RULES,
  wage_entries: PRO_LIMITS.FREE_MAX_WAGE_ENTRIES,
  custom_logos: PRO_LIMITS.FREE_MAX_CUSTOM_LOGOS,
  custom_item_images: PRO_LIMITS.FREE_MAX_CUSTOM_LOGOS,
  subcurrencies: PRO_LIMITS.FREE_MAX_SUBCURRENCIES,
  albums: PRO_LIMITS.FREE_MAX_ALBUMS,
  items: PRO_LIMITS.FREE_MAX_ITEMS,
  budget_templates: PRO_LIMITS.FREE_MAX_BUDGET_TEMPLATES,
  receipts: PRO_LIMITS.FREE_MAX_RECEIPTS,
  split_bills: PRO_LIMITS.FREE_MAX_UNSETTLED_SPLIT_BILLS,
  friend_groups: PRO_LIMITS.FREE_MAX_FRIEND_GROUPS,
  goals: PRO_LIMITS.FREE_MAX_SAVINGS_GOALS,
  loans: PRO_LIMITS.FREE_MAX_LOANS,
  instalments: PRO_LIMITS.FREE_MAX_INSTALMENT_PLANS,
  tax_profiles: PRO_LIMITS.FREE_MAX_TAX_PROFILES,
  tax_claims: PRO_LIMITS.FREE_MAX_TAX_CLAIMS,
};

/**
 * Features with no free allowance at all, gated by {@link useProGate.requirePro}
 * rather than by a count. Kept separate from LimitType because there is no
 * number to put in LIMIT_MAP: zero is not a limit the user can approach.
 */
type ProOnlyFeature =
  | 'album_categories'
  | 'app_icon'
  | 'calendar_designs'
  | 'custom_card_designs'
  | 'custom_category_icons'
  | 'custom_subscription_logos'
  | 'icon_packs'
  | 'live_earnings_auto_start'
  | 'reimbursements'
  | 'tax_estimate'
  | 'tax_summary';

/**
 * Neither gate tracks the hit itself: the paywall it opens reports
 * `Pro Paywall Viewed` with the gate as its `source`, which is the same fact.
 */
export function useProGate() {
  const isPro = useIsPro();

  /**
   * Hard Pro gate. Opens the paywall and returns false for a free user, with no
   * free allowance first. Use for features that are Pro from the first use;
   * use {@link checkLimit} when free users get N of something.
   */
  const requirePro = useCallback(
    (feature: ProOnlyFeature): boolean => {
      if (isPro) return true;
      requestOpenPaywall(feature, I18n.t(`pro.limit_${feature}`));
      return false;
    },
    [isPro],
  );

  const checkLimit = useCallback(
    (type: LimitType, currentCount: number): boolean => {
      if (isPro) return true;
      const limit = LIMIT_MAP[type];
      if (currentCount < limit) return true;

      const messageKey = `pro.limit_${type}` as const;
      requestOpenPaywall(type, I18n.t(messageKey, { count: limit }));
      return false;
    },
    [isPro],
  );

  return { isPro, checkLimit, requirePro };
}
