import assert from "node:assert/strict";
import { test } from "node:test";
import {
  dayPageStarts,
  foldPaybackDay,
  paidWithoutTransfer,
  setOffSettlements,
  type PaybackMeta,
  paybackNote,
  paybackPersonKey,
  settlementBatchOf,
  withPaybackRows,
} from "./paybacks.ts";

test("a paid share with no transfer is a payback row; anything else is not", () => {
  const paid = { amount: 30, paid_at: "2026-11-08T10:00:00.000Z" };
  assert.equal(paidWithoutTransfer(paid), true);
  assert.equal(paidWithoutTransfer({ ...paid, paid_transaction_id: "tr" }), false);
  assert.equal(paidWithoutTransfer({ ...paid, paid_at: null }), false);
  assert.equal(paidWithoutTransfer({ ...paid, is_self: 1 }), false);
  assert.equal(paidWithoutTransfer({ ...paid, amount: 0 }), false);
});

test("the note reads as the app's payback transfer note", () => {
  assert.equal(paybackNote(" Aisha ", " Dinner "), "Aisha: Dinner");
  assert.equal(paybackNote("Bartholomew", "Dinner"), "Barthol..: Dinner");
  assert.equal(paybackNote("Aisha", ""), "Aisha");
  assert.equal(paybackNote(null, "Dinner"), "Dinner");
  assert.equal(paybackNote(null, null), "");
});

test("payback rows merge in by date, newest first, after stored rows of the same moment", () => {
  const at = (id: string, iso: string) => ({ id, date: new Date(iso) });
  const stored = [at("b", "2026-11-08T12:00:00Z"), at("a", "2026-11-07T09:00:00Z")];
  assert.equal(withPaybackRows(stored, []), stored);
  const merged = withPaybackRows(stored, [at("p2", "2026-11-09T08:00:00Z"), at("p1", "2026-11-08T12:00:00Z")]);
  assert.deepEqual(
    merged.map((row) => row.id),
    ["p2", "b", "p1", "a"],
  );
});

test("money that only set off what the user paid in the same act is no payback, as in the app", () => {
  const at = "2026-12-13T06:36:03.929Z";
  const bills = new Map([
    ["dinner", { currency: "VND", albumGroupId: "trip" }],
    ["boat", { currency: "VND", albumGroupId: "trip" }],
    ["taxi", { currency: "VND", albumGroupId: "trip" }],
  ]);
  const billOf = (id: string) => bills.get(id);
  // The user paid the dinner; Aisha's share was paid in the act. Ben paid the
  // boat; the user's share of it was paid in the same act.
  const act = (got: number, gave: number) => [
    { transaction_id: "dinner", is_self: 1, amount: 30 },
    { transaction_id: "dinner", amount: got, paid_at: at, settlement_id: "act.0" },
    { transaction_id: "boat", is_self: 1, amount: gave },
    { transaction_id: "boat", is_payer: 1, amount: 0, share_amount: 30, paid_at: at, settlement_id: "act.1" },
  ];
  // 30 in, 30 out: passed along.
  assert.deepEqual([...setOffSettlements(act(30, 30), billOf)], ["act.0"]);
  // 20 in, 30 out: the user paid 10, and the 20 only set off the rest.
  assert.deepEqual([...setOffSettlements(act(20, 30), billOf)], ["act.0"]);
  // 30 in, 20 out: 10 reached the user, so what came in is a payback.
  assert.equal(setOffSettlements(act(30, 20), billOf).size, 0);
  // A payment that reached the user, in an act of its own, is a payback.
  const paid = [
    ...act(30, 30),
    { transaction_id: "taxi", is_self: 1, amount: 10 },
    { transaction_id: "taxi", amount: 10, paid_at: at, settlement_id: "pay.0" },
  ];
  assert.deepEqual([...setOffSettlements(paid, billOf)], ["act.0"]);
  // A paid part of the user's own share counts as money out.
  const part = [
    { transaction_id: "dinner", is_self: 1, amount: 30 },
    { transaction_id: "dinner", amount: 30, paid_at: at, settlement_id: "act.0" },
    { transaction_id: "boat", part_of_split_id: "boat:ben", amount: 0, share_amount: 30, paid_at: at, settlement_id: "act.1" },
  ];
  assert.deepEqual([...setOffSettlements(part, billOf)], ["act.0"]);
  // Off a shared album, a batch is never set off.
  assert.equal(setOffSettlements(act(30, 30), () => ({ currency: "VND" })).size, 0);
});

test("settlementBatchOf and paybackPersonKey parse group settlement metadata", () => {
  assert.equal(settlementBatchOf("batch-1.0"), "batch-1");
  assert.equal(settlementBatchOf("rec-9.2"), "rec-9");
  assert.equal(settlementBatchOf("single"), null);
  assert.equal(settlementBatchOf(null), null);
  assert.equal(paybackPersonKey({ album_member_id: "m1", person_name: "Aisha" }), "album-member:m1");
  assert.equal(paybackPersonKey({ member_id: "u1", person_name: "Aisha" }), "member:u1");
  assert.equal(paybackPersonKey({ person_name: " Aisha " }), "aisha");
  assert.equal(paybackPersonKey({ person_name: "   " }), null);
});

test("foldPaybackDay folds group lump sums per person/batch and falls back to per-bill folding", () => {
  const meta = (overrides: Partial<PaybackMeta>): PaybackMeta => ({
    billId: "b",
    billTitle: "Bill",
    personName: "Aisha",
    personKey: "aisha",
    albumGroupId: null,
    albumName: null,
    settlementBatch: null,
    ...overrides,
  });
  const day = [
    { id: "coffee" },
    {
      id: "c1",
      paybackMeta: meta({
        billId: "food",
        personName: "chun fei bi",
        personKey: "album-member:c",
        albumGroupId: "vn",
        albumName: "Vietnam Trip",
        settlementBatch: "batch-c",
      }),
    },
    {
      id: "c2",
      paybackMeta: meta({
        billId: "wing",
        personName: "chun fei bi",
        personKey: "album-member:c",
        albumGroupId: "vn",
        albumName: "Vietnam Trip",
        settlementBatch: "batch-c",
      }),
    },
    {
      id: "m1",
      paybackMeta: meta({
        billId: "wing",
        personName: "Ming Hui",
        personKey: "album-member:m",
        albumGroupId: "vn",
        albumName: "Vietnam Trip",
        settlementBatch: "batch-m",
      }),
    },
    {
      id: "m2",
      paybackMeta: meta({
        billId: "taran",
        personName: "Ming Hui",
        personKey: "album-member:m",
        albumGroupId: "vn",
        albumName: "Vietnam Trip",
        settlementBatch: "batch-m",
      }),
    },
    { id: "s1", paybackMeta: meta({ billId: "flight", billTitle: "Flight", personName: "Aisha", personKey: "aisha" }) },
    { id: "s2", paybackMeta: meta({ billId: "flight", billTitle: "Flight", personName: "Ben", personKey: "ben" }) },
  ];
  const folded = foldPaybackDay(day);
  assert.deepEqual(
    folded.map((entry) =>
      entry.kind === "row"
        ? ["row", entry.tx.id]
        : entry.kind === "settlement"
          ? ["settlement", entry.personNames.join(", "), entry.billCount, entry.txs.map((t) => t.id)]
          : [entry.kind, "billId" in entry && entry.billId, entry.txs.map((t) => t.id)],
    ),
    [
      ["row", "coffee"],
      ["settlement", "chun fei bi", 2, ["c1", "c2"]],
      ["settlement", "Ming Hui", 2, ["m1", "m2"]],
      ["paybacks", "flight", ["s1", "s2"]],
    ],
  );
});

test("foldPaybackDay keeps one settlement paid along several members' bills in one entry", () => {
  const leg = (id: string, billId: string, person: string) => ({
    id,
    paybackMeta: { billId, billTitle: billId, personName: person, personKey: `album-member:${person}`, albumGroupId: "vn", albumName: "Vietnam Trip", settlementBatch: "act" },
  });
  const [entry, ...rest] = foldPaybackDay([leg("a1", "pho", "Aisha"), leg("b1", "hotel", "Ben"), leg("a2", "grab", "Aisha")]);
  assert.equal(rest.length, 0);
  assert.ok(entry.kind === "settlement");
  assert.deepEqual([entry.personNames, entry.billCount, entry.txs.length], [["Aisha", "Ben"], 3, 3]);
});

test("dayPageStarts runs a page on to its day's end, so its lump sums fold together", () => {
  const rows = (days: string) => [...days].map((dayKey) => ({ dayKey }));
  // A page of 3 that would end inside day b runs to b's end.
  assert.deepEqual(dayPageStarts(rows("aabbbcc"), 3), [0, 5]);
  assert.deepEqual(dayPageStarts(rows("abcdefg"), 3), [0, 3, 6]);
  // A day too long to finish within twice a page is split as before.
  assert.deepEqual(dayPageStarts(rows("aaaaab"), 3), [0, 5]);
  assert.deepEqual(dayPageStarts(rows("aaaaaaab"), 3), [0, 3, 7]);
  // 1,500 rows of one day: pages of 20, the last running on to the end (40).
  assert.equal(dayPageStarts(rows("a".repeat(1500)), 20).length, 74);
  assert.deepEqual(dayPageStarts(rows(""), 30), [0]);
  assert.deepEqual(dayPageStarts(rows("ab"), 0), [0, 1]);
  // Every row is on exactly one page.
  const list = rows("aabbbbccdddddde");
  for (const size of [1, 2, 3, 4, 30]) {
    const starts = dayPageStarts(list, size);
    for (let page = 0; page < starts.length; page += 1) {
      const end = starts[page + 1] ?? list.length;
      assert.ok(end > starts[page]);
      // From a page of 4 on, every day here ends within twice a page.
      if (page > 0 && size >= 4) assert.notEqual(list[starts[page]].dayKey, list[starts[page] - 1].dayKey);
    }
  }
});
