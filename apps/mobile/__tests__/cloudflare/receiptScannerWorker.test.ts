const worker = require('../../../cloudflare/workers/receipt-scanner/src/index').default;
const { getEntitlement } = require('../../../cloudflare/workers/receipt-scanner/src/revenuecat');
const {
  checkQuota,
  takeAddressAttempt,
} = require('../../../cloudflare/workers/receipt-scanner/src/ratelimit');

const USER = 'm2t_00000000-0000-4000-8000-000000000001';

jest.mock('../../../cloudflare/workers/receipt-scanner/src/revenuecat', () => ({
  getEntitlement: jest.fn(),
}));
jest.mock('../../../cloudflare/workers/receipt-scanner/src/ratelimit', () => ({
  takeAddressAttempt: jest.fn(async () => true),
  checkQuota: jest.fn(),
  consumeQuota: jest.fn(),
}));
it('rejects the retired notification mode without AI, entitlement calls or scan usage', async () => {
  const fetchMock = jest.fn();
  const previous = global.fetch;
  global.fetch = fetchMock;
  const warn = jest.spyOn(console, 'error').mockImplementation(() => undefined);
  try {
    const response = await worker.fetch(
      new Request('https://scanner.test/scan', {
        method: 'POST',
        body: JSON.stringify({
          appUserId: 'm2t_00000000-0000-4000-8000-000000000001',
          mode: 'notification',
          text: 'RM0.20 sent to ALEX TAN',
          currency: 'MYR',
          categories: [],
        }),
      }),
      {} as never,
      { waitUntil: jest.fn() } as never,
    );
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: 'notification_scanning_removed' });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(getEntitlement).not.toHaveBeenCalled();
    expect(checkQuota).not.toHaveBeenCalled();
  } finally {
    global.fetch = previous;
    warn.mockRestore();
  }
});

// App builds from before the Assistant's removal still call its routes; they
// must read "unavailable" (5xx), not a failed question (404), and spend nothing.
it.each(['/assistant', '/assistant/credits', '/assistant/cancel'])(
  'answers the retired %s route with 503 unavailable',
  async (path) => {
    const fetchMock = jest.fn();
    const previous = global.fetch;
    global.fetch = fetchMock;
    try {
      const response = await worker.fetch(
        new Request(`https://scanner.test${path}`, { method: 'POST', body: '{}' }),
        {} as never,
        { waitUntil: jest.fn() } as never,
      );
      expect(response.status).toBe(503);
      expect(await response.json()).toEqual({ error: 'unavailable' });
      expect(fetchMock).not.toHaveBeenCalled();
      expect(getEntitlement).not.toHaveBeenCalled();
    } finally {
      global.fetch = previous;
    }
  },
);

describe('per-IP limits', () => {
  const ctx = { waitUntil: jest.fn() } as never;
  const blocked = { limit: jest.fn(async () => ({ success: false })) };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('refuses a scan from an address over its limit before any AI or quota work', async () => {
    const fetchMock = jest.fn();
    const previous = global.fetch;
    global.fetch = fetchMock;
    try {
      const response = await worker.fetch(
        new Request('https://scanner.test/scan', {
          method: 'POST',
          headers: { 'cf-connecting-ip': '203.0.113.7' },
          body: JSON.stringify({
            appUserId: 'm2t_00000000-0000-4000-8000-000000000001',
            image: 'eA==',
            mime: 'image/png',
            currency: 'MYR',
          }),
        }),
        { SCAN_LIMITER: blocked } as never,
        ctx,
      );
      expect(response.status).toBe(429);
      expect(await response.json()).toEqual({ error: 'rate_limited' });
      expect(blocked.limit).toHaveBeenCalledWith({ key: '203.0.113.7' });
      expect(fetchMock).not.toHaveBeenCalled();
      expect(getEntitlement).not.toHaveBeenCalled();
      expect(checkQuota).not.toHaveBeenCalled();
    } finally {
      global.fetch = previous;
    }
  });

  it('refuses a notification review from an address over its limit', async () => {
    const response = await worker.fetch(
      new Request('https://scanner.test/notifications', {
        method: 'POST',
        headers: { 'cf-connecting-ip': '203.0.113.7' },
        body: JSON.stringify({
          appUserId: 'm2t_00000000-0000-4000-8000-000000000001',
          notifications: [],
        }),
      }),
      { NOTIFICATION_LIMITER: blocked } as never,
      ctx,
    );
    expect(response.status).toBe(429);
    expect(getEntitlement).not.toHaveBeenCalled();
  });

  it('refuses a body larger than any image before reading it', async () => {
    const response = await worker.fetch(
      new Request('https://scanner.test/scan', {
        method: 'POST',
        headers: { 'content-length': String(64 * 1024 * 1024) },
        body: '{}',
      }),
      {} as never,
      ctx,
    );
    expect(response.status).toBe(413);
    expect(getEntitlement).not.toHaveBeenCalled();
  });

  it('limits the allowance route too, apart from reviews', async () => {
    const response = await worker.fetch(
      new Request('https://scanner.test/notifications/quota', {
        method: 'POST',
        headers: { 'cf-connecting-ip': '2a01:4f8:c17:1a2b:1234:5678:9abc:def0' },
        body: JSON.stringify({ appUserId: USER }),
      }),
      { NOTIFICATION_LIMITER: blocked } as never,
      ctx,
    );
    expect(response.status).toBe(429);
    expect(await response.json()).toEqual({ error: 'rate_limited' });
    expect(blocked.limit).toHaveBeenCalledWith({ key: 'quota:2a01:4f8:c17:1a2b::/64' });
    expect(getEntitlement).not.toHaveBeenCalled();
  });
});

describe('what a request must be', () => {
  const ctx = { waitUntil: jest.fn() } as never;
  let error: jest.SpyInstance;
  let log: jest.SpyInstance;
  const post = (path: string, body: string, env: object = {}) =>
    worker.fetch(
      new Request(`https://scanner.test${path}`, { method: 'POST', body }),
      env as never,
      ctx,
    );
  const scan = (appUserId: string) =>
    JSON.stringify({ appUserId, image: 'eA==', mime: 'image/png', currency: 'MYR' });

  beforeEach(() => {
    jest.clearAllMocks();
    error = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    log = jest.spyOn(console, 'log').mockImplementation(() => undefined);
  });
  afterEach(() => {
    error.mockRestore();
    log.mockRestore();
  });

  it.each([
    ['/scan', scan('someone')],
    ['/notifications', JSON.stringify({ appUserId: 'someone', notifications: [] })],
    ['/notifications/quota', JSON.stringify({ appUserId: 'm2t_short' })],
  ])('%s refuses an id the app never makes', async (path, body) => {
    const response = await post(path, body, { ALLOW_UNSIGNED_REQUESTS: 'true' });
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: 'invalid_app_user_id' });
    expect(getEntitlement).not.toHaveBeenCalled();
  });

  it('accepts the ids the app makes', () => {
    const { newAppUserId } = require('~/utils/id');
    const {
      isAppUserId,
    } = require('../../../cloudflare/workers/receipt-scanner/src/notifications');
    for (let i = 0; i < 20; i += 1) expect(isAppUserId(newAppUserId())).toBe(true);
  });

  it.each(['/notifications', '/notifications/quota'])(
    '%s refuses an oversized body',
    async (path) => {
      const response = await post(
        path,
        JSON.stringify({ appUserId: USER, notifications: [], pad: 'x'.repeat(256 * 1024) }),
        { ALLOW_UNSIGNED_REQUESTS: 'true' },
      );
      expect(response.status).toBe(413);
      expect(getEntitlement).not.toHaveBeenCalled();
    },
  );

  it('refuses everything without a signing key, outside local development', async () => {
    for (const [path, body] of [
      ['/scan', scan(USER)],
      ['/notifications/quota', JSON.stringify({ appUserId: USER })],
    ]) {
      expect((await post(path!, body!)).status).toBe(401);
    }
    expect(getEntitlement).not.toHaveBeenCalled();
  });

  it('stops at the address’s daily limit before asking the model', async () => {
    const fetchMock = jest.fn();
    const previous = global.fetch;
    global.fetch = fetchMock;
    jest.mocked(getEntitlement).mockResolvedValue({ isPro: false });
    jest
      .mocked(checkQuota)
      .mockResolvedValue({ allowed: true, used: 0, limit: 20, interval: 'month' });
    jest.mocked(takeAddressAttempt).mockResolvedValueOnce(false);
    try {
      const response = await post('/scan', scan(USER), { ALLOW_UNSIGNED_REQUESTS: 'true' });
      expect(response.status).toBe(429);
      expect(await response.json()).toEqual({ error: 'rate_limited' });
      expect(fetchMock).not.toHaveBeenCalled();
    } finally {
      global.fetch = previous;
    }
  });
});
