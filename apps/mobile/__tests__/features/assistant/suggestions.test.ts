import { demoAssistantData } from '~/features/assistant/dev/demoAssistantData';
import {
  contextSuggestions,
  startSuggestions,
  withoutRepeats,
} from '~/features/assistant/lib/suggestions';

describe('withoutRepeats', () => {
  it('drops the general questions the page already offers', () => {
    const page = contextSuggestions({
      source: 'calendar',
      questions: ['How much have I spent this month?', 'What did I buy on Friday?'],
    });
    const general = [
      { icon: 'ui/ask' as const, question: 'How much have I spent this month?' },
      { icon: 'ui/ask' as const, question: 'Where did my money go last month?' },
    ];
    expect(withoutRepeats(general, page).map((item) => item.question)).toEqual([
      'Where did my money go last month?',
    ]);
  });

  it('keeps every general question when the page offers none', () => {
    const general = startSuggestions(demoAssistantData('malaysia', '2026-12-09').data);
    expect(general.length).toBeGreaterThan(0);
    expect(withoutRepeats(general, [])).toEqual(general);
  });

  it('ignores case and spacing differences', () => {
    const page = [{ icon: 'ui/ask' as const, question: 'How much have I spent this month?' }];
    const general = [{ icon: 'ui/ask' as const, question: ' how much have I spent  this month? ' }];
    expect(withoutRepeats(general, page)).toEqual([]);
  });
});
