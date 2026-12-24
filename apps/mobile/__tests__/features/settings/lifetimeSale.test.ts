import {
  buildLifetimeSaleOffer,
  fitFontSize,
  isEligibleForLifetimeSale,
  isLifetimeSaleOpen,
  LIFETIME_SALE,
  lifetimeSaleLastDay,
} from '~/features/settings/lib/lifetimeSale';
import type { RevenueCatOffering } from '~/services/revenueCat.shared';

const DURING = new Date(2026, 11, 30, 12);
const neverPurchased = {
  activatedAt: null,
  latestPurchaseDate: null,
  hasRenewingSubscription: false,
};
const member = {
  isPro: false,
  isStatusKnown: true,
  onboardingCompleted: true,
  customerState: neverPurchased,
  firstAppOpen: new Date(2026, 5, 1).toISOString(),
  now: DURING,
};

describe('isLifetimeSaleOpen', () => {
  it('runs from the start of the first day to the end of the last, in local time', () => {
    expect(isLifetimeSaleOpen(new Date(2026, 11, 27, 23, 59, 59))).toBe(false);
    expect(isLifetimeSaleOpen(new Date(2026, 11, 28))).toBe(true);
    expect(isLifetimeSaleOpen(new Date(2027, 0, 3, 23, 59, 59))).toBe(true);
    expect(isLifetimeSaleOpen(new Date(2027, 0, 4))).toBe(false);
  });

  it('shows the last day it is open', () => {
    expect(isLifetimeSaleOpen(lifetimeSaleLastDay())).toBe(true);
  });
});

describe('isEligibleForLifetimeSale', () => {
  it('takes a free member of 60 days or more who never bought anything', () => {
    expect(isEligibleForLifetimeSale(member)).toBe(true);
  });

  it('needs the full 60 days', () => {
    const installed = (days: number) =>
      new Date(DURING.getTime() - days * 24 * 60 * 60 * 1000).toISOString();
    expect(isEligibleForLifetimeSale({ ...member, firstAppOpen: installed(60) })).toBe(true);
    expect(isEligibleForLifetimeSale({ ...member, firstAppOpen: installed(59) })).toBe(false);
  });

  it('leaves out everyone who joined since the price tests started', () => {
    // 4 December 2026, on the last moment of the sale.
    expect(
      isEligibleForLifetimeSale({
        ...member,
        firstAppOpen: '2026-12-04T03:31:00.000Z',
        now: new Date(2027, 0, 3, 23, 59),
      }),
    ).toBe(false);
    // Whatever the minimum age of a later sale.
    expect(new Date(LIFETIME_SALE.installedBefore) <= new Date('2026-12-04T03:31:00.000Z')).toBe(
      true,
    );
  });

  it.each([
    ['Pro', { isPro: true }],
    ['a status not known yet', { isStatusKnown: false }],
    ['an unfinished onboarding', { onboardingCompleted: false }],
    ['a failed status read', { customerState: null }],
    [
      'a past trial or purchase',
      { customerState: { ...neverPurchased, latestPurchaseDate: '2026-10-01T00:00:00Z' } },
    ],
    [
      'a renewing subscription',
      { customerState: { ...neverPurchased, hasRenewingSubscription: true } },
    ],
    ['no install date', { firstAppOpen: null }],
    ['an unreadable install date', { firstAppOpen: 'soon' }],
    ['a day outside the sale', { now: new Date(2027, 0, 4) }],
  ])('refuses %s', (_label, change) => {
    expect(isEligibleForLifetimeSale({ ...member, ...change })).toBe(false);
  });
});

describe('buildLifetimeSaleOffer', () => {
  const offering = (
    identifier: string,
    price: number,
    change: { currencyCode?: string; packageType?: string } = {},
  ): RevenueCatOffering => ({
    identifier,
    packages: [
      {
        identifier: '$rc_lifetime',
        packageType: 'LIFETIME',
        price,
        currencyCode: 'MYR',
        localizedPriceString: `RM${price.toFixed(2)}`,
        localizedPricePerMonthString: null,
        subscriptionPeriod: null,
        freeTrial: null,
        ...change,
      },
    ],
  });
  const sale = offering(LIFETIME_SALE.offeringIdentifier, 129.9);

  it('puts the sale price beside the regular one', () => {
    expect(buildLifetimeSaleOffer(offering('pro', 169.9), sale)).toEqual({
      offeringIdentifier: 'pro_sale_lifetime_rm129',
      salePackage: sale.packages[0],
      regularPriceLabel: 'RM169.90',
      percentOff: 23,
    });
  });

  it.each([
    [100, 80, 20],
    [5, 4, 20],
    [700_000, 560_000, 20],
    [100, 80.01, 19],
  ])('says how much %d down to %d saves, rounded down', (regular, price, percentOff) => {
    const offer = buildLifetimeSaleOffer(
      offering('pro', regular),
      offering(LIFETIME_SALE.offeringIdentifier, price),
    );
    expect(offer?.percentOff).toBe(percentOff);
  });

  it.each([
    ['a customer in a price test', offering('pro_v2', 299.9), sale],
    ['no regular prices', null, sale],
    ['no sale product in the store', offering('pro', 169.9), null],
    ['a sale without Lifetime', offering('pro', 169.9), { ...sale, packages: [] }],
    ['another currency', offering('pro', 169.9, { currencyCode: 'USD' }), sale],
    ['a sale that saves nothing', offering('pro', 129.9), sale],
    ['a saving under 1%', offering('pro', 130), sale],
  ])('offers nothing for %s', (_label, regular, saleOffering) => {
    expect(buildLifetimeSaleOffer(regular, saleOffering)).toBeNull();
  });
});

describe('fitFontSize', () => {
  // The paper's inner width on a 402 pt iPhone, and on a 360 pt Android.
  it.each([292, 250])('keeps prices on one line in %i pt', (width) => {
    expect(fitFontSize('RM129.90', width, 44)).toBe(44);
    expect(fitFontSize('$41.99', width, 44)).toBe(44);
    for (const label of ['Rp 759,000.00', 'IDR 759,000.00', 'TZS 114,900.00']) {
      const size = fitFontSize(label, width, 44);
      expect(size).toBeLessThan(44);
      expect(size).toBeGreaterThanOrEqual(26);
    }
  });

  it('shrinks a long headline only where it needs to', () => {
    expect(fitFontSize('Year-End Sale', 250, 25)).toBe(25);
    expect(fitFontSize('Sale zum Jahresende', 250, 25)).toBeLessThan(25);
    expect(fitFontSize('Sale zum Jahresende', 250, 25)).toBeGreaterThanOrEqual(18);
  });

  it('is full size until the paper is measured', () => {
    expect(fitFontSize('Rp 759,000.00', 0, 44)).toBe(44);
  });
});
