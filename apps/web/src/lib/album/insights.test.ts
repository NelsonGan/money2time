import assert from "node:assert/strict";
import { test } from "node:test";

import type { Bill } from "./group.ts";
import { MAX_CHART_DAYS, biggestBills, currencyInsights, dailySpending, memberDailySpending } from "./insights.ts";

const bill = (id: string, date: string, paidBy: string, shares: Record<string, number>, extra: Partial<Bill> = {}): Bill =>
  ({
    id,
    date,
    note: id,
    amount: Object.values(shares).reduce((a, b) => a + b, 0),
    currency: "USD",
    category: "food",
    paidBy,
    shares: Object.entries(shares).map(([memberId, amount]) => ({ memberId, amount })),
    createdBy: null,
    createdAt: "2026-11-03T00:00:00.000Z",
    updatedAt: null,
    deleted: false,
    rev: null,
    ...extra,
  }) as Bill;

const bills = [
  bill("hotel", "2026-11-03", "aisha", { me: 100, aisha: 100, ben: 100 }),
  bill("train", "2026-11-05", "me", { me: 40, aisha: 40 }),
  bill("dinner", "2026-11-05", "ben", { me: 30, aisha: 30, ben: 30 }),
  bill("gone", "2026-11-04", "me", { me: 999 }, { deleted: true }),
  bill("yen", "2026-11-04", "me", { me: 5000 }, { currency: "JPY" }),
];

test("the group's figures in one currency", () => {
  const insights = currencyInsights(bills, "USD");
  assert.deepEqual(
    insights.members.map((row) => [row.memberId, row.cents]),
    [
      ["me", 17000],
      ["aisha", 17000],
      ["ben", 13000],
    ],
  );
  assert.deepEqual(insights.paid, [
    { memberId: "aisha", paid: 30000, share: 17000, diff: 13000 },
    { memberId: "ben", paid: 9000, share: 13000, diff: -4000 },
    { memberId: "me", paid: 8000, share: 17000, diff: -9000 },
  ]);
  assert.equal(
    insights.paid.reduce((sum, row) => sum + row.diff, 0),
    0,
  );
});

test("spending by day, the quiet days at zero, for everyone or one person", () => {
  assert.deepEqual(dailySpending(bills, "USD", ""), [
    { day: "2026-11-03", cents: 30000 },
    { day: "2026-11-04", cents: 0 },
    { day: "2026-11-05", cents: 17000 },
  ]);
  assert.deepEqual(dailySpending(bills, "USD", "ben"), [
    { day: "2026-11-03", cents: 10000 },
    { day: "2026-11-04", cents: 0 },
    { day: "2026-11-05", cents: 3000 },
  ]);
  const long = dailySpending([bill("a", "2026-01-01", "me", { me: 1 }), bill("b", "2026-03-01", "me", { me: 2 })], "USD", "");
  assert.equal(long.length, MAX_CHART_DAYS);
  assert.deepEqual(long.at(-1), { day: "2026-03-01", cents: 200 });
});

test("the biggest bills by their value to the person shown", () => {
  assert.deepEqual(
    biggestBills(bills, "USD", "me", 2).map((row) => [row.bill.id, row.cents]),
    [
      ["hotel", 10000],
      ["train", 4000],
    ],
  );
  assert.deepEqual(
    biggestBills(bills, "USD", "", 1).map((row) => row.bill.id),
    ["hotel"],
  );
});

test("each person's spending by day, on the same days for everyone", () => {
  const { days, series } = memberDailySpending(bills, "USD", ["me", "aisha", "ben"]);
  assert.deepEqual(days, ["2026-11-03", "2026-11-04", "2026-11-05"]);
  assert.deepEqual(
    series.map((row) => [row.memberId, row.cents]),
    [
      ["me", [10000, 0, 7000]],
      ["aisha", [10000, 0, 7000]],
      ["ben", [10000, 0, 3000]],
    ],
  );
});
