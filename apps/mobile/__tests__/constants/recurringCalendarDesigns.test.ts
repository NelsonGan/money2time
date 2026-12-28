import {
  asRecurringCalendarDesign,
  DEFAULT_RECURRING_CALENDAR_DESIGN,
  FREE_RECURRING_CALENDAR_DESIGNS,
  isFreeCalendarDesign,
  RECURRING_CALENDAR_DESIGNS,
} from '~/constants/recurringCalendarDesigns';

describe('recurring calendar designs', () => {
  it('gives the free plan the first two of the picker, and nothing else', () => {
    expect(FREE_RECURRING_CALENDAR_DESIGNS).toEqual(RECURRING_CALENDAR_DESIGNS.slice(0, 2));
    expect(RECURRING_CALENDAR_DESIGNS.filter(isFreeCalendarDesign)).toEqual(['poster', 'kuda']);
  });

  it('starts everyone on a free one', () => {
    expect(isFreeCalendarDesign(DEFAULT_RECURRING_CALENDAR_DESIGN)).toBe(true);
  });

  it('moves a phone still set to the removed spiral to color block', () => {
    expect(asRecurringCalendarDesign('spiral')).toBe('poster');
  });

  it('reads a design this version does not know as the default', () => {
    expect(asRecurringCalendarDesign('midnight')).toBe('midnight');
    expect(asRecurringCalendarDesign('hologram')).toBe(DEFAULT_RECURRING_CALENDAR_DESIGN);
    expect(asRecurringCalendarDesign(null)).toBe(DEFAULT_RECURRING_CALENDAR_DESIGN);
  });
});
