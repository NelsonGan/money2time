/**
 * What the Recurring page's calendar can look like, in the order the picker shows
 * them. The assistant connector lists them too, so it cannot save one that does
 * not exist (`choices` in workers/cloud-sync/src/mcp/data.ts).
 */
export const RECURRING_CALENDAR_DESIGNS = [
  'spiral',
  'kuda',
  'journal',
  'poster',
  'graph',
  'midnight',
] as const;

export type RecurringCalendarDesign = (typeof RECURRING_CALENDAR_DESIGNS)[number];

export const DEFAULT_RECURRING_CALENDAR_DESIGN: RecurringCalendarDesign = 'spiral';

/** A stored value as a design; one this version does not know is the default. */
export function asRecurringCalendarDesign(
  value: string | null | undefined,
): RecurringCalendarDesign {
  return (
    RECURRING_CALENDAR_DESIGNS.find((design) => design === value) ??
    DEFAULT_RECURRING_CALENDAR_DESIGN
  );
}
