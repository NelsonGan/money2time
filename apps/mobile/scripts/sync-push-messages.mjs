/**
 * Copies the app's words that push notifications are written with into the
 * notifications Worker, which writes each phone's notification in that
 * phone's language, as the app would show it.
 *
 *   lib/i18n/locales/<locale>.ts (the keys in PUSH_KEYS)
 *   constants/appDefaults.ts (ALL_CURRENCIES' symbols)
 *     -> ../cloudflare/workers/notifications/src/messages.generated.ts
 *
 * A group's push is one line per bill or payment ("Ann added Dinner · your
 * share RM30.00"), from `notifications.group_activity.push`.
 * The app's files are the source; never edit the Worker's copy. The Worker's
 * CI checks out apps/cloudflare alone, hence a copy rather than an import.
 * `__tests__/scripts/syncPushMessages.test.ts` (which runs this with
 * `--check`) fails while they differ.
 *
 *   pnpm run sync:push-messages
 */
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LOCALES_DIR = path.join(ROOT, 'lib/i18n/locales');
const DEFAULTS = path.join(ROOT, 'constants/appDefaults.ts');
export const TARGET = path.join(
  ROOT,
  '../cloudflare/workers/notifications/src/messages.generated.ts',
);

/** The app's strings a push is written with, by their key in the app. */
export const PUSH_KEYS = [
  'notifications.group_activity.push.bill_added',
  'notifications.group_activity.push.bill_added_untitled',
  'notifications.group_activity.push.bill_you_paid',
  'notifications.group_activity.push.bill_you_paid_untitled',
  'notifications.group_activity.push.paid_you',
  'notifications.group_activity.push.says_paid_you',
  'notifications.group_activity.push.got_your_payment',
  'notifications.group_activity.push.says_you_paid',
  'notifications.group_activity.push.more',
];

function lookup(table, key) {
  let value = table;
  for (const part of key.split('.')) value = value?.[part];
  return typeof value === 'string' ? value : undefined;
}

/** The Worker's file, from every locale's strings and the currency symbols. */
export function generated(locales, currencies) {
  const texts = {};
  for (const [locale, table] of Object.entries(locales)) {
    texts[locale] = {};
    for (const key of PUSH_KEYS) {
      const value = lookup(table, key) ?? lookup(locales.en, key);
      if (value === undefined) throw new Error(`${key} is missing from en`);
      texts[locale][key] = value;
    }
  }
  const symbols = Object.fromEntries(
    currencies
      .filter((currency) => currency.symbol !== currency.code)
      .map((currency) => [currency.code, currency.symbol])
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)),
  );
  return (
    '// Generated from the app (apps/mobile/lib/i18n/locales, constants/appDefaults.ts)\n' +
    '// by `pnpm run sync:push-messages` in apps/mobile. Do not edit: change the app.\n\n' +
    `export const PUSH_KEYS = ${JSON.stringify(PUSH_KEYS, null, 2)} as const;\n\n` +
    'export type PushKey = (typeof PUSH_KEYS)[number];\n\n' +
    '/** Each language the app speaks: the strings a push is written with. */\n' +
    `export const PUSH_TEXTS: Record<string, Record<PushKey, string>> = ${JSON.stringify(texts, null, 2)};\n\n` +
    '/** Currency symbols the app shows money with; any other code stands for itself. */\n' +
    `export const CURRENCY_SYMBOLS: Record<string, string> = ${JSON.stringify(symbols, null, 2)};\n`
  );
}

async function read() {
  const locales = {};
  for (const file of (await fs.readdir(LOCALES_DIR)).sort()) {
    if (!/^[a-z]{2,3}(-[A-Za-z]+)?\.ts$/.test(file)) continue;
    const module = await import(pathToFileURL(path.join(LOCALES_DIR, file)).href);
    locales[file.replace(/\.ts$/, '')] = module.default;
  }
  const { ALL_CURRENCIES } = await import(pathToFileURL(DEFAULTS).href);
  return generated(locales, ALL_CURRENCIES);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const text = await read();
  if (process.argv.includes('--check')) {
    const current = await fs.readFile(TARGET, 'utf8').catch(() => null);
    if (current !== text) {
      console.error('messages.generated.ts is out of date. Run pnpm run sync:push-messages.');
      process.exit(1);
    }
    process.exit(0);
  }
  await fs.writeFile(TARGET, text);
  console.log(`Wrote ${path.relative(process.cwd(), TARGET)}`);
}
