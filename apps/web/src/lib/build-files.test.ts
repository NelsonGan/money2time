import assert from "node:assert/strict";
import { test } from "node:test";
import vm from "node:vm";

import { LOAD_RECOVERY_SCRIPT, withoutStoredFailure } from "./build-files.ts";

const YEAR = "public, max-age=31536000, immutable";
const SCRIPT = "https://www.money2time.com/_next/static/chunks/a.js";

const reply = (url: string, status: number) =>
  withoutStoredFailure(new Request(url), new Response(null, { status, headers: { "Cache-Control": YEAR } }));

test("a missing build file is not stored, and one that is there still is", () => {
  assert.equal(reply(SCRIPT, 404).headers.get("Cache-Control"), "no-store");
  assert.equal(reply(SCRIPT, 404).status, 404);
  assert.equal(reply(SCRIPT, 200).headers.get("Cache-Control"), YEAR);
  assert.equal(reply("https://www.money2time.com/nope", 404).headers.get("Cache-Control"), YEAR);
});

/** A page that arrived with `SCRIPT`, whose fetches answer as `ok` says. */
function page({ ok = () => true, storage = new Map<string, string>(), status = 200 }: { ok?: (cache?: string) => boolean; storage?: Map<string, string>; status?: number } = {}) {
  const listeners: Record<string, (event: unknown) => void> = {};
  const seen = { reloads: 0, caches: [] as (string | undefined)[] };
  const script = { tagName: "SCRIPT", src: SCRIPT };
  vm.runInNewContext(LOAD_RECOVERY_SCRIPT, {
    document: { addEventListener: (type: string, run: () => void) => (listeners[type] = run), querySelectorAll: (selector: string) => (selector.startsWith("script") ? [script] : []) },
    performance: { getEntriesByType: () => [{ name: SCRIPT, responseStatus: status }] },
    window: { addEventListener: (type: string, run: () => void) => (listeners[type] = run) },
    sessionStorage: { getItem: (key: string) => storage.get(key) ?? null, setItem: (key: string, value: string) => storage.set(key, value) },
    location: { reload: () => (seen.reloads += 1) },
    fetch: async (_url: string, init?: { cache?: string }) => {
      seen.caches.push(init?.cache);
      return { ok: ok(init?.cache) };
    },
    setTimeout: (run: () => void) => setImmediate(run),
  });
  return {
    seen,
    arrive: () => listeners.DOMContentLoaded({}),
    async fail(target: unknown) {
      listeners.error({ target });
      await new Promise((done) => setTimeout(done, 30));
    },
  };
}

test("a stored failure is fetched past the cache, then the page reloads", async () => {
  const { seen, fail } = page({ ok: (cache) => cache === "reload" });
  await fail({ tagName: "SCRIPT", src: SCRIPT });
  assert.deepEqual(seen, { reloads: 1, caches: [undefined, "reload"] });
});

test("a file that failed before the script ran is found once the page is read", async () => {
  const { seen, arrive } = page({ status: 404 });
  arrive();
  await new Promise((done) => setTimeout(done, 30));
  assert.equal(seen.reloads, 1);
});

test("a file that never arrives does not reload the page", async () => {
  const { seen, fail } = page({ ok: () => false });
  await fail({ tagName: "SCRIPT", src: SCRIPT });
  assert.equal(seen.reloads, 0);
  assert.equal(seen.caches.length, 12);
});

test("two reloads at most", async () => {
  const storage = new Map<string, string>();
  let reloads = 0;
  for (let visit = 0; visit < 4; visit += 1) {
    const { seen, fail } = page({ storage });
    await fail({ tagName: "SCRIPT", src: SCRIPT });
    reloads += seen.reloads;
  }
  assert.equal(reloads, 2);
});

test("fonts, other sites' scripts and files added after the page arrived are left alone", async () => {
  const { seen, arrive, fail } = page();
  arrive();
  await fail({ tagName: "LINK", href: "https://www.money2time.com/_next/static/font.woff2" });
  await fail({ tagName: "SCRIPT", src: "https://www.googletagmanager.com/gtag/js" });
  await fail({ tagName: "LINK", href: "https://www.money2time.com/_next/static/chunks/later.js" });
  assert.deepEqual(seen, { reloads: 0, caches: [] });
});
