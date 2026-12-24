// The banknote an hour of the user's work is drawn as, and the bundles it is
// counted into. This is the arithmetic and the line-work; the components only
// lay them out. Pure, so it is tested without a screen.

import type { MonthlyWageSettings, WageConfig } from '~/types';
import { computeHourlyRates } from '~/utils/formatters';

import { incomeByPeriod } from './wageMonths';

/** A note is drawn in these units, then scaled to its place. */
export const NOTE_WIDTH = 362;
export const NOTE_HEIGHT = 172;
/** The printed frame, this far in from the edge. Nothing inside it is drawn across it. */
export const FRAME = 14;

/** The round portrait at the right, which is a clock too: a mark for every minute. */
export const PORTRAIT = { x: NOTE_WIDTH - 84, y: NOTE_HEIGHT / 2, radius: 46 } as const;
/** Down the middle: the security thread of a single note, the strap of a bundle. */
export const THREAD = { x: 175.25, width: 4.5 } as const;
export const STRAP = { x: 147, width: 61 } as const;
/** What is printed at the left stays clear of the strap. */
export const PRINT = { x: 26, width: STRAP.x - 26 - 6 } as const;

export type NotePeriod = 'hour' | 'week' | 'month' | 'year';
export const NOTE_PERIODS: readonly NotePeriod[] = ['hour', 'week', 'month', 'year'];

/** What an hour, a week, a month and a year of this work pay. */
export function worthByPeriod(wage: MonthlyWageSettings): Record<NotePeriod, number> {
  const { weekly, monthly, yearly } = incomeByPeriod(wage);
  return { hour: wage.trueHourlyRate, week: weekly, month: monthly, year: yearly };
}

/** How many hour notes make up `worth`: the hours that go into it, extra time included. */
export function hoursFor(worth: number, hourlyRate: number): number {
  return hourlyRate > 0 ? worth / hourlyRate : 0;
}

/**
 * How many minutes of an hour given to work are paid: the rest is the commute
 * and other extra time. Any extra time takes at least a minute, and any pay
 * leaves at least one.
 */
export function paidMinutes(config: WageConfig): number {
  const { trueHoursPerWeek, commuteHoursPerWeek } = computeHourlyRates(config);
  if (trueHoursPerWeek <= 0 || commuteHoursPerWeek <= 0) return 60;
  const paid = Math.round((config.hoursWorkedPerWeek / trueHoursPerWeek) * 60);
  return Math.min(59, Math.max(1, paid));
}

/** How a period's notes lie: how thick the pile is, in how many bundles. */
export interface Pile {
  /** The edge that shows under the top note, in note units. */
  depth: number;
  bundles: number;
  /** Notes seen counted onto the pile, from none to this many. */
  counted: number;
}

const PILES: Record<NotePeriod, Pile> = {
  hour: { depth: 0, bundles: 0, counted: 1 },
  week: { depth: 7, bundles: 1, counted: 7 },
  month: { depth: 15, bundles: 1, counted: 10 },
  // A year is twelve bundles, one a month.
  year: { depth: 42, bundles: 12, counted: 14 },
};

export function pileOf(period: NotePeriod): Pile {
  return PILES[period];
}

/** Room under a single note, so the page does not move when the pile grows. */
export const PILE_ROOM = 8;

/** A thicker pile is seen from further back: it always fits the same frame. */
export function pileScale(depth: number): number {
  'worklet';
  return Math.min(1, (NOTE_HEIGHT + PILE_ROOM) / (NOTE_HEIGHT + depth));
}

/** Notes in the air at once. Each comes back for another flight. */
export const FLYERS = 4;
const STEP_MS = 58;
const FLIGHT_MS = STEP_MS * FLYERS;
/** A single new note comes down slowly enough to be seen. */
const NEW_NOTE_MS = 620;
/** It lies on the pile this much longer, while the note under it is changed for it. */
const NEW_NOTE_REST_MS = 120;

/** Notes counted onto the pile or back off it, or one new note set down on top. */
export interface NoteCount {
  /** Goes up with every count; 0 before the first. */
  id: number;
  kind: 'on' | 'off' | 'new';
  notes: number;
}

export const NO_COUNT: NoteCount = { id: 0, kind: 'on', notes: 0 };

export function countBetween(from: NotePeriod, to: NotePeriod, id: number): NoteCount {
  const more = PILES[to].counted - PILES[from].counted;
  return { id, kind: more < 0 ? 'off' : 'on', notes: Math.abs(more) };
}

export function newNote(id: number): NoteCount {
  return { id, kind: 'new', notes: 1 };
}

/** Until the last note is on the pile or off it, in ms. */
export function countLength({ kind, notes }: NoteCount): number {
  if (notes === 0) return 0;
  return kind === 'new' ? NEW_NOTE_MS : (notes - 1) * STEP_MS + FLIGHT_MS;
}

export interface FlyerPose {
  x: number;
  y: number;
  turn: number;
  scale: number;
  opacity: number;
}

const GONE: FlyerPose = { x: 0, y: 0, turn: 0, scale: 1, opacity: 0 };
/** Where the notes of a count come from and leave to, and where a new one does. */
const SIDE = { x: NOTE_WIDTH * 0.62, y: -NOTE_HEIGHT * 0.7, turn: 17, scale: 1.07 };
const ABOVE = { x: 0, y: -NOTE_HEIGHT * 1.25, turn: -9, scale: 1.12 };

/** On the way to the pile from `place`: `out` is 1 there and 0 on the pile. */
function poseAt(place: Omit<FlyerPose, 'opacity'>, out: number): FlyerPose {
  'worklet';
  return {
    x: place.x * out,
    y: place.y * out,
    turn: place.turn * out,
    scale: 1 + (place.scale - 1) * out,
    opacity: Math.min(1, (1 - out) * 3),
  };
}

/**
 * Where one of the `FLYERS` is `time` ms into a count, in note units from its
 * place on the pile. A note slows down as it lands, and speeds up as it leaves.
 */
export function flyerPose(count: NoteCount, flyer: number, time: number): FlyerPose {
  'worklet';
  if (count.notes === 0 || time < 0) return GONE;
  if (count.kind === 'new') {
    if (flyer > 0 || time >= NEW_NOTE_MS + NEW_NOTE_REST_MS) return GONE;
    const left = 1 - Math.min(1, time / NEW_NOTE_MS);
    return poseAt(ABOVE, left * left * left);
  }
  const lap = Math.floor((time / STEP_MS - flyer) / FLYERS);
  const flight = flyer + lap * FLYERS;
  if (lap < 0 || flight >= count.notes) return GONE;
  const t = (time - flight * STEP_MS) / FLIGHT_MS;
  if (t < 0 || t >= 1) return GONE;
  const left = count.kind === 'off' ? t : 1 - t;
  return poseAt(SIDE, left * left * left);
}

const GRAVITY = 9.81;

/**
 * How far the phone leans, -1 to 1, from the pull of gravity along its two
 * sides. In steps, so a hand that is not quite still moves nothing.
 */
export function tiltOf({ x, y }: { x: number; y: number }): number {
  'worklet';
  const lean = (x * 1.4 + y * 0.7) / GRAVITY;
  return Math.round(Math.min(1, Math.max(-1, lean)) * 40) / 40;
}

/**
 * How long an older note is. The more it is worth, the longer, as real notes
 * are: half the length follows the value, so a cheap one still holds its text
 * (`least`).
 */
export function noteLength(
  worth: number,
  highest: number,
  { width, least }: { width: number; least: number },
): number {
  const share = highest > 0 ? Math.min(1, Math.max(0, worth / highest)) : 1;
  return Math.round(Math.min(width, Math.max(least, width * (0.5 + 0.5 * share))));
}

const TURN = Math.PI * 2;

function round(value: number): number {
  return Math.round(value * 10) / 10;
}

type Point = readonly [number, number];

/** A smooth line through every point. */
function lineThrough(points: readonly Point[], isClosed: boolean): string {
  const count = points.length;
  const at = (index: number): Point =>
    points[isClosed ? (index + count) % count : Math.min(count - 1, Math.max(0, index))]!;
  let path = `M${round(at(0)[0])} ${round(at(0)[1])}`;
  for (let i = 0; i < (isClosed ? count : count - 1); i += 1) {
    const before = at(i - 1);
    const from = at(i);
    const to = at(i + 1);
    const after = at(i + 2);
    const first = [from[0] + (to[0] - before[0]) / 6, from[1] + (to[1] - before[1]) / 6] as const;
    const second = [to[0] - (after[0] - from[0]) / 6, to[1] - (after[1] - from[1]) / 6] as const;
    path += `C${[...first, ...second, ...to].map(round).join(' ')}`;
  }
  return isClosed ? `${path}Z` : path;
}

/** Lines that part and cross again on their way over the paper. */
export function wavesPath({
  left = 0,
  width,
  top,
  height,
  lines,
  swells,
  lean = 0,
  shown = 1,
}: {
  left?: number;
  width: number;
  top: number;
  height: number;
  lines: number;
  swells: number;
  /** Moves where the band is at its widest. */
  lean?: number;
  /** How much of its way it goes, from the left. */
  shown?: number;
}): string {
  const steps = Math.round(swells * 7);
  let path = '';
  for (let line = 0; line < lines; line += 1) {
    const phase = (line / lines) * Math.PI;
    const points = Array.from({ length: Math.round(steps * shown) + 1 }, (_, step): Point => {
      const t = step / steps;
      const reach = 0.675 + 0.325 * Math.cos(t * Math.PI + lean);
      const y = Math.sin(t * swells * TURN + phase) * reach + Math.sin(t * TURN + phase * 2) * 0.25;
      return [left + t * width, top + height / 2 + (y / 1.25) * (height / 2)];
    });
    path += lineThrough(points, false);
  }
  return path;
}

/** Interlaced petals round the portrait. */
function rosettePath(inner: number, outer: number, petals: number, strands: number): string {
  const middle = (inner + outer) / 2;
  const swing = (outer - inner) / 2;
  const steps = petals * 5;
  let path = '';
  for (let strand = 0; strand < strands; strand += 1) {
    const points = Array.from({ length: steps }, (_, step): Point => {
      const turn = (step / steps) * TURN;
      const radius = middle + swing * Math.cos(petals * turn + (strand / strands) * TURN);
      return [PORTRAIT.x + radius * Math.cos(turn), PORTRAIT.y + radius * Math.sin(turn)];
    });
    path += lineThrough(points, true);
  }
  return path;
}

const LACE = { inset: 9.5, loop: 6, reach: 6 };

/** Two strands crossing all the way round the edge. */
function lacePath(): string {
  const { inset, loop, reach } = LACE;
  const across = Math.round((NOTE_WIDTH - inset * 2) / loop);
  const down = Math.round((NOTE_HEIGHT - inset * 2) / loop);
  const stepX = (NOTE_WIDTH - inset * 2) / across;
  const stepY = (NOTE_HEIGHT - inset * 2) / down;
  let path = '';
  for (const side of [1, -1]) {
    for (const y of [inset, NOTE_HEIGHT - inset]) {
      path += `M${inset} ${y}q${round(stepX / 2)} ${reach * side} ${round(stepX)} 0`;
      path += `t${round(stepX)} 0`.repeat(across - 1);
    }
    for (const x of [inset, NOTE_WIDTH - inset]) {
      path += `M${x} ${inset}q${reach * side} ${round(stepY / 2)} 0 ${round(stepY)}`;
      path += `t0 ${round(stepY)}`.repeat(down - 1);
    }
  }
  return path;
}

/** Where the strands meet, a small seal over each corner: dots for a round-capped stroke. */
function cornersPath(): string {
  const { inset } = LACE;
  return [inset, NOTE_WIDTH - inset]
    .flatMap((x) => [inset, NOTE_HEIGHT - inset].map((y) => `M${x} ${y}h0`))
    .join('');
}

const WINDOW = { length: 9, gap: 7, corner: 1.2 };

/** The thread is woven into the paper, and shows in these windows down its length. */
function windowsPath(): string {
  const { length, gap, corner } = WINDOW;
  const { x, width } = THREAD;
  const count = Math.round((NOTE_HEIGHT - FRAME * 2) / (length + gap));
  const step = (NOTE_HEIGHT - FRAME * 2) / count;
  const [right, turn] = [x + width, corner];
  let path = '';
  for (let i = 0; i < count; i += 1) {
    const top = FRAME + i * step + gap / 2;
    const bottom = top + step - gap;
    path +=
      `M${x + turn} ${top}H${right - turn}Q${right} ${top} ${right} ${top + turn}` +
      `V${bottom - turn}Q${right} ${bottom} ${right - turn} ${bottom}` +
      `H${x + turn}Q${x} ${bottom} ${x} ${bottom - turn}V${top + turn}Q${x} ${top} ${x + turn} ${top}Z`;
  }
  return path;
}

/** The marks of the minutes from `from` up to `to`, clockwise from twelve. */
export function minutesPath(
  { x, y }: { x: number; y: number },
  { inner, outer }: { inner: number; outer: number },
  from: number,
  to: number,
): string {
  let path = '';
  for (let minute = from; minute < to; minute += 1) {
    const turn = (minute / 60) * TURN - Math.PI / 2;
    const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
    path += `M${round(x + inner * cos)} ${round(y + inner * sin)}L${round(x + outer * cos)} ${round(y + outer * sin)}`;
  }
  return path;
}

/** The engraving every note shares. */
export interface NoteEngraving {
  /** The sheet, with the windows cut out of it under the even-odd rule. */
  paper: string;
  windows: string;
  waves: string;
  ripples: string;
  lace: string;
  corners: string;
  rosette: string;
}

let engraving: NoteEngraving | null = null;

/** Worked out by the first note shown, not at app start, where this file is loaded. */
export function noteEngraving(): NoteEngraving {
  if (engraving) return engraving;
  // The waves end under the portrait, with no scraps of them beyond it.
  const inFrame = { left: FRAME, width: NOTE_WIDTH - FRAME * 2, shown: 0.78 };
  const windows = windowsPath();
  engraving = {
    paper: `M0 0H${NOTE_WIDTH}V${NOTE_HEIGHT}H0Z${windows}`,
    windows,
    waves: wavesPath({ ...inFrame, top: 16, height: NOTE_HEIGHT - 32, lines: 16, swells: 2.5 }),
    ripples: wavesPath({
      ...inFrame,
      top: 38,
      height: NOTE_HEIGHT - 76,
      lines: 10,
      swells: 4,
      lean: 2,
    }),
    lace: lacePath(),
    corners: cornersPath(),
    rosette: rosettePath(47, 58, 18, 6),
  };
  return engraving;
}
