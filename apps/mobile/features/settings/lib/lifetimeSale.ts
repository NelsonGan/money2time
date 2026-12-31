import {
  DEV_MOCK_OFFERING,
  isRevenueCatCustomerStateSubscriber,
  type RevenueCatCustomerState,
  type RevenueCatOffering,
  type RevenueCatPackage,
} from '~/services/revenueCat.shared';

interface SaleDay {
  year: number;
  /** 1-12. */
  month: number;
  day: number;
}

/** One Lifetime sale: a cheaper Lifetime product, shown to some members for a few days. */
export interface LifetimeSale {
  /** Each sale opens itself once per phone, remembered under this id. */
  id: string;
  /** The RevenueCat offering that holds the sale product (README › Price tiers). */
  offeringIdentifier: string;
  /**
   * The price sets the crossed-out price may come from. A member served another
   * one gets no sale: this is what keeps each sale to its own members.
   */
  regularOfferingIdentifiers: readonly string[];
  titleKey: 'pro.lifetime_sale_title' | 'pro.lifetime_sale_title_new_year';
  /** First and last day, in the phone's own time zone. */
  firstDay: SaleDay;
  lastDay: SaleDay;
  /** Only members who installed before this moment, and at least this long ago. */
  installed?: { before: string; minimumDaysAgo: number };
}

/** Every Lifetime sale (README › Lifetime sale). Their days must never overlap. */
export const LIFETIME_SALES: readonly LifetimeSale[] = [
  {
    id: 'year_end_2026',
    offeringIdentifier: 'pro_sale_lifetime_rm129',
    regularOfferingIdentifiers: ['pro'],
    titleKey: 'pro.lifetime_sale_title',
    firstDay: { year: 2026, month: 12, day: 28 },
    lastDay: { year: 2027, month: 1, day: 3 },
    installed: { before: '2026-12-04T00:00:00.000Z', minimumDaysAgo: 60 },
  },
  {
    id: 'new_year_2027',
    offeringIdentifier: 'pro_sale_lifetime_v1',
    regularOfferingIdentifiers: ['pro_v2', 'pro_v3'],
    titleKey: 'pro.lifetime_sale_title_new_year',
    firstDay: { year: 2027, month: 1, day: 12 },
    lastDay: { year: 2027, month: 1, day: 18 },
  },
];

/** Paywall sources of the sale screen (README › Paywall sources). */
export const LIFETIME_SALE_PROMPT_SOURCE = 'lifetime_sale';
export const LIFETIME_SALE_SETTINGS_SOURCE = 'settings_lifetime_sale';
/** The ordinary paywall, opened from the sale for its monthly and annual plans. */
export const LIFETIME_SALE_OTHER_PLANS_SOURCE = 'lifetime_sale_plans';

const DAY_MS = 24 * 60 * 60 * 1000;

/** The sale's last day, to show as "Offer ends …". */
export function lifetimeSaleLastDay({ lastDay }: LifetimeSale): Date {
  return new Date(lastDay.year, lastDay.month - 1, lastDay.day);
}

/** Midnight after the last day. */
export function lifetimeSaleClosesAt({ lastDay }: LifetimeSale): Date {
  return new Date(lastDay.year, lastDay.month - 1, lastDay.day + 1);
}

export function isLifetimeSaleOpen(sale: LifetimeSale, now: Date): boolean {
  const { firstDay } = sale;
  const opens = new Date(firstDay.year, firstDay.month - 1, firstDay.day);
  return now >= opens && now < lifetimeSaleClosesAt(sale);
}

/** The sale running now, whoever it is for. */
export function getOpenLifetimeSale(now: Date): LifetimeSale | null {
  return LIFETIME_SALES.find((sale) => isLifetimeSaleOpen(sale, now)) ?? null;
}

/**
 * Whether this member may be offered the sale running now: without Lifetime, and
 * installed when that sale asks for. Which prices they are served is checked with
 * the store (`buildLifetimeSaleOffer`). A trial or a subscription, running or over, keeps it.
 * Anything not known yet (Pro status, purchase history, install date) is a no.
 */
export function isEligibleForLifetimeSale(input: {
  isPro: boolean;
  isStatusKnown: boolean;
  onboardingCompleted: boolean;
  customerState: RevenueCatCustomerState | null;
  firstAppOpen: string | null;
  now: Date;
}): boolean {
  const sale = getOpenLifetimeSale(input.now);
  if (!sale) return false;
  const { customerState } = input;
  if (!input.isStatusKnown || !input.onboardingCompleted || !customerState) return false;
  if (input.isPro) {
    // The rest have Lifetime, or Pro through their account.
    if (!isRevenueCatCustomerStateSubscriber(customerState)) return false;
  } else {
    // Still billed without Pro: the store has yet to sort that out.
    if (customerState.hasRenewingSubscription) return false;
    // A purchase that never expires was a Lifetime, since refunded.
    if (customerState.latestPurchaseDate && !customerState.expirationDate) return false;
  }
  if (!sale.installed) return true;
  const installedAt = input.firstAppOpen ? new Date(input.firstAppOpen).getTime() : Number.NaN;
  if (!Number.isFinite(installedAt)) return false;
  if (installedAt >= new Date(sale.installed.before).getTime()) return false;
  return input.now.getTime() - installedAt >= sale.installed.minimumDaysAgo * DAY_MS;
}

export interface LifetimeSaleOffer {
  sale: LifetimeSale;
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
  sale: LifetimeSale,
  regular: RevenueCatOffering | null,
  saleOffering: RevenueCatOffering | null,
): LifetimeSaleOffer | null {
  const regularPackage = lifetimeOf(regular);
  const salePackage = lifetimeOf(saleOffering);
  if (!regular || !saleOffering || !regularPackage || !salePackage) return null;
  // The mock is only ever loaded in development.
  const isRegularPriceSet =
    sale.regularOfferingIdentifiers.includes(regular.identifier) ||
    regular.identifier === DEV_MOCK_OFFERING.identifier;
  if (!isRegularPriceSet) return null;
  if (regularPackage.currencyCode !== salePackage.currencyCode) return null;
  if (!(salePackage.price > 0)) return null;
  // Rounded down, so the screen never claims more than the member saves. The
  // sliver keeps an exact 20% from reading as 19.999….
  const saved = (regularPackage.price - salePackage.price) / regularPackage.price;
  const percentOff = Math.floor(saved * 100 + 1e-6);
  if (percentOff < 1) return null;
  return {
    sale,
    offeringIdentifier: saleOffering.identifier,
    salePackage,
    regularPriceLabel: regularPackage.localizedPriceString,
    percentOff,
  };
}
