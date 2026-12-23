import {
  DEV_MOCK_OFFERING,
  type RevenueCatCustomerState,
  type RevenueCatOffering,
  type RevenueCatPackage,
} from '~/services/revenueCat.shared';

/**
 * The Lifetime sale (README › Lifetime sale): a cheaper Lifetime product shown
 * to long-time free members for a few days. To run another one, change `id`
 * (each sale shows itself once), the dates and, for a new price, the offering.
 */
export const LIFETIME_SALE = {
  id: 'year_end_2026',
  /** The RevenueCat offering that holds the sale product (README › Price tiers). */
  offeringIdentifier: 'pro_sale_lifetime_rm129',
  /**
   * The price set the crossed-out price must come from. A customer in a price
   * test is served another one: they get no sale, so the test stays clean.
   */
  regularOfferingIdentifier: 'pro',
  /** First and last day, in the phone's own time zone (month is 1-12). */
  firstDay: { year: 2026, month: 12, day: 28 },
  lastDay: { year: 2027, month: 1, day: 3 },
  minimumDaysSinceInstall: 60,
  /**
   * When the price tests started. They enrol new customers only, and their
   * control group is served the regular prices too, so the install date is what
   * keeps every enrolled customer out.
   */
  installedBefore: '2026-12-04T00:00:00.000Z',
} as const;

/** The flag's variant that shows the sale; anything else (`control`, off) hides it. */
export const LIFETIME_SALE_VARIANT = 'sale';

/** Paywall sources of the sale screen (README › Paywall sources). */
export const LIFETIME_SALE_PROMPT_SOURCE = 'lifetime_sale';
export const LIFETIME_SALE_SETTINGS_SOURCE = 'settings_lifetime_sale';
/** The ordinary paywall, opened from the sale for its monthly and annual plans. */
export const LIFETIME_SALE_OTHER_PLANS_SOURCE = 'lifetime_sale_plans';

const DAY_MS = 24 * 60 * 60 * 1000;

/** The sale's last day, to show as "Offer ends …". */
export function lifetimeSaleLastDay(): Date {
  const { year, month, day } = LIFETIME_SALE.lastDay;
  return new Date(year, month - 1, day);
}

export function isLifetimeSaleOpen(now: Date): boolean {
  const { firstDay, lastDay } = LIFETIME_SALE;
  const opens = new Date(firstDay.year, firstDay.month - 1, firstDay.day);
  const closes = new Date(lastDay.year, lastDay.month - 1, lastDay.day + 1);
  return now >= opens && now < closes;
}

/**
 * Whether this member may be offered the sale: free, never had a trial or a
 * purchase, and installed long enough ago. Anything not known yet (Pro status,
 * purchase history, install date) is a no.
 */
export function isEligibleForLifetimeSale(input: {
  isPro: boolean;
  isStatusKnown: boolean;
  onboardingCompleted: boolean;
  customerState: Pick<
    RevenueCatCustomerState,
    'activatedAt' | 'latestPurchaseDate' | 'hasRenewingSubscription'
  > | null;
  firstAppOpen: string | null;
  now: Date;
}): boolean {
  if (!isLifetimeSaleOpen(input.now)) return false;
  if (!input.isStatusKnown || input.isPro || !input.onboardingCompleted) return false;
  const { customerState } = input;
  if (!customerState || customerState.hasRenewingSubscription) return false;
  if (customerState.activatedAt || customerState.latestPurchaseDate) return false;
  const installedAt = input.firstAppOpen ? new Date(input.firstAppOpen).getTime() : Number.NaN;
  if (!Number.isFinite(installedAt)) return false;
  if (installedAt >= new Date(LIFETIME_SALE.installedBefore).getTime()) return false;
  return input.now.getTime() - installedAt >= LIFETIME_SALE.minimumDaysSinceInstall * DAY_MS;
}

export interface LifetimeSaleOffer {
  offeringIdentifier: string;
  salePackage: RevenueCatPackage;
  regularPriceLabel: string;
  percentOff: number;
}

const lifetimeOf = (offering: RevenueCatOffering | null) =>
  offering?.packages.find((pkg) => pkg.packageType.toUpperCase() === 'LIFETIME') ?? null;

/**
 * The sale next to the member's own regular price, or null when it is not a
 * real saving on the regular Lifetime (another price set, another currency, a
 * product the store does not sell yet).
 */
export function buildLifetimeSaleOffer(
  regular: RevenueCatOffering | null,
  sale: RevenueCatOffering | null,
): LifetimeSaleOffer | null {
  const regularPackage = lifetimeOf(regular);
  const salePackage = lifetimeOf(sale);
  if (!regular || !sale || !regularPackage || !salePackage) return null;
  // The mock is only ever loaded in development.
  const isRegularPriceSet =
    regular.identifier === LIFETIME_SALE.regularOfferingIdentifier ||
    regular.identifier === DEV_MOCK_OFFERING.identifier;
  if (!isRegularPriceSet) return null;
  if (regularPackage.currencyCode !== salePackage.currencyCode) return null;
  if (!(salePackage.price > 0)) return null;
  // Rounded down, so the screen never claims more than the member saves.
  const percentOff = Math.floor((1 - salePackage.price / regularPackage.price) * 100);
  if (percentOff < 1) return null;
  return {
    offeringIdentifier: sale.identifier,
    salePackage,
    regularPriceLabel: regularPackage.localizedPriceString,
    percentOff,
  };
}
