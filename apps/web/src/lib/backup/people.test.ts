import assert from "node:assert/strict";
import { test } from "node:test";

import { peopleOf, personKeyOf, sharePercents } from "./people.ts";

test("a shared ledger's people come in the phone's order, cleaned up", () => {
  const people = peopleOf([
    { id: "user-a", name: "Aisha Rahman", label: "Aisha", color: "#7A6FB0", current: true, sort_order: 1 },
    { id: "owner", member_id: null, name: "Nelson Gan", label: "Nelson", color: "#4F8A8B", current: true, sort_order: 0 },
    { id: "user-gone", name: "Member", label: null, color: "red", current: false, sort_order: 2 },
    { id: "user-a", name: "Duplicate", sort_order: 3 },
    { id: "", name: "No id" },
  ]);
  assert.deepEqual(people, [
    { key: "owner", name: "Nelson Gan", label: "Nelson", color: "#4F8A8B", current: true },
    { key: "user-a", name: "Aisha Rahman", label: "Aisha", color: "#7A6FB0", current: true },
    { key: "user-gone", name: "Member", label: "Member", color: "#94A39F", current: false },
  ]);
});

test("a personal ledger or an older app has no people", () => {
  assert.deepEqual(peopleOf(undefined), []);
  assert.deepEqual(peopleOf([]), []);
});

test("an entry counts under its member, and the owner's hold null or the owner's own id", () => {
  const people = [{ key: "owner" }, { key: "user-a" }];
  assert.equal(personKeyOf(null, people), "owner");
  assert.equal(personKeyOf(undefined, people), "owner");
  assert.equal(personKeyOf("", people), "owner");
  assert.equal(personKeyOf("user-a", people), "user-a");
  assert.equal(personKeyOf("user-owner-account", people), "owner");
});

test("shares always add up to 100, as on the phone", () => {
  assert.deepEqual(sharePercents([3, 2, 3]), [38, 25, 37]);
  assert.deepEqual(sharePercents([5026.75, 1913.75, 942.45]), [64, 24, 12]);
  assert.deepEqual(sharePercents([1, 1, 1]), [34, 33, 33]);
  assert.deepEqual(sharePercents([0, 0]), [0, 0]);
  assert.deepEqual(sharePercents([-5, 10]), [0, 100]);
});
