// Where ad measurement needs consent the app does not ask for: the EEA, the
// UK and Switzerland, with the places a device or store reports under their
// own code while the GDPR or an equivalent law applies. A copy of the app's
// AD_CONSENT_REGIONS (apps/mobile/services/adMeasurement.ts), which decides
// where the TikTok SDK starts; the app's adMeasurement.test.ts keeps the two
// equal. The Worker checks a purchase's store country against it, as a second
// gate after the app's own (README: TikTok app events).
export const CONSENT_REGIONS: ReadonlySet<string> = new Set([
  'AT',
  'BE',
  'BG',
  'HR',
  'CY',
  'CZ',
  'DK',
  'EE',
  'FI',
  'FR',
  'DE',
  'GR',
  'HU',
  'IE',
  'IT',
  'LV',
  'LT',
  'LU',
  'MT',
  'NL',
  'PL',
  'PT',
  'RO',
  'SK',
  'SI',
  'ES',
  'SE',
  'IS',
  'LI',
  'NO',
  'GB',
  'CH',
  // EU outermost regions and Åland (CLDR's IC and EA: Canary Islands, Ceuta and Melilla).
  'AX',
  'GF',
  'GP',
  'MQ',
  'RE',
  'YT',
  'MF',
  'IC',
  'EA',
  // Crown Dependencies and Gibraltar.
  'GG',
  'JE',
  'IM',
  'GI',
]);
