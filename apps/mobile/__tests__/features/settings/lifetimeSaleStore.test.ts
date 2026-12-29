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
const mockSale = jest.fn();
jest.mock('~/services/revenueCat', () => ({
  fetchRevenueCatOfferings: () => mockRegular(),
  fetchRevenueCatOfferingByIdentifier: (id: string) => mockSale(id),
}));

import { LIFETIME_SALES, type LifetimeSale } from '~/features/settings/lib/lifetimeSale';
import {
  getLifetimeSaleAvailability,
  hasLifetimeSaleBeenShown,
  loadLifetimeSaleOffer,
  markLifetimeSaleShown,
  subscribeLifetimeSaleAvailability,
} from '~/features/settings/lifetimeSale';

const [YEAR_END, NEW_YEAR] = LIFETIME_SALES as [LifetimeSale, LifetimeSale];
const setNow = (now: Date) => jest.useFakeTimers({ now, doNotFake: ['nextTick', 'setImmediate'] });
beforeEach(() => setNow(new Date(2026, 11, 30, 12)));
afterAll(() => jest.useRealTimers());

const lifetime = (identifier: string, price: number) => ({
  identifier,
  packages: [
    {
      identifier: '$rc_lifetime',
      packageType: 'LIFETIME',
      price,
      currencyCode: 'MYR',
      localizedPriceString: `RM${price}`,
    },
  ],
});

describe('the sale availability', () => {
  it('is unknown until loaded, then follows what the store sells', async () => {
    const changed = jest.fn();
    const stop = subscribeLifetimeSaleAvailability(changed);
    expect(getLifetimeSaleAvailability('a')).toBe('unknown');

    mockRegular.mockResolvedValue(lifetime('pro', 169.9));
    mockSale.mockResolvedValue(null);
    expect(await loadLifetimeSaleOffer('a')).toBeNull();
    expect(getLifetimeSaleAvailability('a')).toBe('unavailable');

    mockSale.mockResolvedValue(lifetime('pro_sale_lifetime_rm129', 129.9));
    expect((await loadLifetimeSaleOffer('a'))?.regularPriceLabel).toBe('RM169.9');
    expect(getLifetimeSaleAvailability('a')).toBe('available');
    expect(changed).toHaveBeenCalledTimes(2);
    stop();
  });

  it('never carries over to another customer', () => {
    expect(getLifetimeSaleAvailability('b')).toBe('unknown');
  });

  it('learns nothing from a failed load', async () => {
    mockRegular.mockResolvedValue(null);
    expect(await loadLifetimeSaleOffer('a')).toBeNull();
    expect(getLifetimeSaleAvailability('a')).toBe('available');
    mockRegular.mockRejectedValueOnce(new Error('offline'));
    await expect(loadLifetimeSaleOffer('a')).rejects.toThrow('offline');
    expect(getLifetimeSaleAvailability('a')).toBe('available');

    expect(await loadLifetimeSaleOffer('b')).toBeNull();
    expect(getLifetimeSaleAvailability('b')).toBe('unknown');
  });

  it('reads the sale again when only it failed to load', async () => {
    mockRegular.mockResolvedValue(lifetime('pro', 169.9));
    mockSale.mockReset();
    mockSale.mockResolvedValueOnce(undefined);
    mockSale.mockResolvedValue(lifetime('pro_sale_lifetime_rm129', 129.9));
    expect((await loadLifetimeSaleOffer('c'))?.salePackage.price).toBe(129.9);
    expect(getLifetimeSaleAvailability('c')).toBe('available');
    expect(mockSale).toHaveBeenCalledTimes(2);
    // Offline there is nothing to read again.
    mockRegular.mockResolvedValue(null);
    mockSale.mockReset();
    mockSale.mockResolvedValue(undefined);
    expect(await loadLifetimeSaleOffer('c')).toBeNull();
    expect(mockSale).toHaveBeenCalledTimes(1);
  });

  it('learns nothing when the sale keeps failing to load', async () => {
    mockRegular.mockResolvedValue(lifetime('pro', 169.9));
    mockSale.mockResolvedValue(lifetime('pro_sale_lifetime_rm129', 129.9));
    await loadLifetimeSaleOffer('a');
    mockSale.mockResolvedValue(undefined);
    expect(await loadLifetimeSaleOffer('a')).toBeNull();
    expect(getLifetimeSaleAvailability('a')).toBe('available');
  });

  it('drops a late answer for a sale that ended or for the customer before', async () => {
    const answer = () => {
      let resolve!: (value: unknown) => void;
      const promise = new Promise((done) => (resolve = done));
      return { promise, resolve };
    };
    mockSale.mockResolvedValue(lifetime(YEAR_END.offeringIdentifier, 80));
    const old = answer();
    mockRegular.mockReturnValueOnce(old.promise);
    const oldCustomer = loadLifetimeSaleOffer('d');
    mockRegular.mockResolvedValue(lifetime('pro', 100));
    await loadLifetimeSaleOffer('e');
    old.resolve(lifetime('pro', 100));
    await oldCustomer;
    expect(getLifetimeSaleAvailability('e')).toBe('available');

    const late = answer();
    mockRegular.mockReturnValueOnce(late.promise);
    const crossing = loadLifetimeSaleOffer('e');
    setNow(new Date(2027, 0, 12));
    mockRegular.mockResolvedValue(lifetime('pro_v2', 100));
    mockSale.mockResolvedValue(lifetime(NEW_YEAR.offeringIdentifier, 80));
    await loadLifetimeSaleOffer('e');
    late.resolve(lifetime('pro', 100));
    expect(await crossing).toBeNull();
    expect(getLifetimeSaleAvailability('e')).toBe('available');
  });

  it('keeps the newest answer when loads for one customer overlap', async () => {
    mockSale.mockResolvedValue(lifetime(YEAR_END.offeringIdentifier, 80));
    let answerFirst!: (value: unknown) => void;
    mockRegular.mockReturnValueOnce(new Promise((resolve) => (answerFirst = resolve)));
    const first = loadLifetimeSaleOffer('f');
    mockRegular.mockResolvedValue(lifetime('pro', 100));
    await loadLifetimeSaleOffer('f');
    expect(getLifetimeSaleAvailability('f')).toBe('available');
    answerFirst(lifetime('pro_v2', 100));
    expect(await first).toBeNull();
    expect(getLifetimeSaleAvailability('f')).toBe('available');
  });

  it('asks again for the next sale, and sells nothing between two', async () => {
    mockRegular.mockResolvedValue(lifetime('pro', 100));
    mockSale.mockResolvedValue(lifetime(YEAR_END.offeringIdentifier, 80));
    await loadLifetimeSaleOffer('a');
    expect(getLifetimeSaleAvailability('a')).toBe('available');

    setNow(new Date(2027, 0, 8));
    mockSale.mockClear();
    expect(await loadLifetimeSaleOffer('a')).toBeNull();
    expect(mockSale).not.toHaveBeenCalled();

    setNow(new Date(2027, 0, 12));
    expect(getLifetimeSaleAvailability('a')).toBe('unknown');
    mockRegular.mockResolvedValue(lifetime('pro_v2', 100));
    mockSale.mockResolvedValue(lifetime(NEW_YEAR.offeringIdentifier, 80));
    expect((await loadLifetimeSaleOffer('a'))?.sale).toBe(NEW_YEAR);
    expect(mockSale).toHaveBeenCalledWith(NEW_YEAR.offeringIdentifier);
    expect(getLifetimeSaleAvailability('a')).toBe('available');
  });
});

it('remembers that a sale was shown, each on its own', async () => {
  expect(await hasLifetimeSaleBeenShown(YEAR_END)).toBe(false);
  await markLifetimeSaleShown(YEAR_END);
  expect(await hasLifetimeSaleBeenShown(YEAR_END)).toBe(true);
  // The key phones already hold.
  expect(mockStore.has('m2t.lifetimeSale.shown.year_end_2026')).toBe(true);
  expect(await hasLifetimeSaleBeenShown(NEW_YEAR)).toBe(false);
});
