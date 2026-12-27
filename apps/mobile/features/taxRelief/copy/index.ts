import { I18n } from '~/lib/i18n';

/**
 * The tax copy (./en.ts) in the app's language, handed to I18n under
 * `tax_country` the first time Tax Relief asks for text. Launch never reads
 * it: 24 languages of 30 countries are only for someone with a tax profile.
 */
/* eslint-disable @typescript-eslint/no-require-imports -- read on demand, as lib/i18n does */
const LOADERS: Record<string, () => { default: object }> = {
  da: () => require('./da') as { default: object },
  de: () => require('./de') as { default: object },
  en: () => require('./en') as { default: object },
  es: () => require('./es') as { default: object },
  fil: () => require('./fil') as { default: object },
  fr: () => require('./fr') as { default: object },
  hi: () => require('./hi') as { default: object },
  id: () => require('./id') as { default: object },
  it: () => require('./it') as { default: object },
  ja: () => require('./ja') as { default: object },
  ko: () => require('./ko') as { default: object },
  ms: () => require('./ms') as { default: object },
  nb: () => require('./nb') as { default: object },
  nl: () => require('./nl') as { default: object },
  pl: () => require('./pl') as { default: object },
  pt: () => require('./pt') as { default: object },
  ru: () => require('./ru') as { default: object },
  sv: () => require('./sv') as { default: object },
  th: () => require('./th') as { default: object },
  tr: () => require('./tr') as { default: object },
  uk: () => require('./uk') as { default: object },
  vi: () => require('./vi') as { default: object },
  zh: () => require('./zh') as { default: object },
  'zh-Hant': () => require('./zh-Hant') as { default: object },
};
/* eslint-enable @typescript-eslint/no-require-imports */

const loaded = new Set<string>();

function load(locale: string) {
  const loader = LOADERS[locale];
  if (!loader || loaded.has(locale)) return;
  loaded.add(locale);
  I18n.store({ [locale]: { tax_country: loader().default } });
}

/** Makes sure the app's language has its tax copy, with English behind it. */
export function loadTaxCopy(): void {
  const { locale } = I18n;
  load('en');
  // `zh-Hant` falls back to `zh` before English.
  const base = locale.split('-')[0];
  if (base) load(base);
  load(locale);
}
