import { scanReceipt } from '~/services/receiptScan.native';
import { signingHeaders } from '~/services/requestSigning';
import { readReceiptBase64, receiptFileForUpload } from '~/services/userAssets';

/** The phone's own day, which the Worker uses to judge a receipt's date. */
function localToday(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

jest.mock('~/services/userAssets', () => ({
  readReceiptBase64: jest.fn(),
  receiptFileForUpload: jest.fn(),
}));
// Multipart uploads (the default since 1.10.0) and JSON requests both go
// through fetch; requests are routed by Content-Type. By default the
// multipart one is answered as by a Worker from before multipart, so the JSON
// tests below run through the fallback.
const mockMultipart = jest.fn();
const IMAGE_BYTES = new TextEncoder().encode('image');
const oldWorkerReply = () =>
  new Response(JSON.stringify({ error: 'invalid_json' }), { status: 400 });
const isMultipart = (options?: RequestInit) =>
  String((options?.headers as Record<string, string>)?.['Content-Type']).startsWith('multipart/');
jest.mock('~/services/requestSigning', () => ({
  ...jest.requireActual('~/services/requestSigning'),
  signingHeaders: jest.fn(() => ({ 'X-Signature': 'signed', 'X-Timestamp': '123' })),
}));

const args = {
  receiptRelPath: 'receipts/synthetic.png',
  appUserId: 'receipt-user',
  currency: 'MYR',
  categories: ['Food', 'Other'],
};
const transaction = {
  type: 'expense',
  amount: 16,
  currency: 'MYR',
  date: '2026-10-08',
  category: 'Food',
  note: 'QA CAFE',
  sentiment: 'neutral',
};
const reply = {
  transactions: [transaction],
  quota: { used: 4, limit: 20, isPro: false },
};

describe('native receipt image client compatibility', () => {
  const originalFetch = global.fetch;
  const previousUrl = process.env.EXPO_PUBLIC_MONEY2TIME_WORKERS_RECEIPT_SCANNER;
  const fetchMock = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = ((url: string, options?: RequestInit) =>
      isMultipart(options) ? mockMultipart(url, options) : fetchMock(url, options)) as typeof fetch;
    process.env.EXPO_PUBLIC_MONEY2TIME_WORKERS_RECEIPT_SCANNER = ' https://scan.test/// ';
    jest.mocked(readReceiptBase64).mockResolvedValue({ base64: 'aW1hZ2U=', mime: 'image/png' });
    jest.mocked(receiptFileForUpload).mockReturnValue({
      mime: 'image/png',
      size: IMAGE_BYTES.length,
      read: async () => IMAGE_BYTES,
    });
    mockMultipart.mockReset().mockImplementation(async () => oldWorkerReply());
    fetchMock.mockReset().mockImplementation(async () => new Response(JSON.stringify(reply)));
  });

  afterEach(() => {
    jest.useRealTimers();
    global.fetch = originalFetch;
    if (previousUrl === undefined)
      delete process.env.EXPO_PUBLIC_MONEY2TIME_WORKERS_RECEIPT_SCANNER;
    else process.env.EXPO_PUBLIC_MONEY2TIME_WORKERS_RECEIPT_SCANNER = previousUrl;
  });

  it.each([undefined, 'quick', 'itemized', 'screenshot'] as const)(
    'preserves the signed image request and response for mode %s',
    async (mode) => {
      const accounts = mode === 'screenshot' ? ['Everyday Account', 'Travel Wallet'] : undefined;
      expect(await scanReceipt({ ...args, mode, accounts })).toEqual(reply);
      expect(readReceiptBase64).toHaveBeenCalledWith(args.receiptRelPath);
      expect(signingHeaders).toHaveBeenCalledWith(args.appUserId);
      const [url, options] = fetchMock.mock.calls[0];
      expect(url).toBe('https://scan.test/scan');
      expect(options.headers).toEqual({
        'Content-Type': 'application/json',
        'X-Signature': 'signed',
        'X-Timestamp': '123',
      });
      expect(JSON.parse(options.body)).toEqual({
        image: 'aW1hZ2U=',
        mime: 'image/png',
        appUserId: args.appUserId,
        currency: args.currency,
        categories: args.categories,
        today: localToday(),
        ...(mode ? { mode } : {}),
        ...(accounts ? { accounts } : {}),
      });
    },
  );

  it('retains itemized details and detected accounts without notification validation', async () => {
    const response = {
      ...reply,
      transactions: [{ ...transaction, account: 'Everyday Account' }],
      receiptDetail: {
        merchant: 'QA CAFE',
        currency: 'MYR',
        date: '2026-10-08',
        items: [{ name: 'Coffee', quantity: 2, lineTotal: 12, confidence: 'high' }],
        itemsConfidence: 'high',
      },
      schemaVersion: 2,
    };
    fetchMock.mockResolvedValue(new Response(JSON.stringify(response)));
    expect(await scanReceipt({ ...args, mode: 'itemized' })).toEqual(response);
  });

  it('accepts old worker replies with multiple receipts or an unreadable image', async () => {
    for (const transactions of [[transaction, { ...transaction, amount: 7.5 }], []]) {
      const response = { ...reply, transactions };
      fetchMock.mockResolvedValueOnce(new Response(JSON.stringify(response)));
      expect(await scanReceipt(args)).toEqual(response);
    }
  });

  it('omits empty account lists', async () => {
    await scanReceipt({ ...args, accounts: [] });
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).not.toHaveProperty('accounts');
  });

  it('rejects missing configuration before reading or uploading an image', async () => {
    delete process.env.EXPO_PUBLIC_MONEY2TIME_WORKERS_RECEIPT_SCANNER;
    await expect(scanReceipt(args)).rejects.toMatchObject({ code: 'not_available' });
    expect(readReceiptBase64).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rejects a missing local image before uploading', async () => {
    jest.mocked(receiptFileForUpload).mockReturnValue(null);
    // Not 'server': a local read failure must not look like a Worker rejection.
    await expect(scanReceipt(args)).rejects.toMatchObject({ code: 'unreadable' });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(mockMultipart).not.toHaveBeenCalled();
  });

  it('rejects oversized images before uploading and accepts the exact boundary', async () => {
    // The largest file whose base64 fits the Worker's 8 MB limit.
    const boundary = 6 * 1024 * 1024;
    const file = { mime: 'image/jpeg', read: async () => IMAGE_BYTES };
    jest.mocked(receiptFileForUpload).mockReturnValue({ ...file, size: boundary + 1 });
    await expect(scanReceipt(args)).rejects.toMatchObject({ code: 'too_large' });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(mockMultipart).not.toHaveBeenCalled();
    jest.mocked(receiptFileForUpload).mockReturnValue({ ...file, size: boundary });
    await expect(scanReceipt(args)).resolves.toEqual(reply);
  });

  it.each([
    [402, { error: 'limit_reached', isPro: true, limit: 500 }, 'limit_reached'],
    [429, { error: 'capacity' }, 'capacity'],
    [400, { error: 'image_too_large' }, 'too_large'],
    [502, { error: 'inference_failed' }, 'server'],
    [401, { error: 'unauthorized' }, 'server'],
  ])('preserves receipt error mapping for HTTP %s', async (status, payload, code) => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify(payload), { status: Number(status) }));
    await expect(scanReceipt(args)).rejects.toMatchObject({
      code,
      ...(code === 'limit_reached' ? { isPro: true, limit: 500 } : {}),
    });
  });

  it('maps non-JSON server errors using the status', async () => {
    fetchMock.mockResolvedValue(new Response('Service unavailable', { status: 503 }));
    await expect(scanReceipt(args)).rejects.toMatchObject({ code: 'server' });
  });

  it.each([null, {}, { transactions: 'invalid' }])(
    'rejects malformed receipt replies: %j',
    async (response) => {
      fetchMock.mockResolvedValue(new Response(JSON.stringify(response)));
      await expect(scanReceipt(args)).rejects.toMatchObject({ code: 'server' });
    },
  );

  it('clears the request timeout after success and a network failure', async () => {
    jest.useFakeTimers();
    await scanReceipt(args);
    expect(jest.getTimerCount()).toBe(0);
    fetchMock.mockRejectedValue(new Error('offline'));
    await expect(scanReceipt(args)).rejects.toMatchObject({ code: 'network' });
    expect(jest.getTimerCount()).toBe(0);
  });

  it('allows a slow image scan until the existing 90-second timeout', async () => {
    jest.useFakeTimers();
    fetchMock.mockImplementation(
      (_url, options) =>
        new Promise((_resolve, reject) => {
          options.signal.addEventListener('abort', () => reject(new Error('aborted')));
        }),
    );
    const scan = scanReceipt(args);
    const failure = expect(scan).rejects.toMatchObject({ code: 'network' });
    await jest.advanceTimersByTimeAsync(89999);
    expect(fetchMock.mock.calls[0][1].signal.aborted).toBe(false);
    await jest.advanceTimersByTimeAsync(1);
    await failure;
    expect(jest.getTimerCount()).toBe(0);
  });

  describe('multipart upload', () => {
    const ok = (payload: unknown, status = 200) =>
      new Response(JSON.stringify(payload), { status });
    /** The parts of a multipart body, by name. */
    const parts = (options: RequestInit) => {
      const type = (options.headers as Record<string, string>)['Content-Type'];
      const boundary = /boundary=(.+)$/.exec(type)![1];
      const text = new TextDecoder().decode(options.body as Uint8Array);
      const found: Record<string, { headers: string; value: string }> = {};
      for (const chunk of text.split(`--${boundary}`).slice(1, -1)) {
        const [headers, value] = chunk.replace(/^\r\n/, '').split('\r\n\r\n');
        const name = /name="([^"]+)"/.exec(headers)![1];
        found[name] = { headers, value: value!.replace(/\r\n$/, '') };
      }
      return found;
    };

    it.each([undefined, 'quick', 'itemized', 'screenshot'] as const)(
      'uploads the stored bytes with their details for mode %s',
      async (mode) => {
        mockMultipart.mockImplementation(async () => ok(reply));
        const accounts = mode === 'screenshot' ? ['Everyday Account'] : undefined;
        expect(await scanReceipt({ ...args, mode, accounts })).toEqual(reply);
        expect(fetchMock).not.toHaveBeenCalled();
        expect(readReceiptBase64).not.toHaveBeenCalled();
        const [url, options] = mockMultipart.mock.calls[0]!;
        expect(url).toBe('https://scan.test/scan');
        expect(options.method).toBe('POST');
        expect(options.headers).toMatchObject({ 'X-Signature': 'signed', 'X-Timestamp': '123' });
        const sent = parts(options);
        expect(JSON.parse(sent.meta!.value)).toEqual({
          mime: 'image/png',
          appUserId: args.appUserId,
          currency: args.currency,
          categories: args.categories,
          today: localToday(),
          ...(mode ? { mode } : {}),
          ...(accounts ? { accounts } : {}),
        });
        expect(sent.image!.headers).toContain('Content-Type: image/png');
        expect(sent.image!.value).toBe('image');
      },
    );

    it('reports a stored file that cannot be read as unreadable, before uploading', async () => {
      jest.mocked(receiptFileForUpload).mockReturnValue({
        mime: 'image/jpeg',
        size: 10,
        read: async () => {
          throw new Error('gone');
        },
      });
      await expect(scanReceipt(args)).rejects.toMatchObject({ code: 'unreadable' });
      expect(mockMultipart).not.toHaveBeenCalled();
    });

    it('carries binary bytes exactly', async () => {
      const bytes = new Uint8Array(1000).map((_, index) => (index * 37) % 256);
      jest.mocked(receiptFileForUpload).mockReturnValue({
        mime: 'image/jpeg',
        size: bytes.length,
        read: async () => bytes,
      });
      mockMultipart.mockImplementation(async () => ok(reply));
      await scanReceipt(args);
      const body = mockMultipart.mock.calls[0]![1].body as Uint8Array;
      const text = new TextDecoder('latin1').decode(body);
      const start = text.indexOf('\r\n\r\n', text.indexOf('name="image"')) + 4;
      expect(Array.from(body.slice(start, start + bytes.length))).toEqual(Array.from(bytes));
    });

    it('sends the old JSON body only when the Worker does not read multipart', async () => {
      expect(await scanReceipt(args)).toEqual(reply);
      expect(mockMultipart).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(JSON.parse(fetchMock.mock.calls[0][1].body).image).toBe('aW1hZ2U=');
    });

    it.each([
      [402, { error: 'limit_reached', isPro: true, limit: 500 }, 'limit_reached'],
      [429, { error: 'capacity' }, 'capacity'],
      [400, { error: 'image_too_large' }, 'too_large'],
      [400, { error: 'invalid_multipart' }, 'server'],
      [502, { error: 'inference_failed' }, 'server'],
    ])('maps an HTTP %s answer without retrying it as JSON', async (status, payload, code) => {
      mockMultipart.mockImplementation(async () => ok(payload, Number(status)));
      await expect(scanReceipt(args)).rejects.toMatchObject({ code });
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('maps a connection lost while reading the reply as a network failure', async () => {
      mockMultipart.mockImplementation(async () => ({
        ok: true,
        status: 200,
        json: async () => {
          throw new TypeError('Network request failed');
        },
      }));
      await expect(scanReceipt(args)).rejects.toMatchObject({ code: 'network' });
    });

    it('maps a non-JSON success, a failed upload and malformed replies', async () => {
      mockMultipart.mockImplementation(async () => new Response('oops'));
      await expect(scanReceipt(args)).rejects.toMatchObject({ code: 'server' });
      mockMultipart.mockImplementation(async () => ok({ transactions: 'invalid' }));
      await expect(scanReceipt(args)).rejects.toMatchObject({ code: 'server' });
      mockMultipart.mockRejectedValue(new Error('offline'));
      await expect(scanReceipt(args)).rejects.toMatchObject({ code: 'network' });
    });

    it('allows a slow upload until the existing 90-second timeout', async () => {
      jest.useFakeTimers();
      mockMultipart.mockImplementation(
        (_url: string, options: RequestInit) =>
          new Promise((_resolve, reject) => {
            options.signal!.addEventListener('abort', () => reject(new Error('aborted')));
          }),
      );
      const scan = scanReceipt(args);
      const failure = expect(scan).rejects.toMatchObject({ code: 'network' });
      await jest.advanceTimersByTimeAsync(89999);
      expect(mockMultipart.mock.calls[0]![1].signal.aborted).toBe(false);
      await jest.advanceTimersByTimeAsync(1);
      await failure;
      expect(jest.getTimerCount()).toBe(0);
    });
  });
});
