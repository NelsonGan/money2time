import assert from "node:assert/strict";
import { test } from "node:test";

import { settledCache } from "./isolate-cache.ts";

test("a load still in flight is not handed to a second caller", async () => {
  const cached = settledCache<string>();

  // The first caller's load never finishes, as when workerd drops the request
  // that started it.
  void cached("icon", () => new Promise<string>(() => {}));

  const second = await cached("icon", async () => "loaded by the second caller");
  assert.equal(second, "loaded by the second caller");
});

test("a finished value is reused without loading again", async () => {
  const cached = settledCache<string>();
  let loads = 0;
  const load = async () => {
    loads += 1;
    return "icon";
  };

  assert.equal(await cached("icon", load), "icon");
  assert.equal(await cached("icon", load), "icon");
  assert.equal(loads, 1);
});

test("a failed load is not remembered", async () => {
  const cached = settledCache<string>();

  await assert.rejects(
    cached("icon", async () => {
      throw new Error("404");
    }),
    /404/,
  );
  assert.equal(await cached("icon", async () => "icon"), "icon");
});

test("keys are cached separately", async () => {
  const cached = settledCache<string>();

  await cached("a", async () => "first");
  assert.equal(await cached("b", async () => "second"), "second");
  assert.equal(await cached("a", async () => "unused"), "first");
});
