import { type Period, PERIODS } from '~/features/settings/lib/hourlyValue';
import {
  CLOCK_SIZE,
  isAtRest,
  leanOf,
  lengthOf,
  LYING,
  MOST,
  NOTE_SIZE,
  PAN_WIDTH,
  PILE,
  type Pose,
  poseOf,
  restOf,
  type Side,
  type Swing,
  swingOn,
  type Weighing,
} from '~/features/settings/lib/scales';

const SIDES: Side[] = ['time', 'money'];
const HIDDEN: Pose = { x: 0, y: 0, scale: 1, turn: 0, opacity: 0 };

function weigh(overrides: Partial<Weighing>): Weighing {
  return {
    kind: 'count',
    from: 'hour',
    to: 'hour',
    hasPay: true,
    isRaise: false,
    ...overrides,
  };
}

const lyingIn = (side: Side, period: Period, index: number) => LYING[side][period][index] ?? HIDDEN;

/** Every change of period there is. */
const COUNTS = PERIODS.flatMap((from) =>
  PERIODS.filter((to) => to !== from).map((to) => weigh({ from, to })),
);

/** Plays a weighing frame by frame until the scales are at rest. */
function play(weighing: Weighing, begin: Partial<Swing> = {}) {
  let swing: Swing = {
    ...restOf(weigh({ kind: 'still', from: weighing.from, to: weighing.from })),
    ...begin,
    time: 0,
  };
  const frames: Swing[] = [];
  while (!isAtRest(swing, weighing) && frames.length < 1000) {
    swing = swingOn(swing, weighing, 1000 / 60, 0);
    frames.push(swing);
  }
  return frames;
}

describe('what lies in the pans', () => {
  it('has a note for every clock', () => {
    for (const period of PERIODS) {
      expect(LYING.time[period]).toHaveLength(PILE[period]);
      expect(LYING.money[period]).toHaveLength(PILE[period]);
    }
  });

  it('stays inside the pan and rests on its floor', () => {
    for (const period of PERIODS) {
      const [clock] = LYING.time[period];
      const radius = (CLOCK_SIZE / 2) * clock!.scale;
      for (const { x, y } of LYING.time[period]) {
        expect(Math.abs(x) + radius).toBeLessThanOrEqual(PAN_WIDTH / 2);
        expect(y + radius).toBeLessThanOrEqual(0.001);
      }
      expect(clock!.y + radius).toBeCloseTo(0);
      for (const { x, y, scale } of LYING.money[period]) {
        expect(Math.abs(x) + (NOTE_SIZE.width / 2) * scale).toBeLessThanOrEqual(PAN_WIDTH / 2);
        expect(y + (NOTE_SIZE.height / 2) * scale).toBeLessThanOrEqual(0);
      }
    }
  });

  it('stacks the clocks so that they touch and never overlap', () => {
    for (const period of PERIODS) {
      const poses = LYING.time[period];
      const size = CLOCK_SIZE * poses[0]!.scale;
      poses.forEach((a, i) =>
        poses.slice(i + 1).forEach((b) => {
          expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(size * 0.99);
        }),
      );
    }
  });
});

describe('a weighing', () => {
  it.each(COUNTS)('moves everything from where it lay: $from to $to', (weighing) => {
    const end = lengthOf(weighing);
    for (const side of SIDES) {
      for (let index = 0; index < MOST; index += 1) {
        const before = lyingIn(side, weighing.from, index);
        const after = lyingIn(side, weighing.to, index);
        const first = poseOf(weighing, side, index, 0, before);
        const last = poseOf(weighing, side, index, end, before);
        expect(first.opacity).toBe(before.opacity);
        if (before.opacity) expect(first).toEqual(before);
        expect(last.opacity).toBe(after.opacity);
        if (after.opacity) {
          expect(last.x).toBeCloseTo(after.x);
          expect(last.y).toBeCloseTo(after.y);
          expect(last.scale).toBeCloseTo(after.scale);
        }
      }
    }
    // Over before it is in the way.
    expect(end).toBeLessThan(1700);
  });

  it('goes on from the air after a quick second tap', () => {
    const inTheAir: Pose = { x: 20, y: -140, scale: 0.7, turn: -12, opacity: 1 };
    const weighing = weigh({ from: 'week', to: 'month' });
    expect(poseOf(weighing, 'time', 0, 0, inTheAir)).toEqual(inTheAir);
    // It does not hang there until its turn, whether it stays or goes.
    expect(poseOf(weighing, 'money', 0, 100, inTheAir).y).toBeGreaterThan(-120);
    const fewer = weigh({ from: 'year', to: 'hour' });
    expect(poseOf(fewer, 'money', 1, 300, inTheAir).opacity).toBe(0);
    expect(poseOf(fewer, 'money', 1, 300, LYING.money.year[1]!).opacity).toBe(1);
  });

  it('puts an hour on empty scales as the page opens', () => {
    const open = weigh({ kind: 'open' });
    for (const side of SIDES) {
      expect(poseOf(open, side, 0, 0, HIDDEN).opacity).toBe(0);
      expect(poseOf(open, side, 0, lengthOf(open), HIDDEN)).toMatchObject({ opacity: 1 });
    }
  });

  it('changes the money for new pay, and leaves the time where it is', () => {
    const pay = weigh({ kind: 'pay', from: 'week', to: 'week', isRaise: true });
    const lying = LYING.money.week[0]!;
    // The old note goes as the new one comes, and is gone in the end.
    expect(poseOf(pay, 'money', MOST, 0, HIDDEN)).toEqual(lying);
    expect(poseOf(pay, 'money', MOST, lengthOf(pay), HIDDEN).opacity).toBe(0);
    expect(poseOf(pay, 'money', 0, 0, lying).opacity).toBe(0);
    expect(poseOf(pay, 'money', 0, lengthOf(pay), lying)).toMatchObject({ x: lying.x, opacity: 1 });
    for (const time of [0, 300, 900]) {
      expect(poseOf(pay, 'time', 1, time, LYING.time.week[1]!)).toEqual(LYING.time.week[1]);
    }
  });

  it('shows everything at once for Reduce Motion', () => {
    const still = weigh({ kind: 'still', from: 'hour', to: 'year' });
    expect(lengthOf(still)).toBe(0);
    expect(poseOf(still, 'time', 9, 0, HIDDEN)).toEqual(LYING.time.year[9]);
    expect(restOf(still)).toMatchObject({ tilt: 0, sign: 0 });
  });
});

describe('the beam', () => {
  it.each(COUNTS)('tips to the heavier side, then is level again: $from to $to', (weighing) => {
    const frames = play(weighing);
    const isMore = PILE[weighing.to] > PILE[weighing.from];
    const tipped = frames.find(({ tilt }) => Math.abs(tilt) > 1)!;
    // Time moves first: more of it pulls its pan down, less of it lets go.
    expect(Math.sign(tipped.tilt)).toBe(isMore ? -1 : 1);
    expect(Math.max(...frames.map(({ tilt }) => Math.abs(tilt)))).toBeGreaterThan(2);
    for (const { tilt, hang } of frames) {
      // At 15 degrees a pan would touch the amounts under it.
      expect(Math.abs(tilt)).toBeLessThan(13);
      expect(Math.abs(hang)).toBeLessThan(12);
    }
    const last = frames.at(-1)!;
    expect(last.time).toBeLessThan(3800);
    expect(last.tilt).toBeCloseTo(0, 0);
    expect(last.sign).toBeCloseTo(0, 1);
  });

  it('shows which side is heavier on the way', () => {
    const signs = play(weigh({ from: 'hour', to: 'year' })).map(({ sign }) => sign);
    expect(Math.min(...signs)).toBeLessThan(-0.95);
    expect(signs.at(-1)).toBeCloseTo(0, 1);
  });

  it('goes down on the side of the money for a raise, and further than for a cut', () => {
    const lowest = (isRaise: boolean) =>
      Math.max(...play(weigh({ kind: 'pay', isRaise })).map(({ tilt }) => tilt));
    expect(lowest(true)).toBeGreaterThan(5);
    expect(lowest(true)).toBeGreaterThan(lowest(false) + 2);
  });

  it('stays down on the side of time until there is pay', () => {
    const empty = weigh({ kind: 'open', hasPay: false });
    const last = play(empty, { tilt: 0, sign: 0 }).at(-1)!;
    expect(last.tilt).toBeLessThan(-9);
    expect(last.sign).toBeCloseTo(-1, 1);
    expect(poseOf(empty, 'money', 0, 5000, HIDDEN).opacity).toBe(0);
  });

  it('follows a finger on a pan and comes back', () => {
    const still = weigh({ kind: 'still' });
    let swing = restOf(still);
    for (let i = 0; i < 90; i += 1) swing = swingOn(swing, still, 1000 / 60, 1);
    expect(swing.tilt).toBeGreaterThan(5);
    expect(isAtRest(swing, still)).toBe(false);
    for (let i = 0; i < 300; i += 1) swing = swingOn(swing, still, 1000 / 60, 0);
    expect(isAtRest(swing, still)).toBe(true);
  });

  it('swings the same on a slow phone and on a fast one', () => {
    const weighing = weigh({ from: 'hour', to: 'month' });
    const after = (ms: number) => {
      let swing: Swing = { ...restOf(weigh({ kind: 'still' })), time: 0 };
      for (let i = 0; i < Math.round(960 / ms); i += 1) swing = swingOn(swing, weighing, ms, 0);
      return swing.tilt;
    };
    expect(Math.abs(after(8) - after(32))).toBeLessThan(1.5);
  });
});

describe('the phone', () => {
  it('leans the scales with gravity, and leaves them while it is held still', () => {
    expect(leanOf(0)).toBe(0);
    expect(leanOf(9.81)).toBe(1);
    expect(leanOf(-20)).toBe(-1);
    expect(leanOf(2)).toBeGreaterThan(0);
    expect(leanOf(2.01)).toBe(leanOf(2.05));
  });
});
