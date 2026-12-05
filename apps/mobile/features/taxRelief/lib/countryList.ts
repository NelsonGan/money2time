import { flagEmojiForCountry } from '~/features/albums/lib/flagEmoji';

/**
 * Countries the setup's first step lists, beyond the supported ones (which
 * lead): where the app's users mostly are. Anyone else picks "Other country".
 * English names are the fallback where the device cannot name a region.
 */
const COUNTRY_NAMES: Record<string, string> = {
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

export interface CountryChoice {
  code: string;
  name: string;
  flag: string | null;
  supported: boolean;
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

/** The list, supported countries first, then the rest by name. */
export function countryChoices(supportedCodes: readonly string[], locale: string): CountryChoice[] {
  const supported = new Set(supportedCodes);
  const choices = Object.keys(COUNTRY_NAMES).map((code) => ({
    code,
    name: regionName(code, locale),
    flag: flagEmojiForCountry(code),
    supported: supported.has(code),
  }));
  return [
    ...choices.filter((choice) => choice.supported),
    ...choices
      .filter((choice) => !choice.supported)
      .sort((a, b) => a.name.localeCompare(b.name, locale)),
  ];
}
