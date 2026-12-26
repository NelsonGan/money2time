// What this app read from a typed amount before the shared reader, against what
// it reads now, over many inputs, currencies and phone regions. A difference
// that is not written down here is a bug.

const mockRegion = { locales: [] as Record<string, string | null>[] };
jest.mock('expo-localization', () => ({ getLocales: () => mockRegion.locales }));

import { ALL_CURRENCIES } from '~/constants/appDefaults';
import { parseAllocationAmount } from '~/features/budget/lib/allocationAmount';
import { parseTaxAmount } from '~/features/taxRelief/lib/format';
import { parseAutoLogAmount } from '~/features/transactions/lib/autoLog';
import {
  parseQuickInput,
  parseTaggedQuickInput,
} from '~/features/transactions/utils/parseQuickInput';
import {
  amountCharacters,
  deviceNumberFormat,
  type Filled,
  filledMoney,
  filledNumber,
  filledRate,
  parseTypedAmount,
  parseTypedDecimal,
  parseTypedPercent,
  parseTypedRate,
} from '~/utils/typedAmount';

const region = (decimalSeparator: string | null, digitGroupingSeparator: string | null) => [
  { decimalSeparator, digitGroupingSeparator },
];
const REGIONS = {
  dot: region('.', ','),
  comma: region(',', '.'),
  spaced: region(',', '\u202f'),
  arabic: region('٫', '٬'),
  unknown: region(null, null),
  none: [],
};
type Region = keyof typeof REGIONS;
const REGION_NAMES = Object.keys(REGIONS) as Region[];
const setRegion = (name: Region) => (mockRegion.locales = REGIONS[name]);

describe('deviceNumberFormat', () => {
  it.each<[Region, string | undefined, boolean]>([
    ['dot', '.', false],
    ['comma', ',', false],
    ['spaced', ',', true],
    ['arabic', undefined, false],
    ['unknown', undefined, false],
    ['none', undefined, false],
  ])('%s region', (name, decimalMark, groupsWithSpaces) => {
    setRegion(name);
    expect(deviceNumberFormat()).toEqual({ decimalMark, groupsWithSpaces });
  });
});

describe('Arabic text in Quick entry', () => {
  it.each<[string, string, number | null, string]>([
    ['قهوة ١٢،٥٠', 'SAR', 12.5, 'قهوة'],
    ['قهوة ٫٥٠٠', 'KWD', 0.5, 'قهوة'],
    ['قهوة ٫٥٠', 'SAR', 0.5, 'قهوة'],
    ['إيجار ١٬٢٣٤،٥٠', 'SAR', 1234.5, 'إيجار'],
    ['قهوة، ١٢', 'SAR', 12, 'قهوة،'],
    ['1200 شقة ٥', 'SAR', 5, '1200 شقة'],
    // Not one amount: nothing, rather than a part of it.
    ['قهوة ١٢٫٥٠٫٣', 'SAR', null, 'قهوة ١٢٫٥٠٫٣'],
    ['قهوة ١٢،٥٠،٣', 'SAR', null, 'قهوة ١٢،٥٠،٣'],
    ['قهوة .٥٠٠', 'KWD', null, 'قهوة .٥٠٠'],
    ['قهوة ١٢٣٤٥٦٧٨٩٠١٢٣', 'SAR', null, 'قهوة ١٢٣٤٥٦٧٨٩٠١٢٣'],
  ])('%p in %s', (text, currency, amount, note) => {
    for (const name of REGION_NAMES) {
      setRegion(name);
      const format = { ...deviceNumberFormat(), currency };
      expect(parseQuickInput(text, format)).toEqual({ amount, note });
      expect(parseTaggedQuickInput(text, format)).toEqual({ amount, note, tags: null });
    }
  });
});

describe('amounts written in Arabic', () => {
  it.each<[string, string, number | null]>([
    ['١٢٫٥٠', 'EGP', 12.5],
    ['۱۲٫۵۰', 'IRR', 12.5],
    ['١٬٢٠٠', 'KWD', 1200],
    ['١٬٢٣٤٫٥٦', 'SAR', 1234.56],
    ['١٫٢٥٠', 'KWD', 1.25],
    ['١٫٢٥٠', 'USD', 1.25],
    ['١٢٠٠', 'SAR', 1200],
    ['١٫٢٫٣', 'SAR', null],
  ])('%p in %s', (text, currency, amount) => {
    for (const name of REGION_NAMES) {
      setRegion(name);
      expect(parseTypedAmount(text, currency)).toBe(amount);
    }
    if (amount !== null) {
      expect(parseQuickInput(`قهوة ${text}`, { currency })).toEqual({ amount, note: 'قهوة' });
    }
  });
});

describe('an exchange rate', () => {
  it.each<[Region, string, number | null]>([
    ['dot', '16,500', 16500],
    ['dot', '16,500.25', 16500.25],
    ['dot', '4.725', 4.725],
    ['dot', '16.500', 16.5],
    ['comma', '16.500', 16500],
    ['comma', '16.500,25', 16500.25],
    ['comma', '4,725', 4.725],
    ['dot', '1,2', 1.2],
    ['spaced', '16 500', 16500],
    ['dot', '0.000061', 0.000061],
    ['dot', '', null],
    ['dot', '0', null],
    ['dot', '-4', null],
    ['dot', '1.2.3', null],
  ])('in a %s region reads %p as %p', (name, text, rate) => {
    setRegion(name);
    expect(parseTypedRate(text)).toBe(rate);
  });

  it('is filled in the way the phone writes it, and reads back exactly', () => {
    for (const name of REGION_NAMES) {
      setRegion(name);
      for (const rate of [0.00006123456, 0.2345678, 4.7251234, 16.5, 16234.5678]) {
        const filled = filledRate(rate)!;
        expect(filled.text.includes(',')).toBe(name === 'comma' || name === 'spaced');
        expect(parseTypedRate(filled.text, filled)).toBe(rate);
      }
    }
    setRegion('comma');
    // The last digit deleted leaves three decimals, which are still decimals.
    expect(parseTypedRate(filledRate(4.7251)!.text.slice(0, -1))).toBe(4.725);
  });
});

describe('a stored number in its field', () => {
  const VALUES = [
    0, 0.5, 0.004, 0.125, 1.234, 1.2345, 12, 12.345, 123.456, 999.999, 1200, 1234.5, 1234.567,
    1234567.89, -12.345,
  ];
  const kinds: [
    string,
    (value: number) => Filled | null,
    (text: string, filled?: Filled | null) => number | null,
  ][] = [
    [
      'USD',
      (value) => filledMoney(value, 'USD'),
      (text, filled) => parseTypedAmount(text, 'USD', filled),
    ],
    [
      'KWD',
      (value) => filledMoney(value, 'KWD'),
      (text, filled) => parseTypedAmount(text, 'KWD', filled),
    ],
    ['a price', filledNumber, parseTypedDecimal],
    ['a percentage', filledNumber, parseTypedPercent],
  ];
  const plain = (text: string) => Number(text.replace(',', '.'));

  it.each(kinds)(
    'in %s stays exact, and changes by the digit that is changed',
    (_kind, fill, read) => {
      for (const name of REGION_NAMES) {
        setRegion(name);
        for (const value of VALUES) {
          const filled = fill(value)!;
          expect(read(filled.text, filled)).toBe(value);
          // The last digit changed, then the text taken away key by key.
          for (const digit of '1379') {
            const text = filled.text.slice(0, -1) + digit;
            if (text !== filled.text) expect(read(text, filled)).toBe(plain(text));
          }
          for (let text = filled.text.slice(0, -1); /\d/.test(text); text = text.slice(0, -1)) {
            expect([name, text, read(text, filled)]).toEqual([name, text, plain(text)]);
          }
        }
      }
    },
  );

  it('is written as the phone writes numbers', () => {
    setRegion('comma');
    expect(filledNumber(1.2345)?.text).toBe('1,2345');
    expect(filledMoney(12.345, 'TND')?.text).toBe('12,345');
    expect(filledMoney(12.345, 'EUR')?.text).toBe('12,35');
    setRegion('arabic');
    expect(filledNumber(1.2345)?.text).toBe('1.2345');
  });
});

// ---- What the app did before ------------------------------------------------

const finite = (value: number) => (Number.isFinite(value) ? value : null);
const oldField = (text: string) => finite(Number.parseFloat(text));
const oldQuick = (text: string) => {
  const standalone = [...text.matchAll(/(?:^|\s)([+-]?\d{1,12}(?:[.,]\d{1,4})?)(?=\s|$)/g)];
  const token =
    standalone[standalone.length - 1]?.[1] ?? text.match(/([+-]?\d{1,12}(?:[.,]\d{1,4})?)/)?.[1];
  return token === undefined ? null : Math.abs(Number(token.replace(/,/g, '.')));
};
const THREE_DECIMALS = ['BHD', 'IQD', 'JOD', 'KWD', 'LYD', 'OMR', 'TND'];
const oldLabel = (raw: string, currency: string | null) => {
  const digits = raw.replace(/[^\d.,]/g, '');
  if (!/\d/.test(digits)) return null;
  const marks = digits.replace(/\d/g, '');
  const last = Math.max(digits.lastIndexOf('.'), digits.lastIndexOf(','));
  const oneKind = new Set(marks).size === 1;
  const thousands =
    digits.length - last - 1 === 3 && !(currency && THREE_DECIMALS.includes(currency));
  if (last < 0 || (oneKind && (marks.length > 1 || thousands)))
    return finite(Number(digits.replace(/[.,]/g, '')));
  return finite(Number(`${digits.slice(0, last).replace(/[.,]/g, '')}.${digits.slice(last + 1)}`));
};

const oldAllocation = (value: string) => {
  const groups = value.split(',');
  const text = value.includes('.')
    ? value.replace(/,/g, '')
    : groups.length === 2 && groups[1].length !== 3
      ? groups.join('.')
      : groups.join('');
  const parsed = Number.parseFloat(text);
  return parsed > 0 ? parsed : 0;
};
/** The field rewrote itself after each key: one point, and two decimals at most. */
const oldWage = (value: string) => {
  let shown = '';
  for (const key of value) {
    const [whole, ...rest] = (shown + key)
      .replace(/,/g, '.')
      .replace(/[^0-9.]/g, '')
      .split('.');
    shown = rest.length ? `${whole}.${rest.join('').slice(0, 2)}` : whole;
  }
  return Number(shown || 0) || 0;
};
/** The field refused a second mark, and every key after it that left one. */
const oldFee = (value: string) => {
  let shown = '';
  for (const key of value) {
    const next = (shown + key).replace(/[^0-9.,]/g, '');
    if (/^\d*(?:[.,]\d*)?$/.test(next)) shown = next;
  }
  return shown ? finite(Number(shown.replace(',', '.'))) : null;
};
const oldDecimal = (value: string) => (value ? finite(Number(value.replace(',', '.'))) : null);
const oldTax = (value: string) => {
  const text = value.replace(/\s/g, '');
  const last = Math.max(text.lastIndexOf(','), text.lastIndexOf('.'));
  const both = text.includes(',') && text.includes('.');
  const lone =
    last >= 0 && text.split(text[last]).length === 2 && /^\d{1,2}$/.test(text.slice(last + 1));
  const decimal = both || lone ? text[last] : null;
  const digits =
    decimal === ','
      ? text.replace(/\./g, '')
      : decimal === '.'
        ? text.replace(/,/g, '')
        : text.replace(/[.,]/g, '');
  const parsed = Number(digits.replace(',', '.'));
  return parsed > 0 ? Math.round(parsed * 100) / 100 : 0;
};

// ---- Inputs -----------------------------------------------------------------

const INPUTS = [
  '0',
  '5',
  '12',
  '1200',
  '1234567',
  '12.',
  '12,',
  '.5',
  ',5',
  '.500',
  ',500',
  '12.5',
  '12,5',
  '12.50',
  '12,50',
  '0.99',
  '0,99',
  '1200.50',
  '1200,50',
  '1.200',
  '1,200',
  '1.250',
  '1,250',
  '12.345',
  '12,345',
  '123.456',
  '123,456',
  '0.500',
  '0,500',
  '1234.567',
  '1234,567',
  '1,234.56',
  '1.234,56',
  '1,234.567',
  '1.234,567',
  '1,234,567',
  '1.234.567',
  '1,234,567.89',
  '1.234.567,89',
  '1,20,000',
  '1,20,000.50',
  '1 200',
  '1 234,56',
  '1\u00a0200',
  '1\u202f234,56',
  "1'200",
  "1'200.50",
  '1’200',
  '1.2.3',
  '1,2,3',
  '12.50.5',
  '1.234.56',
  '12.500.00',
  '١٢٫٥٠',
  '١٢،٥٠',
  '١٬٢٠٠',
  '٫٥٠٠',
  '١٢٫٥٠٫٣',
  '12a',
  'abc',
  '',
];

/** "input: old -> new", with the currencies (dinar: three decimals) and regions it is true for. */
function differences(
  before: (text: string, currency: string) => number | null,
  now: (text: string, currency: string) => number | null,
) {
  const found: string[] = [];
  for (const text of INPUTS) {
    const byResult = new Map<string, string[]>();
    let cases = 0;
    for (const [kind, currencies] of [
      ['money', ['USD', 'EUR', 'JPY']],
      ['dinar', ['KWD', 'TND', 'BHD']],
    ] as const) {
      for (const name of REGION_NAMES) {
        setRegion(name);
        const results = currencies.map((code) => `${before(text, code)} -> ${now(text, code)}`);
        expect(new Set(results).size).toBe(1);
        byResult.set(results[0], [...(byResult.get(results[0]) ?? []), `${kind}/${name}`]);
        cases += 1;
      }
    }
    for (const [result, where] of byResult) {
      const [old, next] = result.split(' -> ');
      if (old === next) continue;
      const all = where.filter((at) => at.startsWith('money')).length === REGION_NAMES.length;
      const short = all ? ['money', ...where.filter((at) => !at.startsWith('money'))] : where;
      found.push(`${text}: ${result}${where.length === cases ? '' : ` (${short.join(' ')})`}`);
    }
  }
  return found;
}

describe('old reader against the new one', () => {
  it('amount fields', () => {
    expect(new Set(differences(oldField, parseTypedAmount))).toEqual(
      new Set([
        // A lone mark is a decimal mark, also where nothing groups that way.
        ',5: null -> 0.5',
        ',500: null -> 0.5',
        '12,5: 12 -> 12.5',
        '12,50: 12 -> 12.5',
        '0,99: 0 -> 0.99',
        '1200,50: 1200 -> 1200.5',
        '0,500: 0 -> 0.5',
        '1234,567: 1234 -> 1234.567',
        // Three digits after one mark are thousands, or a dinar's decimals after the phone's own mark.
        '1.200: 1.2 -> 1200 (money dinar/comma dinar/spaced)',
        '1,200: 1 -> 1200 (money dinar/dot)',
        '1,200: 1 -> 1.2 (dinar/comma dinar/spaced dinar/arabic dinar/unknown dinar/none)',
        '1.250: 1.25 -> 1250 (money dinar/comma dinar/spaced)',
        '1,250: 1 -> 1250 (money dinar/dot)',
        '1,250: 1 -> 1.25 (dinar/comma dinar/spaced dinar/arabic dinar/unknown dinar/none)',
        '12.345: 12.345 -> 12345 (money dinar/comma dinar/spaced)',
        '12,345: 12 -> 12345 (money dinar/dot)',
        '12,345: 12 -> 12.345 (dinar/comma dinar/spaced dinar/arabic dinar/unknown dinar/none)',
        '123.456: 123.456 -> 123456 (money dinar/comma dinar/spaced)',
        '123,456: 123 -> 123456 (money dinar/dot)',
        '123,456: 123 -> 123.456 (dinar/comma dinar/spaced dinar/arabic dinar/unknown dinar/none)',
        // Both marks: the last one is the decimal mark.
        '1,234.56: 1 -> 1234.56',
        '1.234,56: 1.234 -> 1234.56',
        '1,234.567: 1 -> 1234.567',
        '1.234,567: 1.234 -> 1234.567',
        '1,234,567.89: 1 -> 1234567.89',
        '1.234.567,89: 1.234 -> 1234567.89',
        '1,20,000.50: 1 -> 120000.5',
        // A mark that repeats groups, in thousands or lakhs.
        '1,234,567: 1 -> 1234567',
        '1.234.567: 1.234 -> 1234567',
        '1,20,000: 1 -> 120000',
        // Spaces and apostrophes group. In Quick entry an ordinary space does so only where numbers are written that way.
        '1 200: 1 -> 1200',
        '1 234,56: 1 -> 1234.56',
        '1\u00a0200: 1 -> 1200',
        '1\u202f234,56: 1 -> 1234.56',
        "1'200: 1 -> 1200",
        "1'200.50: 1 -> 1200.5",
        '1’200: 1 -> 1200',
        // Not one amount: the form asks again instead of saving the start of it.
        '1.2.3: 1.2 -> null',
        '1,2,3: 1 -> null',
        '12.50.5: 12.5 -> null',
        '12a: 12 -> null',
        '1.234.56: 1.234 -> null',
        '12.500.00: 12.5 -> null',
        // Arabic digits and marks, which were not read at all.
        '١٢٫٥٠: null -> 12.5',
        '١٢،٥٠: null -> 12.5',
        '١٬٢٠٠: null -> 1200',
        '٫٥٠٠: null -> 0.5',
      ]),
    );
  });
  it('Quick entry', () => {
    const quick = (text: string, currency: string) =>
      parseQuickInput(text, { ...deviceNumberFormat(), currency }).amount;
    expect(new Set(differences(oldQuick, quick))).toEqual(
      new Set([
        // Three digits after one mark are thousands, or a dinar's decimals after the phone's own mark.
        '1.200: 1.2 -> 1200 (money dinar/comma dinar/spaced)',
        '1,200: 1.2 -> 1200 (money dinar/dot)',
        '1.250: 1.25 -> 1250 (money dinar/comma dinar/spaced)',
        '1,250: 1.25 -> 1250 (money dinar/dot)',
        '12.345: 12.345 -> 12345 (money dinar/comma dinar/spaced)',
        '12,345: 12.345 -> 12345 (money dinar/dot)',
        '123.456: 123.456 -> 123456 (money dinar/comma dinar/spaced)',
        '123,456: 123.456 -> 123456 (money dinar/dot)',
        // Both marks: the last one is the decimal mark.
        '1,234.56: 1.234 -> 1234.56',
        '1.234,56: 1.234 -> 1234.56',
        '1,234.567: 1.234 -> 1234.567',
        '1.234,567: 1.234 -> 1234.567',
        '1,234,567.89: 1.234 -> 1234567.89',
        '1.234.567,89: 1.234 -> 1234567.89',
        '1,20,000.50: 1.2 -> 120000.5',
        // A mark that repeats groups, in thousands or lakhs.
        '1,234,567: 1.234 -> 1234567',
        '1.234.567: 1.234 -> 1234567',
        '1,20,000: 1.2 -> 120000',
        // Spaces and apostrophes group. In Quick entry an ordinary space does so only where numbers are written that way.
        '1 200: 200 -> 1200 (money/spaced dinar/spaced)',
        '1 234,56: 234.56 -> 1234.56 (money/spaced dinar/spaced)',
        '1\u00a0200: 200 -> 1200',
        '1\u202f234,56: 234.56 -> 1234.56',
        "1'200: 1 -> 1200",
        "1'200.50: 1 -> 1200.5",
        '1’200: 1 -> 1200',
        // Not one amount: the part before the last mark was read already, and now by the rule.
        '1.234.56: 1.234 -> 1234 (money dinar/comma dinar/spaced)',
        '12.500.00: 12.5 -> 12500 (money dinar/comma dinar/spaced)',
        // Arabic digits and marks, which were not read at all.
        '١٢٫٥٠: null -> 12.5',
        '١٢،٥٠: null -> 12.5',
        '١٬٢٠٠: null -> 1200',
        '٫٥٠٠: null -> 0.5',
      ]),
    );
  });
  it('budget amounts', () => {
    expect(new Set(differences(oldAllocation, parseAllocationAmount))).toEqual(
      new Set([
        // A lone mark is a decimal mark where nothing groups that way.
        ',500: 500 -> 0.5',
        '0,500: 500 -> 0.5',
        '1234,567: 1234567 -> 1234.567',
        // Three digits after one mark: thousands, or decimals where there can be three.
        '1,200: 1200 -> 1.2 (dinar/comma dinar/spaced dinar/arabic dinar/unknown dinar/none)',
        '1,250: 1250 -> 1.25 (dinar/comma dinar/spaced dinar/arabic dinar/unknown dinar/none)',
        '1.200: 1.2 -> 1200 (money dinar/comma dinar/spaced)',
        '1.250: 1.25 -> 1250 (money dinar/comma dinar/spaced)',
        '12,345: 12345 -> 12.345 (dinar/comma dinar/spaced dinar/arabic dinar/unknown dinar/none)',
        '12.345: 12.345 -> 12345 (money dinar/comma dinar/spaced)',
        '123,456: 123456 -> 123.456 (dinar/comma dinar/spaced dinar/arabic dinar/unknown dinar/none)',
        '123.456: 123.456 -> 123456 (money dinar/comma dinar/spaced)',
        // Both marks: the last one is the decimal mark.
        '1.234,567: 1.234567 -> 1234.567',
        '1.234,56: 1.23456 -> 1234.56',
        '1.234.567,89: 1.234 -> 1234567.89',
        // A mark that repeats groups, in thousands or lakhs.
        '1.234.567: 1.234 -> 1234567',
        // Spaces and apostrophes group.
        '1 200: 1 -> 1200',
        '1 234,56: 1 -> 1234.56',
        "1'200.50: 1 -> 1200.5",
        "1'200: 1 -> 1200",
        '1\u00a0200: 1 -> 1200',
        '1’200: 1 -> 1200',
        '1\u202f234,56: 1 -> 1234.56',
        // Not one amount: nothing, rather than a part of it.
        '1,2,3: 123 -> 0',
        '1.2.3: 1.2 -> 0',
        '1.234.56: 1.234 -> 0',
        '12.50.5: 12.5 -> 0',
        '12.500.00: 12.5 -> 0',
        '12a: 12 -> 0',
        // Arabic digits and marks, which were not read at all.
        '١٢،٥٠: 0 -> 12.5',
        '١٢٫٥٠: 0 -> 12.5',
        '١٬٢٠٠: 0 -> 1200',
        '٫٥٠٠: 0 -> 0.5',
      ]),
    );
  });
  it('wages', () => {
    const wage = (text: string, currency: string) =>
      Math.round((parseTypedAmount(amountCharacters(text), currency) ?? 0) * 100) / 100;
    expect(new Set(differences(oldWage, wage))).toEqual(
      new Set([
        // A lone mark is a decimal mark where nothing groups that way.
        '1234,567: 1234.56 -> 1234.57',
        '1234.567: 1234.56 -> 1234.57',
        // Three digits after one mark: thousands, or decimals where there can be three.
        '1,200: 1.2 -> 1200 (money dinar/dot)',
        '1,250: 1.25 -> 1250 (money dinar/dot)',
        '1.200: 1.2 -> 1200 (money dinar/comma dinar/spaced)',
        '1.250: 1.25 -> 1250 (money dinar/comma dinar/spaced)',
        '12,345: 12.34 -> 12.35 (dinar/comma dinar/spaced dinar/arabic dinar/unknown dinar/none)',
        '12,345: 12.34 -> 12345 (money dinar/dot)',
        '12.345: 12.34 -> 12.35 (dinar/dot dinar/arabic dinar/unknown dinar/none)',
        '12.345: 12.34 -> 12345 (money dinar/comma dinar/spaced)',
        '123,456: 123.45 -> 123.46 (dinar/comma dinar/spaced dinar/arabic dinar/unknown dinar/none)',
        '123,456: 123.45 -> 123456 (money dinar/dot)',
        '123.456: 123.45 -> 123.46 (dinar/dot dinar/arabic dinar/unknown dinar/none)',
        '123.456: 123.45 -> 123456 (money dinar/comma dinar/spaced)',
        // Both marks: the last one is the decimal mark.
        '1,20,000.50: 1.2 -> 120000.5',
        '1,234,567.89: 1.23 -> 1234567.89',
        '1,234.567: 1.23 -> 1234.57',
        '1,234.56: 1.23 -> 1234.56',
        '1.234,567: 1.23 -> 1234.57',
        '1.234,56: 1.23 -> 1234.56',
        '1.234.567,89: 1.23 -> 1234567.89',
        // A mark that repeats groups, in thousands or lakhs.
        '1,20,000: 1.2 -> 120000',
        '1,234,567: 1.23 -> 1234567',
        '1.234.567: 1.23 -> 1234567',
        // Not one amount: nothing, rather than a part of it.
        '1,2,3: 1.23 -> 0',
        '1.2.3: 1.23 -> 0',
        '1.234.56: 1.23 -> 0',
        '12.50.5: 12.5 -> 0',
        '12.500.00: 12.5 -> 0',
        // Arabic digits and marks, which were not read at all.
        '١٢،٥٠: 0 -> 12.5',
        '١٢٫٥٠: 0 -> 12.5',
        '١٬٢٠٠: 0 -> 1200',
        '٫٥٠٠: 0 -> 0.5',
      ]),
    );
  });
  it('instalment fees in money', () => {
    const fee = (text: string, currency: string) =>
      parseTypedAmount(amountCharacters(text), currency);
    expect(new Set(differences(oldFee, fee))).toEqual(
      new Set([
        // Three digits after one mark: thousands, or decimals where there can be three.
        '1,200: 1.2 -> 1200 (money dinar/dot)',
        '1,250: 1.25 -> 1250 (money dinar/dot)',
        '1.200: 1.2 -> 1200 (money dinar/comma dinar/spaced)',
        '1.250: 1.25 -> 1250 (money dinar/comma dinar/spaced)',
        '12,345: 12.345 -> 12345 (money dinar/dot)',
        '12.345: 12.345 -> 12345 (money dinar/comma dinar/spaced)',
        '123,456: 123.456 -> 123456 (money dinar/dot)',
        '123.456: 123.456 -> 123456 (money dinar/comma dinar/spaced)',
        // Both marks: the last one is the decimal mark.
        '1,20,000.50: 1.200005 -> 120000.5',
        '1,234,567.89: 1.23456789 -> 1234567.89',
        '1,234.567: 1.234567 -> 1234.567',
        '1,234.56: 1.23456 -> 1234.56',
        '1.234,567: 1.234567 -> 1234.567',
        '1.234,56: 1.23456 -> 1234.56',
        '1.234.567,89: 1.23456789 -> 1234567.89',
        // A mark that repeats groups, in thousands or lakhs.
        '1,20,000: 1.2 -> 120000',
        '1,234,567: 1.234567 -> 1234567',
        '1.234.567: 1.234567 -> 1234567',
        // Not one amount: nothing, rather than a part of it.
        '1,2,3: 1.23 -> null',
        '1.2.3: 1.23 -> null',
        '1.234.56: 1.23456 -> null',
        '12.50.5: 12.505 -> null',
        '12.500.00: 12.5 -> null',
        // Arabic digits and marks, which were not read at all.
        '١٢،٥٠: null -> 12.5',
        '١٢٫٥٠: null -> 12.5',
        '١٬٢٠٠: null -> 1200',
        '٫٥٠٠: null -> 0.5',
      ]),
    );
  });
  it('instalment fees in percent', () => {
    const fee = (text: string) => parseTypedPercent(amountCharacters(text));
    expect(new Set(differences(oldFee, fee))).toEqual(
      new Set([
        // Both marks: the last one is the decimal mark.
        '1,20,000.50: 1.200005 -> 120000.5',
        '1,234,567.89: 1.23456789 -> 1234567.89',
        '1,234.567: 1.234567 -> 1234.567',
        '1,234.56: 1.23456 -> 1234.56',
        '1.234,567: 1.234567 -> 1234.567',
        '1.234,56: 1.23456 -> 1234.56',
        '1.234.567,89: 1.23456789 -> 1234567.89',
        // A mark that repeats groups, in thousands or lakhs.
        '1,20,000: 1.2 -> 120000',
        '1,234,567: 1.234567 -> 1234567',
        '1.234.567: 1.234567 -> 1234567',
        // Not one amount: nothing, rather than a part of it.
        '1,2,3: 1.23 -> null',
        '1.2.3: 1.23 -> null',
        '1.234.56: 1.23456 -> null',
        '12.50.5: 12.505 -> null',
        '12.500.00: 12.5 -> null',
        // Arabic digits and marks, which were not read at all.
        '١٢،٥٠: null -> 12.5',
        '١٢٫٥٠: null -> 12.5',
        '١٬٢٠٠: null -> 1200',
        '٫٥٠٠: null -> 0.5',
      ]),
    );
  });
  it('investment money', () => {
    expect(new Set(differences(oldDecimal, parseTypedAmount))).toEqual(
      new Set([
        // Three digits after one mark: thousands, or decimals where there can be three.
        '1,200: 1.2 -> 1200 (money dinar/dot)',
        '1,250: 1.25 -> 1250 (money dinar/dot)',
        '1.200: 1.2 -> 1200 (money dinar/comma dinar/spaced)',
        '1.250: 1.25 -> 1250 (money dinar/comma dinar/spaced)',
        '12,345: 12.345 -> 12345 (money dinar/dot)',
        '12.345: 12.345 -> 12345 (money dinar/comma dinar/spaced)',
        '123,456: 123.456 -> 123456 (money dinar/dot)',
        '123.456: 123.456 -> 123456 (money dinar/comma dinar/spaced)',
        // Both marks: the last one is the decimal mark.
        '1,20,000.50: null -> 120000.5',
        '1,234,567.89: null -> 1234567.89',
        '1,234.567: null -> 1234.567',
        '1,234.56: null -> 1234.56',
        '1.234,567: null -> 1234.567',
        '1.234,56: null -> 1234.56',
        '1.234.567,89: null -> 1234567.89',
        // A mark that repeats groups, in thousands or lakhs.
        '1,20,000: null -> 120000',
        '1,234,567: null -> 1234567',
        '1.234.567: null -> 1234567',
        // Spaces and apostrophes group.
        '1 200: null -> 1200',
        '1 234,56: null -> 1234.56',
        "1'200.50: null -> 1200.5",
        "1'200: null -> 1200",
        '1\u00a0200: null -> 1200',
        '1’200: null -> 1200',
        '1\u202f234,56: null -> 1234.56',
        // Arabic digits and marks, which were not read at all.
        '١٢،٥٠: null -> 12.5',
        '١٢٫٥٠: null -> 12.5',
        '١٬٢٠٠: null -> 1200',
        '٫٥٠٠: null -> 0.5',
      ]),
    );
  });
  it('investment prices and units', () => {
    expect(new Set(differences(oldDecimal, (text) => parseTypedDecimal(text)))).toEqual(
      new Set([
        // Three digits after one mark: thousands, or decimals where there can be three.
        '1,200: 1.2 -> 1200 (money/dot dinar/dot)',
        '1,250: 1.25 -> 1250 (money/dot dinar/dot)',
        '1.200: 1.2 -> 1200 (money/comma money/spaced dinar/comma dinar/spaced)',
        '1.250: 1.25 -> 1250 (money/comma money/spaced dinar/comma dinar/spaced)',
        '12,345: 12.345 -> 12345 (money/dot dinar/dot)',
        '12.345: 12.345 -> 12345 (money/comma money/spaced dinar/comma dinar/spaced)',
        '123,456: 123.456 -> 123456 (money/dot dinar/dot)',
        '123.456: 123.456 -> 123456 (money/comma money/spaced dinar/comma dinar/spaced)',
        // Both marks: the last one is the decimal mark.
        '1,20,000.50: null -> 120000.5',
        '1,234,567.89: null -> 1234567.89',
        '1,234.567: null -> 1234.567',
        '1,234.56: null -> 1234.56',
        '1.234,567: null -> 1234.567',
        '1.234,56: null -> 1234.56',
        '1.234.567,89: null -> 1234567.89',
        // A mark that repeats groups, in thousands or lakhs.
        '1,20,000: null -> 120000',
        '1,234,567: null -> 1234567',
        '1.234.567: null -> 1234567',
        // Spaces and apostrophes group.
        '1 200: null -> 1200',
        '1 234,56: null -> 1234.56',
        "1'200.50: null -> 1200.5",
        "1'200: null -> 1200",
        '1\u00a0200: null -> 1200',
        '1’200: null -> 1200',
        '1\u202f234,56: null -> 1234.56',
        // Arabic digits and marks, which were not read at all.
        '١٢،٥٠: null -> 12.5',
        '١٢٫٥٠: null -> 12.5',
        '١٬٢٠٠: null -> 1200',
        '٫٥٠٠: null -> 0.5',
      ]),
    );
  });
  it('investment percentages', () => {
    const percent = (text: string) => parseTypedPercent(text);
    expect(new Set(differences(oldDecimal, percent))).toEqual(
      new Set([
        // Both marks: the last one is the decimal mark.
        '1,20,000.50: null -> 120000.5',
        '1,234,567.89: null -> 1234567.89',
        '1,234.567: null -> 1234.567',
        '1,234.56: null -> 1234.56',
        '1.234,567: null -> 1234.567',
        '1.234,56: null -> 1234.56',
        '1.234.567,89: null -> 1234567.89',
        // A mark that repeats groups, in thousands or lakhs.
        '1,20,000: null -> 120000',
        '1,234,567: null -> 1234567',
        '1.234.567: null -> 1234567',
        // Spaces and apostrophes group.
        '1 200: null -> 1200',
        '1 234,56: null -> 1234.56',
        "1'200.50: null -> 1200.5",
        "1'200: null -> 1200",
        '1\u00a0200: null -> 1200',
        '1’200: null -> 1200',
        '1\u202f234,56: null -> 1234.56',
        // Arabic digits and marks, which were not read at all.
        '١٢،٥٠: null -> 12.5',
        '١٢٫٥٠: null -> 12.5',
        '١٬٢٠٠: null -> 1200',
        '٫٥٠٠: null -> 0.5',
      ]),
    );
  });
  it('tax income', () => {
    const tax = (text: string, currency: string) => parseTaxAmount(text, currency);
    expect(new Set(differences(oldTax, tax))).toEqual(
      new Set([
        // A lone mark is a decimal mark where nothing groups that way.
        ',500: 500 -> 0.5',
        '.500: 500 -> 0.5',
        '0,500: 500 -> 0.5',
        '0.500: 500 -> 0.5',
        '1234,567: 1234567 -> 1234.57',
        '1234.567: 1234567 -> 1234.57',
        // Three digits after one mark: thousands, or decimals where there can be three.
        '1,200: 1200 -> 1.2 (dinar/comma dinar/spaced dinar/arabic dinar/unknown dinar/none)',
        '1,250: 1250 -> 1.25 (dinar/comma dinar/spaced dinar/arabic dinar/unknown dinar/none)',
        '1.200: 1200 -> 1.2 (dinar/dot dinar/arabic dinar/unknown dinar/none)',
        '1.250: 1250 -> 1.25 (dinar/dot dinar/arabic dinar/unknown dinar/none)',
        '12,345: 12345 -> 12.35 (dinar/comma dinar/spaced dinar/arabic dinar/unknown dinar/none)',
        '12.345: 12345 -> 12.35 (dinar/dot dinar/arabic dinar/unknown dinar/none)',
        '123,456: 123456 -> 123.46 (dinar/comma dinar/spaced dinar/arabic dinar/unknown dinar/none)',
        '123.456: 123456 -> 123.46 (dinar/dot dinar/arabic dinar/unknown dinar/none)',
        // Spaces and apostrophes group.
        "1'200.50: 0 -> 1200.5",
        "1'200: 0 -> 1200",
        '1’200: 0 -> 1200',
        // Not one amount: nothing, rather than a part of it.
        '1,2,3: 123 -> 0',
        '1.2.3: 123 -> 0',
        '1.234.56: 123456 -> 0',
        '12.50.5: 12505 -> 0',
        '12.500.00: 1250000 -> 0',
        // Arabic digits and marks, which were not read at all.
        '١٢،٥٠: 0 -> 12.5',
        '١٢٫٥٠: 0 -> 12.5',
        '١٬٢٠٠: 0 -> 1200',
        '٫٥٠٠: 0 -> 0.5',
      ]),
    );
  });
  it('Apple Pay labels, with every currency sign the app knows on either side', () => {
    const found = new Set<string>();
    const dotted = ALL_CURRENCIES.filter(({ symbol }) => symbol.includes('.'));
    expect(dotted.length).toBeGreaterThan(10);
    // A mark that ends a sign is no part of the number: it reads as if there were no sign.
    for (const sign of [...dotted.map(({ symbol }) => symbol), 'Rs.', 'kr.', 'Rp.', 'B/.', 'Fr.']) {
      for (const text of INPUTS) {
        const alone = parseAutoLogAmount(text)?.amount ?? null;
        // Glued to a sign, a leading mark could be either's: no phone writes that.
        const glued = /^\d/.test(text) ? [`${sign}${text}`] : [];
        for (const label of [`${sign} ${text}`, `${text} ${sign}`, ...glued]) {
          expect([label, parseAutoLogAmount(label)?.amount ?? null]).toEqual([label, alone]);
        }
      }
    }
    const signs = [
      ...ALL_CURRENCIES.flatMap(({ code, symbol }) =>
        symbol.includes('.') ? [code] : [code, symbol],
      ),
      '',
    ];
    for (const sign of signs) {
      for (const text of INPUTS) {
        for (const label of [`${sign} ${text}`, `${sign}${text}`, `${text} ${sign}`]) {
          const now = parseAutoLogAmount(label);
          const code = ALL_CURRENCIES.find((entry) => entry.code === sign)?.code ?? null;
          const before = oldLabel(label, code) || null;
          if (before !== (now?.amount ?? null))
            found.add(`${text}: ${before} -> ${now?.amount ?? null}`);
        }
      }
    }
    expect(found).toEqual(
      new Set([
        // A lone mark is a decimal mark, also where nothing groups that way.
        '0.500: 500 -> 0.5',
        '0,500: 500 -> 0.5',
        '1234.567: 1234567 -> 1234.567',
        '1234,567: 1234567 -> 1234.567',
        // Glued to letters ("kr.5"), a leading mark ends the sign.
        '.5: 0.5 -> 5',
        ',5: 0.5 -> 5',
      ]),
    );
  });
});
