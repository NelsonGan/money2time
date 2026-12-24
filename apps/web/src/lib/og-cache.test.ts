import assert from "node:assert/strict";
import { test } from "node:test";

import { cachedCard } from "./og-cache.ts";

function memoryStore() {
  const entries = new Map<string, Response>();
  return {
    entries,
    match: async (key: RequestInfo | URL) => entries.get(String(key))?.clone(),
    put: async (key: RequestInfo | URL, response: Response) => {
      entries.set(String(key), response);
    },
  };
}

function drawer(complete = true) {
  const draw = async () => {
    draw.count += 1;
    return { complete, image: new Response("card", { headers: { "Content-Type": "image/png" } }) };
  };
  draw.count = 0;
  return draw;
}

test("a card is drawn once, then served from the cache", async () => {
  const store = memoryStore();
  const draw = drawer();

  for (let request = 0; request < 2; request += 1) {
    const response = await cachedCard("en/home", draw, store);
    assert.equal(await response.text(), "card");
    assert.equal(response.headers.get("Content-Type"), "image/png");
    assert.equal(response.headers.get("Cache-Control"), "public, max-age=3600");
  }
  const [stored] = store.entries.values();
  assert.equal(stored.headers.get("Cache-Control"), "public, max-age=86400");
  assert.equal(draw.count, 1);
});

test("each card has its own entry", async () => {
  const store = memoryStore();
  const draw = drawer();

  await cachedCard("en/home", draw, store);
  await cachedCard("de/home", draw, store);
  assert.equal(draw.count, 2);
});

test("a card missing a font is sent but not stored", async () => {
  const store = memoryStore();
  const response = await cachedCard("ja/home", drawer(false), store);

  assert.equal(await response.text(), "card");
  assert.equal(response.headers.get("Cache-Control"), "no-store");
  assert.equal(store.entries.size, 0);
});

test("a cache that fails still sends the card", async () => {
  const broken = {
    match: () => Promise.reject(new Error("down")),
    put: () => Promise.reject(new Error("down")),
  };
  const response = await cachedCard("en/home", drawer(), broken);
  assert.equal(await response.text(), "card");
});

test("a failed drawing is not stored", async () => {
  const store = memoryStore();
  await assert.rejects(
    cachedCard("en/home", () => Promise.reject(new Error("icon 404")), store),
    /icon 404/,
  );
  assert.equal(store.entries.size, 0);
});
