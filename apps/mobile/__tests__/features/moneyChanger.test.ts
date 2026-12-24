import { POSTCARD_SCENES } from '~/components/postcard/scenes.generated';
import { ALL_CURRENCIES } from '~/constants/appDefaults';
import {
  boardFigure,
  boardSlots,
  flapCells,
  handyAmount,
  keyAmounts,
  keyLabel,
  noteFigure,
  quoteOf,
  quoteText,
  rateOfQuote,
} from '~/features/settings/components/moneyChanger/board';
import {
  type CounterAction,
  counterOf,
  counterReducer,
  NEW_COUNTER,
} from '~/features/settings/components/moneyChanger/counter';
import { ENGRAVINGS } from '~/features/settings/components/moneyChanger/engravings.generated';
import {
  machineOf,
  NOTE_STOCKS,
  noteStock,
} from '~/features/settings/components/moneyChanger/noteStock';
import type { RateTable } from '~/types';

/** Units to the US dollar, near enough to December 2026. */
const PER_DOLLAR: Record<string, number> = {
  USD: 1,
  MYR: 4.06,
  SGD: 1.29,
  EUR: 0.85,
  KWD: 0.31,
  THB: 31.2,
  JPY: 156.7,
  KRW: 1448,
  IDR: 16430,
  VND: 26315,
  CNY: 7.03,
};

/** The table the app keeps for a ledger in `base`. */
function tableIn(base: string): RateTable {
  const rates = Object.fromEntries(
    Object.entries(PER_DOLLAR).map(([code, rate]) => [code, rate / PER_DOLLAR[base]!]),
  );
  return { base, rates, asOfDate: '2026-12-23' };
}
const MYR = tableIn('MYR');

describe('the amount on a note', () => {
  it('is a round figure worth a banknote, whatever the currency', () => {
    expect(handyAmount('MYR', MYR)).toBe(100);
    expect(handyAmount('USD', MYR)).toBe(100);
    expect(handyAmount('SGD', MYR)).toBe(100);
    expect(handyAmount('KWD', MYR)).toBe(10);
    expect(handyAmount('THB', MYR)).toBe(1000);
    expect(handyAmount('JPY', MYR)).toBe(10_000);
    expect(handyAmount('IDR', MYR)).toBe(1_000_000);
  });

  it('is 100 while there are no rates to tell', () => {
    expect(handyAmount('MYR', { base: 'MYR', rates: { MYR: 1 }, asOfDate: null })).toBe(100);
    expect(handyAmount('XYZ', MYR)).toBe(100);
  });

  it('is one of the four keys, which never go below one', () => {
    expect(keyAmounts(100)).toEqual([1, 10, 100, 1000]);
    expect(keyAmounts(10)).toEqual([1, 10, 100, 1000]);
    expect(keyAmounts(10_000)).toEqual([100, 1000, 10_000, 100_000]);
    for (const code of Object.keys(PER_DOLLAR)) {
      const handy = handyAmount(code, MYR);
      expect(keyAmounts(handy)).toContain(handy);
    }
  });

  it('is written short on a key and in full on the note', () => {
    expect([1, 1000, 10_000, 1_000_000].map(keyLabel)).toEqual(['1', '1,000', '10K', '1M']);
    expect(noteFigure(1_000_000)).toBe('1,000,000');
    expect(noteFigure(12.5)).toBe('12.50');
  });
});

describe('a quote', () => {
  const quoted = (code: string, table = MYR, symbol = 'RM') =>
    quoteText(quoteOf(table.rates[code])!, code, symbol);

  it('is for as many units as a money changer would write', () => {
    expect(quoted('USD')).toBe('1 USD = RM4.06');
    expect(quoted('CNY')).toBe('1 CNY = RM0.5775');
    expect(quoted('THB')).toBe('100 THB = RM13.01');
    expect(quoted('JPY')).toBe('100 JPY = RM2.59');
    expect(quoted('KRW')).toBe('1,000 KRW = RM2.80');
    expect(quoted('IDR')).toBe('10,000 IDR = RM2.47');
    expect(quoted('MYR', tableIn('IDR'), 'Rp')).toBe('1 MYR = Rp4,047');
    // Short past 10,000, so that a row has room for what comes after it.
    expect(quoteText(quoteOf(22_000)!, 'LBP', 'RM')).toBe('100K LBP = RM4.55');
    expect(quoteText(quoteOf(320_000)!, 'IRR', 'RM')).toBe('1M IRR = RM3.13');
  });

  it('goes back to the rate it came from', () => {
    for (const rate of [0.2463, 38.6, 4047, 1e-7, 1e9]) {
      expect(rateOfQuote(quoteOf(rate)!)).toBeCloseTo(rate, 10);
    }
  });

  it('is none without a rate', () => {
    for (const rate of [null, undefined, 0, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(quoteOf(rate)).toBeNull();
    }
  });
});

describe('the board', () => {
  it('shows cents only where the money has them', () => {
    expect(boardFigure(24.631, 'USD', MYR)).toBe('24.63');
    expect(boardFigure(3859.6, 'JPY', MYR)).toBe('3,860');
    expect(boardFigure(404_679.8, 'IDR', MYR)).toBe('404,680');
    // One ringgit in yen: a whole yen off would be off by a lot.
    expect(boardFigure(38.596, 'JPY', MYR)).toBe('38.60');
  });

  it('never shows nothing for something', () => {
    expect(boardFigure(0.000247, 'MYR', MYR)).toBe('0.000247');
    expect(boardFigure(0.0259, 'MYR', MYR)).toBe('0.0259');
    // One rial in dinars.
    expect(boardFigure(0.00000022, 'KWD', MYR)).toBe('0.00000022');
    expect(boardFigure(0.31, 'USD', MYR)).toBe('0.31');
    expect(boardFigure(0, 'USD', MYR)).toBe('0.00');
    expect(boardFigure(0, 'JPY', MYR)).toBe('0');
  });

  it('keeps to the digits a row has room for', () => {
    expect(boardFigure(12_345_678.9, 'USD', MYR)).toBe('12,345,679');
    expect(boardFigure(1_234_567.89, 'USD', MYR)).toBe('1,234,567.89');
    expect(boardFigure(98_765_432_109, 'IDR', MYR)).toBe('98.8B');
    expect(boardFigure(Number.POSITIVE_INFINITY, 'USD', MYR)).toBe('0');
  });

  it('counts its flaps from the right, so the cents keep theirs as an amount grows', () => {
    const keys = (text: string) => flapCells(text).map(({ key }) => key);
    expect(keys('1,246.31').slice(-5)).toEqual(keys('46.31'));
    expect(flapCells('1,5').map(({ isMark }) => isMark)).toEqual([false, true, false]);
  });

  it('lends the place of the currency on the counter to the main one', () => {
    const tracked = ['USD', 'SGD', 'JPY'];
    const codes = (onCounter: string) =>
      boardSlots(tracked, 'MYR', onCounter).map(({ code }) => code);
    expect(codes('MYR')).toEqual(['USD', 'SGD', 'JPY']);
    expect(codes('SGD')).toEqual(['USD', 'MYR', 'JPY']);
    // From one to the next, both rows are where they were looked for.
    expect(codes('JPY')).toEqual(['USD', 'SGD', 'MYR']);
    expect(boardSlots(tracked, 'MYR', 'SGD').map(({ slot }) => slot)).toEqual(tracked);
  });
});

describe('the counter', () => {
  const tracked = ['USD', 'SGD', 'JPY'];
  /** What is on it after `actions`, with `codes` still on the board. */
  const after = (actions: CounterAction[], codes = tracked) =>
    counterOf(actions.reduce(counterReducer, NEW_COUNTER), codes, 'MYR', MYR);

  it('starts with a round figure of the main currency', () => {
    expect(after([])).toEqual({ code: 'MYR', handy: 100, amount: 100, draft: null, worth: 100 });
  });

  it('gives every note a round figure of its own, and keeps what each was set to', () => {
    expect(after([{ type: 'put', code: 'JPY' }])).toMatchObject({ code: 'JPY', amount: 10_000 });
    const there: CounterAction[] = [
      { type: 'set', code: 'MYR', amount: 10 },
      { type: 'put', code: 'JPY' },
      { type: 'set', code: 'JPY', amount: 100 },
    ];
    expect(after([...there, { type: 'put', code: null }]).amount).toBe(10);
    expect(
      after([...there, { type: 'put', code: null }, { type: 'put', code: 'JPY' }]).amount,
    ).toBe(100);
  });

  it('works out what is being typed, from the first digit on', () => {
    expect(after([{ type: 'type', code: 'MYR', text: '' }])).toMatchObject({
      draft: '',
      amount: 100,
      worth: 100,
    });
    // The note says so too: it slides away as it is when another currency is tapped.
    expect(after([{ type: 'type', code: 'MYR', text: '45.' }])).toMatchObject({
      amount: 45,
      worth: 45,
    });
    expect(after([{ type: 'type', code: 'MYR', text: '0' }])).toMatchObject({
      amount: 100,
      worth: 0,
    });
  });

  it('writes what was typed on the note, unless it was nothing', () => {
    const typed = (text: string) =>
      after([{ type: 'type', code: 'MYR', text }, { type: 'endTyping' }]);
    expect(typed('45.9')).toMatchObject({ amount: 45.9, draft: null });
    for (const nothing of ['', '.', '0']) expect(typed(nothing).amount).toBe(100);
  });

  it('leaves what was typed on its own note when another is put on the counter', () => {
    const swapped: CounterAction[] = [
      { type: 'put', code: 'JPY' },
      { type: 'type', code: 'JPY', text: '3980' },
      { type: 'put', code: 'USD' },
      // The field says it lost its focus only after the swap.
      { type: 'endTyping' },
    ];
    expect(after(swapped)).toMatchObject({ code: 'USD', amount: 100, draft: null });
    expect(after([...swapped, { type: 'put', code: 'JPY' }]).amount).toBe(3980);
  });

  it('goes back to the main currency when the one on it is removed, typing or not', () => {
    const typing: CounterAction[] = [
      { type: 'put', code: 'SGD' },
      { type: 'type', code: 'SGD', text: '5' },
    ];
    expect(after(typing, ['USD', 'JPY'])).toEqual({
      code: 'MYR',
      handy: 100,
      amount: 100,
      draft: null,
      worth: 100,
    });
  });
});

/** WCAG contrast between two colours. */
function contrast(a: string, b: string): number {
  const light = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((at) => {
      const c = Number.parseInt(hex.slice(at, at + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * bl!;
  };
  const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

describe('the colours', () => {
  it('can be read on every note, in both themes', () => {
    for (const stocks of Object.values(NOTE_STOCKS)) {
      for (const { ink, paper } of Object.values(stocks)) {
        for (const tint of paper) expect(contrast(ink, tint)).toBeGreaterThanOrEqual(5.5);
      }
    }
  });

  it('can be read on the machine, in both themes', () => {
    for (const machine of [machineOf(false), machineOf(true)]) {
      expect(contrast(machine.digit, machine.flap)).toBeGreaterThanOrEqual(7);
      expect(contrast(machine.digit, machine.flapLow)).toBeGreaterThanOrEqual(7);
      expect(contrast(machine.soft, machine.board)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(machine.mark, machine.board)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(machine.keyInk, machine.key)).toBeGreaterThanOrEqual(4.5);
      for (const tint of machine.casing) {
        expect(contrast(machine.print, tint)).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('give every currency a note, always the same one', () => {
    for (const { code } of ALL_CURRENCIES) {
      expect(noteStock(code, false)).toBe(noteStock(code, false));
      expect(Object.values(NOTE_STOCKS.dark)).toContain(noteStock(code, true));
    }
  });
});

it('has an engraving for every place there is a postcard from', () => {
  expect(Object.keys(ENGRAVINGS).sort()).toEqual(Object.keys(POSTCARD_SCENES).sort());
});
