/**
 * @jest-environment ./__tests__/environments/timeZoneEnvironment.js
 */
import { formatCalendarDate, monthLabelFromMonthKey } from '~/features/calendar/lib/calendarBuild';
import { formatRate, formatUnitPrice } from '~/features/investments/lib/investmentFormat';
import { formatMonthLabel } from '~/features/settings/lib/wageMonths';
import { dateFormat, localFormatter, utcDayLabel } from '~/utils/dateFormat';
import { formatDayHeaderParts } from '~/utils/dayHeader';
import { dateFromDayKeyLocal, formatShortDate, formatTimeOfDay } from '~/utils/formatters';

declare const setTimeZone: (zone: string | undefined) => void;

// Every language the app ships (lib/locales), and English as Malaysia writes it.
const LOCALES =
  'en en-MY zh zh-TW ms da de es fil fr hi id it ja ko nb nl pl pt ru sv th tr uk vi'.split(' ');

const STYLES: Intl.DateTimeFormatOptions[] = [
  { month: 'long', year: 'numeric' },
  { month: 'short', year: 'numeric' },
  { month: 'short' },
  { month: 'short', day: 'numeric' },
  { weekday: 'short' },
  { month: 'numeric', day: 'numeric' },
  { weekday: 'short', month: 'short', day: 'numeric', year: undefined },
  { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' },
];

// A day in every month over several years, with leap days and year ends.
const DAYS = [
  ...Array.from({ length: 60 }, (_, index) => [2023, index, 1 + ((index * 7) % 28)]),
  [2024, 1, 29],
  [2026, 11, 31],
  [2027, 0, 1],
  [1969, 11, 31],
] as [number, number, number][];

describe('shared date formatters', () => {
  afterEach(() => setTimeZone(undefined));

  // West of UTC too: a label that lost its UTC zone would show the day before.
  it.each(['America/Los_Angeles', 'UTC', 'Asia/Kuala_Lumpur'])(
    'give the text toLocaleDateString gives, in every language, in %s',
    (zone) => {
      setTimeZone(zone);
      for (const locale of LOCALES) {
        for (const style of STYLES) {
          for (const [year, month, day] of DAYS) {
            const utc = new Date(Date.UTC(year, month, day));
            const label = utcDayLabel(utc, locale, style);
            expect(label).toBe(utc.toLocaleDateString(locale, { ...style, timeZone: 'UTC' }));
            // What the screens did before for a day in the phone's own time zone.
            expect(label).toBe(new Date(year, month, day).toLocaleDateString(locale, style));
          }
        }
      }
    },
  );

  it('answers an impossible date instead of throwing', () => {
    expect(utcDayLabel(new Date(NaN), 'en', { month: 'short' })).toBe('Invalid Date');
  });

  it('builds one formatter for a whole month of day labels, not one per day', () => {
    const build = jest.spyOn(Intl, 'DateTimeFormat');
    const perCall = jest.spyOn(Date.prototype, 'toLocaleDateString');
    try {
      const labels = Array.from({ length: 31 }, (_, index) =>
        formatCalendarDate(`2019-10-${String(index + 1).padStart(2, '0')}`, 'nl-BE'),
      );
      expect(new Set(labels).size).toBe(31);
      for (let month = 1; month <= 12; month += 1) {
        monthLabelFromMonthKey(`2019-${String(month).padStart(2, '0')}`, 'nl-BE');
        formatMonthLabel(`2019-${String(month).padStart(2, '0')}`, 'nl-BE');
      }
      expect(build.mock.calls.length).toBe(2);
      expect(perCall).not.toHaveBeenCalled();
    } finally {
      build.mockRestore();
      perCall.mockRestore();
    }
  });
});

describe('a flight while the app is open', () => {
  afterEach(() => setTimeZone(undefined));

  const day = { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' } as const;
  it.each([
    ['America/Los_Angeles', 'Asia/Kuala_Lumpur'],
    ['Asia/Kuala_Lumpur', 'Pacific/Auckland'],
    ['Pacific/Auckland', 'America/Los_Angeles'],
  ])('from %s to %s keeps every day on its own date', (from, to) => {
    setTimeZone(from);
    const kept = localFormatter('en', day);
    const read = () => [
      kept.format(dateFromDayKeyLocal('2026-12-28')),
      dateFormat(day, 'en').format(dateFromDayKeyLocal('2026-12-28')),
      dateFormat({ month: 'long', year: 'numeric' }, 'en')
        .formatToParts(dateFromDayKeyLocal('2026-12-01'))
        .map((part) => part.value)
        .join(''),
      formatShortDate('2026-12-28', 'en'),
      formatTimeOfDay(9, 30),
    ];
    const before = read();
    expect(before.slice(0, 4)).toEqual([
      'Mon, Dec 28, 2026',
      'Mon, Dec 28, 2026',
      'December 2026',
      'Dec 28, 2026',
    ]);
    setTimeZone(to);
    expect(read()).toEqual(before);
  });

  // Two days, as a day's header is kept once it was made.
  it('keeps the day headers of the transaction list on their own date', () => {
    setTimeZone('America/Los_Angeles');
    expect(formatDayHeaderParts('2019-05-01', 'en').dateLabel).toBe('May 1, 2019');
    setTimeZone('Asia/Tokyo');
    expect(formatDayHeaderParts('2019-05-02', 'en')).toEqual({
      dateLabel: 'May 2, 2019',
      weekdayLabel: 'Thu',
    });
  });

  it('writes a day and a time as a formatter made on the spot does', () => {
    const options = { ...day, hour: 'numeric', minute: '2-digit' } as const;
    setTimeZone('America/New_York');
    const kept = localFormatter('en', options);
    for (const zone of ['Asia/Kolkata', 'America/Los_Angeles', 'Australia/Lord_Howe']) {
      setTimeZone(zone);
      for (let hour = 0; hour < 24 * 366; hour += 7) {
        const date = new Date(Date.UTC(2026, 0, 1, hour));
        expect(kept.format(date)).toBe(new Intl.DateTimeFormat('en', options).format(date));
      }
    }
  });
});

describe('shared price formatters', () => {
  it('give the text a formatter of their own gave', () => {
    const before = (price: number) =>
      new Intl.NumberFormat('en-US', {
        minimumFractionDigits: price > 0 && price < 1 ? undefined : 2,
        ...(price > 0 && price < 1
          ? { maximumSignificantDigits: 4 }
          : { maximumFractionDigits: 2 }),
      }).format(price);
    for (const price of [0, -1.5, 0.000012345, 0.5, 0.99999, 1, 1.005, 12.3, 98765.4321, 1e12]) {
      expect(formatUnitPrice(price, 'USD').endsWith(before(price))).toBe(true);
      const rate = new Intl.NumberFormat('en-US', { maximumFractionDigits: 3 }).format(price);
      expect(formatRate(price)).toBe(`${rate}%`);
    }
  });
});
