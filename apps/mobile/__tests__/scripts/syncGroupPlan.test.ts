import { readFileSync } from 'node:fs';
import path from 'node:path';

// The cloud-sync Worker writes and counts shared albums by copies of the app's
// rules (scripts/sync-group-plan.mjs). Run `pnpm run sync:group-plan` when this
// fails.
const root = path.resolve(__dirname, '../..');
const read = (file: string) => readFileSync(path.join(root, file), 'utf8');
/** The code without where it imports from, the one thing the copies change. */
const code = (text: string) => text.replace(/ from '[^']+';/g, " from '';");

it.each(['groupPlan', 'albumGroup', 'groupDebts', 'groupRecordings'])(
  "keeps the Worker's copy of %s identical to the app's",
  (name) => {
    const copy = read(`../cloudflare/workers/cloud-sync/src/${name}.generated.ts`);
    expect(copy.startsWith(`// Generated from apps/mobile/features/albums/lib/${name}.ts`)).toBe(
      true,
    );
    expect(code(copy.slice(copy.indexOf('\n\n') + 2))).toBe(
      code(read(`features/albums/lib/${name}.ts`)),
    );
  },
);
