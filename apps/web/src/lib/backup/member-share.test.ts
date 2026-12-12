import assert from "node:assert/strict";
import { test } from "node:test";

import { breakdownKey, memberTransactions, memberShare, personKey, tripPeople } from "./member-share.ts";

const selfPaid = [
  { id: "me", transaction_id: "dinner", amount: 30, is_self: 1 },
  { id: "a", transaction_id: "dinner", person_name: "Aisha", amount: 30 },
  { id: "b", transaction_id: "dinner", person_name: " Ben ", amount: 20 },
  { id: "b-part", transaction_id: "dinner", person_name: "Ben", amount: 10, part_of_split_id: "b", paid_at: "2026-11-06" },
];
const friendPaid = [
  { id: "me", transaction_id: "hotel", amount: 20, is_self: 1 },
  { id: "a", transaction_id: "hotel", person_name: "Aisha", amount: 0, is_payer: 1, share_amount: 30 },
  { id: "a-part", transaction_id: "hotel", person_name: "Aisha", amount: 0, part_of_split_id: "a", share_amount: 10, paid_at: "2026-11-06" },
  { id: "b", transaction_id: "hotel", person_name: "Ben", amount: 0, share_amount: 30 },
];

test("an entry that is not split is the user's own, and nobody else's", () => {
  assert.equal(memberShare(undefined, 42, { kind: "self" }), 42);
  assert.equal(memberShare([], 42, { kind: "person", key: "aisha" }), 0);
});

test("a bill the user paid is shared by its rows, part payments included", () => {
  assert.equal(memberShare(selfPaid, 90, { kind: "self" }), 30);
  assert.equal(memberShare(selfPaid, 90, { kind: "person", key: "aisha" }), 30);
  assert.equal(memberShare(selfPaid, 90, { kind: "person", key: personKey("ben") }), 30);
});

test("a bill a friend paid reads shares from share_amount, leaving out the user's paybacks", () => {
  assert.equal(memberShare(friendPaid, 20, { kind: "self" }), 20);
  assert.equal(memberShare(friendPaid, 20, { kind: "person", key: "aisha" }), 30);
  assert.equal(memberShare(friendPaid, 20, { kind: "person", key: "ben" }), 30);
});

test("a trip's people are the names on its split bills", () => {
  const splits = new Map([
    ["dinner", selfPaid],
    ["hotel", friendPaid],
  ]);
  assert.deepEqual(tripPeople(splits, ["dinner", "hotel", "taxi"]), [
    { key: "person:aisha", name: "Aisha" },
    { key: "person:ben", name: "Ben" },
  ]);
  assert.deepEqual(tripPeople(splits, ["taxi"]), []);
});

test("the user's share of a bill a friend paid falls back to the expense when the Me row is gone", () => {
  const rows = [{ id: "a", transaction_id: "t", person_name: "Aisha", amount: 0, is_payer: 1, share_amount: 25 }];
  assert.equal(memberShare(rows, 25, { kind: "self" }), 25);
  assert.equal(memberShare([{ id: "b", transaction_id: "t", person_name: "Ben", amount: 50 }], 50, { kind: "self" }), 0);
});

test("a shared trip scales money and hours once, without changing Everyone's entries", () => {
  const txs = [
    { id: "dinner", originalAmount: 90, amount: 180, hours: 9 },
    { id: "hotel", originalAmount: 20, amount: 40, hours: 2 },
  ];
  const splits = new Map([["dinner", selfPaid], ["hotel", friendPaid]]);
  assert.deepEqual(memberTransactions(txs, splits, { kind: "self" }), [{ ...txs[0], amount: 60, hours: 3 }, txs[1]]);
  assert.equal(txs[0].amount, 180);
});

test("a late membership selects the viewer until they explicitly choose Everyone or another person", () => {
  assert.equal(breakdownKey(undefined, null), "");
  assert.equal(breakdownKey(undefined, "me-id"), "me-id");
  assert.equal(breakdownKey("", "me-id"), "");
  assert.equal(breakdownKey("friend-id", "me-id"), "friend-id");
});

test("a friend named Self has a different filter from the viewer", () => {
  const rows = [{ ...selfPaid[1], person_name: "Self" }];
  const [friend] = tripPeople(new Map([["dinner", rows]]), ["dinner"]);
  assert.notEqual(friend.key, breakdownKey(undefined, "self"));
  assert.equal(memberShare(rows, 30, { kind: "person", key: personKey(friend.name) }), 30);
  assert.equal(memberShare(rows, 30, { kind: "self" }), 0);
});
