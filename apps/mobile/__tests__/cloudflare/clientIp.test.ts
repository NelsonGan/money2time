// The address a Worker's per-address limits count, in every Worker that has them.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const WORKERS = join(__dirname, '../../../cloudflare/workers');
const COPIES = ['receipt-scanner', 'cloud-sync', 'market-data', 'live-earnings'];
const { clientIp } = require('../../../cloudflare/workers/receipt-scanner/src/clientIp');
const places = require('../../../cloudflare/workers/places/src/index');

it.each([
  ['2a01:4f8:c17:1a2b::1', '2a01:4f8:c17:1a2b::/64'],
  ['2a01:04f8:0c17:1a2b:dead:beef:0:7', '2a01:4f8:c17:1a2b::/64'],
  ['2A01:4F8::1', '2a01:4f8:0:0::/64'],
  ['::1', '0:0:0:0::/64'],
  ['203.0.113.9', '203.0.113.9'],
  ['::ffff:203.0.113.9', '203.0.113.9'],
])('%s counts as %s', (ip, key) => {
  const request = new Request('https://x/', { headers: { 'cf-connecting-ip': ip } });
  expect(clientIp(request)).toBe(key);
  expect(places.clientIp(request)).toBe(key);
});

it('is the same file in every Worker', () => {
  const texts = COPIES.map((worker) =>
    readFileSync(join(WORKERS, worker, 'src/clientIp.ts'), 'utf8'),
  );
  expect(new Set(texts).size).toBe(1);
});

it('is what every per-address limit counts', () => {
  for (const [worker, file] of [
    ['receipt-scanner', 'index.ts'],
    ['cloud-sync', 'index.ts'],
    ['cloud-sync', 'mcp/uploads.ts'],
    ['market-data', 'index.ts'],
    ['live-earnings', 'index.ts'],
  ]) {
    const source = readFileSync(join(WORKERS, worker!, 'src', file!), 'utf8');
    expect(source).toContain('clientIp(request)');
    expect(source).not.toMatch(/key[^\n]*cf-connecting-ip/);
  }
});
