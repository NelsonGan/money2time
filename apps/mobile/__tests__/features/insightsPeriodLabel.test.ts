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

  it("names the Assistant's period from the real range on a locked trend page", () => {
    const source = readFileSync(
      path.join(REPO_ROOT, 'features/insights/screens/InsightsScreen.tsx'),
      'utf8',
    );
    const memo = source.slice(source.indexOf('const assistantPage = useMemo'));
    const body = memo.slice(0, memo.indexOf('useAssistantPage('));
    // The locked shell's range is empty, so the label must not come straight from it.
    expect(body).not.toMatch(/periodLabel\(\s*displayPeriodPreset,\s*pageData\.range/);
  });
});
