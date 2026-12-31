/**
 * Copies the rules of a shared album into the cloud-sync Worker, so the app
 * and the Worker (someone joining, the website, a connected assistant) write
 * and count a shared album's group by one set of rules.
 *
 *   features/albums/lib/<file>.ts
 *     -> ../cloudflare/workers/cloud-sync/src/<file>.generated.ts
 *
 * The app's files are the source; never edit the Worker's copies. The Worker's
 * CI checks out apps/cloudflare alone, hence copies rather than imports: what
 * these files take from the rest of the app is in the Worker's
 * `src/groupTypes.ts`. `__tests__/scripts/syncGroupPlan.test.ts` fails while
 * they differ.
 *
 *   pnpm run sync:group-plan
 */
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const FILES = ['groupPlan', 'albumGroup', 'groupDebts', 'groupRecordings'];
export const source = (name) => path.join(ROOT, `features/albums/lib/${name}.ts`);
export const target = (name) =>
  path.join(ROOT, `../cloudflare/workers/cloud-sync/src/${name}.generated.ts`);
const header = (name) =>
  `// Generated from apps/mobile/features/albums/lib/${name}.ts by\n` +
  '// `pnpm run sync:group-plan` in apps/mobile. Do not edit: change the app file.\n\n';

export async function generated(name) {
  const code = (await fs.readFile(source(name), 'utf8')).replace(
    /( from )'([^']+)';/g,
    (_, from, module) => {
      if (module.startsWith('~/')) return `${from}'./groupTypes';`;
      if (FILES.includes(module.slice(2))) return `${from}'${module}.generated';`;
      throw new Error(`${name}.ts imports ${module}, which the Worker does not have`);
    },
  );
  return header(name) + code;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const name of FILES) {
    await fs.writeFile(target(name), await generated(name));
    console.log(`Wrote ${path.relative(process.cwd(), target(name))}`);
  }
}
