import { flagEmojiForCountry } from '~/features/albums/lib/flagEmoji';

/**
 * Countries the setup's first step lists: where the app's users mostly are.
 * Anyone else picks "Other country". English names are the fallback where the
 * device cannot name a region.
 */
export const COUNTRY_NAMES: Record<string, string> = {
  MY: 'Malaysia',
  SG: 'Singapore',
  ID: 'Indonesia',
  PH: 'Philippines',
  TH: 'Thailand',
  VN: 'Vietnam',
  BN: 'Brunei',
  IN: 'India',
  HK: 'Hong Kong',
  TW: 'Taiwan',
  CN: 'China',
  JP: 'Japan',
  KR: 'South Korea',
  AU: 'Australia',
  NZ: 'New Zealand',
  GB: 'United Kingdom',
  IE: 'Ireland',
  US: 'United States',
  CA: 'Canada',
  DE: 'Germany',
  FR: 'France',
  NL: 'Netherlands',
  ES: 'Spain',
  IT: 'Italy',
  PT: 'Portugal',
  PL: 'Poland',
  SE: 'Sweden',
  NO: 'Norway',
  DK: 'Denmark',
  TR: 'Türkiye',
  UA: 'Ukraine',
  AE: 'United Arab Emirates',
  SA: 'Saudi Arabia',
  BR: 'Brazil',
  MX: 'Mexico',
};

/** "Other country": not a region, so it has no flag or region name. */
export const OTHER_COUNTRY = 'other';

/**
 * Countries checked and left out for good, by the text that says why
 * (`<reason>_title`, `<reason>_body` in the tax copy): asking for them would
 * not help.
 */
const NOTHING_TO_CLAIM: Record<string, 'nothing' | 'no_reliefs'> = {
  AE: 'nothing',
  BN: 'nothing',
  SA: 'nothing',
};

export interface CountryChoice {
  code: string;
  name: string;
  flag: string | null;
  supported: boolean;
  /** Why it will not be supported, when that is known. */
  nothingToClaim: 'nothing' | 'no_reliefs' | null;
}

let displayNames: Intl.DisplayNames | null | undefined;

function regionName(code: string, locale: string): string {
  if (displayNames === undefined) {
    try {
      displayNames = new Intl.DisplayNames([locale], { type: 'region' });
    } catch {
      displayNames = null;
    }
  }
  try {
    return displayNames?.of(code) ?? COUNTRY_NAMES[code] ?? code;
  } catch {
    return COUNTRY_NAMES[code] ?? code;
  }
}

/** The list: the person's own country, the other supported ones by name, then the rest. */
export function countryChoices(
  supportedCodes: readonly string[],
  locale: string,
  own: string | null = null,
): CountryChoice[] {
  const supported = new Set(supportedCodes);
  const rank = (choice: CountryChoice) => (choice.code === own ? 0 : choice.supported ? 1 : 2);
  return Object.keys(COUNTRY_NAMES)
    .map((code) => ({
      code,
      name: regionName(code, locale),
      flag: flagEmojiForCountry(code),
      supported: supported.has(code),
      nothingToClaim: NOTHING_TO_CLAIM[code] ?? null,
    }))
    .sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name, locale));
}

/**
 * The supported country a person most likely files in: where their phone is
 * set, when it uses their main currency; else the only one that does; else,
 * with a currency no supported country has, where their phone is set. Pure.
 */
export function likelyTaxCountry(
  countries: readonly { code: string; currency: string }[],
  region: string | null,
  currency: string,
): string | null {
  const own = countries.filter((country) => country.currency === currency);
  const here = (own.length > 0 ? own : countries).find((country) => country.code === region);
  return here?.code ?? (own.length === 1 ? (own[0]?.code ?? null) : null);
}
