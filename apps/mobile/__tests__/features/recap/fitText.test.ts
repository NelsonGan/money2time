import {
  breakEvenly,
  breakLines,
  fitTextSize,
  layOutHeadline,
  plainText,
  sizeToFit,
  textEms,
  wordsOf,
} from '~/features/recap/lib/fitText';

const FIT = { max: 44, min: 22, lines: 2 };

describe('fitTextSize', () => {
  it('keeps a short headline at full size and shrinks a long one', () => {
    expect(fitTextSize('Take a guess', 340, FIT)).toBe(44);
    const long = fitTextSize(
      'Entertainment and subscriptions took the most of your time',
      340,
      FIT,
    );
    expect(long).toBeLessThan(32);
    expect(long).toBeGreaterThanOrEqual(22);
  });

  it('never lets a single word run past the edge', () => {
    const word = 'Lebensmittelgeschäfte';
    const size = fitTextSize(word, 260, FIT);
    expect(textEms(word) * size).toBeLessThanOrEqual(260);
  });

  it('counts wide scripts as wide, and their marks as nothing', () => {
    expect(textEms('一年')).toBeGreaterThan(textEms('ab'));
    expect(textEms('ที่')).toBeCloseTo(textEms('ท'));
    expect(fitTextSize('八月是你花费时间最多的一个月份呢朋友', 340, FIT)).toBeLessThan(44);
  });

  // Widths of these in SF Rounded Black, in ems; Work Sans Black is within 4%.
  it.each([
    ['Du hast an 330 Tagen etwas eingetragen', 19.93],
    ['Больше всего времени: Жильё', 15.83],
    ['Ваша денежная птица', 11.52],
    ['आपका साल, घंटों में', 7.49],
    ['ปีของคุณ เล่าเป็นชั่วโมง', 9.65],
  ])('is close to the real width of %s', (text, real) => {
    expect(textEms(text) / real).toBeGreaterThan(0.93);
    expect(textEms(text) / real).toBeLessThan(1.1);
  });

  it('splits at spaces and at the marks for where a phrase ends', () => {
    const pieces = (text: string) => wordsOf(text).map((word) => word.text);
    expect(pieces('  By 25  October,\nyour ')).toEqual(['By', '25', 'October,', 'your']);
    expect(pieces('最も時間を使った月')).toEqual(['最も時間を使った月']);
    expect(pieces('9月が\u200bいちばん\u200b使った月')).toEqual(['9月が', 'いちばん', '使った月']);
    // French punctuation never starts a line.
    expect(pieces('Vous vous connaissez bien !')).toEqual([
      'Vous',
      'vous',
      'connaissez',
      'bien\u00a0!',
    ]);
    // A number stays with what it counts.
    expect(pieces('你记账了 330\u00a0天')).toEqual(['你记账了', '330\u00a0天']);
  });

  it('leaves no marks in what is shown whole or read out', () => {
    expect(plainText('9月が\u200bいちばん 使った月')).toBe('9月がいちばん 使った月');
  });
});

describe('layOutHeadline', () => {
  const lay = (text: string, max = 40, lines = 2) => {
    const { size, rows } = layOutHeadline(text, 350, { max, lines });
    return { size, rows: rows?.map((row) => row.map((word) => word.text).join(' ')) };
  };

  it('breaks into even lines, with no word left alone', () => {
    const { rows, size } = lay('August was your biggest month');
    expect(rows).toEqual(['August was your', 'biggest month']);
    expect(size).toBe(40);
  });

  it('gives a long translation one more line before it gets small', () => {
    const { rows, size } = lay('Du hast an 330 Tagen etwas eingetragen', 46);
    expect(rows).toHaveLength(3);
    expect(size).toBeGreaterThan(40);
  });

  it('keeps every line within the width', () => {
    const { rows, size } = lay('К 15 сентября весь ваш год был оплачен', 40, 3);
    for (const row of rows ?? []) expect(textEms(row) * size).toBeLessThanOrEqual(350);
    expect(rows?.join(' ')).toBe('К 15 сентября весь ваш год был оплачен');
  });

  it('breaks Japanese where a phrase ends, never inside one', () => {
    expect(lay('いちばん\u200b時間を\u200b使ったのは？').rows).toEqual([
      'いちばん 時間を',
      '使ったのは？',
    ]);
  });

  it('has no rows when a name is too long for a line at the smallest size', () => {
    expect(breakLines('Lebensmittelgeschäfte', 40, 200)).toBeNull();
    expect(lay(`${'Lebensmittel'.repeat(4)} war deine Zeit`).rows).toBeUndefined();
  });
});

describe('breakEvenly', () => {
  it('evens out two lines and leaves one alone', () => {
    expect(breakEvenly('You spent in 2 other currencies', 17, 250, 2)).toBe(
      'You spent in 2\nother currencies',
    );
    expect(breakEvenly('Your months glided by', 17, 250, 2)).toBe('Your months glided by');
  });

  it('leaves text that needs more lines than it has to be shrunk', () => {
    const text = 'Everything you earned after that was yours to keep';
    expect(breakEvenly(text, 40, 250, 2)).toBe(text);
  });
});

describe('sizeToFit', () => {
  it('leaves text that fits alone, and shrinks what does not until it does', () => {
    expect(sizeToFit('Home', 20, 100)).toBe(20);
    const size = sizeToFit('Entertainment', 20, 100);
    expect(size).toBeLessThan(20);
    expect(textEms('Entertainment') * size).toBeLessThanOrEqual(100);
  });

  it('uses the lines it has before it shrinks', () => {
    const note = 'Everything you earned after that was yours to keep';
    expect(sizeToFit(note, 18, 330, 2)).toBe(18);
    expect(sizeToFit(note, 18, 330, 1)).toBeLessThan(18);
  });
});
