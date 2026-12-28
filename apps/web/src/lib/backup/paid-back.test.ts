import assert from "node:assert/strict";
import { test } from "node:test";

import { paidBackByExpense } from "./paid-back.ts";

test("parts of a claim add up in the expense's own currency only", () => {
  const hotel = { id: "hotel", amount: 400, currency: "MYR", reimbursement_of_id: null };
  const lunch = { id: "lunch", amount: 60, currency: "MYR", reimbursement_of_id: null };
  const paidBack = paidBackByExpense(
    [
      hotel,
      lunch,
      { id: "a", amount: 100, currency: "MYR", reimbursement_of_id: "hotel" },
      { id: "b", amount: 140, currency: "MYR", reimbursement_of_id: "hotel" },
      { id: "c", amount: 20, currency: "USD", reimbursement_of_id: "hotel" },
    ],
    "MYR",
  );
  assert.equal(paidBack(hotel), 240);
  assert.equal(paidBack(lunch), 0);
});
