import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { AccountRow } from "../../../lib/backup/types.ts";

import { instalmentAfterRateChange, loanAdvance, pendingRateChange, totalRepayableFor, unpaidDueDate } from "./loan-math.ts";

// The app's own figures for these loans (apps/mobile __tests__/features/loanRateChange*.test.ts):
// the web previews what the phone saves, so the two have to agree.
describe("instalmentAfterRateChange", () => {
  const base = {
    balance: 465065.9,
    annualRatePercent: 4.7,
    termMonths: 420,
    startDate: "2021-12-01" as string | null,
    effectiveFrom: "2026-12-16",
    previousInstalment: 2274.25,
    previousRatePercent: 4.2,
    today: "2026-12-16",
  };

  it("re-solves on what is owed over the instalments left", () => {
    assert.deepEqual(instalmentAfterRateChange(base), { instalment: 2412.01, instalmentsLeft: 360 });
  });

  it("leaves this month's unpaid instalment at its old amount", () => {
    // 1 Jan 2027, instalment due that day not paid yet; paid, the balance is 464,419.43.
    const day = { ...base, effectiveFrom: "2027-01-02", today: "2027-01-01" };
    const unpaid = instalmentAfterRateChange({ ...day, balance: 466693.68, unpaidDueDate: "2027-01-01" })!;
    const paid = instalmentAfterRateChange({ ...day, balance: 464419.43 })!;
    assert.equal(unpaid.instalmentsLeft, 359);
    assert.ok(Math.abs(unpaid.instalment - paid.instalment) < 0.05);
    assert.ok(Math.abs(paid.instalment - 2411.72) < 0.005);
  });

  it("without a start date, counts the months left off the balance", () => {
    assert.deepEqual(instalmentAfterRateChange({ ...base, startDate: "2026-12-16" }), { instalment: 2412.01, instalmentsLeft: 360 });
    assert.equal(instalmentAfterRateChange({ ...base, startDate: null, previousInstalment: null }), null);
  });
});

describe("pendingRateChange", () => {
  const row = {
    type: "loan",
    loan_interest_model: "reducing",
    loan_original_principal: 100000,
    loan_term_months: 120,
    loan_total_repayable: totalRepayableFor(100000, 4.2, 120),
    loan_interest_rate: 4.2,
    loan_ledger_anchor_date: "2026-01-01",
  } as unknown as AccountRow;
  const next = { model: "reducing" as const, principal: 100000, totalRepayable: totalRepayableFor(100000, 4.7, 120), termMonths: 120, rate: 4.7 };

  it("starts the new rate the day after when the change falls on a monthly rest", () => {
    assert.equal(pendingRateChange(row, next, "2026-09-01")?.effectiveFrom, "2026-09-02");
    assert.equal(pendingRateChange(row, next, "2026-09-02")?.effectiveFrom, "2026-09-02");
  });
});

describe("unpaidDueDate", () => {
  const row = { id: "loan", loan_payment_day: 1, loan_start_date: "2021-12-01", created_at: "2026-12-16T03:00:00.000Z" } as unknown as AccountRow;
  const repayment = (date: string) => ({ type: "transfer", date: new Date(`${date}T00:00:00`), toAccountId: "loan" });

  it("names the due date with no repayment since a week before it", () => {
    assert.equal(unpaidDueDate(row, [], new Date(2027, 0, 3, 12)), "2027-01-01");
    assert.equal(unpaidDueDate(row, [repayment("2027-01-01")], new Date(2027, 0, 3, 12)), null);
    assert.equal(unpaidDueDate(row, [repayment("2026-12-27")], new Date(2027, 0, 3, 12)), null);
  });

  it("ignores cycles before the loan was added", () => {
    assert.equal(unpaidDueDate(row, [], new Date(2026, 11, 20, 12)), null);
  });
});

describe("instalmentAfterRateChange with an instalment set below the schedule", () => {
  it("does not read the gap as an unpaid instalment", () => {
    // The device case: a kept 2,366.28 at 4.8%, moved to 5% with the cycle paid.
    const next = instalmentAfterRateChange({
      balance: 465065.9,
      annualRatePercent: 5,
      termMonths: 420,
      startDate: "2021-12-01",
      effectiveFrom: "2026-12-16",
      previousInstalment: 2366.28,
      previousRatePercent: 4.8,
      unpaidDueDate: null,
      today: "2026-12-16",
    })!;
    assert.equal(next.instalment, 2496.57);
  });
});

// The app's own case (apps/mobile __tests__/features/loanAdvancePayment.test.ts),
// from a real semi-flexi home loan statement.
describe("loanAdvance", () => {
  const row = { id: "house", loan_payment_day: 1, loan_start_date: "2025-07-01", created_at: "2025-07-09T10:00:00.000Z", loan_monthly_payment: 2876 } as unknown as AccountRow;
  const paid = (date: string, amount: number) => ({ type: "transfer", date: new Date(`${date}T12:00:00`), toAccountId: "house", originalAmount: amount, toAmount: null });
  const statement = [
    paid("2025-07-24", 5000), paid("2025-07-25", 5000), paid("2025-07-26", 5000), paid("2025-07-27", 5000), paid("2025-07-28", 20000),
    paid("2025-08-10", 3500), paid("2025-08-25", 3500), paid("2025-09-25", 3500), paid("2025-10-26", 3500),
    paid("2025-11-05", 3500), paid("2025-11-25", 3500), paid("2025-12-10", 400), paid("2025-12-26", 3500),
  ];

  it("takes each instalment out of the advance", () => {
    assert.equal(loanAdvance(row, statement, new Date(2025, 11, 31, 12)), 64900 - 5 * 2876);
  });

  it("leaves out repayments dated after today", () => {
    assert.equal(loanAdvance(row, [paid("2025-12-01", 12000)], new Date(2025, 7, 2, 12)), -2876);
  });

  it("charges every instalment of a loan decades old", () => {
    const old = { id: "house", loan_payment_day: 1, loan_start_date: "1979-12-01", created_at: null, loan_monthly_payment: 100 } as unknown as AccountRow;
    assert.equal(loanAdvance(old, [paid("1979-12-26", 48100)], new Date(2026, 11, 21)), 48100 - 564 * 100);
  });

  it("is not overdue while the advance pays the instalment, and is once it runs out", () => {
    assert.equal(unpaidDueDate(row, statement, new Date(2026, 2, 3, 12)), null);
    assert.equal(unpaidDueDate(row, [paid("2025-07-28", 5000)], new Date(2025, 8, 3, 12)), "2025-09-01");
  });
});
