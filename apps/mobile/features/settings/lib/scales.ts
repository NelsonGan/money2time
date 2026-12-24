// The scales on the Hourly value page: time lies in the left pan and the money
// it pays in the right one. This is the arithmetic of a weighing: what comes
// down when, and how the beam swings under it. The component only draws it.
// Pure, so it is tested without a screen.

import type { Period } from './hourlyValue';

/** The scales are drawn in these units, then scaled to the page. */
export const SCENE = { width: 362, height: 244 } as const;
/** What the beam turns on. */
export const PIVOT = { x: 181, y: 32 } as const;
/** From the pivot to where a pan hangs. */
export const ARM = 113;
/** From there down to what lies in the pan. */
export const PAN_FLOOR = 125.5;
/** How wide the pan is inside. */
export const PAN_WIDTH = 122;

/** A clock on its own, and a banknote on its own: their largest size. */
export const CLOCK_SIZE = 68;
export const NOTE_SIZE = { width: 108, height: 52.5 } as const;

export type Side = 'time' | 'money';

/** As many clocks as notes stand for each period. */
export const PILE: Record<Period, number> = { hour: 1, week: 3, month: 6, year: 10 };
/** Of each, on the scales at most. One more note is the old one that new pay replaces. */
export const MOST = PILE.year;

/** Where a thing is: its middle, from the middle of its pan's floor. */
export interface Pose {
  x: number;
  y: number;
  scale: number;
  turn: number;
  opacity: number;
}

const CLOCKS_ACROSS: Record<Period, number> = { hour: 1, week: 2, month: 3, year: 4 };
const CLOCK_SCALE: Record<Period, number> = { hour: 1, week: 0.632, month: 0.493, year: 0.404 };

/** A pyramid, the widest row at the foot. */
function clocks(period: Period): Pose[] {
  const scale = CLOCK_SCALE[period];
  const size = CLOCK_SIZE * scale;
  const poses: Pose[] = [];
  for (let row = 0; row < CLOCKS_ACROSS[period]; row += 1) {
    const across = CLOCKS_ACROSS[period] - row;
    for (let i = 0; i < across; i += 1) {
      poses.push({
        x: (i - (across - 1) / 2) * size,
        y: -size / 2 - row * size * 0.866,
        scale,
        turn: 0,
        opacity: 1,
      });
    }
  }
  return poses;
}

const NOTE_SCALE: Record<Period, number> = { hour: 1, week: 0.95, month: 0.92, year: 0.9 };
/** Paper is stiff: its corners rest on the sides of the pan, so its middle is off the floor. */
const NOTE_LIFT = 5;
/** How far each note shows over the one before it. */
const NOTE_STEP: Record<Period, number> = { hour: 0, week: 12, month: 8.6, year: 6 };
/** Never quite square on each other. */
const NOTE_TURN = [-2.4, 2.4, -1.4, 3.2, -2.6, 1.2, -3.4, 2, -1, 2.8];
const NOTE_ASIDE = [0, 3, -4, 2, -2, 4, -3, 3, -1, 2];

/** A pile, the first note in front. */
function notes(period: Period): Pose[] {
  const scale = NOTE_SCALE[period];
  return Array.from({ length: PILE[period] }, (_, i) => ({
    x: NOTE_ASIDE[i]!,
    y: -(NOTE_SIZE.height / 2) * scale - NOTE_LIFT - i * NOTE_STEP[period],
    scale,
    turn: NOTE_TURN[i]!,
    opacity: 1,
  }));
}

/** Where everything lies once it is weighed. */
export const LYING: Record<Side, Record<Period, readonly Pose[]>> = {
  time: {
    hour: clocks('hour'),
    week: clocks('week'),
    month: clocks('month'),
    year: clocks('year'),
  },
  money: { hour: notes('hour'), week: notes('week'), month: notes('month'), year: notes('year') },
};

export interface Weighing {
  /**
   * `still`: everything lies there at once, for Reduce Motion. `open`: an hour
   * is weighed once the page has slid in. `count`: another period. `pay`: the
   * money is changed for new pay.
   */
  kind: 'still' | 'open' | 'count' | 'pay';
  to: Period;
  /** Without any pay yet, time alone tips the scales. */
  hasPay: boolean;
  isRaise: boolean;
}

/** What one clock or note does in a weighing. */
interface Move {
  kind: 'glide' | 'land' | 'leave' | 'none';
  /** Where it is when the weighing begins. */
  start: Pose;
  /** When it starts to move and how long it takes, in ms. */
  at: number;
  time: number;
  /** While it lies in its pan, and weighs. */
  lies: { from: number; until: number };
}

/** A weighing worked out: what every clock and note does, from where it is. */
export interface Plan {
  weighing: Weighing;
  moves: Record<Side, readonly Move[]>;
  /** The most that lies in one pan, which is all of a side's weight. */
  whole: number;
  /** Everything is still from then on, but for the beam. */
  length: number;
}

const OPEN_MS = 520;
/** Time goes first, and money answers. */
const ANSWER_MS = { open: 600, count: 330 } as const;
const CLOCK_FALL_MS = 360;
const NOTE_FALL_MS = 430;
const LEAVE_MS = 300;
const GLIDE_MS = 340;
/** New pay comes down once the old is on its way, and weighs in for a moment. */
const NEW_PAY_MS = 210;
export const NEW_PAY_LANDS_MS = NEW_PAY_MS + NOTE_FALL_MS;
const NEW_PAY_WEIGHS = { from: 640, to: 1250 } as const;

/** From where it falls into its pan, and to where it goes when it is taken off. */
const FALLS = {
  time: { x: -26, y: -250, turn: -50, scale: 1.12 },
  money: { x: 66, y: -250, turn: 24, scale: 1.12 },
} as const;
const LEAVES = {
  time: { x: -40, y: -190, turn: -60, scale: 1.08 },
  money: { x: 80, y: -190, turn: 22, scale: 1.08 },
} as const;
/** The note that new pay replaces is pushed out to the side. */
const PUSHED_OUT = { x: 120, y: -60, turn: 30, scale: 1 } as const;

const GONE: Pose = { x: 0, y: 0, scale: 1, turn: 0, opacity: 0 };

function between(from: Pose, to: Pose, share: number): Pose {
  'worklet';
  return {
    x: from.x + (to.x - from.x) * share,
    y: from.y + (to.y - from.y) * share,
    scale: from.scale + (to.scale - from.scale) * share,
    turn: from.turn + (to.turn - from.turn) * share,
    opacity: from.opacity + (to.opacity - from.opacity) * share,
  };
}

/** `place`, moved by one of the paths above and out of sight. */
function away(place: Pose, by: { x: number; y: number; turn: number; scale: number }): Pose {
  'worklet';
  return {
    x: place.x + by.x,
    y: place.y + by.y,
    scale: place.scale * by.scale,
    turn: place.turn + by.turn,
    opacity: 0,
  };
}

/** Where one clock or note is, `time` ms into a weighing. */
export function poseOf(plan: Plan, side: Side, index: number, time: number): Pose {
  'worklet';
  const { kind, start, at, time: takes } = plan.moves[side][index]!;
  if (kind === 'none') return GONE;
  const t = takes === 0 ? 1 : Math.min(1, Math.max(0, (time - at) / takes));
  if (kind === 'leave') {
    return between(start, away(start, index === MOST ? PUSHED_OUT : LEAVES[side]), t * t);
  }
  const place = LYING[side][plan.weighing.to][index]!;
  const left = 1 - t;
  // Paper is slowed by the air. A clock is not.
  const share = kind === 'land' && side === 'time' ? t * t : 1 - left * left * left;
  if (kind === 'glide') return between(start, place, share);
  const pose = between(away(place, FALLS[side]), place, share);
  return { ...pose, opacity: Math.min(1, t * 4) };
}

function isLying({ lies }: Move, time: number): boolean {
  'worklet';
  return time >= lies.from && time < lies.until;
}

/** How many of a side lie in its pan at `time`. */
function lyingAt(plan: Plan, side: Side, time: number): number {
  'worklet';
  return plan.moves[side].filter((move, index) => index < MOST && isLying(move, time)).length;
}

function movesOf(weighing: Weighing, side: Side, before: Plan | null, now: number): Move[] {
  'worklet';
  const { kind, to, hasPay } = weighing;
  const isMoney = side === 'money';
  const stay = isMoney && !hasPay ? 0 : PILE[to];
  const starts: Pose[] = [];
  let [coming, going] = [0, 0];
  for (let index = 0; index < MOST; index += 1) {
    const start = before ? poseOf(before, side, index, now) : GONE;
    starts.push(start);
    if (index < stay && start.opacity === 0) coming += 1;
    if (index >= stay && start.opacity > 0) going += 1;
  }
  const changes = coming + going;
  const apart = Math.min(80, 420 / Math.max(1, changes));
  const wait = !isMoney
    ? 0
    : kind === 'open'
      ? ANSWER_MS.open
      : ANSWER_MS.count + changes * apart * 0.55;
  const fall = isMoney ? NOTE_FALL_MS : CLOCK_FALL_MS;
  const always = { from: -Infinity, until: Infinity };
  const never = { from: Infinity, until: Infinity };

  let landed = 0;
  const moves = starts.map((start, index): Move => {
    const isThere = start.opacity > 0;
    // Not so for what a quick second tap catches in the air. That does not
    // hang there until its turn, and weighs nothing before it has landed.
    const lay = before !== null && isLying(before.moves[side][index]!, now);
    if (index >= stay) {
      if (!isThere || kind === 'still') return { kind: 'none', start, at: 0, time: 0, lies: never };
      const at = lay ? (wait + (stay + going - 1 - index) * apart) * 0.8 : 0;
      const lies = lay ? { from: -Infinity, until: at } : never;
      return { kind: 'leave', start, at, time: LEAVE_MS, lies };
    }
    if (kind === 'still') return { kind: 'glide', start, at: 0, time: 0, lies: always };
    const isNewPay = kind === 'pay' && isMoney && index === 0;
    if (isThere && !isNewPay) {
      if (lay) return { kind: 'glide', start, at: wait * 0.6, time: GLIDE_MS, lies: always };
      return { kind: 'glide', start, at: 0, time: fall, lies: { from: fall, until: Infinity } };
    }
    const at = isNewPay ? NEW_PAY_MS : (kind === 'open' ? OPEN_MS : 60) + wait + landed * apart;
    landed += 1;
    return { kind: 'land', start, at, time: fall, lies: { from: at + fall, until: Infinity } };
  });
  // The old note is taken over by the one more there is.
  const isReplaced = kind === 'pay' && isMoney && starts[0]!.opacity > 0;
  moves.push({
    kind: isReplaced ? 'leave' : 'none',
    start: starts[0]!,
    at: 0,
    time: LEAVE_MS,
    lies: never,
  });
  return moves;
}

/** Works a weighing out from where everything is `now` ms into the one `before`. */
export function planOf(weighing: Weighing, before: Plan | null = null, now = 0): Plan {
  'worklet';
  const moves = {
    time: movesOf(weighing, 'time', before, now),
    money: movesOf(weighing, 'money', before, now),
  };
  const lay = before ? Math.max(lyingAt(before, 'time', now), lyingAt(before, 'money', now)) : 0;
  const ends = [...moves.time, ...moves.money].map(({ kind, at, time }) =>
    kind === 'none' ? 0 : at + time,
  );
  return {
    weighing,
    moves,
    whole: Math.max(PILE[weighing.to], lay),
    length: Math.max(weighing.kind === 'pay' ? NEW_PAY_WEIGHS.to : 0, ...ends),
  };
}

/** How the scales hang. Angles in degrees, clockwise, so the money's pan is down above 0. */
export interface Swing {
  /** How far the weighing is, in ms. */
  time: number;
  tilt: number;
  speed: number;
  /** The pans on their chains. */
  hang: number;
  hangSpeed: number;
  /** -1 while time weighs more, 1 while money does, and 0 when they are level. */
  sign: number;
}

/** How far one side alone pulls the beam, and where it meets its stop. */
const FULL_TILT = 11;
const STOP = 9.5;
const BEAM = { stiffness: 46, damping: 4.6, stop: 190 } as const;
const CHAIN = { stiffness: 60, damping: 3, drag: 1.5 } as const;
/** What a clock or a note adds to the beam's speed as it lands. */
const KNOCK = 22;
const STEP_MS = 8;

/** Where the beam is headed at `time`. */
function pullAt(plan: Plan, time: number): number {
  'worklet';
  const { kind, isRaise } = plan.weighing;
  const weighsIn = kind === 'pay' && time >= NEW_PAY_WEIGHS.from && time < NEW_PAY_WEIGHS.to;
  const more = weighsIn ? (isRaise ? 0.5 : -0.5) : 0;
  const lying = (lyingAt(plan, 'money', time) - lyingAt(plan, 'time', time)) / plan.whole;
  return Math.max(-1, Math.min(1, lying + more)) * FULL_TILT;
}

/** The swing `ms` later. `push` is a finger on a pan: -1 on time's, 1 on the money's. */
export function swingOn(swing: Swing, plan: Plan, ms: number, push: number): Swing {
  'worklet';
  const time = swing.time + ms;
  const pull = pullAt(plan, time) + push * FULL_TILT * 0.65;
  const knocks =
    lyingAt(plan, 'money', time) -
    lyingAt(plan, 'money', swing.time) -
    (lyingAt(plan, 'time', time) - lyingAt(plan, 'time', swing.time));
  let { tilt, hang, hangSpeed } = swing;
  let speed = swing.speed + (knocks * KNOCK) / Math.max(2, PILE[plan.weighing.to]);
  const steps = Math.max(1, Math.round(ms / STEP_MS));
  const dt = ms / steps / 1000;
  for (let step = 0; step < steps; step += 1) {
    const over = Math.abs(tilt) > STOP ? tilt - Math.sign(tilt) * STOP : 0;
    speed -= (BEAM.stiffness * (tilt - pull) + BEAM.damping * speed + BEAM.stop * over) * dt;
    tilt += speed * dt;
    hangSpeed -= (CHAIN.stiffness * hang + CHAIN.damping * hangSpeed + CHAIN.drag * speed) * dt;
    hang += hangSpeed * dt;
  }
  const isLevel = Math.abs(tilt) < 1.1 && Math.abs(speed) < 14;
  const sign = isLevel ? 0 : Math.abs(tilt) > 2 ? Math.sign(tilt) : Math.round(swing.sign);
  return {
    time,
    tilt,
    speed,
    hang,
    hangSpeed,
    sign: swing.sign + (sign - swing.sign) * Math.min(1, ms / 60),
  };
}

/** How the scales hang once a weighing is over. */
export function restOf(plan: Plan): Swing {
  'worklet';
  const pull = pullAt(plan, plan.length);
  const isOver = Math.abs(pull) > STOP;
  // Pulled past its stop, the beam lies against it.
  const tilt = isOver
    ? (BEAM.stiffness * pull + BEAM.stop * Math.sign(pull) * STOP) / (BEAM.stiffness + BEAM.stop)
    : pull;
  return { time: plan.length, tilt, speed: 0, hang: 0, hangSpeed: 0, sign: Math.sign(tilt) };
}

/** Whether there is nothing left to see moving. */
export function isAtRest(swing: Swing, plan: Plan): boolean {
  'worklet';
  const rest = restOf(plan);
  return (
    swing.time >= rest.time &&
    Math.abs(swing.tilt - rest.tilt) < 0.05 &&
    Math.abs(swing.speed) < 0.4 &&
    Math.abs(swing.hang) < 0.05 &&
    Math.abs(swing.hangSpeed) < 0.4 &&
    Math.abs(swing.sign - rest.sign) < 0.02
  );
}

const GRAVITY = 9.81;

/**
 * How far the phone leans to a side, -1 to 1, from the pull of gravity across
 * it. In steps, so a hand that is not quite still moves nothing.
 */
export function leanOf(gravityX: number): number {
  'worklet';
  return Math.round(Math.min(1, Math.max(-1, gravityX / GRAVITY)) * 40) / 40;
}
