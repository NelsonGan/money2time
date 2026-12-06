import { registerHooks } from "node:module";

/*
 * `pnpm test` loads this first (`node --import`). The app's Tax Relief rules,
 * which the dashboard imports as they are (`src/lib/tax/engine.ts`), import
 * each other without file extensions, as Metro and Vite allow and Node does
 * not. For a relative import from inside apps/mobile only, this tries the
 * `.ts` file and then the folder's `index.ts`; the website's own files keep
 * writing their extensions.
 */
const MOBILE = new URL("../../mobile/", import.meta.url).href;
const RELATIVE = /^\.\.?\//;
const HAS_EXTENSION = /\.[cm]?[jt]sx?$/;

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (context.parentURL?.startsWith(MOBILE) && RELATIVE.test(specifier) && !HAS_EXTENSION.test(specifier)) {
      for (const suffix of [".ts", "/index.ts"]) {
        try {
          return nextResolve(specifier + suffix, context);
        } catch {
          // Not this one; try the next, then the import as written.
        }
      }
    }
    return nextResolve(specifier, context);
  },
});
