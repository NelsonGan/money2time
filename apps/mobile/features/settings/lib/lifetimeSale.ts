import {
  isRevenueCatCustomerStateSubscriber,
  type RevenueCatCustomerState,
  type RevenueCatOffering,
  type RevenueCatPackage,
} from '~/services/revenueCat.shared';

export interface SaleDay {
  year: number;
  /** 1-12. */
  month: number;
  day: number;
}

/** Remote sale title: one string for every language, or a map keyed by locale. */
export type LifetimeSaleTitle = string | Readonly<Record<string, string>>;

/**
 * One Lifetime sale read from a RevenueCat offering's `metadata.lifetime_sale`.
 * Everything about when it runs, who sees it and what it is called lives in
 * RevenueCat so sales can be added, changed or removed without an app update.
 */
export interface LifetimeSale {
  /** Each sale opens itself once per phone, remembered under this id. */
  id: string;
  /** The RevenueCat offering that holds the sale product. */
  offeringIdentifier: string;
  /**
   * Regular offering identifiers eligible for this sale (the crossed-out price
   * comes from the member's own regular offering). `null` means any regular
   * offering whose Lifetime costs more than the sale.
   */
  regularOfferingIdentifiers: readonly string[] | null;
  /** Remote title, or `null` to fall back to the generic translated label. */
  title: LifetimeSaleTitle | null;
  /** First and last day, in the phone's own time zone. */
  firstDay: SaleDay;
  lastDay: SaleDay;
  /** Optional install-date gates. */
  installed?: {
    before?: string;
    minimumDaysAgo?: number;
  };
}

/** Key inside a RevenueCat offering's `metadata` that describes a Lifetime sale. */
export const LIFETIME_SALE_METADATA_KEY = 'lifetime_sale';

/** Paywall sources of the sale screen (README › Paywall sources). */
export const LIFETIME_SALE_PROMPT_SOURCE = 'lifetime_sale';
export const LIFETIME_SALE_SETTINGS_SOURCE = 'settings_lifetime_sale';
/** The ordinary paywall, opened from the sale for its monthly and annual plans. */
export const LIFETIME_SALE_OTHER_PLANS_SOURCE = 'lifetime_sale_plans';

const DAY_MS = 24 * 60 * 60 * 1000;
const SALE_DAY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const ISO_TIMESTAMP_PATTERN =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,3}))?(Z|([+-])(\d{2}):(\d{2}))$/;

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidCalendarDate(year: number, month: number, day: number): boolean {
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  );
}

/** Parses a `YYYY-MM-DD` calendar date, rejecting impossible dates like Feb 30. */
export function parseSaleDay(value: unknown): SaleDay | null {
  if (typeof value !== 'string') return null;
  const match = SALE_DAY_PATTERN.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (!isValidCalendarDate(year, month, day)) return null;
  return { year, month, day };
}

/**
 * Parses a complete ISO-8601 UTC/offset timestamp (e.g. `2027-03-01T00:00:00.000Z`),
 * rejecting incomplete strings and impossible calendar dates like Feb 30.
 */
export function parseIsoTimestamp(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  const match = ISO_TIMESTAMP_PATTERN.exec(trimmed);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = Number(match[6]);
  if (!isValidCalendarDate(year, month, day)) return null;
  if (hour > 23 || minute > 59 || second > 59) return null;
  if (match[8] !== 'Z') {
    const tzHour = Number(match[10]);
    const tzMinute = Number(match[11]);
    if (tzHour > 23 || tzMinute > 59) return null;
  }
  return Number.isFinite(Date.parse(trimmed)) ? trimmed : null;
}

function compareSaleDays(a: SaleDay, b: SaleDay): number {
  return a.year - b.year || a.month - b.month || a.day - b.day;
}

function parseTitle(value: unknown): LifetimeSaleTitle | null {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  if (!isPlainRecord(value)) return null;
  const entries: Record<string, string> = {};
  for (const [key, raw] of Object.entries(value)) {
    const locale = key.trim();
    if (!locale || typeof raw !== 'string') continue;
    const text = raw.trim();
    if (text.length > 0) entries[locale] = text;
  }
  return Object.keys(entries).length > 0 ? entries : null;
}

/**
 * Parses `metadata.lifetime_sale` on a RevenueCat offering. Targeting and date
 * fields fail closed: an explicitly supplied `null` or malformed constraint
 * ignores the sale rather than exposing it to unintended members.
 */
export function parseLifetimeSaleMetadata(
  offeringIdentifier: string,
  metadata: Record<string, unknown> | undefined,
): LifetimeSale | null {
  if (!offeringIdentifier || !isPlainRecord(metadata)) return null;
  const raw = metadata[LIFETIME_SALE_METADATA_KEY];
  if (!isPlainRecord(raw)) return null;

  const id = typeof raw.id === 'string' ? raw.id.trim() : '';
  if (!id) return null;

  const firstDay = parseSaleDay(raw.firstDay);
  const lastDay = parseSaleDay(raw.lastDay);
  if (!firstDay || !lastDay || compareSaleDays(firstDay, lastDay) > 0) return null;

  let regularOfferingIdentifiers: readonly string[] | null = null;
  if (raw.regularOfferings !== undefined) {
    if (!Array.isArray(raw.regularOfferings)) return null;
    const ids: string[] = [];
    for (const entry of raw.regularOfferings) {
      if (typeof entry !== 'string') return null;
      const trimmed = entry.trim();
      if (!trimmed) return null;
      ids.push(trimmed);
    }
    regularOfferingIdentifiers = ids;
  }

  let installedBefore: string | undefined;
  if (raw.installedBefore !== undefined) {
    const parsed = parseIsoTimestamp(raw.installedBefore);
    if (!parsed) return null;
    installedBefore = parsed;
  }

  let minimumDaysAgo: number | undefined;
  if (raw.minimumDaysAgo !== undefined) {
    if (
      typeof raw.minimumDaysAgo !== 'number' ||
      !Number.isFinite(raw.minimumDaysAgo) ||
      raw.minimumDaysAgo < 0
    ) {
      return null;
    }
    minimumDaysAgo = raw.minimumDaysAgo;
  }

  const installed =
    installedBefore !== undefined || minimumDaysAgo !== undefined
      ? {
          ...(installedBefore !== undefined ? { before: installedBefore } : {}),
          ...(minimumDaysAgo !== undefined ? { minimumDaysAgo } : {}),
        }
      : undefined;

  return {
    id,
    offeringIdentifier,
    regularOfferingIdentifiers,
    title: parseTitle(raw.title),
    firstDay,
    lastDay,
    ...(installed ? { installed } : {}),
  };
}

function normalizeLocaleTag(locale: string): string {
  return locale.trim().replace(/_/g, '-').toLowerCase();
}

/**
 * Picks the localized title from a remote sale, falling back through base
 * language, English (`en`), and finally the caller's translated fallback.
 */
export function resolveLifetimeSaleTitle(
  sale: LifetimeSale,
  locale: string,
  fallback: string,
): string {
  if (!sale.title) return fallback;
  if (typeof sale.title === 'string') return sale.title;

  const byTag = new Map<string, string>();
  for (const [key, value] of Object.entries(sale.title)) {
    byTag.set(normalizeLocaleTag(key), value);
  }

  const normalized = normalizeLocaleTag(locale);
  if (normalized) {
    const exact = byTag.get(normalized);
    if (exact) return exact;
    const base = normalized.split('-')[0];
    if (base) {
      const baseMatch = byTag.get(base);
      if (baseMatch) return baseMatch;
    }
  }
  return byTag.get('en') ?? fallback;
}

/** Midnight when the sale opens, in the phone's local time zone. */
export function lifetimeSaleOpensAt({ firstDay }: LifetimeSale): Date {
  return new Date(firstDay.year, firstDay.month - 1, firstDay.day);
}

/** The sale's last day, to show as "Offer ends …". */
export function lifetimeSaleLastDay({ lastDay }: LifetimeSale): Date {
  return new Date(lastDay.year, lastDay.month - 1, lastDay.day);
}

/** Midnight after the last day. */
export function lifetimeSaleClosesAt({ lastDay }: LifetimeSale): Date {
  return new Date(lastDay.year, lastDay.month - 1, lastDay.day + 1);
}

export function isLifetimeSaleOpen(sale: LifetimeSale, now: Date): boolean {
  return now >= lifetimeSaleOpensAt(sale) && now < lifetimeSaleClosesAt(sale);
}

/**
 * Next local timestamp after `now` at which any remote sale in `allOfferings`
 * opens or closes, so cached store state can refresh across midnight.
 */
export function nextLifetimeSaleBoundaryAt(
  allOfferings: readonly RevenueCatOffering[],
  now: Date,
): number | null {
  const nowMs = now.getTime();
  let earliest: number | null = null;
  for (const candidate of allOfferings) {
    const sale = parseLifetimeSaleMetadata(candidate.identifier, candidate.metadata);
    if (!sale) continue;
    const opens = lifetimeSaleOpensAt(sale).getTime();
    const closes = lifetimeSaleClosesAt(sale).getTime();
    for (const boundary of [opens, closes]) {
      if (boundary > nowMs && (earliest === null || boundary < earliest)) {
        earliest = boundary;
      }
    }
  }
  return earliest;
}

/**
 * Whether this member's account state allows receiving a Lifetime sale at all
 * (without Lifetime, onboarded, known store status). A trial or subscription,
 * running or over, keeps it. Anything not known yet is a no.
 */
export function canReceiveLifetimeSale(input: {
  isPro: boolean;
  isStatusKnown: boolean;
  onboardingCompleted: boolean;
  customerState: RevenueCatCustomerState | null;
}): boolean {
  const { customerState } = input;
  if (!input.isStatusKnown || !input.onboardingCompleted || !customerState) return false;
  if (input.isPro) {
    // The rest have Lifetime, or Pro through their account.
    return isRevenueCatCustomerStateSubscriber(customerState);
  }
  // Still billed without Pro: the store has yet to sort that out.
  if (customerState.hasRenewingSubscription) return false;
  // A purchase that never expires was a Lifetime, since refunded.
  if (customerState.latestPurchaseDate && !customerState.expirationDate) return false;
  return true;
}

/** Checks a sale's optional install-date rules against `firstAppOpen`. */
export function meetsLifetimeSaleInstallRules(
  sale: LifetimeSale,
  firstAppOpen: string | null,
  now: Date,
): boolean {
  const { installed } = sale;
  if (!installed) return true;
  const installedAt = firstAppOpen ? new Date(firstAppOpen).getTime() : Number.NaN;
  if (!Number.isFinite(installedAt)) return false;
  if (installed.before !== undefined && installedAt >= new Date(installed.before).getTime()) {
    return false;
  }
  if (
    installed.minimumDaysAgo !== undefined &&
    now.getTime() - installedAt < installed.minimumDaysAgo * DAY_MS
  ) {
    return false;
  }
  return true;
}

/** Whether this member is eligible for a specific open Lifetime sale right now. */
export function isEligibleForLifetimeSale(
  sale: LifetimeSale,
  input: {
    isPro: boolean;
    isStatusKnown: boolean;
    onboardingCompleted: boolean;
    customerState: RevenueCatCustomerState | null;
    firstAppOpen: string | null;
    now: Date;
  },
): boolean {
  if (!isLifetimeSaleOpen(sale, input.now)) return false;
  if (!canReceiveLifetimeSale(input)) return false;
  return meetsLifetimeSaleInstallRules(sale, input.firstAppOpen, input.now);
}

export interface LifetimeSaleOffer {
  sale: LifetimeSale;
  offeringIdentifier: string;
  /** The regular offering this offer was calculated against. */
  regularOfferingIdentifier: string;
  salePackage: RevenueCatPackage;
  regularPriceLabel: string;
  percentOff: number;
}

const lifetimeOf = (offering: RevenueCatOffering | null) =>
  offering?.packages.find((pkg) => pkg.packageType.toUpperCase() === 'LIFETIME') ?? null;

/**
 * Computes the sale discount on the fly next to the member's own regular
 * Lifetime price, or `null` when it is not a real saving on the regular
 * Lifetime (another price set, another currency, a product the store does not
 * sell yet).
 */
export function buildLifetimeSaleOffer(
  sale: LifetimeSale,
  regular: RevenueCatOffering | null,
  saleOffering: RevenueCatOffering | null,
): LifetimeSaleOffer | null {
  const regularPackage = lifetimeOf(regular);
  const salePackage = lifetimeOf(saleOffering);
  if (!regular || !saleOffering || !regularPackage || !salePackage) return null;
  if (regular.identifier === saleOffering.identifier) return null;
  const isRegularPriceSet =
    sale.regularOfferingIdentifiers === null ||
    sale.regularOfferingIdentifiers.includes(regular.identifier);
  if (!isRegularPriceSet) return null;
  if (regularPackage.currencyCode !== salePackage.currencyCode) return null;
  if (!(salePackage.price > 0) || !(regularPackage.price > salePackage.price)) return null;
  // Rounded down, so the screen never claims more than the member saves. The
  // sliver keeps an exact 20% from reading as 19.999….
  const saved = (regularPackage.price - salePackage.price) / regularPackage.price;
  const percentOff = Math.floor(saved * 100 + 1e-6);
  if (percentOff < 1) return null;
  return {
    sale,
    offeringIdentifier: saleOffering.identifier,
    regularOfferingIdentifier: regular.identifier,
    salePackage,
    regularPriceLabel: regularPackage.localizedPriceString,
    percentOff,
  };
}

/**
 * Discovers every valid, open, eligible remote sale across `allOfferings`,
 * calculates each discount against `regular`, and picks the best matching
 * offer deterministically (highest saving, then lowest price, then ending
 * soonest, then id).
 */
export function resolveActiveLifetimeSaleOffer(
  allOfferings: readonly RevenueCatOffering[],
  regular: RevenueCatOffering | null,
  firstAppOpen: string | null,
  now: Date,
): LifetimeSaleOffer | null {
  if (!regular) return null;
  const matches: LifetimeSaleOffer[] = [];
  for (const candidate of allOfferings) {
    const sale = parseLifetimeSaleMetadata(candidate.identifier, candidate.metadata);
    if (!sale) continue;
    if (!isLifetimeSaleOpen(sale, now)) continue;
    if (!meetsLifetimeSaleInstallRules(sale, firstAppOpen, now)) continue;
    const offer = buildLifetimeSaleOffer(sale, regular, candidate);
    if (offer) matches.push(offer);
  }
  if (matches.length === 0) return null;
  matches.sort(
    (a, b) =>
      b.percentOff - a.percentOff ||
      a.salePackage.price - b.salePackage.price ||
      compareSaleDays(a.sale.lastDay, b.sale.lastDay) ||
      a.sale.id.localeCompare(b.sale.id),
  );
  return matches[0] ?? null;
}
