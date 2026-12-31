import {
  buildLifetimeSaleOffer,
  getOpenLifetimeSale,
  isEligibleForLifetimeSale,
  isLifetimeSaleOpen,
  LIFETIME_SALES,
  type LifetimeSale,
  lifetimeSaleLastDay,
} from '~/features/settings/lib/lifetimeSale';
import type { RevenueCatCustomerState, RevenueCatOffering } from '~/services/revenueCat.shared';

const [YEAR_END, NEW_YEAR] = LIFETIME_SALES as [LifetimeSale, LifetimeSale];
const DURING = new Date(2026, 11, 30, 12);
const DURING_NEW_YEAR = new Date(2027, 0, 15, 12);
const neverPurchased: RevenueCatCustomerState = {
  activatedAt: null,
  activeProductIdentifier: null,
  expirationDate: null,
  periodType: null,
  latestPurchaseDate: null,
  hasRenewingSubscription: false,
};
const subscriber: RevenueCatCustomerState = {
  activatedAt: '2026-12-28T00:00:00Z',
  activeProductIdentifier: 'annual',
  expirationDate: '2099-01-01T00:00:00Z',
  latestPurchaseDate: '2026-12-28T00:00:00Z',
  hasRenewingSubscription: true,
  periodType: 'normal',
};
const lapsed: RevenueCatCustomerState = {
  ...subscriber,
  activeProductIdentifier: null,
  expirationDate: '2026-12-29T00:00:00Z',
  hasRenewingSubscription: false,
  periodType: null,
};
const member = {
  isPro: false,
  isStatusKnown: true,
  onboardingCompleted: true,
  customerState: neverPurchased,
  firstAppOpen: new Date(2026, 5, 1).toISOString(),
  now: DURING,
};

describe('getOpenLifetimeSale', () => {
  it.each([
    ['the year-end sale', YEAR_END, new Date(2026, 11, 28), new Date(2027, 0, 4)],
    ['the New Year sale', NEW_YEAR, new Date(2027, 0, 12), new Date(2027, 0, 19)],
  ])('runs %s from its first day to the end of its last, in local time', (_label, sale, a, b) => {
    expect(getOpenLifetimeSale(new Date(a.getTime() - 1))).toBeNull();
    expect(getOpenLifetimeSale(a)).toBe(sale);
    expect(getOpenLifetimeSale(new Date(b.getTime() - 1))).toBe(sale);
    expect(getOpenLifetimeSale(b)).toBeNull();
  });

  it.each(LIFETIME_SALES)('shows the last day $id is open', (sale) => {
    expect(isLifetimeSaleOpen(sale, lifetimeSaleLastDay(sale))).toBe(true);
  });

  it('never has two sales on one day, or two under one id', () => {
    for (const sale of LIFETIME_SALES) {
      const { year, month, day } = sale.firstDay;
      const days = [new Date(year, month - 1, day), lifetimeSaleLastDay(sale)];
      expect(days[0]! <= days[1]!).toBe(true);
      for (const now of days) {
        expect(LIFETIME_SALES.filter((other) => isLifetimeSaleOpen(other, now))).toEqual([sale]);
      }
    }
    expect(new Set(LIFETIME_SALES.map(({ id }) => id)).size).toBe(LIFETIME_SALES.length);
  });
});

describe('isEligibleForLifetimeSale', () => {
  it('takes a free member of 60 days or more who never bought anything', () => {
    expect(isEligibleForLifetimeSale(member)).toBe(true);
  });

  it.each([
    ['a free trial', true, { ...subscriber, periodType: 'trial' as const }],
    ['a monthly plan', true, { ...subscriber, activeProductIdentifier: 'monthly' }],
    ['an annual plan', true, subscriber],
    ['a cancelled plan still running', true, { ...subscriber, hasRenewingSubscription: false }],
    ['a trial or plan that ended', false, lapsed],
  ])('keeps it for %s', (_label, isPro, customerState) => {
    expect(isEligibleForLifetimeSale({ ...member, isPro, customerState })).toBe(true);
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
    expect(new Date(YEAR_END.installed!.before) <= new Date('2026-12-04T03:31:00.000Z')).toBe(true);
  });

  it.each([
    ['Pro through the account', { isPro: true }],
    ['Pro through the account after a plan ended', { isPro: true, customerState: lapsed }],
    ['a Lifetime owner', { isPro: true, customerState: { ...subscriber, expirationDate: null } }],
    ['a refunded Lifetime', { customerState: { ...lapsed, expirationDate: null } }],
    ['a status not known yet', { isStatusKnown: false }],
    ['an unfinished onboarding', { onboardingCompleted: false }],
    ['a failed status read', { customerState: null }],
    [
      'a renewing subscription without Pro',
      { customerState: { ...neverPurchased, hasRenewingSubscription: true } },
    ],
    ['no install date', { firstAppOpen: null }],
    ['an unreadable install date', { firstAppOpen: 'soon' }],
    ['a day outside the sale', { now: new Date(2027, 0, 4) }],
  ])('refuses %s', (_label, change) => {
    expect(isEligibleForLifetimeSale({ ...member, ...change })).toBe(false);
  });

  it('takes any install date for a sale that asks for none', () => {
    const now = DURING_NEW_YEAR;
    expect(isEligibleForLifetimeSale({ ...member, now })).toBe(true);
    expect(isEligibleForLifetimeSale({ ...member, now, firstAppOpen: null })).toBe(true);
    const owner = { ...subscriber, expirationDate: null };
    expect(isEligibleForLifetimeSale({ ...member, now, isPro: true, customerState: owner })).toBe(
      false,
    );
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
  const sale = offering(YEAR_END.offeringIdentifier, 129.9);

  it('puts the sale price beside the regular one', () => {
    expect(buildLifetimeSaleOffer(YEAR_END, offering('pro', 169.9), sale)).toEqual({
      sale: YEAR_END,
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
      YEAR_END,
      offering('pro', regular),
      offering(YEAR_END.offeringIdentifier, price),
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
    expect(buildLifetimeSaleOffer(YEAR_END, regular, saleOffering)).toBeNull();
  });

  it('sells each sale only against its own regular prices', () => {
    const newYear = offering(NEW_YEAR.offeringIdentifier, 80);
    const build = (identifier: string) =>
      buildLifetimeSaleOffer(NEW_YEAR, offering(identifier, 100), newYear);
    // Written out: another offering would sell another product.
    expect(newYear.identifier).toBe('pro_sale_lifetime_v1');
    expect(build('pro_v2')).toMatchObject({ sale: NEW_YEAR, percentOff: 20 });
    expect(build('pro_v3')).toMatchObject({ sale: NEW_YEAR, percentOff: 20 });
    expect(build('pro')).toBeNull();
  });
});
