import { marketPricesRepository } from '~/lib/repositories/marketPricesRepository';
import {
  fillMissingDays,
  keepLatestPrices,
  loadMarketSnapshot,
  missingDays,
  resetMarketPricesForTests,
} from '~/services/marketPrices';

const kept: { assetId: string; day: string; price: number; asOf: string }[] = [];
jest.mock('~/lib/repositories/marketPricesRepository', () => ({
  marketPricesRepository: { list: jest.fn(), save: jest.fn() },
}));
jest.mock('~/services/requestSigning', () => ({
  sendSigned: (send: () => Promise<Response>) => send(),
  signingHeaders: (path: string) => ({ 'X-Signature': `signed ${path}` }),
}));

const NOW = new Date(2026, 11, 22, 15, 0, 0);
const answer = (body: unknown, ok = true) => ({
  ok,
  status: ok ? 200 : 500,
  json: async () => body,
});
const latest = {
  prices: {
    'stock/apple': {
      price: 344.12,
      currency: 'USD',
      asOf: NOW.getTime() - 60_000,
      firstDay: '2026-12-01',
    },
    'stock/broken': { price: 0, currency: 'USD', asOf: 1, firstDay: 'x' },
  },
};
const fetchMock = jest.fn();
const apple = [{ assetId: 'stock/apple', since: '2026-06-01' }];

beforeEach(() => {
  jest.useFakeTimers({ now: NOW });
  resetMarketPricesForTests();
  kept.length = 0;
  (marketPricesRepository.list as jest.Mock).mockImplementation(() => [...kept]);
  (marketPricesRepository.save as jest.Mock).mockImplementation((rows) => kept.push(...rows));
  fetchMock.mockReset();
  global.fetch = fetchMock as unknown as typeof fetch;
});
afterEach(() => jest.useRealTimers());

it('downloads every asset’s price without naming what is owned, and keeps only that', async () => {
  fetchMock.mockResolvedValue(answer(latest));
  await keepLatestPrices(apple);
  expect(fetchMock.mock.calls[0][0]).toBe('https://workers-market-data.money2time.com/v1/latest');
  expect(fetchMock.mock.calls[0][1].headers).toMatchObject({ 'X-Signature': 'signed /v1/latest' });
  expect(kept).toEqual([
    expect.objectContaining({ assetId: 'stock/apple', day: '2026-12-22', price: 344.12 }),
  ]);
});

it('asks again only when the last answer is old, or when told to', async () => {
  fetchMock.mockResolvedValue(answer(latest));
  const first = await loadMarketSnapshot();
  expect(Object.keys(first.prices)).toEqual(['stock/apple']);
  await loadMarketSnapshot();
  expect(fetchMock).toHaveBeenCalledTimes(1);
  await loadMarketSnapshot({ force: true });
  expect(fetchMock).toHaveBeenCalledTimes(2);
  jest.setSystemTime(NOW.getTime() + 31 * 60_000);
  await loadMarketSnapshot();
  expect(fetchMock).toHaveBeenCalledTimes(3);
});

it('leaves what it has alone when the Worker cannot be reached', async () => {
  fetchMock.mockRejectedValue(new Error('offline'));
  await expect(keepLatestPrices(apple)).rejects.toThrow('offline');
  fetchMock.mockResolvedValue(answer({}, false));
  await expect(keepLatestPrices(apple)).rejects.toThrow('500');
  expect(kept).toEqual([]);
});

it('fills in the days it missed once, and goes on when one asset fails', async () => {
  fetchMock.mockResolvedValue(answer(latest));
  const snapshot = await keepLatestPrices(apple);
  fetchMock.mockRejectedValueOnce(new Error('offline'));
  expect(await fillMissingDays(apple, snapshot)).toBe(false);
  fetchMock.mockResolvedValue(
    answer({ currency: 'USD', days: { '2026-12-01': 300, '2026-12-21': 340, '2026-12-22': 1 } }),
  );
  expect(await fillMissingDays(apple, snapshot)).toBe(true);
  expect(fetchMock.mock.calls.at(-1)[0]).toContain(
    '/v1/daily?asset=stock%2Fapple&from=2026-12-01&to=2026-12-21',
  );
  // Today's is the live one, not the day's so far.
  expect(kept.map(({ day }) => day)).toEqual(['2026-12-22', '2026-12-01', '2026-12-21']);
  const calls = fetchMock.mock.calls.length;
  expect(await fillMissingDays(apple, snapshot)).toBe(false);
  expect(fetchMock).toHaveBeenCalledTimes(calls);
});

it('asks for the last price of a day it only saw part of', async () => {
  fetchMock.mockResolvedValue(answer(latest));
  const snapshot = await keepLatestPrices(apple);
  const seen = { assetId: 'stock/apple', price: 1 };
  kept.push(
    { ...seen, day: '2026-12-20', asOf: '2026-12-20T23:59:59.000Z' },
    { ...seen, day: '2026-12-21', asOf: '2026-12-21T01:00:00.000Z' },
    { ...seen, day: '2026-12-01', asOf: '2026-12-01T23:59:59.000Z' },
  );
  await fillMissingDays(apple, snapshot);
  expect(fetchMock.mock.calls.at(-1)[0]).toContain('&from=2026-12-21&to=2026-12-21');
});

it('knows which days are missing', () => {
  const span = { since: '2026-06-01', firstDay: '2026-12-01', today: '2026-12-22' };
  expect(missingDays([], span)).toEqual({ from: '2026-12-01', to: '2026-12-21' });
  expect(missingDays(['2026-12-01', '2026-12-03'], span)).toEqual({
    from: '2026-12-04',
    to: '2026-12-21',
  });
  expect(missingDays(['2026-12-21', '2026-12-01'], span)).toBeNull();
  // The Worker has older ones since, or some were bought earlier than was known.
  const older = { from: '2026-06-01', to: '2026-12-21' };
  expect(missingDays(['2026-12-01', '2026-12-21'], { ...span, firstDay: '2025-12-22' })).toEqual(
    older,
  );
  // Bought today, there is no past to ask for.
  expect(missingDays([], { ...span, since: '2026-12-22' })).toBeNull();
});
