import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import widgetImages from '~/plugins/widgets/images';
import { WIDGET_DEFINITIONS } from '~/services/widgetRegistry';
import { buildSampleWidgetSnapshot } from '~/services/widgetSnapshot.shared';
import type { UserSettings } from '~/types';

/**
 * The native widgets are compiled only by a store build, long after CI, and
 * read the app's JSON by name. These hold the two sides together.
 *
 * Four fields the widgets read are no longer sent. After an update the widgets
 * stand on what the older app wrote until this one is opened, and that one named
 * these instead.
 */
const widgetsDir = path.resolve(__dirname, '../../plugins/widgets');
const read = (...parts: string[]) => readFileSync(path.join(widgetsDir, ...parts), 'utf8');
const sources = (...folder: string[]) =>
  readdirSync(path.join(widgetsDir, ...folder))
    .map((file) => read(...folder, file))
    .join('\n');
const swift = sources('ios');
const kotlin = sources('android', 'kotlin');
type Json = Record<string, unknown>;
const sampleSnapshot = JSON.parse(read('sample.json')) as Json;
const isObject = (value: unknown): value is Json => typeof value === 'object' && value !== null;

/** Every field name anywhere in a value. */
function fieldNames(value: unknown): string[] {
  if (Array.isArray(value)) return value.flatMap(fieldNames);
  if (!isObject(value)) return [];
  return Object.entries(value).flatMap(([name, inner]) => [name, ...fieldNames(inner)]);
}

it('calls a widget the same in Settings as in the gallery', () => {
  const gallery = JSON.parse(read('gallery.json')) as Record<string, { name: Json }>;
  for (const id of ['quick_add', 'price_in_hours', 'goal', 'budget']) {
    for (const [locale, name] of Object.entries(gallery[id]!.name)) {
      const { widgets } = (
        require(`~/lib/i18n/locales/${locale}`) as { default: { widgets: Json } }
      ).default;
      expect([locale, widgets[id]]).toEqual([locale, name]);
    }
  }
});

describe('the sample baked into the widgets', () => {
  const samplePath = path.join(widgetsDir, 'sample.json');
  const { artwork, ...current } = buildSampleWidgetSnapshot(
    {
      locale: 'en',
      currencyCode: 'USD',
      currencySymbol: '$',
      themeColor: 'rosewood',
      weekStartsOn: 1,
      firstDayOfMonth: 1,
      firstDayOverridesJson: null,
      workdayDisplayEnabled: false,
      workingHoursPerDay: 8,
      reimbursementsCountAsExpense: true,
    } as UserSettings,
    new Date('2026-12-23T12:00:00'),
  );

  it('is the one the app builds (UPDATE_WIDGET_SAMPLE=1 writes it again)', () => {
    if (process.env.UPDATE_WIDGET_SAMPLE) {
      writeFileSync(samplePath, `${JSON.stringify(current, null, 2)}\n`);
    }
    expect(JSON.parse(readFileSync(samplePath, 'utf8'))).toEqual(
      JSON.parse(JSON.stringify(current)),
    );
  });

  it('ships every picture it names', () => {
    const shipped: Record<string, string> = widgetImages;
    expect(artwork.map(({ name }) => name).filter((name) => !shipped[name])).toEqual([]);
    const missing = Object.values(shipped).filter(
      (asset) => !existsSync(path.resolve(__dirname, '../..', asset)),
    );
    expect(missing).toEqual([]);
  });
});

describe('the iPhone widgets', () => {
  it('are the registry’s, with the same ones behind Pro', () => {
    const ids = [...swift.matchAll(/case \.\w+: return "(\w+)"/g)].map((match) => match[1]);
    const free = /var isPro: Bool \{[\s\S]*?case ([^:]+): return false/.exec(swift)?.[1] ?? '';
    const names = new Map(
      [...swift.matchAll(/case \.(\w+): return "(\w+)"/g)].map((match) => [match[1], match[2]]),
    );
    const freeIds = free.split(',').map((name) => names.get(name.trim().replace('.', '')));

    // Scan Receipt is a Lock Screen button only, so the registry has no such widget.
    expect(ids.filter((id) => id !== 'scan_receipt').sort()).toEqual(
      WIDGET_DEFINITIONS.map(({ id }) => id).sort(),
    );
    expect(freeIds.filter((id) => id !== 'scan_receipt').sort()).toEqual(
      WIDGET_DEFINITIONS.filter(({ access }) => access === 'free')
        .map(({ id }) => id)
        .sort(),
    );
  });

  it('read all that the app sends, and nothing else', () => {
    // Swift reads a section whole: one field it wants and does not find, and
    // the widget has nothing to show. So a missing one fails here instead.
    const keys = /private enum CodingKeys: String, CodingKey \{([\s\S]*?)\n {2}\}/.exec(swift)![1]!;
    const keyOf = new Map(
      [...keys.matchAll(/(\w+) = "(\w+)"/g)].map(([, name, key]) => [name!, key!]),
    );
    const structs = new Map(
      [...swift.matchAll(/struct (\w+): Decodable \{([\s\S]*?)\n\}/g)].map(([, name, body]) => [
        name!,
        new Map(
          [...body!.matchAll(/^ {2}(?:let|private\(set\) var) (\w+): (.+)$/gm)].map(
            ([, field, type]) => [keyOf.get(field!) ?? field!, type!.replace(/\W/g, '')],
          ),
        ),
      ]),
    );
    expect(structs.get('WidgetSnapshot')!.size).toBeGreaterThan(20);

    const missing = new Set<string>();
    const unread = new Set<string>();
    const check = (struct: string, value: unknown, where: string) => {
      if (Array.isArray(value)) return value.forEach((item) => check(struct, item, where));
      const fields = structs.get(struct);
      if (!fields || !isObject(value)) return;
      for (const [field, type] of fields) {
        if (field in value) check(type, value[field], `${where}${field}.`);
        else missing.add(`${where}${field}`);
      }
      for (const field of Object.keys(value)) {
        if (!fields.has(field)) unread.add(`${where}${field}`);
      }
    };
    check('WidgetSnapshot', sampleSnapshot, '');
    expect([...missing]).toEqual([
      'calendarMonth.monthLabel',
      'budgetRing.captionLabel',
      'budgetBreakdown.categories.spentLabel',
      'budgetBreakdown.categories.budgetedLabel',
    ]);
    expect([...unread]).toEqual([]);
  });

  it('have their picker texts in the catalog, in every language of the app', () => {
    const gallery = Object.values(
      JSON.parse(read('gallery.json')) as Record<
        string,
        { name: Record<string, string>; description: Record<string, string> }
      >,
    ).flatMap(({ name, description }) => [name, description]);
    const known = new Set(gallery.map(({ en }) => en));
    const used = [
      ...swift.matchAll(/configuration\(\s*\.\w+,\s*"([^"]+)",\s*"([^"]+)"/g),
      ...swift.matchAll(/\.displayName\("([^"]+)"\)\s*\.description\("([^"]+)"\)/g),
    ].flatMap((match) => [match[1], match[2]]);
    expect(used.length).toBeGreaterThan(30);
    expect(used.filter((text) => !known.has(text))).toEqual([]);

    const locales = readdirSync(path.resolve(__dirname, '../../lib/i18n/locales'))
      .map((file) => file.replace('.ts', ''))
      .sort();
    for (const translations of gallery) {
      expect(Object.keys(translations).sort()).toEqual(locales);
    }
  });
});

describe('the Android widgets', () => {
  it('are the registry’s, with the same ones behind Pro', () => {
    const kinds = [...kotlin.matchAll(/^ {2}[A-Z_]+\(\s*"(\w+)", (true|false),/gm)].map(
      ([, id, isPro]) => ({ id, access: isPro === 'true' ? 'pro' : 'free' }),
    );
    expect(kinds).toEqual(WIDGET_DEFINITIONS.map(({ id, access }) => ({ id, access })));
  });

  it('read nothing the app does not send', () => {
    const sent = new Set(fieldNames(sampleSnapshot));
    const names = [
      ...kotlin.matchAll(
        /\b(?:data|section|text|number|string|opt(?:Boolean|Double|Int|JSONArray|JSONObject|String))\("(\w+)"/g,
      ),
    ].map(([, name]) => name!);
    expect(names.length).toBeGreaterThan(60);
    // The other two have namesakes in other sections.
    expect(new Set(names.filter((name) => !sent.has(name)))).toEqual(
      new Set(['spentLabel', 'budgetedLabel']),
    );
  });
});
