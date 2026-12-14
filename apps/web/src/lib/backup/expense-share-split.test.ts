import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { expenseShareAndOwed, groupSplitsByTx } from "./expense-share-split.ts";
import type { PayerSplit } from "./split-payer.ts";

const row = (overrides: Partial<PayerSplit> & { transaction_id: string }): PayerSplit => ({
  id: "s1",
  amount: 0,
  is_self: 0,
  paid_at: null,
  is_payer: 0,
  part_of_split_id: null,
  share_amount: null,
  person_name: "Aisha",
  ...overrides,
});

describe("expenseShareAndOwed", () => {
  it("splits user-paid bills into your share and owed to you in money and hours", () => {
    const splits = groupSplitsByTx([
      row({ id: "s0", transaction_id: "dinner", is_self: 1, amount: 30 }),
      row({ id: "s1", transaction_id: "dinner", amount: 30, paid_at: null }),
      row({ id: "s2", transaction_id: "dinner", amount: 30, paid_at: null }),
    ]);
    const res = expenseShareAndOwed(
      [
        { id: "dinner", originalAmount: 90, amount: 180, hours: 9, spending: true },
        { id: "coffee", originalAmount: 10, amount: 20, hours: 1, spending: true },
      ],
      splits,
    );
    assert.equal(res.hasOwed, true);
    assert.equal(res.total.money, 200);
    assert.equal(res.total.hours, 10);
    assert.equal(res.owed.money, 120);
    assert.equal(res.owed.hours, 6);
    assert.equal(res.ownShare.money, 80);
    assert.equal(res.ownShare.hours, 4);
  });

  it("treats friend-paid bills as 100% your share with zero owed", () => {
    const splits = groupSplitsByTx([
      row({ id: "s0", transaction_id: "hotel", is_self: 1, amount: 50 }),
      row({ id: "s1", transaction_id: "hotel", is_payer: 1, amount: 0, share_amount: 50 }),
    ]);
    const res = expenseShareAndOwed(
      [{ id: "hotel", originalAmount: 50, amount: 50, hours: 2.5, spending: true }],
      splits,
    );
    assert.equal(res.hasOwed, false);
    assert.equal(res.owed.money, 0);
    assert.equal(res.ownShare.money, 50);
  });

  it("ignores already-paid friend rows and non-spending rows", () => {
    const splits = groupSplitsByTx([
      row({ id: "s0", transaction_id: "taxi", is_self: 1, amount: 20 }),
      row({ id: "s1", transaction_id: "taxi", amount: 20, paid_at: "2026-12-02T00:00:00Z" }),
    ]);
    const res = expenseShareAndOwed(
      [
        { id: "taxi", originalAmount: 20, amount: 20, hours: 1, spending: true },
        { id: "inc", originalAmount: 100, amount: 100, hours: 5, spending: false },
      ],
      splits,
    );
    assert.equal(res.hasOwed, false);
    assert.equal(res.total.money, 20);
    assert.equal(res.ownShare.money, 20);
  });
});
