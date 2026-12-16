import assert from "node:assert/strict";
import { test } from "node:test";
import { tagsOf } from "./tags.ts";

test("a tagged row reads its tags in order", () => {
  assert.deepEqual(tagsOf({ tags: '["japan2026","work-claim"]' }), ["japan2026", "work-claim"]);
});

test("a row from an older app, or with nothing readable, has no tags", () => {
  assert.deepEqual(tagsOf({}), []);
  assert.deepEqual(tagsOf({ tags: null }), []);
  assert.deepEqual(tagsOf({ tags: "not json" }), []);
  assert.deepEqual(tagsOf({ tags: '{"a":1}' }), []);
});

test("tags are cleaned as the app cleans them", () => {
  assert.deepEqual(tagsOf({ tags: '["#Trip","trip","2026"," café ","a b",5]' }), ["Trip", "café", "ab"]);
});

test("a full-width ＃ and long names are read as the app reads them", () => {
  assert.deepEqual(tagsOf({ tags: '["＃旅行"]' }), ["旅行"]);
  assert.deepEqual(tagsOf({ tags: JSON.stringify(["a".repeat(31) + "𠀀𠀀"]) }), ["a".repeat(31) + "𠀀"]);
});
