import assert from "node:assert/strict";
import { test } from "node:test";

import { firstAccount } from "./default-account.ts";

test("a new entry starts on an everyday account in use, never on an investment, a goal or a loan", () => {
  const account = (id: string, type: string, archived = false) => ({ id, type, archived });
  const others = [account("gold", "investment"), account("trip", "goal"), account("car", "loan"), account("old", "debit", true)];
  assert.equal(firstAccount([...others, account("cash", "debit")])?.id, "cash");
  assert.equal(firstAccount(others), null);
});
