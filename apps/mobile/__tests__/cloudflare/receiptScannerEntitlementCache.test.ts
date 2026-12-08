// The receipt scanner caches each install's Pro answer in D1. That table is
// only a cache: when D1 drops a query ("D1_ERROR: Network connection lost."),
// the Pro check must still answer from RevenueCat instead of throwing, which
// made the whole /scan request fail with Cloudflare's 500 page.
const { getEntitlement } = require('../../../cloudflare/workers/receipt-scanner/src/revenuecat');

const D1_DOWN = new Error('D1_ERROR: Network connection lost.');

function failingD1(fail: { read: boolean; write: boolean }) {
  return {
    prepare: (sql: string) => ({
      bind: () => ({
        first: async () => {
          if (fail.read) throw D1_DOWN;
          return null;
        },
        run: async () => {
          if (fail.write && /INSERT INTO entitlement_cache/.test(sql)) throw D1_DOWN;
          return { meta: { changes: 1 } };
        },
      }),
    }),
  };
}

function revenueCat(pro: boolean) {
  const expires = new Date(Date.now() + 86_400_000).toISOString();
  return jest.fn(async () =>
    Response.json({
      subscriber: { entitlements: pro ? { pro: { expires_date: expires } } : {} },
    }),
  );
}

describe('getEntitlement when D1 fails', () => {
  const previousFetch = global.fetch;
  let errors: jest.SpyInstance;

  beforeEach(() => {
    errors = jest.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    global.fetch = previousFetch;
    errors.mockRestore();
  });

  const env = (fail: { read: boolean; write: boolean }) =>
    ({
      MONEY2TIME_D1_RECEIPT_SCANNER: failingD1(fail),
      REVENUECAT_SECRET_KEY: 'test',
      ENTITLEMENT_ID: 'pro',
    }) as never;

  it('answers from RevenueCat when the cache read fails', async () => {
    global.fetch = revenueCat(true) as never;
    await expect(getEntitlement('m2t_test', env({ read: true, write: true }))).resolves.toEqual({
      isPro: true,
      source: 'store',
    });
    expect(global.fetch).toHaveBeenCalledTimes(1);
    expect(errors).toHaveBeenCalledWith(expect.stringContaining('entitlement_cache_failed'));
  });

  it('still answers when only the cache write fails', async () => {
    global.fetch = revenueCat(false) as never;
    await expect(getEntitlement('m2t_test', env({ read: false, write: true }))).resolves.toEqual({
      isPro: false,
      source: 'none',
    });
    expect(errors).toHaveBeenCalledWith(expect.stringContaining('entitlement_cache_failed'));
  });
});
