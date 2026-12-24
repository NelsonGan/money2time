import {
  lunarDateOf,
  lunarDayName,
  lunarMonthName,
  lunarYearName,
} from '~/features/settings/lib/lunarDate';

describe('lunarDateOf', () => {
  it('agrees with ICU on every day from 2015 to 2060', () => {
    const icu = new Intl.DateTimeFormat('en-u-ca-chinese', {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      timeZone: 'UTC',
    });
    const wrong: string[] = [];
    for (let time = Date.UTC(2015, 1, 19); time < Date.UTC(2060, 0, 1); time += 86_400_000) {
      const parts = Object.fromEntries(
        icu.formatToParts(new Date(time)).map((part) => [part.type as string, part.value]),
      );
      const dayKey = new Date(time).toISOString().slice(0, 10);
      const lunar = lunarDateOf(dayKey)!;
      const expected = `${parts.relatedYear}-${parts.month}-${parts.day}`;
      const actual = `${lunar.year}-${lunar.month}${lunar.isLeapMonth ? 'bis' : ''}-${lunar.day}`;
      if (expected !== actual) wrong.push(`${dayKey}: ${actual}, not ${expected}`);
    }
    expect(wrong).toEqual([]);
  });

  it('matches the printed September 2018 calendar', () => {
    const tenth = lunarDateOf('2018-09-10')!;
    expect(`${lunarMonthName(tenth)}${lunarDayName(tenth.day)}`).toBe('八月初一');
    expect(lunarDayName(lunarDateOf('2018-09-24')!.day)).toBe('十五');
    expect(lunarYearName(tenth.year)).toBe('戊戌年');
  });

  it('has nothing to say outside its table', () => {
    expect(lunarDateOf('2015-02-18')).toBeNull();
    expect(lunarDateOf('2150-01-01')).toBeNull();
  });
});

describe('lunarDayName', () => {
  it('writes the tens their own way', () => {
    expect([1, 10, 11, 19, 20, 21, 29, 30].map(lunarDayName)).toEqual([
      '初一',
      '初十',
      '十一',
      '十九',
      '二十',
      '廿一',
      '廿九',
      '三十',
    ]);
  });
});
