import { RECURRING_CALENDAR_DESIGNS } from '~/constants/recurringCalendarDesigns';
import { resolveSubscriptionLogoSource } from '~/constants/subscriptionLogos';
import { SAMPLE_DAYS, SAMPLE_LOGOS } from '~/features/settings/lib/calendarSamples';

describe('the calendar design previews', () => {
  it.each(RECURRING_CALENDAR_DESIGNS)('%s has a logo this build ships for every day', (design) => {
    const logos = SAMPLE_LOGOS[design];
    expect(logos).toHaveLength(SAMPLE_DAYS.length);
    expect(new Set(logos).size).toBe(logos.length);
    expect(logos.filter((logo) => resolveSubscriptionLogoSource(logo) == null)).toEqual([]);
  });

  it('shows no two designs with the same services', () => {
    const sets = RECURRING_CALENDAR_DESIGNS.map((design) =>
      [...SAMPLE_LOGOS[design]].sort().join(),
    );
    expect(new Set(sets).size).toBe(sets.length);
  });
});
