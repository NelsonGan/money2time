import {
  parseQuickInput,
  parseTaggedQuickInput,
  replaceNoteInQuickInput,
  stripCurrencyTokens,
} from '~/features/transactions/utils/parseQuickInput';
import { languageNumberFormat } from '~/utils/typedAmount';

describe('stripCurrencyTokens', () => {
  it.each([
    ['$ pizza', 'pizza'],
    ['Nasi Lemak RM', 'Nasi Lemak'],
    ['霸王茶姬 ¥', '霸王茶姬'],
    ['HK$', ''],
    ['coffee €', 'coffee'],
    ['rm teh tarik', 'teh tarik'],
    ['lunch with friends', 'lunch with friends'],
  ])('strips %p -> %p', (input, expected) => {
    expect(stripCurrencyTokens(input)).toBe(expected);
  });

  it('does not gut words that merely contain a currency code', () => {
    expect(stripCurrencyTokens('rmt drinks')).toBe('rmt drinks');
  });
});

describe('voice note = parseQuickInput + stripCurrencyTokens', () => {
  it.each<[string, string, number]>([
    ['Nasi Lemak RM20', 'Nasi Lemak', 20],
    ['$30 pizza', 'pizza', 30],
    ['霸王茶姬 ¥16.90', '霸王茶姬', 16.9],
    ['coffee 5', 'coffee', 5],
  ])('%p -> note %p, amount %p', (raw, expectedNote, expectedAmount) => {
    const parsed = parseQuickInput(raw);
    expect(parsed.amount).toBe(expectedAmount);
    expect(stripCurrencyTokens(parsed.note)).toBe(expectedNote);
  });
});

describe('commas, dots and spaces in an amount', () => {
  it.each<[string, number, string]>([
    // One mark with one, two or four digits after it is a decimal mark.
    ['lunch 12,50', 12.5, 'lunch'],
    ['lunch 12.5', 12.5, 'lunch'],
    ['12,5 lunch', 12.5, 'lunch'],
    // One mark with three digits after it groups thousands.
    ['rent 1,200', 1200, 'rent'],
    ['rent 1.200', 1200, 'rent'],
    ['$1,200 rent', 1200, '$ rent'],
    ['rent RM1.200', 1200, 'rent RM'],
    ['rent 12,000', 12000, 'rent'],
    // Unless nothing groups that way.
    ['gum 0,500', 0.5, 'gum'],
    ['fuel 1234.567', 1234.567, 'fuel'],
    // Both marks: the last one is the decimal mark.
    ['rent 1,234.56', 1234.56, 'rent'],
    ['rent 1.234,56', 1234.56, 'rent'],
    ['1,200.50 rent', 1200.5, 'rent'],
    // Several groups, in thousands or in lakhs.
    ['car 1,234,567', 1234567, 'car'],
    ['car 1.234.567,89', 1234567.89, 'car'],
    ['car 1,20,000', 120000, 'car'],
    // Swiss apostrophes, and the no-break spaces keyboards and transcripts write.
    ["rent 1'200.50", 1200.5, 'rent'],
    ['loyer 1\u202f200', 1200, 'loyer'],
    ['loyer 1\u00a0234,56 €', 1234.56, 'loyer €'],
    // An ordinary space separates numbers, as in "iPhone 15".
    ['iphone 15 999', 999, 'iphone 15'],
    ['room 12, 80', 80, 'room 12,'],
  ])('%p -> %p', (raw, amount, note) => {
    expect(parseQuickInput(raw)).toEqual({ amount, note });
    expect(parseTaggedQuickInput(raw)).toEqual({ amount, note, tags: null });
  });

  it('reads an ordinary space as grouping where numbers are written that way', () => {
    const format = { groupsWithSpaces: true };
    expect(parseQuickInput('loyer 1 200', format)).toEqual({ amount: 1200, note: 'loyer' });
    expect(parseQuickInput('loyer 1 234,56', format).amount).toBe(1234.56);
    expect(parseQuickInput('pain 2 50', format)).toEqual({ amount: 50, note: 'pain 2' });
  });

  it('reads three decimals only in a currency that has them, by the phone’s own mark', () => {
    const point = { currency: 'KWD', decimalMark: '.' };
    const comma = { currency: 'TND', decimalMark: ',' };
    expect(parseQuickInput('lunch 1.250', point).amount).toBe(1.25);
    expect(parseQuickInput('rent 1,200', point).amount).toBe(1200);
    expect(parseQuickInput('lunch 1,250', comma).amount).toBe(1.25);
    expect(parseQuickInput('rent 1.200', comma).amount).toBe(1200);
    expect(parseQuickInput('lunch 1.250', { currency: 'EUR', decimalMark: '.' }).amount).toBe(1250);
  });

  it('keeps the whole amount when a note suggestion is picked', () => {
    expect(replaceNoteInQuickInput('ren 1,234.56', 'Rent')).toBe('Rent 1,234.56');
    expect(replaceNoteInQuickInput('1 200 loy', 'Loyer', { groupsWithSpaces: true })).toBe(
      '1 200 Loyer',
    );
  });

  it.each([
    ['bus 150', 'Bus 42', 150],
    ['bus 150,50', 'Bus 42', 150.5],
    ['iph 1 200', 'iPhone 15', 1200],
    ['my iph 999 now', 'iPhone 15', 999],
    ['caf 150 #trip', 'Room 7', 150],
    ['bus 150', 'حافلة ٤٢', 150],
    ['150 bus', 'Bus 42', 150],
    ['5 plus', '100 Plus', 5],
    ['5 coffee', 'Coffee', 5],
  ])('keeps the amount of %p when the suggestion %p ends in a number', (text, note, amount) => {
    const format = languageNumberFormat('fr');
    const next = replaceNoteInQuickInput(text, note, format);
    expect(parseTaggedQuickInput(next, format)).toMatchObject({ amount, note });
  });

  it('keeps an amount typed first when the suggestion has a number, in any language', () => {
    expect(replaceNoteInQuickInput('999 iph', 'iPhone 15')).toBe('iPhone 15 999');
    expect(replaceNoteInQuickInput('999 iph', 'iPhone')).toBe('999 iPhone');
  });

  it('reads an amount typed after a suggestion that ends in a number', () => {
    const format = languageNumberFormat('fr');
    for (const typed of ['150', ' 150']) {
      const text = replaceNoteInQuickInput('bus', 'Bus 42', format) + typed;
      expect(parseTaggedQuickInput(text, format)).toMatchObject({ amount: 150, note: 'Bus 42' });
    }
  });

  it('knows how each language writes numbers', () => {
    expect(languageNumberFormat('en')).toEqual({ decimalMark: '.', groupsWithSpaces: false });
    expect(languageNumberFormat('de')).toEqual({ decimalMark: ',', groupsWithSpaces: false });
    for (const locale of ['fr', 'pl', 'ru', 'uk', 'sv', 'nb']) {
      expect(languageNumberFormat(locale)).toEqual({ decimalMark: ',', groupsWithSpaces: true });
    }
  });
});
