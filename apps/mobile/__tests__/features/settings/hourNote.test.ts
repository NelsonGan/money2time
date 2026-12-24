import {
  countBetween,
  countLength,
  flyerPose,
  FLYERS,
  FRAME,
  hoursFor,
  minutesPath,
  newNote,
  NO_COUNT,
  NOTE_HEIGHT,
  NOTE_PERIODS,
  NOTE_WIDTH,
  type NoteCount,
  noteEngraving,
  noteLength,
  paidMinutes,
  PILE_ROOM,
  pileOf,
  pileScale,
  PORTRAIT,
  PRINT,
  STRAP,
  THREAD,
  tiltOf,
  worthByPeriod,
} from '~/features/settings/lib/hourNote';
import type { MonthlyWageSettings } from '~/types';
import { computeHourlyRates } from '~/utils/formatters';

function wage(overrides: Partial<MonthlyWageSettings> = {}): MonthlyWageSettings {
  const config = {
    wageType: 'monthly' as const,
    wageAmount: 4800,
    hoursWorkedPerWeek: 40,
    workdaysPerWeek: 5,
    commuteMinutesPerWorkday: 40,
    ...overrides,
  };
  const { baseHourlyRate, trueHourlyRate } = computeHourlyRates(config);
  return {
    id: 'wage',
    month: '2026-12',
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
    deletedAt: null,
    ...config,
    baseHourlyRate,
    trueHourlyRate,
  };
}

/** Every number in a path, as points where it only moves to absolute ones. */
function pointsOf(path: string): number[][] {
  return [...path.matchAll(/[MCL]([^MCLZqt]+)/g)].flatMap(([, numbers]) => {
    const values = numbers!.trim().split(/\s+/).map(Number);
    return Array.from({ length: values.length / 2 }, (_, i) => [
      values[i * 2]!,
      values[i * 2 + 1]!,
    ]);
  });
}

describe('what an hour note says', () => {
  it('is worth the true hour, and the same pay a week, a month and a year', () => {
    const worth = worthByPeriod(wage());
    expect(worth.hour).toBeCloseTo(25.58, 2);
    expect(worth.week).toBeCloseTo(1108.55, 2);
    expect(worth.month).toBe(4800);
    expect(worth.year).toBe(57600);
  });

  it('counts the hours in a period with the extra time that goes into them', () => {
    const { hour, week, year } = worthByPeriod(wage());
    expect(hoursFor(hour, hour)).toBe(1);
    expect(hoursFor(week, hour)).toBeCloseTo(43.33, 2);
    expect(Math.round(hoursFor(year, hour))).toBe(2252);
    expect(hoursFor(100, 0)).toBe(0);
  });

  it('marks the minutes of an hour that are paid', () => {
    expect(paidMinutes(wage())).toBe(55);
    expect(paidMinutes(wage({ commuteMinutesPerWorkday: 0 }))).toBe(60);
    expect(paidMinutes(wage({ commuteMinutesPerWorkday: 480 }))).toBe(30);
  });

  it('never rounds a little extra time, or a little pay, away', () => {
    expect(paidMinutes(wage({ hoursWorkedPerWeek: 168, commuteMinutesPerWorkday: 1 }))).toBe(59);
    expect(
      paidMinutes(
        wage({ hoursWorkedPerWeek: 1, workdaysPerWeek: 7, commuteMinutesPerWorkday: 1440 }),
      ),
    ).toBe(1);
  });

  it('is whole without pay or hours', () => {
    expect(paidMinutes(wage({ wageAmount: 0 }))).toBe(60);
    expect(paidMinutes(wage({ hoursWorkedPerWeek: 0 }))).toBe(60);
  });
});

describe('the pile', () => {
  it('gets thicker with a longer period and always fits its frame', () => {
    const depths = NOTE_PERIODS.map((period) => pileOf(period).depth);
    expect(depths).toEqual([...depths].sort((a, b) => a - b));
    expect(depths[0]).toBe(0);
    for (const depth of depths) {
      const height = (NOTE_HEIGHT + depth) * pileScale(depth);
      expect(height).toBeLessThanOrEqual(NOTE_HEIGHT + PILE_ROOM + 0.001);
      expect(pileScale(depth)).toBeLessThanOrEqual(1);
    }
  });

  it('counts notes on for a longer period and off for a shorter one', () => {
    const on = countBetween('hour', 'year', 1);
    const off = countBetween('year', 'week', 2);
    expect(on).toMatchObject({ id: 1, kind: 'on', notes: pileOf('year').counted - 1 });
    expect(off).toMatchObject({ id: 2, kind: 'off' });
    expect(off.notes).toBeLessThan(on.notes);
    // The longest count is over before it is in the way.
    expect(countLength(on)).toBeLessThan(1100);
    expect(countLength(NO_COUNT)).toBe(0);
  });
});

describe('the notes in the air', () => {
  const posesAt = (count: NoteCount, time: number) =>
    Array.from({ length: FLYERS }, (_, flyer) => flyerPose(count, flyer, time));
  const flying = (count: NoteCount, time: number) =>
    posesAt(count, time).filter(({ opacity }) => opacity > 0).length;

  it.each([countBetween('hour', 'year', 1), countBetween('year', 'hour', 1)])(
    'makes every flight of a count with a few notes',
    (count) => {
      let takeOffs = 0;
      const wasFlying = Array.from({ length: FLYERS }, () => false);
      const lastT = Array.from({ length: FLYERS }, () => 0);
      for (let time = 0; time <= countLength(count); time += 1) {
        posesAt(count, time).forEach(({ opacity, y }, flyer) => {
          const isFlying = opacity > 0 || y !== 0;
          // A flyer that comes straight back jumps to the other end of its way.
          const jumped = Math.abs(y - lastT[flyer]!) > NOTE_HEIGHT / 3;
          if (isFlying && (!wasFlying[flyer] || jumped)) takeOffs += 1;
          wasFlying[flyer] = isFlying;
          lastT[flyer] = y;
        });
      }
      expect(takeOffs).toBe(count.notes);
    },
  );

  it('lands them on the pile and lets them go when the count is over', () => {
    const count = countBetween('hour', 'week', 1);
    const almost = flyerPose(count, 0, 230);
    expect(Math.abs(almost.x)).toBeLessThan(1);
    expect(Math.abs(almost.y)).toBeLessThan(1);
    expect(almost.opacity).toBe(1);
    expect(flying(count, countLength(count))).toBe(0);
    expect(flying(NO_COUNT, 0)).toBe(0);
  });

  it('brings one new note down, which rests until the one under it has changed', () => {
    const count = newNote(3);
    const start = flyerPose(count, 0, 0);
    expect(start.y).toBeLessThan(-NOTE_HEIGHT);
    expect(start.opacity).toBe(0);
    const landed = flyerPose(count, 0, countLength(count) + 60);
    expect(landed).toMatchObject({ scale: 1, opacity: 1 });
    for (const still of [landed.x, landed.y, landed.turn]) expect(still).toBeCloseTo(0);
    expect(flying(count, 300)).toBe(1);
    expect(flying(count, countLength(count) * 2)).toBe(0);
  });
});

describe('older notes', () => {
  const frame = { width: 362, least: 260 };

  it('are longer the more they were worth', () => {
    const lengths = [25.58, 22.38, 20.64, 16.63].map((worth) => noteLength(worth, 25.58, frame));
    expect(lengths[0]).toBe(362);
    expect(lengths).toEqual([...lengths].sort((a, b) => b - a));
    expect(new Set(lengths).size).toBe(4);
  });

  it('keep room for their text, and never leave the page', () => {
    expect(noteLength(0.01, 25, frame)).toBe(260);
    expect(noteLength(10, 25, { width: 362, least: 500 })).toBe(362);
    expect(noteLength(0, 0, frame)).toBe(362);
  });
});

describe('the engraving', () => {
  const { paper, windows, waves, ripples, lace, corners, rosette } = noteEngraving();

  it('stays inside the printed frame', () => {
    for (const path of [waves, ripples, rosette]) {
      expect(path).not.toMatch(/NaN|undefined|Infinity/);
      for (const [x, y] of pointsOf(path)) {
        expect(x).toBeGreaterThanOrEqual(FRAME);
        expect(x).toBeLessThanOrEqual(NOTE_WIDTH - FRAME);
        expect(y).toBeGreaterThanOrEqual(FRAME);
        expect(y).toBeLessThanOrEqual(NOTE_HEIGHT - FRAME);
      }
    }
  });

  it('cuts windows for the thread out of the paper, clear of the frame', () => {
    expect(paper.endsWith(windows)).toBe(true);
    const cut = windows.split('Z').filter(Boolean);
    expect(cut).toHaveLength(9);
    for (const window of cut) {
      const [, top] = window.slice(1).split('H')[0]!.split(' ').map(Number);
      const heights = [...window.matchAll(/V([\d.]+)/g)].map(([, y]) => Number(y));
      expect(top).toBeGreaterThan(FRAME);
      expect(Math.max(...heights)).toBeLessThan(NOTE_HEIGHT - FRAME);
      const sides = [...window.matchAll(/H([\d.]+)/g)].map(([, x]) => Number(x));
      expect(Math.min(...sides)).toBeGreaterThanOrEqual(THREAD.x);
      expect(Math.max(...sides)).toBeLessThanOrEqual(THREAD.x + THREAD.width);
    }
  });

  it('has a seal on each corner of the lace', () => {
    expect(corners.match(/M/g)).toHaveLength(4);
  });

  it('closes the lace at the corners', () => {
    for (const run of lace.split('M').slice(1)) {
      const [start, curve = ''] = run.split('q');
      const [x, y] = start!.split(' ').map(Number);
      const steps = [
        curve.split('t')[0]!.split(' ').slice(2).join(' '),
        ...curve.split('t').slice(1),
      ];
      const [dx, dy] = steps
        .map((step) => step.split(' ').map(Number))
        .reduce(([a, b], [c, d]) => [a! + c!, b! + d!], [0, 0]);
      const end = [x! + dx!, y! + dy!];
      // Each side runs from one corner of the lace to the next.
      expect([x, NOTE_WIDTH - x!].some((edge) => Math.abs(end[0]! - edge!) < 3)).toBe(true);
      expect([y, NOTE_HEIGHT - y!].some((edge) => Math.abs(end[1]! - edge!) < 3)).toBe(true);
    }
  });

  it('marks as many minutes as it is asked for, from twelve', () => {
    const marks = { inner: 60, outer: 66 };
    expect(minutesPath(PORTRAIT, marks, 0, 55).match(/M/g)).toHaveLength(55);
    expect(minutesPath(PORTRAIT, marks, 55, 60).match(/M/g)).toHaveLength(5);
    expect(minutesPath(PORTRAIT, marks, 60, 60)).toBe('');
    expect(pointsOf(minutesPath(PORTRAIT, marks, 0, 1))[0]).toEqual([PORTRAIT.x, PORTRAIT.y - 60]);
  });

  it('leaves the strap a place between the print and the portrait', () => {
    expect(PRINT.x + PRINT.width).toBeLessThan(STRAP.x);
    expect(STRAP.x + STRAP.width).toBeLessThan(PORTRAIT.x - 66);
    expect(THREAD.x).toBeGreaterThan(STRAP.x);
    expect(THREAD.x + THREAD.width).toBeLessThan(STRAP.x + STRAP.width);
  });
});

describe('the security thread', () => {
  it('follows the phone, and stays put while it is held still', () => {
    expect(tiltOf({ x: 0, y: 0 })).toBe(0);
    expect(tiltOf({ x: 9.81, y: 0 })).toBe(1);
    expect(tiltOf({ x: -9.81, y: 0 })).toBe(-1);
    expect(tiltOf({ x: 2, y: 5 })).toBe(tiltOf({ x: 2.01, y: 5.01 }));
    expect(tiltOf({ x: 4, y: 5 })).toBeGreaterThan(tiltOf({ x: 2, y: 5 }));
  });
});
