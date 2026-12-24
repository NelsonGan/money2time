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

import {
  getLifetimeSaleAvailability,
  hasLifetimeSaleBeenShown,
  loadLifetimeSaleOffer,
  markLifetimeSaleShown,
  subscribeLifetimeSaleAvailability,
} from '~/features/settings/lifetimeSale';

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
});

it('remembers that the sale was shown', async () => {
  expect(await hasLifetimeSaleBeenShown()).toBe(false);
  await markLifetimeSaleShown();
  expect(await hasLifetimeSaleBeenShown()).toBe(true);
});
