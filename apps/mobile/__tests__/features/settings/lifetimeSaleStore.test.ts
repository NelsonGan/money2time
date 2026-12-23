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

import { isEntryLoggedByMember } from '~/features/places/lib/locationsOffer';
import {
  getLifetimeSaleAvailability,
  hasLifetimeSaleBeenShown,
  hasPendingLifetimeSalePrompt,
  loadLifetimeSaleOffer,
  markLifetimeSaleShown,
  requestLifetimeSalePrompt,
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

  it('keeps a known sale through a failed load, and is unavailable without one', async () => {
    mockRegular.mockResolvedValue(null);
    expect(await loadLifetimeSaleOffer('a')).toBeNull();
    expect(getLifetimeSaleAvailability('a')).toBe('available');
    mockRegular.mockRejectedValueOnce(new Error('offline'));
    await expect(loadLifetimeSaleOffer('a')).rejects.toThrow('offline');
    expect(getLifetimeSaleAvailability('a')).toBe('available');

    expect(await loadLifetimeSaleOffer('b')).toBeNull();
    expect(getLifetimeSaleAvailability('b')).toBe('unavailable');
  });
});

it('remembers that the sale was shown', async () => {
  expect(await hasLifetimeSaleBeenShown()).toBe(false);
  await markLifetimeSaleShown();
  expect(await hasLifetimeSaleBeenShown()).toBe(true);
});

it('asks only after an entry the member logs themselves', () => {
  expect(isEntryLoggedByMember('expense', undefined)).toBe(true);
  expect(isEntryLoggedByMember('income', 'receipt')).toBe(true);
  expect(isEntryLoggedByMember('expense', 'autolog')).toBe(false);
  expect(isEntryLoggedByMember('expense', 'statement_import')).toBe(false);
  expect(isEntryLoggedByMember('transfer', 'manual')).toBe(false);
});

it('forgets a logged entry after a few minutes', () => {
  jest.useFakeTimers();
  requestLifetimeSalePrompt();
  expect(hasPendingLifetimeSalePrompt()).toBe(true);
  jest.setSystemTime(Date.now() + 4 * 60 * 1000);
  expect(hasPendingLifetimeSalePrompt()).toBe(false);
  jest.useRealTimers();
});
