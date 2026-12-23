// The paper card a plan is drawn as: a space for every payment, stamped when it
// is paid. This is the arithmetic and the drawing instructions; the components
// only lay them out. Pure, so it is tested without a screen.

import type { InstalmentEntry, InstalmentProgress } from './instalmentPlan';

/** One colour of card, and the inks printed on it. */
export interface CardStock {
  paper: string;
  /** The part of the tally still to fill. */
  edge: string;
  /** Names, amounts and the stamps. */
  ink: string;
  /** Dates still to come and small print. */
  soft: string;
  /** Behind the art and in the space that is paid next. */
  blank: string;
}

const LIGHT_STOCKS: readonly CardStock[] = [
  { paper: '#FBE8B4', edge: '#EBD08A', ink: '#6E4A0C', soft: '#8A6726', blank: '#FFF9E8' },
  { paper: '#CDE9DB', edge: '#A9D2BF', ink: '#1B5A45', soft: '#3F7461', blank: '#F1FAF5' },
  { paper: '#D3E3F6', edge: '#AFC8E6', ink: '#264E80', soft: '#4C6D98', blank: '#F3F8FE' },
  { paper: '#F8D8D5', edge: '#E9B6B3', ink: '#8A3641', soft: '#9C545C', blank: '#FEF4F3' },
  { paper: '#E3DAF4', edge: '#C8BAE4', ink: '#523F8C', soft: '#705FA3', blank: '#F8F5FE' },
  { paper: '#FBDCC2', edge: '#EDBD98', ink: '#84440F', soft: '#965C2D', blank: '#FFF6EE' },
];

const DARK_STOCKS: readonly CardStock[] = [
  { paper: '#3B321C', edge: '#54482A', ink: '#F4D88F', soft: '#C2AC74', blank: '#4B4027' },
  { paper: '#1D3A30', edge: '#2D5446', ink: '#9FE0C4', soft: '#7DB49D', blank: '#29493D' },
  { paper: '#20334C', edge: '#314A6A', ink: '#AFD0F7', soft: '#8BA9CD', blank: '#2C425F' },
  { paper: '#46282C', edge: '#613A3F', ink: '#F8BBBE', soft: '#CB9498', blank: '#57353A' },
  { paper: '#332B4C', edge: '#493F69', ink: '#CFC0F7', soft: '#A99BCF', blank: '#41385E' },
  { paper: '#442E1D', edge: '#5F432D', ink: '#F9C79B', soft: '#CA9F79', blank: '#553B28' },
];

export function cardStocks(isDark: boolean): readonly CardStock[] {
  return isDark ? DARK_STOCKS : LIGHT_STOCKS;
}

/**
 * Which colour each plan's card is, by the order the plans were made. A card
 * keeps its colour as payments move it down the pile, and cards made one after
 * another never share one, which a colour drawn from the plan's id could not
 * promise. The price: deleting a plan moves the ones made after it on by one.
 */
export function stockIndexes(plans: readonly InstalmentProgress[]): Map<string, number> {
  return new Map(
    [...plans]
      .sort(
        (a, b) =>
          a.rule.createdAt.localeCompare(b.rule.createdAt) || a.rule.id.localeCompare(b.rule.id),
      )
      .map((plan, index) => [plan.rule.id, index % LIGHT_STOCKS.length]),
  );
}

/** The widest a card gets: on a tablet it stays a card. The same as the Recurring calendar. */
export const CARD_MAX_WIDTH = 460;

/** The day a finished plan's last payment was made, or null when none was. */
export function lastPaidDate(plan: InstalmentProgress): string | null {
  return plan.entries.reduce<string | null>(
    (last, { paidDateIso }) =>
      paidDateIso !== null && (last === null || paidDateIso > last) ? paidDateIso : last,
    null,
  );
}

/** The day the last of these plans is paid off, or null with nothing left to pay. */
export function lastPaymentDate(plans: readonly InstalmentProgress[]): string | null {
  let last: string | null = null;
  for (const plan of plans) {
    for (const entry of plan.entries) {
      if (entry.status === 'upcoming' && (last === null || entry.dateIso > last)) {
        last = entry.dateIso;
      }
    }
  }
  return last;
}

/** How a card's spaces are laid out. */
export interface SpaceLayout {
  columns: number;
  rows: number;
  /** The square each space sits in. */
  cell: number;
  /** The space itself, across. */
  size: number;
  /** "28 DEC", one short word, or nothing where it could not be read. */
  label: 'date' | 'short' | 'none';
}

const MAX_CELL = 62;
const DATE_SIZE = 38;
const SHORT_SIZE = 28;

function columnsFor(count: number): number {
  if (count <= 5) return Math.max(1, count);
  // Four by two reads better than six and a leftover pair.
  if (count === 8) return 4;
  if (count <= 12) return 6;
  if (count <= 24) return 8;
  if (count <= 40) return 10;
  if (count <= 60) return 12;
  return 15;
}

/** Rows of spaces for `count` payments on a card `width` wide inside its margins. */
export function spaceLayout(count: number, width: number): SpaceLayout {
  const columns = columnsFor(count);
  const cell = Math.min(MAX_CELL, Math.floor(width / columns));
  const size = Math.round(cell * 0.84);
  return {
    columns,
    rows: Math.max(1, Math.ceil(count / columns)),
    cell,
    size,
    label: size >= DATE_SIZE ? 'date' : size >= SHORT_SIZE ? 'short' : 'none',
  };
}

/** The middle of the space at `index`, from the grid's top left corner. */
export function spaceCenter(
  { columns, cell }: Pick<SpaceLayout, 'columns' | 'cell'>,
  index: number,
): { x: number; y: number } {
  return {
    x: ((index % columns) + 0.5) * cell,
    y: (Math.floor(index / columns) + 0.5) * cell,
  };
}

/** The day a space shows: when it was paid, or when it is due. */
export function spaceDay(entry: InstalmentEntry): string {
  return entry.paidDateIso ?? entry.dateIso;
}

export function isStamped(entry: InstalmentEntry): boolean {
  return entry.status === 'paid' || entry.status === 'paid_off';
}

/** Every payment made. A plan can also end with some of them skipped (deleted). */
export function isFullyPaid(plan: InstalmentProgress): boolean {
  return plan.complete && plan.paidCount === plan.entries.length;
}

/** The payments stamped now that were not before, in order. */
export function newlyStamped(
  before: ReadonlySet<number>,
  entries: readonly InstalmentEntry[],
): number[] {
  return entries
    .filter((entry) => isStamped(entry) && !before.has(entry.number))
    .map((entry) => entry.number);
}

/** When each of `count` stamps lands, in ms after the first: all within `limit`. */
export function strikeTimes(count: number, step: number, limit: number): number[] {
  const gap = count > 1 ? Math.min(step, limit / (count - 1)) : 0;
  return Array.from({ length: count }, (_, index) => Math.round(index * gap));
}

/** A steady stand-in for chance: the same card looks the same on every visit. */
function chance(seed: number): () => number {
  let state = (Math.abs(Math.trunc(seed)) % 2147483646) + 1;
  // The first few values of near seeds are near each other.
  for (let i = 0; i < 3; i += 1) state = (state * 16807) % 2147483647;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

const MAX_TILT_DEG = 13;

/** How far off straight a payment's stamp landed, in degrees. */
export function stampTilt(number: number): number {
  return Math.round((chance(number * 7919)() * 2 - 1) * MAX_TILT_DEG);
}

/** The box stamps are drawn in; they are scaled to their space. */
export const STAMP_BOX = 100;
const BUMPS = 18;

/** A round seal with a scalloped edge, filling `STAMP_BOX`. */
export const SEAL_PATH = (() => {
  const middle = STAMP_BOX / 2;
  const at = (radius: number, turn: number) =>
    `${(middle + radius * Math.cos(turn)).toFixed(1)} ${(middle + radius * Math.sin(turn)).toFixed(1)}`;
  const step = (Math.PI * 2) / BUMPS;
  let path = `M${at(45, 0)}`;
  for (let i = 0; i < BUMPS; i += 1) {
    path += `Q${at(53, (i + 0.5) * step)} ${at(45, (i + 1) * step)}`;
  }
  return `${path}Z`;
})();

/** Where the ink did not take: dots for a round-capped stroke, `count` of them. */
export function inkGaps(seed: number, count: number, width: number, height: number): string {
  const next = chance(seed);
  let path = '';
  for (let i = 0; i < count; i += 1) {
    path += `M${(next() * width).toFixed(1)} ${(next() * height).toFixed(1)}h0`;
  }
  return path;
}

/** One landing of the rubber stamp: where, and when in ms from the start. */
export interface Strike {
  x: number;
  y: number;
  at: number;
}

export interface StamperPose {
  x: number;
  y: number;
  opacity: number;
  tilt: number;
  /** 1 while it is pressed into the paper. */
  press: number;
}

/** From coming into view to touching the card. */
const DROP_MS = 300;
const PRESS_MS = 110;
const LIFT_MS = 340;
const DROP_FROM = 150;
const LIFT_TO = 120;
const HOP = 34;

/** Between two strikes when a payoff stamps several spaces, and the most they take. */
const STEP_MS = 190;
const RUN_MS = 1500;
/** More than this and the rubber stamp skips spaces; their seals land all the same. */
const MAX_HOPS = 12;
/** From the last space to the big PAID across the card. */
const PAID_AFTER_MS = 420;

/** One go of the rubber stamp over a card. */
export interface StampRun {
  /** Goes up with every run; 0 before the first. */
  id: number;
  strikes: readonly Strike[];
  /** When each newly paid space gets its seal, by payment number. */
  landings: ReadonlyMap<number, number>;
  /** When PAID lands on a card just paid off, or null when nothing more lands. */
  paidAt: number | null;
}

export const NO_RUN: StampRun = { id: 0, strikes: [], landings: new Map(), paidAt: null };

/** The rubber stamp's way over the payments in `fresh`, just made on `plan`. */
export function planRun(
  plan: InstalmentProgress,
  fresh: readonly number[],
  layout: SpaceLayout,
  id: number,
): StampRun {
  const times = strikeTimes(fresh.length, STEP_MS, RUN_MS).map((time) => time + DROP_MS);
  const every = Math.ceil(fresh.length / MAX_HOPS);
  const last = times[times.length - 1];
  return {
    id,
    landings: new Map(fresh.map((number, index) => [number, times[index]!])),
    strikes: fresh.flatMap((number, index) =>
      index % every === 0 || index === fresh.length - 1
        ? [{ ...spaceCenter(layout, number - 1), at: times[index]! }]
        : [],
    ),
    paidAt: last !== undefined && isFullyPaid(plan) ? last + PAID_AFTER_MS : null,
  };
}

/** How long a run of strikes takes, the lift away included. */
export function strikesLength(strikes: readonly Strike[]): number {
  const last = strikes[strikes.length - 1];
  return last ? last.at + PRESS_MS + LIFT_MS : 0;
}

/** Where the rubber stamp is `time` ms in: down, from space to space, and away. */
export function stamperPose(strikes: readonly Strike[], time: number): StamperPose {
  'worklet';
  const first = strikes[0];
  const last = strikes[strikes.length - 1];
  if (!first || !last) return { x: 0, y: 0, opacity: 0, tilt: 0, press: 0 };
  if (time < first.at) {
    const t = Math.max(0, 1 - (first.at - time) / DROP_MS);
    // Falls faster and faster.
    const fallen = t * t * t;
    return {
      x: first.x,
      y: first.y - DROP_FROM * (1 - fallen),
      opacity: Math.min(1, t * 3),
      tilt: -8 * (1 - t),
      press: 0,
    };
  }
  if (time >= last.at) {
    const since = time - last.at;
    const t = Math.min(1, Math.max(0, (since - PRESS_MS) / LIFT_MS));
    const risen = 1 - (1 - t) * (1 - t);
    return {
      x: last.x,
      y: last.y - LIFT_TO * risen,
      opacity: 1 - t,
      tilt: 9 * risen,
      press: Math.max(0, 1 - since / PRESS_MS),
    };
  }
  let from = first;
  let to = last;
  for (let i = 1; i < strikes.length; i += 1) {
    if (strikes[i]!.at > time) {
      from = strikes[i - 1]!;
      to = strikes[i]!;
      break;
    }
  }
  const t = (time - from.at) / Math.max(1, to.at - from.at);
  return {
    x: from.x + (to.x - from.x) * t,
    y: from.y + (to.y - from.y) * t - HOP * 4 * t * (1 - t),
    opacity: 1,
    tilt: 0,
    press: Math.max(0, 1 - t * 4),
  };
}

/** A closed card's whole height, and how much of it shows in the pile. */
export const STRIP_HEIGHT = 80;
const STRIP_SHOWN = 68;
/** Under an open card, before the next one. */
const OPEN_GAP = 12;

/**
 * Where each card of a pile starts and how tall the pile is: closed cards tuck
 * under the one after them, an open one shows its `bodyHeight` too.
 */
export function pileLayout(
  bodyHeights: readonly number[],
  openIndex: number,
): { tops: number[]; height: number } {
  const tops: number[] = [];
  let top = 0;
  let height = 0;
  bodyHeights.forEach((body, index) => {
    tops.push(top);
    const isOpen = index === openIndex;
    height = top + STRIP_HEIGHT + (isOpen ? body : 0);
    top += isOpen ? STRIP_HEIGHT + body + OPEN_GAP : STRIP_SHOWN;
  });
  return { tops, height };
}

/** The plans on the pile, top to bottom, and whether the page showed them. */
export interface HeldPile {
  ids: readonly string[];
  isShown: boolean;
}

/**
 * The pile as it should be now, given the one before and the plans still being
 * paid in the order they are due. A payment moves a plan's next date on, and
 * would pull its card away (or off the pile, after the last one) just as the
 * user watches it being stamped; so the order holds until the page is next
 * shown, or a new plan joins. Returns `held` itself when nothing changes.
 */
export function holdPile(held: HeldPile, active: readonly string[], isShown: boolean): HeldPile {
  const comesBack = isShown && !held.isShown;
  const hasNew = active.some((id) => !held.ids.includes(id));
  if (comesBack || hasNew) return { ids: active, isShown };
  return held.isShown === isShown ? held : { ids: held.ids, isShown };
}
