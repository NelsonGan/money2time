import assert from "node:assert/strict";
import { test } from "node:test";
import { creditPayable, lastPaidFrom } from "./card-bill.ts";

type Tx = Parameters<typeof creditPayable>[1][number];

const now = new Date(2026, 4, 20); // The last statement was on May 14.
const card = (balance: number, statementDay: number | null = 14) => ({ id: "card", balance, statementDay });
const tx = (type: string, day: number, originalAmount: number, over: Partial<Tx> = {}): Tx => ({
  type,
  date: new Date(2026, 4, day, 12),
  accountId: type === "transfer" ? null : "card",
  fromAccountId: null,
  toAccountId: null,
  originalAmount,
  ...over,
});

test("a refund or cashback settles the statement first, then new spending", () => {
  assert.equal(creditPayable(card(1150), [tx("expense", 5, 1000), tx("expense", 16, 200), tx("income", 18, 50)], now), 950);
  assert.equal(creditPayable(card(150), [tx("expense", 16, 200), tx("income", 18, 50)], now), 0);
});

test("a foreign charge counts at the value saved on the card, not today's rate", () => {
  // USD 100 saved as RM400, whatever the rate is now.
  const abroad = tx("expense", 16, 100, { accountAmount: 400 });
  assert.equal(creditPayable(card(1350), [tx("expense", 5, 1000), abroad, tx("income", 18, 50)], now), 950);
});

test("paying another card with this one is new spending; being paid is not", () => {
  const out = tx("transfer", 17, 300, { fromAccountId: "card", toAccountId: "later" });
  assert.equal(creditPayable(card(1300), [tx("expense", 5, 1000), out], now), 1000);
  const paid = tx("transfer", 17, 400, { fromAccountId: "bank", toAccountId: "card" });
  assert.equal(creditPayable(card(600), [tx("expense", 5, 1000), paid], now), 600);
});

test("a balance correction keeps its sign", () => {
  assert.equal(creditPayable(card(1030), [tx("expense", 5, 1000), tx("expense", 16, 50), tx("balance_adjustment", 17, -20)], now), 1000);
});

test("nothing is billed without a statement day or on an overpaid card", () => {
  assert.equal(creditPayable(card(250, null), [], now), 0);
  assert.equal(creditPayable(card(-20), [], now), 0);
});

test("the last payment source skips a friend's payback", () => {
  const payback = tx("transfer", 19, 20, { fromAccountId: "other-card", toAccountId: "card", payback: "transfer" });
  const payment = tx("transfer", 2, 500, { fromAccountId: "bank", toAccountId: "card" });
  assert.equal(lastPaidFrom("card", [payback, payment]), "bank");
  assert.equal(lastPaidFrom("card", [payback]), null);
});

test("the statement day's own spending is on that statement", () => {
  assert.equal(creditPayable(card(110), [tx("expense", 14, 80), tx("expense", 15, 30)], now), 80);
});

test("a friend's payback counts on the day of the bill it is for", () => {
  // 90 charged on May 9, 30 of it paid back into the bank on May 16.
  const payback = tx("transfer", 16, 30, { fromAccountId: "card", toAccountId: "bank", payback: "transfer" });
  const bill = tx("expense", 9, 60);
  assert.equal(creditPayable(card(90), [bill, { ...payback, billedDate: bill.date }], now), 90);
  assert.equal(creditPayable(card(90), [bill, payback], now), 60);
});
