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

const STYLE = "https://www.money2time.com/_next/static/css/a.css";
const PRELOAD = "https://www.money2time.com/_next/static/chunks/b.js";
const script = { tagName: "SCRIPT", src: SCRIPT };
const preload = { tagName: "LINK", rel: "modulepreload", href: PRELOAD };

type Options = {
  answer?: (cache: string | undefined, signal: AbortSignal) => Promise<{ ok: boolean }>;
  storage?: Map<string, string>;
  status?: number;
};

/** A page that arrived with a script, a preload and a stylesheet. Timers run at once, a hundred times over. */
function page({ answer = async () => ({ ok: true }), storage = new Map(), status = 200 }: Options = {}) {
  const listeners: Record<string, (event: unknown) => void> = {};
  const listen = (type: string, run: () => void) => (listeners[type] = run);
  const seen = { reloads: 0, asked: [] as string[] };
  const style = { tagName: "LINK", rel: "stylesheet", href: STYLE, sheet: {} as object | null };
  const root = { id: "" };
  vm.runInNewContext(LOAD_RECOVERY_SCRIPT, {
    document: {
      documentElement: root,
      addEventListener: listen,
      querySelectorAll: (selector: string) => (selector.startsWith("script") ? [script, preload, style] : [style]),
    },
    window: { addEventListener: listen },
    performance: { getEntriesByType: () => [{ name: SCRIPT, responseStatus: status }] },
    sessionStorage: { getItem: (key: string) => storage.get(key) ?? null, setItem: (key: string, value: string) => storage.set(key, value) },
    location: { reload: () => (seen.reloads += 1) },
    AbortController,
    fetch: (url: string, init: { cache?: string; signal: AbortSignal }) => {
      seen.asked.push(`${init.cache} ${url}`);
      return answer(init.cache, init.signal);
    },
    setTimeout: (run: () => void, wait: number) => setTimeout(run, wait / 100),
    clearTimeout,
  });
  return {
    seen,
    style,
    root,
    fire: (type: string, target?: unknown) => listeners[type]({ target }),
    settle: () => new Promise((done) => setTimeout(done, 400)),
  };
}

test("a stored failure is fetched past the cache, then the page reloads", async () => {
  const { seen, fire, settle } = page({ answer: async (cache) => ({ ok: cache === "reload" }) });
  fire("error", script);
  await settle();
  assert.equal(seen.reloads, 1);
  assert.ok(seen.asked.includes(`default ${SCRIPT}`) && seen.asked.includes(`reload ${SCRIPT}`));
});

test("a file that failed before the script ran is found once the page is read", async () => {
  const { seen, fire, settle } = page({ status: 404 });
  fire("DOMContentLoaded");
  await settle();
  assert.equal(seen.reloads, 1);
});

test("a file that never arrives does not reload the page", async () => {
  const { seen, fire, settle } = page({ answer: async () => ({ ok: false }) });
  fire("error", script);
  await settle();
  assert.equal(seen.reloads, 0);
  assert.equal(seen.asked.length, 6 * 2 * 3);
});

test("a request that hangs is given up on, and the next try still happens", async () => {
  let calls = 0;
  const { seen, fire, settle } = page({
    answer: (_cache, signal) =>
      (calls += 1) > 1
        ? Promise.resolve({ ok: calls > 4 })
        : new Promise((_, refuse) => signal.addEventListener("abort", () => refuse(new Error("aborted")))),
  });
  fire("error", script);
  await settle();
  assert.equal(seen.reloads, 1);
});

test("two reloads at most", async () => {
  const storage = new Map<string, string>();
  let reloads = 0;
  for (let visit = 0; visit < 4; visit += 1) {
    const { seen, fire, settle } = page({ storage });
    fire("error", script);
    await settle();
    reloads += seen.reloads;
  }
  assert.equal(reloads, 2);
});

test("a failed preload reloads the page only once the error screen is up", async () => {
  const works = page();
  works.fire("error", preload);
  await works.settle();
  assert.equal(works.seen.reloads, 0);

  const breaks = page();
  breaks.fire("error", preload);
  breaks.fire("input");
  setTimeout(() => (breaks.root.id = "__next_error__"), 40);
  await breaks.settle();
  assert.equal(breaks.seen.reloads, 1);
});

test("a page in use is left alone", async () => {
  const typedIn = page();
  typedIn.fire("error", script);
  typedIn.fire("input");
  await typedIn.settle();
  assert.equal(typedIn.seen.reloads, 0);

  const unstyled = page();
  unstyled.fire("error", unstyled.style);
  unstyled.fire("pointerdown");
  await unstyled.settle();
  assert.equal(unstyled.seen.reloads, 0);
});

test("a stylesheet counts as failed only once the page has finished loading", async () => {
  const { seen, style, fire, settle } = page();
  style.sheet = null;
  fire("DOMContentLoaded");
  await settle();
  assert.equal(seen.reloads, 0);
  fire("load");
  await settle();
  assert.equal(seen.reloads, 1);
});

test("fonts, other sites' scripts and files added after the page arrived are left alone", async () => {
  const { seen, fire, settle } = page();
  fire("DOMContentLoaded");
  fire("error", { tagName: "LINK", rel: "preload", href: "https://www.money2time.com/_next/static/font.woff2" });
  fire("error", { tagName: "SCRIPT", src: "https://www.googletagmanager.com/gtag/js" });
  fire("error", { tagName: "LINK", rel: "modulepreload", href: "https://www.money2time.com/_next/static/chunks/later.js" });
  await settle();
  assert.deepEqual(seen, { reloads: 0, asked: [] });
});
