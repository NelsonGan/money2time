// A phone whose clock is more than 5 minutes off fails every signed request:
// the Workers reject the X-Timestamp (receipt-scanner `bad_signature`). In
// production one iOS install had all 11 of its scans in a month rejected,
// shown as a generic server error. The client now takes the server's time from
// the 401's Date header and signs once more.
import { webcrypto } from 'node:crypto';

import { fetchNotificationAiQuota } from '~/services/notificationAi.native';
import { scanReceipt } from '~/services/receiptScan.native';
import { resetServerClockForTests } from '~/services/requestSigning';
import { receiptFileForUpload } from '~/services/userAssets';

const { verifyAppUser } = require('../../../cloudflare/workers/receipt-scanner/src/index');

jest.mock('~/services/userAssets', () => ({
  readReceiptBase64: jest.fn(),
  receiptFileForUpload: jest.fn(),
}));

const SECRET = 'clock-skew-test-secret';
const PHONE_AHEAD_MS = 9 * 60 * 1000;
const reply = {
  transactions: [],
  quota: { used: 1, limit: 20, isPro: false },
};
const quota = { used: 2, limit: 30, isPro: false, interval: 'month' };

const realNow = Date.now.bind(Date);
// The Worker and the phone share one process here; the phone's clock runs
// ahead except while the fake Worker below is answering.
let onServer = false;
let phoneOffsetMs = PHONE_AHEAD_MS;

// Requests are answered one at a time so the shared clock switch above holds
// for each check; the phone still signs them all before any answer.
let workerQueue: Promise<unknown> = Promise.resolve();
function worker(url: string, init: RequestInit): Promise<Response> {
  const answer = workerQueue.then(() => answerRequest(url, init));
  workerQueue = answer.catch(() => {});
  return answer;
}

/** The receipt-scanner Worker's signature check, answering like the Worker. */
async function answerRequest(url: string, init: RequestInit): Promise<Response> {
  onServer = true;
  try {
    const request = new Request(url, init as RequestInit);
    const ok = await verifyAppUser(request, 'skewed-user', {
      MONEY2TIME_REQUEST_SIGNING_KEY: SECRET,
    });
    const headers = { 'Content-Type': 'application/json', Date: new Date().toUTCString() };
    if (!ok)
      return new Response(JSON.stringify({ error: 'unauthorized' }), { status: 401, headers });
    const body = url.endsWith('/notifications/quota') ? { quota } : reply;
    return new Response(JSON.stringify(body), { status: 200, headers });
  } finally {
    onServer = false;
  }
}

describe('signed requests from a phone with a wrong clock', () => {
  const originalFetch = global.fetch;
  const fetchMock = jest.fn(worker);
  const previousEnv = { ...process.env };

  beforeAll(() => {
    if (!globalThis.crypto?.subtle)
      Object.defineProperty(globalThis, 'crypto', { value: webcrypto });
  });

  beforeEach(() => {
    resetServerClockForTests();
    onServer = false;
    phoneOffsetMs = PHONE_AHEAD_MS;
    jest.spyOn(Date, 'now').mockImplementation(() => realNow() + (onServer ? 0 : phoneOffsetMs));
    jest.spyOn(console, 'error').mockImplementation(() => {});
    process.env.EXPO_PUBLIC_REQUEST_SIGNING_KEY = SECRET;
    process.env.EXPO_PUBLIC_MONEY2TIME_WORKERS_RECEIPT_SCANNER = 'https://scan.test';
    fetchMock.mockClear().mockImplementation(worker);
    global.fetch = fetchMock as unknown as typeof fetch;
    const image = new TextEncoder().encode('image');
    jest.mocked(receiptFileForUpload).mockReturnValue({
      mime: 'image/png',
      size: image.length,
      read: async () => image,
    } as unknown as ReturnType<typeof receiptFileForUpload>);
  });

  afterEach(() => {
    jest.restoreAllMocks();
    global.fetch = originalFetch;
    process.env = { ...previousEnv };
  });

  it('scans a receipt after the Worker rejects the first signature', async () => {
    await expect(
      scanReceipt({
        receiptRelPath: 'receipts/synthetic.png',
        appUserId: 'skewed-user',
        currency: 'MYR',
        categories: ['Food'],
      }),
    ).resolves.toEqual(reply);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('signs the next request with the server clock straight away', async () => {
    await fetchNotificationAiQuota('skewed-user');
    expect(fetchMock).toHaveBeenCalledTimes(2);
    fetchMock.mockClear();
    await expect(fetchNotificationAiQuota('skewed-user')).resolves.toEqual(quota);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('also works for a phone clock that is behind', async () => {
    phoneOffsetMs = -2 * 60 * 60 * 1000;
    await expect(fetchNotificationAiQuota('skewed-user')).resolves.toEqual(quota);
  });

  it('does not resend a 401 when the clocks agree', async () => {
    phoneOffsetMs = 0;
    process.env.EXPO_PUBLIC_REQUEST_SIGNING_KEY = 'a-key-the-worker-does-not-have';
    await expect(fetchNotificationAiQuota('skewed-user')).rejects.toMatchObject({
      code: 'rejected',
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('resends requests that were in flight while another learned the server clock', async () => {
    await expect(
      Promise.all([
        fetchNotificationAiQuota('skewed-user'),
        fetchNotificationAiQuota('skewed-user'),
        fetchNotificationAiQuota('skewed-user'),
      ]),
    ).resolves.toEqual([quota, quota, quota]);
    expect(fetchMock).toHaveBeenCalledTimes(6);
  });

  it("does not resend a 401 from a phone inside the Workers' window", async () => {
    phoneOffsetMs = 2 * 60 * 1000;
    process.env.EXPO_PUBLIC_REQUEST_SIGNING_KEY = 'a-key-the-worker-does-not-have';
    await expect(fetchNotificationAiQuota('skewed-user')).rejects.toMatchObject({
      code: 'rejected',
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('resends only once when the second try is rejected too', async () => {
    process.env.EXPO_PUBLIC_REQUEST_SIGNING_KEY = 'a-key-the-worker-does-not-have';
    await expect(fetchNotificationAiQuota('skewed-user')).rejects.toMatchObject({
      code: 'rejected',
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
