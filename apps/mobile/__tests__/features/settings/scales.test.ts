import { type Period, PERIODS } from '~/features/settings/lib/hourlyValue';
import {
  CLOCK_SIZE,
  isAtRest,
  leanOf,
  LYING,
  MOST,
  NOTE_SIZE,
  PAN_WIDTH,
  PILE,
  type Plan,
  planOf,
  type Pose,
  poseOf,
  restOf,
  type Side,
  type Swing,
  swingOn,
  type Weighing,
} from '~/features/settings/lib/scales';

const SIDES: Side[] = ['time', 'money'];
const EVERY = Array.from({ length: MOST }, (_, index) => index);
const FRAME_MS = 1000 / 60;

function weigh(kind: Weighing['kind'], to: Period, more: Partial<Weighing> = {}): Weighing {
  return { kind, to, hasPay: true, isRaise: false, ...more };
}

/** Scales that have been still with `period` on them. */
const still = (period: Period) => planOf(weigh('still', period));
/** From one period to another, with nothing in the way. */
const count = (from: Period, to: Period) => planOf(weigh('count', to), still(from));
const COUNTS = PERIODS.flatMap((from) =>
  PERIODS.filter((to) => to !== from).map((to) => ({ from, to })),
);

/** How many of a side can be seen. */
const seen = (plan: Plan, side: Side, time: number) =>
  EVERY.filter((index) => poseOf(plan, side, index, time).opacity > 0).length;

function expectNear(a: Pose, b: Pose, by = 0.01) {
  for (const key of ['x', 'y', 'scale', 'turn', 'opacity'] as const) {
    expect(Math.abs(a[key] - b[key])).toBeLessThanOrEqual(by);
  }
}

/** Plays a weighing frame by frame until the scales are at rest. */
function play(plan: Plan, begin: Swing = restOf(still('hour'))) {
  let swing: Swing = { ...begin, time: 0 };
  const frames: Swing[] = [];
  while (!isAtRest(swing, plan) && frames.length < 1000) {
    swing = swingOn(swing, plan, FRAME_MS, 0);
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
  it.each(COUNTS)('moves everything from where it lay to its new place: $from to $to', (tap) => {
    const plan = count(tap.from, tap.to);
    for (const side of SIDES) {
      expect(seen(plan, side, 0)).toBe(PILE[tap.from]);
      expect(seen(plan, side, plan.length)).toBe(PILE[tap.to]);
      LYING[side][tap.from].forEach((pose, i) => expectNear(poseOf(plan, side, i, 0), pose));
      LYING[side][tap.to].forEach((pose, i) =>
        expectNear(poseOf(plan, side, i, plan.length), pose),
      );
    }
    // Over before it is in the way.
    expect(plan.length).toBeLessThan(1700);
  });

  it('puts an hour on empty scales as the page opens', () => {
    const open = planOf(weigh('open', 'hour'));
    for (const side of SIDES) {
      expect(seen(open, side, 0)).toBe(0);
      expect(seen(open, side, open.length)).toBe(1);
    }
  });

  it('changes the money for new pay, and leaves the time where it is', () => {
    const pay = planOf(weigh('pay', 'week', { isRaise: true }), still('week'));
    // The old note goes as the new one comes, and is gone in the end.
    expectNear(poseOf(pay, 'money', MOST, 0), LYING.money.week[0]!);
    expect(poseOf(pay, 'money', MOST, pay.length).opacity).toBe(0);
    expect(poseOf(pay, 'money', 0, 0).opacity).toBe(0);
    expectNear(poseOf(pay, 'money', 0, pay.length), LYING.money.week[0]!);
    for (const time of [0, 300, 900]) {
      LYING.time.week.forEach((pose, i) => expectNear(poseOf(pay, 'time', i, time), pose));
    }
  });

  it('shows everything at once for Reduce Motion', () => {
    const plan = planOf(weigh('still', 'year'), still('hour'));
    expect(plan.length).toBe(0);
    LYING.time.year.forEach((pose, i) => expectNear(poseOf(plan, 'time', i, 0), pose));
    expect(restOf(plan)).toMatchObject({ tilt: 0, sign: 0 });
  });
});

describe('a second tap in the middle of a weighing', () => {
  const TAPS = COUNTS.flatMap((first) =>
    PERIODS.filter((to) => to !== first.to).flatMap((second) =>
      [60, 200, 450, 800, 1100].map((after) => ({ ...first, second, after })),
    ),
  );

  it('goes on from where everything is, and nothing jumps or vanishes', () => {
    for (const { from, to, second, after } of TAPS) {
      const before = count(from, to);
      const plan = planOf(weigh('count', second), before, after);
      for (const side of SIDES) {
        for (const index of EVERY) {
          const was = poseOf(before, side, index, after);
          if (was.opacity === 0) continue;
          expectNear(poseOf(plan, side, index, 0), was);
          let last = was;
          for (let time = FRAME_MS; time <= plan.length; time += FRAME_MS) {
            const now = poseOf(plan, side, index, time);
            expect(Math.abs(now.y - last.y)).toBeLessThan(40);
            // Only what does not stay fades, and it does so on the way out.
            if (index < PILE[second]) expect(now.opacity).toBeGreaterThanOrEqual(last.opacity);
            last = now;
          }
        }
        expect(seen(plan, side, plan.length)).toBe(PILE[second]);
      }
    }
  });

  it('lets nothing hang in the air until its turn', () => {
    // The last notes for a year are still coming down.
    const plan = planOf(weigh('count', 'hour'), count('hour', 'year'), 900);
    const aloft = EVERY.filter((i) => {
      const { y, opacity } = poseOf(plan, 'money', i, 0);
      return opacity > 0 && y < -140;
    });
    expect(aloft.length).toBeGreaterThan(0);
    for (const index of aloft) expect(poseOf(plan, 'money', index, 320).opacity).toBe(0);
  });

  it('weighs nothing that has not landed', () => {
    // Two clocks are down for the week and no note is, when the month is asked for.
    const week = count('hour', 'week');
    let swing: Swing = { ...restOf(still('hour')), time: 0 };
    for (let time = 0; time < 520; time += FRAME_MS) swing = swingOn(swing, week, FRAME_MS, 0);
    const frames = play(planOf(weigh('count', 'month'), week, 520), swing);
    // Time stays heavier until the notes are there.
    expect(Math.min(...frames.slice(0, 40).map(({ tilt }) => tilt))).toBeLessThan(-5);
    expect(frames.at(-1)!.tilt).toBeCloseTo(0, 0);
  });
});

describe('the beam', () => {
  it.each(COUNTS)('tips to the heavier side, then is level again: $from to $to', ({ from, to }) => {
    const frames = play(count(from, to));
    const isMore = PILE[to] > PILE[from];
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
    const signs = play(count('hour', 'year')).map(({ sign }) => sign);
    expect(Math.min(...signs)).toBeLessThan(-0.95);
    expect(signs.at(-1)).toBeCloseTo(0, 1);
  });

  it('goes down on the side of the money for a raise, and further than for a cut', () => {
    const lowest = (isRaise: boolean) =>
      Math.max(
        ...play(planOf(weigh('pay', 'hour', { isRaise }), still('hour'))).map(({ tilt }) => tilt),
      );
    expect(lowest(true)).toBeGreaterThan(5);
    expect(lowest(true)).toBeGreaterThan(lowest(false) + 2);
  });

  it('stays down on the side of time until there is pay', () => {
    const empty = planOf(weigh('open', 'hour', { hasPay: false }));
    const last = play(empty).at(-1)!;
    expect(last.tilt).toBeLessThan(-9);
    expect(last.sign).toBeCloseTo(-1, 1);
    expect(seen(empty, 'money', 5000)).toBe(0);
  });

  it('follows a finger on a pan and comes back', () => {
    const plan = still('hour');
    let swing = restOf(plan);
    for (let i = 0; i < 90; i += 1) swing = swingOn(swing, plan, FRAME_MS, 1);
    expect(swing.tilt).toBeGreaterThan(5);
    expect(isAtRest(swing, plan)).toBe(false);
    for (let i = 0; i < 300; i += 1) swing = swingOn(swing, plan, FRAME_MS, 0);
    expect(isAtRest(swing, plan)).toBe(true);
  });

  it('swings the same on a slow phone and on a fast one', () => {
    const plan = count('hour', 'month');
    const after = (ms: number) => {
      let swing: Swing = { ...restOf(still('hour')), time: 0 };
      for (let i = 0; i < Math.round(960 / ms); i += 1) swing = swingOn(swing, plan, ms, 0);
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
