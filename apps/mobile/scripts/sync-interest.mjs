/**
 * Copies how interest is worked out into the cloud-sync Worker, so what the
 * assistant says a deposit is worth is what the app shows.
 *
 *   features/investments/lib/interest.ts
 *     -> ../cloudflare/workers/cloud-sync/src/mcp/interest.generated.ts
 *
 * The app's file is the source; never edit the Worker's copy. The Worker's CI
 * checks out apps/cloudflare alone, hence a copy rather than an import.
 * `__tests__/scripts/syncInterest.test.ts` fails while the two differ.
 *
 *   node scripts/sync-interest.mjs
 */
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = path.join(ROOT, 'features/investments/lib/interest.ts');
const TARGET = path.join(ROOT, '../cloudflare/workers/cloud-sync/src/mcp/interest.generated.ts');
const HEADER =
  '// Generated from apps/mobile/features/investments/lib/interest.ts by\n' +
  '// `node scripts/sync-interest.mjs` in apps/mobile. Do not edit: change the app file.\n\n';

await fs.writeFile(TARGET, HEADER + (await fs.readFile(SOURCE, 'utf8')));
console.log(`Wrote ${path.relative(process.cwd(), TARGET)}`);
