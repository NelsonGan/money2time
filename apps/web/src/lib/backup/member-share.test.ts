import assert from "node:assert/strict";
import { test } from "node:test";

import { breakdownKey, groupBillConverter, groupBillShare, groupBreakdownTransactions, memberTransactions, memberShare, personKey, tripPeople } from "./member-share.ts";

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

// Dan paid RM90 split three ways (the user's entry holds their RM30); Aisha
// and Dan split RM60 the user is not on.
const groupBills = new Map([
  ["dinner", { amount: 90, shares: [{ memberId: "me", amount: 30 }, { memberId: "dan", amount: 30 }, { memberId: "aisha", amount: 30 }], deleted: false }],
  ["spa", { amount: 60, shares: [{ memberId: "dan", amount: 20 }, { memberId: "aisha", amount: 40 }], deleted: false }],
]);
const entry = (id: string, amount: number, extra = {}) => ({ id, originalAmount: amount, amount: amount * 2, hours: amount / 10, spending: true, ...extra });
const groupEntries = [entry("dinner", 30, { spending: false }), entry("dinner:x:s1", 10), entry("snack", 5)];
const groupOthers = [entry("spa", 60)];
const totals = (memberId: string | null) =>
  Object.fromEntries(groupBreakdownTransactions(groupEntries, groupOthers, groupBills, new Map(), memberId, "me", (share) => share * 2, (amount) => amount / 20).map((tx) => [tx.id, tx.amount]));

test("groupBillShare is the whole bill for Everyone, else the member's share", () => {
  assert.equal(groupBillShare(groupBills.get("dinner")!, null), 90);
  assert.equal(groupBillShare(groupBills.get("spa")!, "aisha"), 40);
  assert.equal(groupBillShare(groupBills.get("spa")!, "me"), 0);
});

test("a shared trip's breakdown counts every bill by the group's shares, at the supplied rate", () => {
  // The dinner counts in full whatever the user's own reimbursement setting
  // says; a payment's entry is already in the shares; the snack is the user's own.
  assert.deepEqual(totals(null), { dinner: 180, snack: 10, spa: 120 });
  assert.deepEqual(totals("me"), { dinner: 60, snack: 10 });
  assert.deepEqual(totals("aisha"), { dinner: 60, spa: 80 });
});

test("the payer's share converts once on both phones, even from different saved amounts", () => {
  const bills = new Map([["food", { amount: 100000, shares: [
    { memberId: "payer", amount: 33333.34 }, { memberId: "me", amount: 33333.33 }, { memberId: "third", amount: 33333.33 },
  ], deleted: false }]]);
  for (const [viewer, original, saved] of [["me", 33333.33, 5.31], ["payer", 100000, 16]] as const) {
    const [row] = groupBreakdownTransactions([entry("food", original, { amount: saved })], [], bills, new Map(), "payer", viewer,
      (share) => share / 6270, (amount) => amount / 20);
    assert.equal(row.originalAmount, 33333.34);
    assert.equal(row.amount, 5.32);
    assert.equal(row.hours, 5.32 / 20);
  }
});

test("an unpriced foreign bill cannot contribute its native amount to a main-currency total", () => {
  const rows = groupBreakdownTransactions(groupEntries, groupOthers, groupBills, new Map(), null, "me", () => null, () => 0);
  assert.deepEqual(rows.map((row) => row.id), ["snack"]);
});

test("a group uses the album quote for half-sen rounding and never assumes an unpriced bill is local", () => {
  const convert = groupBillConverter("MYR", { base: "MYR", rates: { VND: 6000 } });
  assert.equal(convert(10170, "VND"), 1.7);
  assert.equal(convert(13.42, "MYR"), 13.42);
  assert.equal(convert(100, "JPY"), null);
  assert.equal(groupBillConverter("MYR", null)(10170, "VND"), null);
});

test("groupBreakdownTransactions keeps non-group local splits for another member when named", () => {
  const localSplits = new Map([
    [
      "local-split",
      [
        { id: "s1", transaction_id: "local-split", is_self: 1, person_name: "Me", amount: 20 },
        { id: "s2", transaction_id: "local-split", is_self: 0, person_name: "Aisha", amount: 40 },
      ],
    ],
  ]);
  const rows = groupBreakdownTransactions(
    [entry("local-split", 60)],
    [],
    new Map(),
    localSplits,
    "aisha",
    "me",
    (share) => share * 2,
    (amount) => amount / 20,
    "Aisha",
  );
  assert.equal(rows.length, 1);
  assert.equal(rows[0].amount, 80);
});

test("memberTransactions keeps a paid-for-others-only bill once its originalAmount drops to 0", () => {
  const splits = new Map([
    [
      "covered",
      [
        { id: "s1", transaction_id: "covered", is_self: 1, person_name: "Me", amount: 0 },
        { id: "s2", transaction_id: "covered", is_self: 0, person_name: "Aisha", amount: 50 },
      ],
    ],
  ]);
  const rows = memberTransactions(
    [{ id: "covered", originalAmount: 0, amount: 0, hours: 0, reportingRate: 4 }],
    splits,
    { kind: "person", key: "aisha" },
    (amount) => amount / 20,
  );
  assert.equal(rows.length, 1);
  assert.equal(rows[0].amount, 200);
  assert.equal(rows[0].hours, 10);
});

test("memberTransactions leaves out a foreign share it has no rate for", () => {
  const tx = { id: "t1", originalAmount: 0, amount: 0, hours: 0, currency: "USD" };
  const splits = new Map([["t1", [{ id: "s1", transaction_id: "t1", person_name: "Aisha", amount: 50, is_self: 0, paid_at: "2026-12-10" }]]]);
  const aisha = { kind: "person", key: personKey("Aisha") } as const;
  assert.deepEqual(memberTransactions([tx], splits, aisha, undefined, "MYR"), []);
  // In the main currency it counts 1:1.
  assert.equal(memberTransactions([{ ...tx, currency: "MYR" }], splits, aisha, undefined, "MYR")[0]?.amount, 50);
});
