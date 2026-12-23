/**
 * Chinese lunar dates, for the calendar design that prints them. Worked out
 * from a table rather than `Intl`: Hermes has no Chinese calendar to ask.
 */

/**
 * One lunar year each, from 2015 to 2100. Bit n is set when the year's nth
 * month has 30 days (else 29); the bits from 13 up name the month its leap
 * month follows, 0 for none.
 */
const YEARS = [
  0x005d2, 0x00da5, 0x0dd4a, 0x00e4a, 0x00c95, 0x0952e, 0x00556, 0x00ab5, 0x055b2, 0x006d2, 0x0cea5,
  0x00f25, 0x0064a, 0x0ac97, 0x004ab, 0x0055b, 0x06ad6, 0x00b69, 0x17752, 0x00b52, 0x00b25, 0x0da4b,
  0x00a4b, 0x004ab, 0x0a55b, 0x005ad, 0x00b6a, 0x05b52, 0x00d92, 0x0fd25, 0x00d25, 0x00a55, 0x0b4ad,
  0x004b6, 0x005b5, 0x06daa, 0x00ec9, 0x11e92, 0x00e92, 0x00d26, 0x0ca56, 0x00a57, 0x004d6, 0x086d5,
  0x00755, 0x00749, 0x06e93, 0x00693, 0x0f52b, 0x0052b, 0x00a5b, 0x0b55a, 0x0056a, 0x00b65, 0x0974a,
  0x00b49, 0x11a95, 0x00a95, 0x0052d, 0x0caad, 0x00ab5, 0x005aa, 0x08ba5, 0x00da5, 0x00d4a, 0x07c95,
  0x00c96, 0x0f94e, 0x00556, 0x00ab5, 0x0b5b2, 0x006d2, 0x00ea5, 0x08e4a, 0x0068b, 0x10c97, 0x004ab,
  0x0055b, 0x0cad6, 0x00b6a, 0x00752, 0x09725, 0x00b45, 0x00a8b, 0x0549b, 0x004ab,
];
const FIRST_YEAR = 2015;
const MS_PER_DAY = 86_400_000;
/** Chinese New Year 2015, 19 February, in days since 1970. */
const FIRST_DAY = Date.UTC(2015, 1, 19) / MS_PER_DAY;

const DIGITS = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
const MONTHS = ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];
const STEMS = '甲乙丙丁戊己庚辛壬癸';
const BRANCHES = '子丑寅卯辰巳午未申酉戌亥';

export interface LunarDate {
  /** The Gregorian year its lunar year started in. */
  year: number;
  /** 1 to 12. */
  month: number;
  isLeapMonth: boolean;
  /** 1 to 30. */
  day: number;
}

/** The lunar date of a `YYYY-MM-DD` day, or null outside the table. */
export function lunarDateOf(dayKey: string): LunarDate | null {
  const [year, month, day] = dayKey.split('-').map(Number);
  let left = Date.UTC(year!, month! - 1, day!) / MS_PER_DAY - FIRST_DAY;
  if (!(left >= 0)) return null;
  for (const [index, bits] of YEARS.entries()) {
    const leap = bits >> 13;
    const months = leap > 0 ? 13 : 12;
    for (let place = 0; place < months; place += 1) {
      const length = (bits >> place) & 1 ? 30 : 29;
      if (left < length) {
        return {
          year: FIRST_YEAR + index,
          month: leap > 0 && place >= leap ? place : place + 1,
          isLeapMonth: leap > 0 && place === leap,
          day: left + 1,
        };
      }
      left -= length;
    }
  }
  return null;
}

/** 初一, 十五, 廿三: how a printed calendar writes the day. */
export function lunarDayName(day: number): string {
  if (day === 10) return '初十';
  if (day === 20) return '二十';
  if (day === 30) return '三十';
  return `${['初', '十', '廿'][Math.floor(day / 10)]}${DIGITS[(day % 10) - 1]}`;
}

/** 正月, 十一月, 閏六月. */
export function lunarMonthName({ month, isLeapMonth }: LunarDate): string {
  return `${isLeapMonth ? '閏' : ''}${MONTHS[month - 1]}月`;
}

/** 丙午年: the year by its stem and branch. */
export function lunarYearName(year: number): string {
  return `${STEMS[(year - 4) % 10]}${BRANCHES[(year - 4) % 12]}年`;
}
