import { withAssetIndex } from '../../hot-updater.config';

jest.mock('@hot-updater/cloudflare', () => ({ d1Database: jest.fn(), r2Storage: jest.fn() }));
jest.mock('@hot-updater/expo', () => ({ expo: jest.fn() }));
jest.mock('hot-updater', () => ({ defineConfig: (c: unknown) => c, secret: jest.fn() }));
jest.mock('hot-updater/plugins', () => ({
  apiKeys: jest.fn(),
  insights: jest.fn(),
  remoteConfig: jest.fn(),
}));

const asset = { storageUri: 'r2://test/assets/sha256/ab/abcdef' };
function adapter() {
  const listObjects = jest.fn(async () => [asset]);
  const exists = jest.fn(async () => ({ exists: false }));
  const storage = withAssetIndex({ listObjects, exists } as unknown as Parameters<
    typeof withAssetIndex
  >[0]);
  return { listObjects, exists, storage };
}

test('one listing serves concurrent asset hits, never a miss or a bundle', async () => {
  const { listObjects, exists, storage } = adapter();
  const bundle = { storageUri: 'r2://test/bundles/id/manifest.json' };
  await storage.exists(bundle);
  expect(listObjects).not.toHaveBeenCalled();
  const hits = await Promise.all([storage.exists(asset), storage.exists(asset)]);
  expect(hits).toEqual([{ exists: true }, { exists: true }]);
  expect(listObjects).toHaveBeenCalledTimes(1);
  expect(listObjects).toHaveBeenCalledWith('assets/sha256');
  const miss = { storageUri: asset.storageUri + '1' };
  expect(await storage.exists(miss)).toEqual({ exists: false });
  expect(exists.mock.calls).toEqual([[bundle], [miss]]);
});

test('a listing failure falls back to direct checks, including errors', async () => {
  const { listObjects, exists, storage } = adapter();
  listObjects.mockRejectedValueOnce(new Error('unavailable'));
  const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
  try {
    expect(await storage.exists(asset)).toEqual({ exists: false });
    exists.mockRejectedValueOnce(new Error('failed HEAD'));
    await expect(storage.exists(asset)).rejects.toThrow('failed HEAD');
    expect(listObjects).toHaveBeenCalledTimes(1);
  } finally {
    warn.mockRestore();
  }
});
