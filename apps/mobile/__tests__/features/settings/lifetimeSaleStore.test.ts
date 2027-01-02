const mockStore = new Map<string, string>();
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(async (key: string) => mockStore.get(key) ?? null),
    setItem: jest.fn(async (key: string, value: string) => {
      mockStore.set(key, value);
    }),
  },
}));

const mockRegular = jest.fn();
const mockAll = jest.fn();
jest.mock('~/services/revenueCat', () => ({
  fetchRevenueCatOfferings: () => mockRegular(),
  fetchRevenueCatAllOfferings: () => mockAll(),
}));

import {
  LIFETIME_SALE_METADATA_KEY,
  type LifetimeSale,
} from '~/features/settings/lib/lifetimeSale';
import {
  getLifetimeSaleAvailability,
  getLifetimeSaleOffer,
  getLifetimeSaleSnapshot,
  hasLifetimeSaleBeenShown,
  loadLifetimeSaleOffer,
  loadLifetimeSaleResult,
  markLifetimeSaleShown,
  resetLifetimeSaleStore,
  subscribeLifetimeSaleAvailability,
} from '~/features/settings/lifetimeSale';

const setNow = (now: Date) => jest.useFakeTimers({ now, doNotFake: ['nextTick', 'setImmediate'] });
beforeEach(() => {
  resetLifetimeSaleStore();
  mockStore.clear();
  setNow(new Date(2027, 3, 4, 12));
  mockRegular.mockReset();
  mockAll.mockReset();
});
afterAll(() => {
  resetLifetimeSaleStore();
  jest.useRealTimers();
});

const lifetime = (identifier: string, price: number, saleMetadata?: Record<string, unknown>) => ({
  identifier,
  ...(saleMetadata ? { metadata: { [LIFETIME_SALE_METADATA_KEY]: saleMetadata } } : {}),
  packages: [
    {
      identifier: '$rc_lifetime',
      productIdentifier: `prod_${identifier}`,
      packageType: 'LIFETIME',
      price,
      currencyCode: 'USD',
      localizedPriceString: `$${price}`,
    },
  ],
});

const springSale = (overrides: Record<string, unknown> = {}) =>
  lifetime('sale_spring', 75, {
    id: 'spring_sale',
    firstDay: '2027-04-01',
    lastDay: '2027-04-07',
    regularOfferings: ['plan_a'],
    title: 'Spring Sale',
    ...overrides,
  });

const summerSale = (overrides: Record<string, unknown> = {}) =>
  lifetime('sale_summer', 70, {
    id: 'summer_sale',
    firstDay: '2027-05-01',
    lastDay: '2027-05-07',
    regularOfferings: ['plan_b'],
    title: 'Summer Sale',
    ...overrides,
  });

describe('the dynamic sale store', () => {
  it('starts unknown, turns available when a remote sale matches, and unavailable when deleted', async () => {
    const changed = jest.fn();
    const stop = subscribeLifetimeSaleAvailability(changed);
    expect(getLifetimeSaleAvailability('a')).toBe('unknown');

    mockRegular.mockResolvedValue(lifetime('plan_a', 100));
    mockAll.mockResolvedValue([lifetime('plan_a', 100)]);
    expect(await loadLifetimeSaleResult('a')).toEqual({ status: 'unavailable' });
    expect(getLifetimeSaleAvailability('a')).toBe('unavailable');
    expect(getLifetimeSaleOffer('a')).toBeNull();

    // Remote sale added in RevenueCat.
    mockAll.mockResolvedValue([lifetime('plan_a', 100), springSale()]);
    const loaded = await loadLifetimeSaleResult('a');
    expect(loaded).toMatchObject({
      status: 'available',
      offer: {
        offeringIdentifier: 'sale_spring',
        regularOfferingIdentifier: 'plan_a',
        regularPriceLabel: '$100',
        percentOff: 25,
      },
    });
    expect(getLifetimeSaleAvailability('a')).toBe('available');
    expect(getLifetimeSaleOffer('a')?.sale.id).toBe('spring_sale');

    // Remote sale edited (end date extended, title updated).
    mockAll.mockResolvedValue([
      lifetime('plan_a', 100),
      springSale({ lastDay: '2027-04-10', title: 'Extended Spring Sale' }),
    ]);
    await loadLifetimeSaleOffer('a');
    expect(getLifetimeSaleOffer('a')?.sale.lastDay).toEqual({ year: 2027, month: 4, day: 10 });
    expect(getLifetimeSaleOffer('a')?.sale.title).toBe('Extended Spring Sale');

    // Remote sale deleted / archived.
    mockAll.mockResolvedValue([lifetime('plan_a', 100)]);
    expect(await loadLifetimeSaleResult('a')).toEqual({ status: 'unavailable' });
    expect(getLifetimeSaleAvailability('a')).toBe('unavailable');
    expect(changed).toHaveBeenCalledTimes(4);
    stop();
  });

  it('never carries over to another customer or install date', async () => {
    mockRegular.mockResolvedValue(lifetime('plan_a', 100));
    mockAll.mockResolvedValue([springSale()]);
    await loadLifetimeSaleOffer('a', '2026-10-01T00:00:00.000Z');
    expect(getLifetimeSaleAvailability('a', '2026-10-01T00:00:00.000Z')).toBe('available');
    expect(getLifetimeSaleAvailability('b', '2026-10-01T00:00:00.000Z')).toBe('unknown');
    expect(getLifetimeSaleAvailability('a', '2027-01-01T00:00:00.000Z')).toBe('unknown');
  });

  it('transitions initial unknown discovery to failed, while preserving previously confirmed sales', async () => {
    const changed = jest.fn();
    const stop = subscribeLifetimeSaleAvailability(changed);

    // Initial discovery fails -> `failed` (not stuck in `unknown`).
    mockRegular.mockResolvedValue(null);
    mockAll.mockResolvedValue(undefined);
    expect(await loadLifetimeSaleResult('fresh')).toEqual({ status: 'failed' });
    expect(getLifetimeSaleAvailability('fresh')).toBe('failed');
    expect(changed).toHaveBeenCalledTimes(1);

    // Retry succeeds -> `available`.
    mockRegular.mockResolvedValue(lifetime('plan_a', 100));
    mockAll.mockResolvedValue([springSale()]);
    expect((await loadLifetimeSaleResult('fresh')).status).toBe('available');
    expect(getLifetimeSaleAvailability('fresh')).toBe('available');

    // Transient failure after confirmation preserves the active sale.
    mockRegular.mockResolvedValue(null);
    expect(await loadLifetimeSaleResult('fresh')).toEqual({ status: 'failed' });
    expect(getLifetimeSaleAvailability('fresh')).toBe('available');

    mockRegular.mockRejectedValueOnce(new Error('offline'));
    await expect(loadLifetimeSaleResult('fresh')).rejects.toThrow('offline');
    expect(getLifetimeSaleAvailability('fresh')).toBe('available');
    stop();
  });

  it('reads all offerings again when only the list failed to load', async () => {
    mockRegular.mockResolvedValue(lifetime('plan_a', 100));
    mockAll.mockResolvedValueOnce(undefined);
    mockAll.mockResolvedValue([springSale()]);
    expect((await loadLifetimeSaleOffer('c'))?.salePackage.price).toBe(75);
    expect(getLifetimeSaleAvailability('c')).toBe('available');
    expect(mockAll).toHaveBeenCalledTimes(2);

    // Offline there is nothing to read again.
    mockRegular.mockResolvedValue(null);
    mockAll.mockReset();
    mockAll.mockResolvedValue(undefined);
    expect(await loadLifetimeSaleResult('c')).toEqual({ status: 'failed' });
    expect(mockAll).toHaveBeenCalledTimes(1);
  });

  it('drops a late answer for a previous customer or older request as superseded', async () => {
    const deferred = () => {
      let resolve!: (value: unknown) => void;
      const promise = new Promise((done) => (resolve = done));
      return { promise, resolve };
    };
    mockAll.mockResolvedValue([springSale()]);

    const old = deferred();
    mockRegular.mockReturnValueOnce(old.promise);
    const oldCustomer = loadLifetimeSaleResult('d');
    mockRegular.mockResolvedValue(lifetime('plan_a', 100));
    await loadLifetimeSaleResult('e');
    old.resolve(lifetime('plan_a', 100));
    expect(await oldCustomer).toEqual({ status: 'superseded' });
    expect(getLifetimeSaleAvailability('e')).toBe('available');

    const overlapping = deferred();
    mockRegular.mockReturnValueOnce(overlapping.promise);
    const first = loadLifetimeSaleResult('f');
    mockRegular.mockResolvedValue(lifetime('plan_a', 100));
    await loadLifetimeSaleResult('f');
    expect(getLifetimeSaleAvailability('f')).toBe('available');
    overlapping.resolve(lifetime('plan_other', 100));
    expect(await first).toEqual({ status: 'superseded' });
    expect(getLifetimeSaleAvailability('f')).toBe('available');
  });

  it('notifies subscribers across midnight and promotes the next still-open eligible sale', async () => {
    setNow(new Date(2027, 3, 5, 23, 59, 50));
    const shortBiggerSale = lifetime('sale_short', 60, {
      id: 'short_big',
      firstDay: '2027-04-01',
      lastDay: '2027-04-05',
      regularOfferings: ['plan_a'],
      title: 'Flash 40% Off',
    });
    const longerSale = springSale({ lastDay: '2027-04-07' });

    const changed = jest.fn();
    const stop = subscribeLifetimeSaleAvailability(changed);
    mockRegular.mockResolvedValue(lifetime('plan_a', 100));
    mockAll.mockResolvedValue([shortBiggerSale, longerSale]);

    await loadLifetimeSaleOffer('g');
    expect(getLifetimeSaleOffer('g')?.sale.id).toBe('short_big');
    expect(changed).toHaveBeenCalledTimes(1);

    // Cross midnight after April 5: timer fires, notifies React subscribers,
    // and promotes the still-open `spring_sale` instead of dropping to unavailable.
    jest.advanceTimersByTime(15_000);
    expect(changed).toHaveBeenCalledTimes(2);
    expect(getLifetimeSaleSnapshot('g')).toMatchObject({
      availability: 'available',
      offer: { sale: { id: 'spring_sale' }, percentOff: 25 },
    });

    // Cross midnight after April 7: timer fires again and flips to unavailable.
    jest.advanceTimersByTime(2 * 24 * 60 * 60 * 1000);
    expect(changed).toHaveBeenCalledTimes(3);
    expect(getLifetimeSaleSnapshot('g')).toEqual({ availability: 'unavailable', offer: null });

    // Next sale window opens remotely for plan_b.
    setNow(new Date(2027, 4, 2, 12));
    mockRegular.mockResolvedValue(lifetime('plan_b', 100));
    mockAll.mockResolvedValue([summerSale()]);
    const next = await loadLifetimeSaleOffer('g');
    expect(next?.sale.id).toBe('summer_sale');
    expect(next?.percentOff).toBe(30);
    stop();
  });
});

it('remembers that a remote sale was shown, keyed by its id', async () => {
  const first: LifetimeSale = {
    id: 'spring_sale',
    offeringIdentifier: 'sale_spring',
    regularOfferingIdentifiers: null,
    title: null,
    firstDay: { year: 2027, month: 4, day: 1 },
    lastDay: { year: 2027, month: 4, day: 7 },
  };
  const second: LifetimeSale = { ...first, id: 'summer_sale' };
  expect(await hasLifetimeSaleBeenShown(first)).toBe(false);
  await markLifetimeSaleShown(first);
  expect(await hasLifetimeSaleBeenShown(first)).toBe(true);
  expect(mockStore.has('m2t.lifetimeSale.shown.spring_sale')).toBe(true);
  expect(await hasLifetimeSaleBeenShown(second)).toBe(false);
});
