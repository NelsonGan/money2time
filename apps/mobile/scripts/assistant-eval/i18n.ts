// The eval reads the app's English copy, so page questions are the ones people see.
import en from '../../lib/i18n/locales/en';

function lookup(key: string): unknown {
  return key
    .split('.')
    .reduce<unknown>(
      (node, part) =>
        node && typeof node === 'object' ? (node as Record<string, unknown>)[part] : undefined,
      en,
    );
}

export const I18n = {
  locale: 'en',
  defaultLocale: 'en',
  t(key: string, options?: Record<string, unknown>): string {
    const template = lookup(key);
    if (typeof template !== 'string') return key;
    return Object.entries(options ?? {}).reduce(
      (text, [name, value]) => text.replace(new RegExp(`\\{\\{${name}\\}\\}`, 'g'), String(value)),
      template,
    );
  },
};
