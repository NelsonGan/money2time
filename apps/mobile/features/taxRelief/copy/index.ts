import { I18n } from '~/lib/i18n';

/**
 * The tax copy (./en.ts) in the app's language, handed to I18n under
 * `tax_country` the first time Tax Relief asks for text. Launch never reads
 * it: 24 languages of 30 countries are only for someone with a tax profile.
 */
/* eslint-disable @typescript-eslint/no-require-imports -- read on demand, as lib/i18n does */
const LOADERS: Record<string, () => { default: object }> = {
  en: () => require('./en') as { default: object },
  es: () => require('./es') as { default: object },
  zh: () => require('./zh') as { default: object },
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
