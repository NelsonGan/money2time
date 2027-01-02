import {
  buildLifetimeSaleOffer,
  canReceiveLifetimeSale,
  isEligibleForLifetimeSale,
  isLifetimeSaleOpen,
  LIFETIME_SALE_METADATA_KEY,
  type LifetimeSale,
  lifetimeSaleLastDay,
  nextLifetimeSaleBoundaryAt,
  parseIsoTimestamp,
  parseLifetimeSaleMetadata,
  parseSaleDay,
  resolveActiveLifetimeSaleOffer,
  resolveLifetimeSaleTitle,
} from '~/features/settings/lib/lifetimeSale';
import {
  DEV_MOCK_OFFERING,
  hasRedundantSubscription,
  type RevenueCatCustomerState,
  type RevenueCatOffering,
} from '~/services/revenueCat.shared';

const SPRING_SALE: LifetimeSale = {
  id: 'spring_sale',
  offeringIdentifier: 'sale_spring',
  regularOfferingIdentifiers: ['plan_a'],
  title: { en: 'Spring Sale', zh: '春季特惠', 'zh-Hant': '春季特惠' },
  firstDay: { year: 2027, month: 4, day: 1 },
  lastDay: { year: 2027, month: 4, day: 7 },
  installed: { before: '2027-03-01T00:00:00.000Z', minimumDaysAgo: 60 },
};

const OPEN_SALE: LifetimeSale = {
  id: 'open_sale',
  offeringIdentifier: 'sale_open',
  regularOfferingIdentifiers: null,
  title: 'Flash Sale',
  firstDay: { year: 2027, month: 5, day: 10 },
  lastDay: { year: 2027, month: 5, day: 15 },
};

const DURING_SPRING = new Date(2027, 3, 4, 12);
const DURING_OPEN = new Date(2027, 4, 12, 12);

const neverPurchased: RevenueCatCustomerState = {
  activatedAt: null,
  activeProductIdentifier: null,
  expirationDate: null,
  periodType: null,
  latestPurchaseDate: null,
  hasRenewingSubscription: false,
};
const subscriber: RevenueCatCustomerState = {
  activatedAt: '2027-01-01T00:00:00Z',
  activeProductIdentifier: 'annual',
  expirationDate: '2099-01-01T00:00:00Z',
  latestPurchaseDate: '2027-01-01T00:00:00Z',
  hasRenewingSubscription: true,
  periodType: 'normal',
};
const lapsed: RevenueCatCustomerState = {
  ...subscriber,
  activeProductIdentifier: null,
  expirationDate: '2027-01-02T00:00:00Z',
  hasRenewingSubscription: false,
  periodType: null,
};
const member = {
  isPro: false,
  isStatusKnown: true,
  onboardingCompleted: true,
  customerState: neverPurchased,
  firstAppOpen: new Date(2026, 10, 1).toISOString(),
  now: DURING_SPRING,
};

const offering = (
  identifier: string,
  price: number,
  options: {
    currencyCode?: string;
    packageType?: string;
    metadata?: Record<string, unknown>;
  } = {},
): RevenueCatOffering => ({
  identifier,
  ...(options.metadata ? { metadata: options.metadata } : {}),
  packages: [
    {
      identifier: '$rc_lifetime',
      packageType: options.packageType ?? 'LIFETIME',
      price,
      currencyCode: options.currencyCode ?? 'USD',
      localizedPriceString: `$${price.toFixed(2)}`,
      localizedPricePerMonthString: null,
      subscriptionPeriod: null,
      freeTrial: null,
    },
  ],
});

describe('parseSaleDay', () => {
  it('parses valid YYYY-MM-DD dates and rejects invalid calendar dates', () => {
    expect(parseSaleDay('2027-04-01')).toEqual({ year: 2027, month: 4, day: 1 });
    expect(parseSaleDay('2028-02-29')).toEqual({ year: 2028, month: 2, day: 29 });
    expect(parseSaleDay('2027-02-29')).toBeNull();
    expect(parseSaleDay('2027-04-31')).toBeNull();
    expect(parseSaleDay('2027-13-01')).toBeNull();
    expect(parseSaleDay('2027/04/01')).toBeNull();
    expect(parseSaleDay(20270401)).toBeNull();
  });
});

describe('parseIsoTimestamp', () => {
  it('accepts full ISO timestamps with timezone and rejects incomplete or impossible dates', () => {
    expect(parseIsoTimestamp('2027-03-01T00:00:00.000Z')).toBe('2027-03-01T00:00:00.000Z');
    expect(parseIsoTimestamp('2027-03-01T08:30:15+08:00')).toBe('2027-03-01T08:30:15+08:00');
    expect(parseIsoTimestamp('2027-02-30T00:00:00.000Z')).toBeNull();
    expect(parseIsoTimestamp('2027-03')).toBeNull();
    expect(parseIsoTimestamp('2027-03-01')).toBeNull();
    expect(parseIsoTimestamp('2027-03-01T24:00:00Z')).toBeNull();
    expect(parseIsoTimestamp('2027-03-01T00:00:00+25:00')).toBeNull();
    expect(parseIsoTimestamp(null)).toBeNull();
  });
});

describe('parseLifetimeSaleMetadata', () => {
  it('parses a full remote sale config', () => {
    const parsed = parseLifetimeSaleMetadata('sale_spring', {
      [LIFETIME_SALE_METADATA_KEY]: {
        id: 'spring_sale',
        firstDay: '2027-04-01',
        lastDay: '2027-04-07',
        regularOfferings: ['plan_a', 'plan_b'],
        title: { en: 'Spring Sale', zh: '春季特惠' },
        installedBefore: '2027-03-01T00:00:00.000Z',
        minimumDaysAgo: 30,
      },
    });
    expect(parsed).toEqual({
      id: 'spring_sale',
      offeringIdentifier: 'sale_spring',
      regularOfferingIdentifiers: ['plan_a', 'plan_b'],
      title: { en: 'Spring Sale', zh: '春季特惠' },
      firstDay: { year: 2027, month: 4, day: 1 },
      lastDay: { year: 2027, month: 4, day: 7 },
      installed: { before: '2027-03-01T00:00:00.000Z', minimumDaysAgo: 30 },
    });
  });

  it('accepts a minimal remote sale with optional targeting and title omitted', () => {
    const parsed = parseLifetimeSaleMetadata('sale_flash', {
      [LIFETIME_SALE_METADATA_KEY]: {
        id: 'flash_1',
        firstDay: '2027-05-10',
        lastDay: '2027-05-10',
      },
    });
    expect(parsed).toEqual({
      id: 'flash_1',
      offeringIdentifier: 'sale_flash',
      regularOfferingIdentifiers: null,
      title: null,
      firstDay: { year: 2027, month: 5, day: 10 },
      lastDay: { year: 2027, month: 5, day: 10 },
    });
  });

  it.each([
    ['no metadata', undefined],
    ['missing lifetime_sale key', { other: true }],
    [
      'blank id',
      { [LIFETIME_SALE_METADATA_KEY]: { id: '  ', firstDay: '2027-04-01', lastDay: '2027-04-07' } },
    ],
    [
      'reversed dates',
      { [LIFETIME_SALE_METADATA_KEY]: { id: 's', firstDay: '2027-04-08', lastDay: '2027-04-07' } },
    ],
    [
      'impossible date',
      { [LIFETIME_SALE_METADATA_KEY]: { id: 's', firstDay: '2027-02-30', lastDay: '2027-03-02' } },
    ],
    [
      'explicit null regularOfferings',
      {
        [LIFETIME_SALE_METADATA_KEY]: {
          id: 's',
          firstDay: '2027-04-01',
          lastDay: '2027-04-07',
          regularOfferings: null,
        },
      },
    ],
    [
      'explicit null installedBefore',
      {
        [LIFETIME_SALE_METADATA_KEY]: {
          id: 's',
          firstDay: '2027-04-01',
          lastDay: '2027-04-07',
          installedBefore: null,
        },
      },
    ],
    [
      'incomplete installedBefore',
      {
        [LIFETIME_SALE_METADATA_KEY]: {
          id: 's',
          firstDay: '2027-04-01',
          lastDay: '2027-04-07',
          installedBefore: '2027-03',
        },
      },
    ],
    [
      'impossible date installedBefore',
      {
        [LIFETIME_SALE_METADATA_KEY]: {
          id: 's',
          firstDay: '2027-04-01',
          lastDay: '2027-04-07',
          installedBefore: '2027-02-30T00:00:00.000Z',
        },
      },
    ],
    [
      'explicit null minimumDaysAgo',
      {
        [LIFETIME_SALE_METADATA_KEY]: {
          id: 's',
          firstDay: '2027-04-01',
          lastDay: '2027-04-07',
          minimumDaysAgo: null,
        },
      },
    ],
    [
      'non-array regularOfferings',
      {
        [LIFETIME_SALE_METADATA_KEY]: {
          id: 's',
          firstDay: '2027-04-01',
          lastDay: '2027-04-07',
          regularOfferings: 'plan_a',
        },
      },
    ],
    [
      'bad regularOfferings item',
      {
        [LIFETIME_SALE_METADATA_KEY]: {
          id: 's',
          firstDay: '2027-04-01',
          lastDay: '2027-04-07',
          regularOfferings: ['plan_a', ''],
        },
      },
    ],
    [
      'invalid installedBefore',
      {
        [LIFETIME_SALE_METADATA_KEY]: {
          id: 's',
          firstDay: '2027-04-01',
          lastDay: '2027-04-07',
          installedBefore: 'not-a-date',
        },
      },
    ],
    [
      'negative minimumDaysAgo',
      {
        [LIFETIME_SALE_METADATA_KEY]: {
          id: 's',
          firstDay: '2027-04-01',
          lastDay: '2027-04-07',
          minimumDaysAgo: -1,
        },
      },
    ],
    [
      'string minimumDaysAgo',
      {
        [LIFETIME_SALE_METADATA_KEY]: {
          id: 's',
          firstDay: '2027-04-01',
          lastDay: '2027-04-07',
          minimumDaysAgo: '30',
        },
      },
    ],
  ])('fails closed for %s', (_label, metadata) => {
    expect(parseLifetimeSaleMetadata('sale_x', metadata)).toBeNull();
  });
});

describe('resolveLifetimeSaleTitle', () => {
  it('resolves exact locale, base language, English, and fallback', () => {
    expect(resolveLifetimeSaleTitle(SPRING_SALE, 'zh-Hant', 'Special Offer')).toBe('春季特惠');
    expect(resolveLifetimeSaleTitle(SPRING_SALE, 'zh_CN', 'Special Offer')).toBe('春季特惠');
    expect(resolveLifetimeSaleTitle(SPRING_SALE, 'en-GB', 'Special Offer')).toBe('Spring Sale');
    expect(resolveLifetimeSaleTitle(SPRING_SALE, 'ja', 'Special Offer')).toBe('Spring Sale');
    expect(resolveLifetimeSaleTitle(OPEN_SALE, 'ms', 'Special Offer')).toBe('Flash Sale');
    expect(resolveLifetimeSaleTitle({ ...OPEN_SALE, title: null }, 'ms', 'Tawaran Istimewa')).toBe(
      'Tawaran Istimewa',
    );
    expect(
      resolveLifetimeSaleTitle({ ...OPEN_SALE, title: { ms: 'Jualan' } }, 'ja', '特別オファー'),
    ).toBe('特別オファー');
  });
});

describe('isLifetimeSaleOpen', () => {
  it('runs from firstDay 00:00 through the end of lastDay in local time', () => {
    const start = new Date(2027, 3, 1);
    const end = new Date(2027, 3, 8);
    expect(isLifetimeSaleOpen(SPRING_SALE, new Date(start.getTime() - 1))).toBe(false);
    expect(isLifetimeSaleOpen(SPRING_SALE, start)).toBe(true);
    expect(isLifetimeSaleOpen(SPRING_SALE, lifetimeSaleLastDay(SPRING_SALE))).toBe(true);
    expect(isLifetimeSaleOpen(SPRING_SALE, new Date(end.getTime() - 1))).toBe(true);
    expect(isLifetimeSaleOpen(SPRING_SALE, end)).toBe(false);
  });
});

describe('canReceiveLifetimeSale & isEligibleForLifetimeSale', () => {
  it('takes a free member of 60 days or more who never bought anything', () => {
    expect(canReceiveLifetimeSale(member)).toBe(true);
    expect(isEligibleForLifetimeSale(SPRING_SALE, member)).toBe(true);
  });

  it.each([
    ['a free trial', true, { ...subscriber, periodType: 'trial' as const }],
    ['a monthly plan', true, { ...subscriber, activeProductIdentifier: 'monthly' }],
    ['an annual plan', true, subscriber],
    ['a cancelled plan still running', true, { ...subscriber, hasRenewingSubscription: false }],
    ['a trial or plan that ended', false, lapsed],
  ])('keeps it for %s', (_label, isPro, customerState) => {
    expect(isEligibleForLifetimeSale(SPRING_SALE, { ...member, isPro, customerState })).toBe(true);
  });

  it('enforces minimumDaysAgo and installedBefore when present', () => {
    const installed = (days: number) =>
      new Date(DURING_SPRING.getTime() - days * 24 * 60 * 60 * 1000).toISOString();
    expect(isEligibleForLifetimeSale(SPRING_SALE, { ...member, firstAppOpen: installed(60) })).toBe(
      true,
    );
    expect(isEligibleForLifetimeSale(SPRING_SALE, { ...member, firstAppOpen: installed(59) })).toBe(
      false,
    );
    expect(
      isEligibleForLifetimeSale(SPRING_SALE, {
        ...member,
        firstAppOpen: '2027-03-01T00:00:00.000Z',
        now: new Date(2027, 3, 7, 23, 59),
      }),
    ).toBe(false);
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
    ['a day outside the sale', { now: new Date(2027, 3, 8) }],
  ])('refuses %s', (_label, change) => {
    expect(isEligibleForLifetimeSale(SPRING_SALE, { ...member, ...change })).toBe(false);
  });

  it('keeps the sale available when a member starts or cancels a free trial, and flags redundant trial renewal after Lifetime', () => {
    const activeTrial: RevenueCatCustomerState = {
      ...subscriber,
      activeProductIdentifier: 'annual',
      periodType: 'trial',
      hasRenewingSubscription: true,
    };
    const cancelledTrial: RevenueCatCustomerState = {
      ...activeTrial,
      hasRenewingSubscription: false,
    };
    expect(
      isEligibleForLifetimeSale(OPEN_SALE, {
        ...member,
        now: DURING_OPEN,
        isPro: true,
        customerState: activeTrial,
      }),
    ).toBe(true);
    expect(
      isEligibleForLifetimeSale(OPEN_SALE, {
        ...member,
        now: DURING_OPEN,
        isPro: true,
        customerState: cancelledTrial,
      }),
    ).toBe(true);

    // After buying Lifetime during an active trial, they are no longer eligible
    // for another sale and are flagged to cancel their still-renewing trial.
    const lifetimeWithRenewingTrial: RevenueCatCustomerState = {
      ...activeTrial,
      activeProductIdentifier: 'lifetime',
      expirationDate: null,
      hasRenewingSubscription: true,
    };
    expect(
      canReceiveLifetimeSale({ ...member, isPro: true, customerState: lifetimeWithRenewingTrial }),
    ).toBe(false);
    expect(hasRedundantSubscription(lifetimeWithRenewingTrial)).toBe(true);

    // Once the trial is cancelled, the redundant-subscription warning clears.
    const lifetimeAfterTrialCancelled: RevenueCatCustomerState = {
      ...lifetimeWithRenewingTrial,
      hasRenewingSubscription: false,
    };
    expect(hasRedundantSubscription(lifetimeAfterTrialCancelled)).toBe(false);
  });

  it('takes any install date when the remote sale sets no install gate', () => {
    expect(isEligibleForLifetimeSale(OPEN_SALE, { ...member, now: DURING_OPEN })).toBe(true);
    expect(
      isEligibleForLifetimeSale(OPEN_SALE, { ...member, now: DURING_OPEN, firstAppOpen: null }),
    ).toBe(true);
  });
});

describe('buildLifetimeSaleOffer', () => {
  const saleOffering = offering(SPRING_SALE.offeringIdentifier, 75);

  it('calculates the discount on the fly next to the regular price', () => {
    expect(buildLifetimeSaleOffer(SPRING_SALE, offering('plan_a', 100), saleOffering)).toEqual({
      sale: SPRING_SALE,
      offeringIdentifier: 'sale_spring',
      regularOfferingIdentifier: 'plan_a',
      salePackage: saleOffering.packages[0],
      regularPriceLabel: '$100.00',
      percentOff: 25,
    });
  });

  it.each([
    [100, 80, 20],
    [5, 4, 20],
    [700_000, 560_000, 20],
    [100, 80.01, 19],
  ])('says how much %d down to %d saves, rounded down', (regular, price, percentOff) => {
    const offer = buildLifetimeSaleOffer(
      OPEN_SALE,
      offering('plan_a', regular),
      offering(OPEN_SALE.offeringIdentifier, price),
    );
    expect(offer?.percentOff).toBe(percentOff);
  });

  it.each([
    ['an untargeted regular offering', offering('plan_b', 100), saleOffering],
    ['the same offering as regular', offering('sale_spring', 100), saleOffering],
    ['no regular prices', null, saleOffering],
    ['no sale product in the store', offering('plan_a', 100), null],
    ['a sale without Lifetime', offering('plan_a', 100), { ...saleOffering, packages: [] }],
    ['another currency', offering('plan_a', 100, { currencyCode: 'EUR' }), saleOffering],
    ['a sale that saves nothing', offering('plan_a', 75), saleOffering],
    ['a saving under 1%', offering('plan_a', 75.5), saleOffering],
  ])('offers nothing for %s', (_label, regular, candidate) => {
    expect(buildLifetimeSaleOffer(SPRING_SALE, regular, candidate)).toBeNull();
  });

  it('treats empty regularOfferingIdentifiers as matching no one (even dev mock), and null as matching everyone', () => {
    const emptyTarget: LifetimeSale = { ...OPEN_SALE, regularOfferingIdentifiers: [] };
    expect(
      buildLifetimeSaleOffer(emptyTarget, offering('plan_a', 100), offering('sale_open', 80)),
    ).toBeNull();
    expect(
      buildLifetimeSaleOffer(emptyTarget, DEV_MOCK_OFFERING, offering('sale_open', 30)),
    ).toBeNull();
    expect(
      buildLifetimeSaleOffer(SPRING_SALE, DEV_MOCK_OFFERING, offering('sale_spring', 30)),
    ).toBeNull();
    expect(
      buildLifetimeSaleOffer(OPEN_SALE, offering('plan_any', 100), offering('sale_open', 80)),
    ).toMatchObject({ percentOff: 20, regularOfferingIdentifier: 'plan_any' });
  });
});

describe('resolveActiveLifetimeSaleOffer', () => {
  it('picks the matching remote sale for the member and calculates savings on the fly', () => {
    const allOfferings = [
      offering('plan_a', 100),
      offering('sale_a', 70, {
        metadata: {
          [LIFETIME_SALE_METADATA_KEY]: {
            id: 'cohort_a',
            firstDay: '2027-04-01',
            lastDay: '2027-04-07',
            regularOfferings: ['plan_a'],
            title: 'Cohort A Sale',
          },
        },
      }),
      offering('sale_b', 60, {
        metadata: {
          [LIFETIME_SALE_METADATA_KEY]: {
            id: 'cohort_b',
            firstDay: '2027-04-01',
            lastDay: '2027-04-07',
            regularOfferings: ['plan_b'],
            title: 'Cohort B Sale',
          },
        },
      }),
    ];

    expect(
      resolveActiveLifetimeSaleOffer(allOfferings, offering('plan_a', 100), null, DURING_SPRING),
    ).toMatchObject({ offeringIdentifier: 'sale_a', percentOff: 30 });
    expect(
      resolveActiveLifetimeSaleOffer(allOfferings, offering('plan_b', 120), null, DURING_SPRING),
    ).toMatchObject({ offeringIdentifier: 'sale_b', percentOff: 50 });
  });

  it('picks the best discount deterministically when multiple sales match one user', () => {
    const allOfferings = [
      offering('sale_small', 80, {
        metadata: {
          [LIFETIME_SALE_METADATA_KEY]: {
            id: 'small',
            firstDay: '2027-04-01',
            lastDay: '2027-04-07',
          },
        },
      }),
      offering('sale_big', 70, {
        metadata: {
          [LIFETIME_SALE_METADATA_KEY]: {
            id: 'big',
            firstDay: '2027-04-01',
            lastDay: '2027-04-10',
          },
        },
      }),
      offering('sale_big_sooner', 70, {
        metadata: {
          [LIFETIME_SALE_METADATA_KEY]: {
            id: 'big_sooner',
            firstDay: '2027-04-01',
            lastDay: '2027-04-05',
          },
        },
      }),
    ];

    expect(
      resolveActiveLifetimeSaleOffer(allOfferings, offering('plan_a', 100), null, DURING_SPRING),
    ).toMatchObject({
      offeringIdentifier: 'sale_big_sooner',
      percentOff: 30,
      sale: expect.objectContaining({ id: 'big_sooner' }),
    });
  });

  it('ignores expired, upcoming, or malformed remote sales', () => {
    const allOfferings = [
      offering('sale_past', 70, {
        metadata: {
          [LIFETIME_SALE_METADATA_KEY]: {
            id: 'past',
            firstDay: '2027-03-01',
            lastDay: '2027-03-10',
          },
        },
      }),
      offering('sale_future', 70, {
        metadata: {
          [LIFETIME_SALE_METADATA_KEY]: {
            id: 'future',
            firstDay: '2027-05-01',
            lastDay: '2027-05-10',
          },
        },
      }),
      offering('sale_broken', 70, {
        metadata: { [LIFETIME_SALE_METADATA_KEY]: { id: 'broken', firstDay: 'nope' } },
      }),
    ];

    expect(
      resolveActiveLifetimeSaleOffer(allOfferings, offering('plan_a', 100), null, DURING_SPRING),
    ).toBeNull();
  });

  it('finds the earliest open or close boundary across remote sales', () => {
    const allOfferings = [
      offering('sale_a', 80, {
        metadata: {
          [LIFETIME_SALE_METADATA_KEY]: {
            id: 'a',
            firstDay: '2027-04-01',
            lastDay: '2027-04-05',
          },
        },
      }),
      offering('sale_b', 70, {
        metadata: {
          [LIFETIME_SALE_METADATA_KEY]: {
            id: 'b',
            firstDay: '2027-04-03',
            lastDay: '2027-04-08',
          },
        },
      }),
    ];
    expect(nextLifetimeSaleBoundaryAt(allOfferings, new Date(2027, 3, 2, 12))).toBe(
      new Date(2027, 3, 3).getTime(),
    );
    expect(nextLifetimeSaleBoundaryAt(allOfferings, new Date(2027, 3, 4, 12))).toBe(
      new Date(2027, 3, 6).getTime(),
    );
    expect(nextLifetimeSaleBoundaryAt(allOfferings, new Date(2027, 3, 9, 12))).toBeNull();
  });
});
