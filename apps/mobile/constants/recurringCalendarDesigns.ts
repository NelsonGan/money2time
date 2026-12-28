/**
 * What the Recurring page's calendar can look like, in the order the picker shows
 * them. The assistant connector lists them too, so it cannot save one that does
 * not exist (`choices` in workers/cloud-sync/src/mcp/data.ts).
 */
export const RECURRING_CALENDAR_DESIGNS = [
  'poster',
  'kuda',
  'journal',
  'graph',
  'midnight',
] as const;

export type RecurringCalendarDesign = (typeof RECURRING_CALENDAR_DESIGNS)[number];

export const DEFAULT_RECURRING_CALENDAR_DESIGN: RecurringCalendarDesign = 'poster';

/** The designs of the free plan. The others need Pro to be picked, not to stay picked. */
export const FREE_RECURRING_CALENDAR_DESIGNS: readonly RecurringCalendarDesign[] = [
  'poster',
  'kuda',
];

export function isFreeCalendarDesign(design: RecurringCalendarDesign): boolean {
  return FREE_RECURRING_CALENDAR_DESIGNS.includes(design);
}

/**
 * A stored value as a design; one this version does not know is the default.
 * That is also how a phone still set to `spiral`, a design since removed, moves
 * to the default: the column keeps `spiral` as its own.
 */
export function asRecurringCalendarDesign(
  value: string | null | undefined,
): RecurringCalendarDesign {
  return (
    RECURRING_CALENDAR_DESIGNS.find((design) => design === value) ??
    DEFAULT_RECURRING_CALENDAR_DESIGN
  );
}
