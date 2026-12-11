import { readFileSync } from 'node:fs';
import path from 'node:path';

import { periodLabel } from '~/features/insights/lib/periodLabel';
import { toRange } from '~/utils/formatters';

const REPO_ROOT = path.resolve(__dirname, '../..');

describe('insights period label', () => {
  const range = toRange(new Date(2026, 11, 7), new Date(2026, 11, 13));

  it('names a week, a month and a year', () => {
    expect(periodLabel('week', range, 'en-US')).toBe('Dec 7 - Dec 13');
    expect(periodLabel('month', range, 'en-US')).toBe('December 2026');
    expect(periodLabel('year', range, 'en-US')).toBe('2026');
  });

  // A non-Pro user's locked trend page (expense, income, category trend …) is
  // an empty shell whose range is { start: '', end: '' }. Formatting
  // `new Date('')` throws "RangeError: Invalid time value", which took down
  // the Insights screen (PostHog 01a254e8, Android 1.10.1).
  it.each(['week', 'month', 'year', 'custom'] as const)(
    'gives an empty label for an empty %s range instead of throwing',
    (preset) => {
      expect(periodLabel(preset, { start: '', end: '' }, 'en-US')).toBe('');
    },
  );

  it('falls back to the default locale for a malformed locale tag', () => {
    expect(periodLabel('year', range, 'not a locale!')).toBe('2026');
  });
});

describe("the Assistant's Insights page summary", () => {
  const source = readFileSync(
    path.join(REPO_ROOT, 'features/insights/screens/InsightsScreen.tsx'),
    'utf8',
  );
  const start = source.indexOf('const assistantPage = useMemo');
  const end = source.indexOf("useAssistantPage('insights', assistantPage)");
  const body = source.slice(start, end);

  it('is found in the screen', () => {
    expect(start).toBeGreaterThanOrEqual(0);
    expect(end).toBeGreaterThan(start);
  });

  it('names a locked trend page from the page state and shares no placeholder figures', () => {
    // The locked shell's range is empty and its figures are zeros, not the user's data.
    expect(body).not.toMatch(/periodLabel\(\s*displayPeriodPreset,\s*pageData\.range/);
    expect(body).toMatch(/const locked = !isPro && proTrendTypeSet\.has\(type\)/);
    expect(body).toMatch(/if \(locked\) return \{ id, context, facts: \{ period \} \};/);
    expect(body.indexOf('if (locked) return')).toBeLessThan(
      body.indexOf("'categoryRows' in pageData"),
    );
  });
});
