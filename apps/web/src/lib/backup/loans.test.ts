import assert from "node:assert/strict";
import { test } from "node:test";
import { loanProgress } from "./loans.ts";
import type { AccountRow } from "./types.ts";

const loan = (balance: number): AccountRow => ({
  id: "loan",
  name: "Loan",
  type: "loan",
  starting_balance: balance,
  loan_original_principal: balance,
  loan_monthly_payment: 1,
  loan_payment_day: 15,
  loan_interest_rate: 0,
});
const today = new Date(2026, 2, 1);

test("a payoff a day key can hold is projected", () => {
  // From the 2026-03-15 instalment, 95,686 payments end in December 9999.
  assert.equal(loanProgress(loan(95_686), 95_686, today).projectedPayoffDate, "9999-12-15");
});

test("a payoff past year 9999 or the Date range has no date, only the count", () => {
  // As the app: such a key does not parse back, and the Plans page showed today instead.
  for (const balance of [95_687, 200_000, 10_000_000]) {
    const progress = loanProgress(loan(balance), balance, today);
    assert.equal(progress.paymentsRemaining, balance);
    assert.equal(progress.projectedPayoffDate, null);
  }
});
