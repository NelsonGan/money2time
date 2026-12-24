// What an hour of the user's work is worth over each period, and the note every
// month of it is drawn as. Pure, so it is tested without a screen.

import type { MonthlyWageSettings, WageConfig } from '~/types';
import { computeHourlyRates } from '~/utils/formatters';

import { incomeByPeriod } from './wageMonths';

export type Period = 'hour' | 'week' | 'month' | 'year';
export const PERIODS: readonly Period[] = ['hour', 'week', 'month', 'year'];

/** What an hour, a week, a month and a year of this work pay. */
export function worthByPeriod(wage: MonthlyWageSettings): Record<Period, number> {
  const { weekly, monthly, yearly } = incomeByPeriod(wage);
  return { hour: wage.trueHourlyRate, week: weekly, month: monthly, year: yearly };
}

/** The hours that go into `worth`, extra time included. */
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

/**
 * How long a month's note is. The more it is worth, the longer, as real notes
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
function lineThrough(points: readonly Point[]): string {
  const at = (index: number) => points[Math.min(points.length - 1, Math.max(0, index))]!;
  let path = `M${round(at(0)[0])} ${round(at(0)[1])}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const [before, from, to, after] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const first = [from[0] + (to[0] - before[0]) / 6, from[1] + (to[1] - before[1]) / 6] as const;
    const second = [to[0] - (after[0] - from[0]) / 6, to[1] - (after[1] - from[1]) / 6] as const;
    path += `C${[...first, ...second, ...to].map(round).join(' ')}`;
  }
  return path;
}

/** Lines that part and cross again on their way over a note's paper. */
export function wavesPath({
  width,
  top,
  height,
  lines,
  swells,
}: {
  width: number;
  top: number;
  height: number;
  lines: number;
  swells: number;
}): string {
  const steps = Math.round(swells * 7);
  let path = '';
  for (let line = 0; line < lines; line += 1) {
    const phase = (line / lines) * Math.PI;
    const points = Array.from({ length: steps + 1 }, (_, step): Point => {
      const t = step / steps;
      const reach = 0.675 + 0.325 * Math.cos(t * Math.PI);
      const y = Math.sin(t * swells * TURN + phase) * reach + Math.sin(t * TURN + phase * 2) * 0.25;
      return [t * width, top + height / 2 + (y / 1.25) * (height / 2)];
    });
    path += lineThrough(points);
  }
  return path;
}

/** Where a minute is on a dial round `x`, `y`, clockwise from twelve. */
function onDial({ x, y }: { x: number; y: number }, minute: number, radius: number): Point {
  const turn = (minute / 60) * TURN - Math.PI / 2;
  return [round(x + radius * Math.cos(turn)), round(y + radius * Math.sin(turn))];
}

/** The marks of the minutes from `from` up to `to`. */
export function minutesPath(
  middle: { x: number; y: number },
  { inner, outer }: { inner: number; outer: number },
  from: number,
  to: number,
): string {
  let path = '';
  for (let minute = from; minute < to; minute += 1) {
    path += `M${onDial(middle, minute, inner).join(' ')}L${onDial(middle, minute, outer).join(' ')}`;
  }
  return path;
}

/** The slice of a dial from a minute on to the full hour. */
export function slicePath(middle: { x: number; y: number }, radius: number, from: number): string {
  const isLarge = from < 30 ? 1 : 0;
  return `M${middle.x} ${middle.y}L${onDial(middle, from, radius).join(' ')}A${radius} ${radius} 0 ${isLarge} 1 ${onDial(middle, 60, radius).join(' ')}Z`;
}
