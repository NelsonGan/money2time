import { File, Paths } from 'expo-file-system';

import {
  CloudSyncApiError,
  sweepUploadCopies,
  uploadMedia,
} from '~/features/cloudSync/services/cloudSyncApi';

// What an image upload's failure turns into. The sync engine tries a
// `network` failure and a `server` one without a 4xx status again, and stops
// at a refusal, so the mapping decides which blips get another try.

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
}));
const mockStaged = { exists: true, upload: jest.fn(), delete: jest.fn() };
jest.mock('expo-file-system', () => ({
  Paths: { cache: { list: jest.fn() } },
  File: jest.fn(() => mockStaged),
}));

(globalThis as { __DEV__?: boolean }).__DEV__ = false;

function fileThat(upload: jest.Mock) {
  return { exists: true, extension: '.jpg', upload } as unknown as Parameters<
    typeof uploadMedia
  >[3];
}

async function failure(upload: jest.Mock): Promise<CloudSyncApiError> {
  try {
    await uploadMedia('token', '/v1/media', 'receipts/r.jpg', fileThat(upload));
  } catch (error) {
    return error as CloudSyncApiError;
  }
  throw new Error('the upload did not fail');
}

it('reports an upload that broke on the phone as network', async () => {
  // expo-file-system rejects a dropped connection with a coded native error.
  const error = await failure(
    jest.fn().mockRejectedValue(
      Object.assign(new Error('Unable to upload a file: The network connection was lost.'), {
        code: 'ERR_UNABLE_TO_UPLOAD',
      }),
    ),
  );
  expect(error).toBeInstanceOf(CloudSyncApiError);
  expect(error.code).toBe('network');
});

it('names the status of a server failure', async () => {
  const error = await failure(
    jest.fn().mockResolvedValue({ status: 500, body: '{"error":"server_error"}', headers: {} }),
  );
  expect(error.code).toBe('server');
  expect(error.status).toBe(500);
  expect(error.message).toBe('server: http_500');
});

// The sync engine tries a 408 again (something on the way timed it out), so
// it must come out as `server` with its status, not as a refusal code.
it('keeps a 408 from something on the way as a server failure with its status', async () => {
  const error = await failure(
    jest.fn().mockResolvedValue({ status: 408, body: '<html>Request Timeout</html>', headers: {} }),
  );
  expect(error.code).toBe('server');
  expect(error.status).toBe(408);
  expect(error.message).toBe('server: http_408');
});

it("keeps the Worker's refusals apart", async () => {
  const refused = (status: number, body: string) =>
    failure(jest.fn().mockResolvedValue({ status, body, headers: {} }));
  expect((await refused(401, '{"error":"unauthorized"}')).code).toBe('unauthorized');
  expect((await refused(403, '{"error":"not_pro"}')).code).toBe('not_pro');
  expect((await refused(403, '{"error":"ledger_paused"}')).code).toBe('ledger_paused');
  expect((await refused(413, '{"error":"too_large"}')).status).toBe(413);
});

// Without it the Worker takes the app for one that stops syncing at a refused
// image, and answers that a file it left out was stored.
it('says that it copes with a refused image, by the name the Worker reads', async () => {
  const upload = jest.fn().mockResolvedValue({ status: 200, body: '{"ok":true}', headers: {} });
  await uploadMedia('token', '/v1/media', 'receipts/r.jpg', fileThat(upload));
  const { headers } = upload.mock.calls[0][1] as { headers: Record<string, string> };
  // On a path variable, so the app's typecheck does not pull in the Worker's types.
  const media = '../../../../cloudflare/workers/cloud-sync/src/media';
  const { REFUSALS_HEADER } = require(media) as { REFUSALS_HEADER: string };
  expect(Object.keys(headers).map((name) => name.toLowerCase())).toContain(REFUSALS_HEADER);
});

it('succeeds on a 2xx answer', async () => {
  await expect(
    uploadMedia(
      'token',
      '/v1/media',
      'receipts/r.jpg',
      fileThat(jest.fn().mockResolvedValue({ status: 200, body: '{"ok":true}', headers: {} })),
    ),
  ).resolves.toBeUndefined();
});

it('does not start a native upload if the receipt vanished after the queue was checked', async () => {
  const upload = jest.fn();
  const file = Object.assign(fileThat(upload), { exists: false });
  await uploadMedia('token', '/v1/media', 'receipts/r.jpg', file);
  expect(upload).not.toHaveBeenCalled();
});

describe('iOS upload copy', () => {
  beforeEach(() => {
    jest.replaceProperty(process, 'env', { ...process.env, EXPO_OS: 'ios' });
    jest.clearAllMocks();
  });
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('skips a receipt removed as the copy starts, even without another retry', async () => {
    const file = Object.assign(fileThat(jest.fn()), { copy: jest.fn() });
    file.copy.mockImplementationOnce(async () => {
      Object.assign(file, { exists: false });
      throw new Error('gone');
    });
    await uploadMedia('token', '/v1/media', 'receipts/r.jpg', file);
    expect(mockStaged.upload).not.toHaveBeenCalled();
  });

  it('sweeps only old upload copies, using the copy time rather than the receipt date', () => {
    const entry = (name: string) =>
      Object.assign(Object.create(File.prototype), {
        name,
        delete: jest.fn(),
        modificationTime: 0,
      });
    const stale = entry(`m2t-upload-${Date.now() - 2 * 3600000}-0.5.jpg`);
    const recent = entry(`m2t-upload-${Date.now()}-0.6.pdf`);
    const other = entry('unrelated-123-0.5.jpg');
    (Paths.cache.list as jest.Mock).mockReturnValueOnce([stale, recent, other]);
    sweepUploadCopies();
    expect(stale.delete).toHaveBeenCalledTimes(1);
    expect(recent.delete).not.toHaveBeenCalled();
    expect(other.delete).not.toHaveBeenCalled();
  });

  it('uploads the private copy even if the original is removed', async () => {
    const file = Object.assign(fileThat(jest.fn()), { copy: jest.fn() });
    mockStaged.upload.mockResolvedValueOnce({ status: 200, body: '{}' });
    await uploadMedia('token', '/v1/media', 'receipts/r.jpg', file);
    expect(File).toHaveBeenCalledWith(
      Paths.cache,
      expect.stringMatching(/^m2t-upload-\d+-.*\.jpg$/),
    );
    expect(file.copy).toHaveBeenCalledWith(mockStaged);
    expect(file.upload).not.toHaveBeenCalled();
    expect(mockStaged.upload).toHaveBeenCalledTimes(1);
    expect(mockStaged.delete).toHaveBeenCalledTimes(1);
  });

  it('cleans up a failed attempt without hiding the network error', async () => {
    const file = Object.assign(fileThat(jest.fn()), { copy: jest.fn() });
    mockStaged.upload.mockRejectedValueOnce(new Error('offline'));
    await expect(uploadMedia('token', '/v1/media', 'receipts/r.jpg', file)).rejects.toMatchObject({
      code: 'network',
    });
    expect(mockStaged.delete).toHaveBeenCalledTimes(1);
  });
});
