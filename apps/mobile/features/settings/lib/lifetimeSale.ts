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
  // Rounded down, so the screen never claims more than the member saves. The
  // sliver keeps an exact 20% from reading as 19.999….
  const saved = (regularPackage.price - salePackage.price) / regularPackage.price;
  const percentOff = Math.floor(saved * 100 + 1e-6);
  if (percentOff < 1) return null;
  return {
    offeringIdentifier: sale.identifier,
    salePackage,
    regularPriceLabel: regularPackage.localizedPriceString,
    percentOff,
  };
}

/** How wide a character of the heavy type is, in ems (on the wide side). */
function characterEms(character: string): number {
  // Marks sit on the letter before them (Hindi, Thai).
  if (/\p{M}/u.test(character)) return 0;
  if (/\d/.test(character)) return 0.68;
  if (/\s/.test(character)) return 0.3;
  if (/[.,'’·-]/.test(character)) return 0.36;
  if (/\p{Ll}/u.test(character)) return 0.64;
  // Capitals and currency signs; wide scripts take a full em.
  return character.charCodeAt(0) > 0x2fff ? 1 : 0.85;
}

/**
 * The largest size, up to `largest`, that keeps heavy text on one line:
 * "RM129.90" is short, "Rp 759,000.00" is not. Worked out here because
 * Android's `adjustsFontSizeToFit` can drop the end of the text.
 */
export function fitFontSize(label: string, width: number, largest: number): number {
  const ems = [...label].reduce((total, character) => total + characterEms(character), 0);
  if (width <= 0 || ems <= 0) return largest;
  return Math.min(largest, Math.floor(width / ems));
}
