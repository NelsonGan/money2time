import { parseNotificationAiResponse } from '~/services/notificationAi.shared';

it('keeps which way an own transfer went, and drops anything else', () => {
  const own = { decision: 'ignore', reason: 'own_transfer', amount: 50 };
  const { results } = parseNotificationAiResponse(
    {
      quota: { used: 0, limit: 40 },
      results: [
        { id: 'a', ...own, direction: 'out' },
        { id: 'b', ...own, direction: 'in' },
        { id: 'c', ...own, direction: 'up' },
        { id: 'd', ...own },
      ],
    },
    ['a', 'b', 'c', 'd'],
  );
  expect(results.map((result) => result.direction)).toEqual(['out', 'in', undefined, undefined]);
});
