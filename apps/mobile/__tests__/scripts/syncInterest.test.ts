import { readFileSync } from 'node:fs';
import path from 'node:path';

// The cloud-sync Worker works out interest by a copy of the app's file
// (scripts/sync-interest.mjs). Run `node scripts/sync-interest.mjs` when this fails.
it("keeps the Worker's copy of how interest is worked out identical to the app's", () => {
  const root = path.resolve(__dirname, '../..');
  const source = readFileSync(path.join(root, 'features/investments/lib/interest.ts'), 'utf8');
  const copy = readFileSync(
    path.join(root, '../cloudflare/workers/cloud-sync/src/mcp/interest.generated.ts'),
    'utf8',
  );
  expect(copy.slice(copy.indexOf('\n\n') + 2)).toBe(source);
});
