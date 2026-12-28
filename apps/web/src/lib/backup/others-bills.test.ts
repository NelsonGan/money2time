import assert from "node:assert/strict";
import { test } from "node:test";

import { albumGroupOf } from "./album-group.ts";
import { countedOthersBillTxs, othersBillTxs, ownBillIds } from "./others-bills.ts";

const tables = {
  web_album_members: [
    { id: "me", album_id: "bali", name: "Nelson", is_self: 1, current: 1, sort_order: 0 },
    { id: "dan", album_id: "bali", name: "Daniel", is_self: 0, current: 1, sort_order: 1 },
    { id: "aisha", album_id: "bali", name: "Aisha", is_self: 0, current: 1, sort_order: 2 },
  ],
  web_album_bills: [
    { id: "mine", album_id: "bali", date: "2026-12-08", note: "Dinner", amount: 180, currency: "MYR", paid_by: "me", shares: [{ memberId: "me", amount: 60 }, { memberId: "dan", amount: 120 }] },
    { id: "spa", album_id: "bali", date: "2026-12-09", note: "Spa day", amount: 240, currency: "MYR", category: "transport", paid_by: "aisha", shares: [{ memberId: "dan", amount: 120 }, { memberId: "aisha", amount: 120 }] },
    { id: "scooter", album_id: "bali", date: "2026-12-08", amount: 90, currency: "MYR", paid_by: "dan", shares: [{ memberId: "dan", amount: 90 }] },
    { id: "gone", album_id: "bali", date: "2026-12-10", amount: 9, currency: "MYR", paid_by: "dan", shares: [{ memberId: "dan", amount: 9 }], deleted: 1 },
  ],
};

test("othersBillTxs lists the bills the user is not on, newest first, with no money of theirs", () => {
  const group = albumGroupOf(tables, "bali")!;
  const rows = othersBillTxs(group, new Set(["mine"]));
  assert.deepEqual(
    rows.map((tx) => tx.id),
    ["spa", "scooter"],
  );
  const [spa] = rows;
  assert.equal(spa.amount, 0);
  assert.equal(spa.spending, false);
  assert.equal(spa.dayKey, "2026-12-09");
  assert.equal(spa.albumCategory, "transport");
  assert.deepEqual(spa.othersBill, { paidBy: "Aisha", total: 240, currency: "MYR" });
});

test("othersBillTxs never repeats an entry the user has, and is empty before they are on the list", () => {
  const group = albumGroupOf(tables, "bali")!;
  assert.deepEqual(othersBillTxs(group, new Set(["spa", "scooter"])), []);
  assert.deepEqual(othersBillTxs({ ...group, selfId: null }, new Set()), []);
});

test("countedOthersBillTxs gives each bill its whole amount in the main currency, and leaves out one with no rate", () => {
  const group = albumGroupOf(tables, "bali")!;
  const rows = countedOthersBillTxs(group, new Set(["mine"]), (amount, currency) => (currency === "MYR" ? amount : null), (amount) => amount / 30);
  assert.deepEqual(
    rows.map((tx) => [tx.id, tx.amount, tx.hours, tx.spending]),
    [
      ["spa", 240, 8, true],
      ["scooter", 90, 3, true],
    ],
  );
  assert.deepEqual(countedOthersBillTxs(group, new Set(["mine"]), () => null, () => 0), []);
});

test("ownBillIds is only the bills the user paid with nobody else on them", () => {
  const bill = { album_id: "bali", date: "2026-12-08", currency: "MYR" };
  const bills = [
    ...tables.web_album_bills,
    { ...bill, id: "coffee", amount: 12, paid_by: "me", shares: [{ memberId: "me", amount: 12 }] },
    { ...bill, id: "treat", amount: 40, paid_by: "me", shares: [{ memberId: "dan", amount: 40 }] },
    { ...bill, id: "covered", amount: 15, paid_by: "dan", shares: [{ memberId: "me", amount: 15 }] },
    { ...bill, id: "old", amount: 8, paid_by: "me", shares: [{ memberId: "me", amount: 8 }], deleted: 1 },
  ];
  const group = albumGroupOf({ ...tables, web_album_bills: bills }, "bali")!;
  assert.deepEqual([...ownBillIds(group)], ["coffee"]);
  assert.deepEqual([...ownBillIds({ ...group, selfId: null })], []);
});
