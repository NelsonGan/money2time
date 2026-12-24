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
   * `still`: everything lies there, for Reduce Motion. `open`: an hour is
   * weighed as the page opens. `count`: from one period to another. `pay`: the
   * money is changed for more, or for less.
   */
  kind: 'still' | 'open' | 'count' | 'pay';
  from: Period;
  to: Period;
  /** Without any pay yet, time alone tips the scales. */
  hasPay: boolean;
  isRaise: boolean;
}

interface Move {
  kind: 'glide' | 'land' | 'leave' | 'none';
  /** When it starts and how long it takes, in ms. */
  at: number;
  time: number;
}

/** The page has slid in by then. */
const OPEN_MS = 520;
const CLOCK_FALL_MS = 360;
const NOTE_FALL_MS = 430;
const LEAVE_MS = 300;
const GLIDE_MS = 340;
/** New pay comes down once the old is on its way, and weighs in for a moment. */
const NEW_PAY_MS = 210;
export const NEW_PAY_LANDS_MS = NEW_PAY_MS + NOTE_FALL_MS;
const NEW_PAY_WEIGHS = { from: 640, to: 1250 } as const;

/** What one clock or note does in a weighing. Time goes first, and money answers. */
function moveOf({ kind, from, to, hasPay }: Weighing, side: Side, index: number): Move {
  'worklet';
  const isMoney = side === 'money';
  const none: Move = { kind: 'none', at: 0, time: 0 };
  if (isMoney && !hasPay) return none;
  const before = PILE[from];
  const after = PILE[to];
  const fall = isMoney ? NOTE_FALL_MS : CLOCK_FALL_MS;
  if (index === MOST) {
    return kind === 'pay' && isMoney ? { kind: 'leave', at: 0, time: LEAVE_MS } : none;
  }
  if (kind === 'open') {
    return index < after ? { kind: 'land', at: OPEN_MS + (isMoney ? 600 : 0), time: fall } : none;
  }
  if (kind === 'pay' && isMoney && index === 0) {
    return { kind: 'land', at: NEW_PAY_MS, time: fall };
  }
  if (kind !== 'count') return index < after ? { kind: 'glide', at: 0, time: 0 } : none;
  const apart = Math.min(80, 420 / Math.max(1, Math.abs(after - before)));
  const wait = isMoney ? 330 + Math.abs(after - before) * apart * 0.55 : 0;
  if (index < before && index < after) return { kind: 'glide', at: wait * 0.6, time: GLIDE_MS };
  if (index < after) return { kind: 'land', at: 60 + wait + (index - before) * apart, time: fall };
  if (index >= before) return none;
  return { kind: 'leave', at: (wait + (before - 1 - index) * apart) * 0.8, time: LEAVE_MS };
}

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

/** `place`, moved by one of the paths above. */
function away(
  place: Pose,
  by: { x: number; y: number; turn: number; scale: number },
  opacity: number,
): Pose {
  'worklet';
  return {
    x: place.x + by.x,
    y: place.y + by.y,
    scale: place.scale * by.scale,
    turn: place.turn + by.turn,
    opacity,
  };
}

const GONE: Pose = { x: 0, y: 0, scale: 1, turn: 0, opacity: 0 };

/**
 * Where one clock or note is, `time` ms into a weighing. `start` is where it
 * was when the weighing began, which is in the air after a quick second tap.
 */
export function poseOf(
  weighing: Weighing,
  side: Side,
  index: number,
  time: number,
  start: Pose,
): Pose {
  'worklet';
  const move = moveOf(weighing, side, index);
  if (move.kind === 'none') return GONE;
  // What a second tap catches in the air does not hang there until its turn.
  const lay = LYING[side][weighing.from][index];
  const isAloft =
    move.kind !== 'land' && start.opacity > 0 && lay !== undefined && Math.abs(start.y - lay.y) > 1;
  const at = isAloft ? 0 : move.at;
  const t = move.time === 0 ? 1 : Math.min(1, Math.max(0, (time - at) / move.time));
  if (move.kind === 'leave') {
    const from = index === MOST ? LYING[side][weighing.from][0]! : start;
    const path = index === MOST ? PUSHED_OUT : LEAVES[side];
    return between(from, away(from, path, 0), t * t);
  }
  const place = LYING[side][weighing.to][index]!;
  const left = 1 - t;
  // Paper is slowed by the air. A clock is not.
  const share = move.kind === 'land' && side === 'time' ? t * t : 1 - left * left * left;
  if (move.kind === 'glide') return between(start, place, share);
  const pose = between(away(place, FALLS[side], 0), place, share);
  return { ...pose, opacity: Math.min(1, t * 4) };
}

/** Everything is still from then on, but for the beam. */
export function lengthOf(weighing: Weighing): number {
  'worklet';
  let length = weighing.kind === 'pay' ? NEW_PAY_WEIGHS.to : 0;
  for (let index = 0; index <= MOST; index += 1) {
    const [time, money] = [moveOf(weighing, 'time', index), moveOf(weighing, 'money', index)];
    length = Math.max(length, time.at + time.time, money.at + money.time);
  }
  return length;
}

/** How many of a side lie in its pan at `time`. */
function lyingAt(weighing: Weighing, side: Side, time: number): number {
  'worklet';
  let lying = 0;
  for (let index = 0; index < MOST; index += 1) {
    const move = moveOf(weighing, side, index);
    if (move.kind === 'glide') lying += 1;
    else if (move.kind === 'land' && time >= move.at + move.time) lying += 1;
    else if (move.kind === 'leave' && time < move.at) lying += 1;
  }
  return lying;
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
function pullAt(weighing: Weighing, time: number): number {
  'worklet';
  const whole = Math.max(PILE[weighing.from], PILE[weighing.to]);
  const lying = lyingAt(weighing, 'money', time) - lyingAt(weighing, 'time', time);
  const weighsIn =
    weighing.kind === 'pay' && time >= NEW_PAY_WEIGHS.from && time < NEW_PAY_WEIGHS.to;
  const more = weighsIn ? (weighing.isRaise ? 0.5 : -0.5) : 0;
  return Math.max(-1, Math.min(1, lying / whole + more)) * FULL_TILT;
}

/** The swing `ms` later. `push` is a finger on a pan: -1 on time's, 1 on the money's. */
export function swingOn(swing: Swing, weighing: Weighing, ms: number, push: number): Swing {
  'worklet';
  const time = swing.time + ms;
  const pull = pullAt(weighing, time) + push * FULL_TILT * 0.65;
  const knocks =
    lyingAt(weighing, 'money', time) -
    lyingAt(weighing, 'money', swing.time) -
    (lyingAt(weighing, 'time', time) - lyingAt(weighing, 'time', swing.time));
  let { tilt, hang, hangSpeed } = swing;
  let speed = swing.speed + (knocks * KNOCK) / Math.max(2, PILE[weighing.to]);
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
export function restOf(weighing: Weighing): Swing {
  'worklet';
  const time = lengthOf(weighing);
  const pull = pullAt(weighing, time);
  const isOver = Math.abs(pull) > STOP;
  // Pulled past its stop, the beam lies against it.
  const tilt = isOver
    ? (BEAM.stiffness * pull + BEAM.stop * Math.sign(pull) * STOP) / (BEAM.stiffness + BEAM.stop)
    : pull;
  return { time, tilt, speed: 0, hang: 0, hangSpeed: 0, sign: Math.sign(tilt) };
}

/** Whether there is nothing left to see moving. */
export function isAtRest(swing: Swing, weighing: Weighing): boolean {
  'worklet';
  const rest = restOf(weighing);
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
