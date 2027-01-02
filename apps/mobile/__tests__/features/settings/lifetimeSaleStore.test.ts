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
  markLifetimeSaleShown,
  subscribeLifetimeSaleAvailability,
} from '~/features/settings/lifetimeSale';

const setNow = (now: Date) => jest.useFakeTimers({ now, doNotFake: ['nextTick', 'setImmediate'] });
beforeEach(() => {
  setNow(new Date(2027, 3, 4, 12));
  mockRegular.mockReset();
  mockAll.mockReset();
});
afterAll(() => jest.useRealTimers());

const lifetime = (identifier: string, price: number, saleMetadata?: Record<string, unknown>) => ({
  identifier,
  ...(saleMetadata ? { metadata: { [LIFETIME_SALE_METADATA_KEY]: saleMetadata } } : {}),
  packages: [
    {
      identifier: '$rc_lifetime',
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
    expect(await loadLifetimeSaleOffer('a')).toBeNull();
    expect(getLifetimeSaleAvailability('a')).toBe('unavailable');
    expect(getLifetimeSaleOffer('a')).toBeNull();

    // Remote sale added in RevenueCat.
    mockAll.mockResolvedValue([lifetime('plan_a', 100), springSale()]);
    const loaded = await loadLifetimeSaleOffer('a');
    expect(loaded).toMatchObject({
      offeringIdentifier: 'sale_spring',
      regularPriceLabel: '$100',
      percentOff: 25,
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
    expect(await loadLifetimeSaleOffer('a')).toBeNull();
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

  it('learns nothing from a failed load', async () => {
    mockRegular.mockResolvedValue(lifetime('plan_a', 100));
    mockAll.mockResolvedValue([springSale()]);
    await loadLifetimeSaleOffer('a');
    expect(getLifetimeSaleAvailability('a')).toBe('available');

    mockRegular.mockResolvedValue(null);
    expect(await loadLifetimeSaleOffer('a')).toBeNull();
    expect(getLifetimeSaleAvailability('a')).toBe('available');

    mockRegular.mockRejectedValueOnce(new Error('offline'));
    await expect(loadLifetimeSaleOffer('a')).rejects.toThrow('offline');
    expect(getLifetimeSaleAvailability('a')).toBe('available');

    expect(await loadLifetimeSaleOffer('b')).toBeNull();
    expect(getLifetimeSaleAvailability('b')).toBe('unknown');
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
    expect(await loadLifetimeSaleOffer('c')).toBeNull();
    expect(mockAll).toHaveBeenCalledTimes(1);
  });

  it('learns nothing when all offerings keep failing to load', async () => {
    mockRegular.mockResolvedValue(lifetime('plan_a', 100));
    mockAll.mockResolvedValue([springSale()]);
    await loadLifetimeSaleOffer('a');
    mockAll.mockResolvedValue(undefined);
    expect(await loadLifetimeSaleOffer('a')).toBeNull();
    expect(getLifetimeSaleAvailability('a')).toBe('available');
  });

  it('drops a late answer for a previous customer or older request', async () => {
    const deferred = () => {
      let resolve!: (value: unknown) => void;
      const promise = new Promise((done) => (resolve = done));
      return { promise, resolve };
    };
    mockAll.mockResolvedValue([springSale()]);

    const old = deferred();
    mockRegular.mockReturnValueOnce(old.promise);
    const oldCustomer = loadLifetimeSaleOffer('d');
    mockRegular.mockResolvedValue(lifetime('plan_a', 100));
    await loadLifetimeSaleOffer('e');
    old.resolve(lifetime('plan_a', 100));
    expect(await oldCustomer).toBeNull();
    expect(getLifetimeSaleAvailability('e')).toBe('available');

    const overlapping = deferred();
    mockRegular.mockReturnValueOnce(overlapping.promise);
    const first = loadLifetimeSaleOffer('f');
    mockRegular.mockResolvedValue(lifetime('plan_a', 100));
    await loadLifetimeSaleOffer('f');
    expect(getLifetimeSaleAvailability('f')).toBe('available');
    overlapping.resolve(lifetime('plan_other', 100));
    expect(await first).toBeNull();
    expect(getLifetimeSaleAvailability('f')).toBe('available');
  });

  it('drops an expired cached sale after midnight and loads the next remote sale', async () => {
    mockRegular.mockResolvedValue(lifetime('plan_a', 100));
    mockAll.mockResolvedValue([springSale(), summerSale()]);
    await loadLifetimeSaleOffer('g');
    expect(getLifetimeSaleSnapshot('g').availability).toBe('available');

    // Past midnight after springSale's lastDay: immediately unavailable without a reload.
    setNow(new Date(2027, 3, 8, 0, 0, 1));
    expect(getLifetimeSaleSnapshot('g')).toEqual({ availability: 'unavailable', offer: null });

    // Next sale window opens remotely for plan_b.
    setNow(new Date(2027, 4, 2, 12));
    mockRegular.mockResolvedValue(lifetime('plan_b', 100));
    const next = await loadLifetimeSaleOffer('g');
    expect(next?.sale.id).toBe('summer_sale');
    expect(next?.percentOff).toBe(30);
    expect(getLifetimeSaleAvailability('g')).toBe('available');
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
