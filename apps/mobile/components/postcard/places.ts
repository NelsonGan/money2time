import type { PlaceId } from './scenes.generated';

/**
 * Where a language is at home, unless `HOME_IN_REGION` has a place for the phone's
 * region. Most people who use the app are Malaysian, so English and Chinese are at
 * home there, as Malay is: on a phone from the United States or China too, by choice.
 */
const HOME_OF_LOCALE: Record<string, PlaceId> = {
  da: 'copenhagen',
  de: 'berlin',
  en: 'kuala-lumpur',
  es: 'la-mancha',
  fil: 'mayon',
  fr: 'paris',
  hi: 'agra',
  id: 'jakarta',
  it: 'rome',
  ja: 'fuji',
  ko: 'seoul',
  ms: 'kuala-lumpur',
  nb: 'lofoten',
  nl: 'amsterdam',
  pl: 'warsaw',
  // The app's Portuguese is Brazilian.
  pt: 'rio-de-janeiro',
  ru: 'saint-petersburg',
  sv: 'stockholm',
  th: 'bangkok',
  tr: 'istanbul',
  uk: 'kyiv',
  vi: 'ha-long',
  zh: 'george-town',
  'zh-Hant': 'george-town',
};

/**
 * A language is spoken in more than one country, and people can take the wrong one
 * personally: someone in Brazil, Hong Kong or Ukraine sees their own place, not
 * the one the language is named after.
 */
const HOME_IN_REGION: Record<string, Record<string, PlaceId>> = {
  de: { CH: 'zermatt' },
  en: {
    AU: 'sydney',
    CA: 'banff',
    GB: 'london',
    NZ: 'queenstown',
    SG: 'singapore',
    ZA: 'cape-town',
  },
  es: { MX: 'mexico-city' },
  fr: { CA: 'banff', CH: 'zermatt' },
  it: { CH: 'zermatt' },
  ms: { SG: 'singapore' },
  pt: { PT: 'lisbon' },
  ru: { UA: 'kyiv' },
  zh: {
    HK: 'hong-kong',
    MO: 'macau',
    SG: 'singapore',
    TW: 'taipei',
  },
  'zh-Hant': {
    HK: 'hong-kong',
    MO: 'macau',
    SG: 'singapore',
    TW: 'taipei',
  },
};

const HOME_OF_CURRENCY: Record<string, PlaceId> = {
  AED: 'dubai',
  AUD: 'sydney',
  BDT: 'dhaka',
  BRL: 'rio-de-janeiro',
  CAD: 'banff',
  CHF: 'zermatt',
  CNY: 'beijing',
  DKK: 'copenhagen',
  GBP: 'london',
  HKD: 'hong-kong',
  IDR: 'jakarta',
  INR: 'agra',
  JPY: 'fuji',
  KRW: 'seoul',
  MOP: 'macau',
  MXN: 'mexico-city',
  MYR: 'kuala-lumpur',
  NOK: 'lofoten',
  NZD: 'queenstown',
  PHP: 'mayon',
  PKR: 'lahore',
  PLN: 'warsaw',
  RUB: 'saint-petersburg',
  SEK: 'stockholm',
  SGD: 'singapore',
  THB: 'bangkok',
  TRY: 'istanbul',
  TWD: 'taipei',
  UAH: 'kyiv',
  USD: 'new-york',
  VND: 'ha-long',
  ZAR: 'cape-town',
};

/** The euro belongs to many countries: the phone's own first, then the language's. */
const EURO_REGIONS: Record<string, PlaceId> = {
  DE: 'berlin',
  ES: 'la-mancha',
  FR: 'paris',
  IT: 'rome',
  NL: 'amsterdam',
  PT: 'lisbon',
};
const EURO_LOCALES = new Set(['de', 'es', 'fr', 'it', 'nl']);

export function placeForLocale(locale: string, region: string | null): PlaceId {
  return (region && HOME_IN_REGION[locale]?.[region]) || HOME_OF_LOCALE[locale] || 'anywhere';
}

/** `anywhere`, a signpost and a balloon, for a currency without a card of its own. */
export function placeForCurrency(code: string, locale: string, region: string | null): PlaceId {
  if (code === 'EUR') {
    if (region && EURO_REGIONS[region]) return EURO_REGIONS[region];
    return EURO_LOCALES.has(locale) ? (HOME_OF_LOCALE[locale] ?? 'paris') : 'paris';
  }
  return HOME_OF_CURRENCY[code] ?? 'anywhere';
}

/** The place's name in the translations. `anywhere` has none. */
export function placeNameKey(place: PlaceId): string | null {
  return place === 'anywhere' ? null : `postcard.places.${place.replace(/-/g, '_')}`;
}
