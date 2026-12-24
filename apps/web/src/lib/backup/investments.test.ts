import assert from "node:assert/strict";
import { test } from "node:test";

import shared from "../../../../cloudflare/workers/cloud-sync/test/moneyPutIn.json" with { type: "json" };
import { accountHoldings, countsInNetWorth, holdingPosition, holdingsByAccount, investmentTotals, moneyPutIn, movedUnits, nextContribution } from "./investments.ts";
import type { InvestmentEntryRow } from "./types.ts";

let seq = 0;
const entry = (type: string, date: string, quantity: number, price: number, more: Partial<InvestmentEntryRow> = {}): InvestmentEntryRow => ({
  id: `e${(seq += 1)}`,
  holding_id: "h",
  type,
  date,
  quantity,
  price,
  fee: 0,
  cash_amount: null,
  created_at: `2026-12-01T00:00:${String(seq % 60).padStart(2, "0")}Z`,
  ...more,
});

const shares = { unit: "share" };

test("a sale takes its share of the average cost, as in the app", () => {
  const position = holdingPosition(shares, [entry("buy", "2026-01-01", 10, 100), entry("buy", "2026-02-01", 10, 200), entry("sell", "2026-03-01", 5, 300, { fee: 10 })]);
  assert.deepEqual(position, { quantity: 15, invested: 2250, price: 300, priceDate: "2026-03-01", value: 4500, income: 0, incomeHeld: 0, gain: 2250, cashDelta: 0 });
});

test("a month reads the last price known by its end", () => {
  const entries = [entry("price", "2026-07-01", 0, 120), entry("buy", "2026-06-10", 1, 100)];
  assert.equal(holdingPosition(shares, entries, "2026-05-31").value, 0);
  assert.equal(holdingPosition(shares, entries, "2026-06-30").value, 100);
  assert.equal(holdingPosition(shares, entries).value, 120);
});

test("units got for nothing keep the last price", () => {
  const position = holdingPosition(shares, [entry("buy", "2026-01-01", 10, 100), entry("buy", "2026-03-01", 1, 0)]);
  assert.deepEqual([position.quantity, position.value, position.priceDate], [11, 1100, "2026-01-01"]);
});

test("a price saved in the same instant as its purchase comes after it", () => {
  const at = { created_at: "2026-12-01T00:00:00Z" };
  assert.equal(holdingPosition(shares, [entry("price", "2026-12-01", 0, 560, at), entry("buy", "2026-12-01", 10, 400, at)]).value, 5600);
});

test("holdings add up in the account's currency, with what they did to its cash", () => {
  const holding = (id: string, currency: string) => ({ id, account_id: "a", name: id, kind: "stock", unit: "share", currency });
  const holdings = holdingsByAccount(
    [holding("apple", "USD"), holding("gold", "MYR")],
    [entry("buy", "2026-06-01", 2, 100, { holding_id: "apple", cash_amount: -800 }), entry("buy", "2026-06-15", 10, 400, { holding_id: "gold" }), entry("price", "2026-07-01", 0, 150, { holding_id: "apple" })],
  ).get("a")!;
  const convert = (amount: number, from: string, to: string) => (from === to ? amount : amount * 4);
  assert.deepEqual(investmentTotals(holdings, "MYR", convert), { value: 5200, invested: 4800, income: 0, gain: 400, cashDelta: -800 });
});

test("something tracked by its worth keeps the worth typed for a day", () => {
  const entries = [entry("buy", "2026-01-01", 1000, 1), entry("price", "2026-02-01", 0, 1100), entry("buy", "2026-03-01", 500, 1)];
  assert.deepEqual(
    [holdingPosition({ unit: "value" }, entries, "2026-02-28").value, holdingPosition({ unit: "value" }, entries).value, holdingPosition({ unit: "value" }, entries).gain],
    [1100, 1600, 100],
  );
  // The deposit behind it deleted since, a worth has nothing left to be of.
  assert.equal(holdingPosition({ unit: "value" }, entries.slice(1, 2)).value, 0);
});

test("an investment on its own goes by its account's name; a broker's holdings keep theirs", () => {
  const row = (id: string, solo: number) => ({ id, account_id: "a", kind: "metal", name: "Gold", unit: "gram", currency: "MYR", solo });
  const account = { name: "Grandma's bars", logo_id: "metal/gold" };
  const own = accountHoldings(account, holdingsByAccount([row("g", 1)], []).get("a")!);
  assert.equal(own.solo, true);
  assert.deepEqual([own.holdings[0].name, own.holdings[0].logoId], ["Grandma's bars", "metal/gold"]);
  const broker = accountHoldings(account, holdingsByAccount([row("g", 1), row("s", 0)], []).get("a")!);
  assert.equal(broker.solo, false);
  assert.equal(broker.holdings[0].name, "Gold");
  assert.equal(accountHoldings(account, []).solo, false);
});

test("what an investment pays out counts in its gain, and a split changes only its units", () => {
  const paid = [entry("buy", "2026-01-01", 10, 100), entry("dividend", "2026-02-01", 0, 50), entry("split", "2026-03-01", 10, 1)];
  const position = holdingPosition(shares, paid);
  assert.deepEqual([position.quantity, position.price, position.value, position.income, position.gain], [100, 10, 1000, 50, 50]);
  // Nine tenths moved to another account take their cost and their share of what was paid.
  const moved = holdingPosition(shares, [...paid, entry("move", "2026-04-01", -90, 10)]);
  assert.deepEqual([moved.quantity, moved.invested, moved.income, moved.gain], [10, 100, 50, 5]);
});

test("units bring what they had paid out along, and amounts round as the app does", () => {
  const arrived = holdingPosition(shares, [entry("move", "2026-04-01", 4, 100, { move_income: 20 })]);
  assert.deepEqual([arrived.income, arrived.incomeHeld, arrived.gain], [0, 20, 20]);
  assert.equal(holdingPosition(shares, [entry("buy", "2026-01-01", 1, 1.005)]).value, 1);
  // Saved in the same instant, units arrive before they leave again.
  const now = { created_at: "2026-12-01T00:00:00Z" };
  assert.equal(holdingPosition(shares, [entry("move", "2026-04-01", -4, 100, now), entry("move", "2026-04-01", 4, 100, now)]).quantity, 0);
});

test("a kind of line from a newer app changes nothing", () => {
  const entries = [entry("buy", "2026-01-01", 10, 100), entry("merger", "2026-02-01", 3, 7)];
  assert.equal(holdingPosition(shares, entries).value, 1000);
  assert.equal(holdingPosition({ unit: "value" }, [entry("buy", "2026-01-01", 500, 1), entry("merger", "2026-02-01", 3, 7)]).value, 500);
});

test("a holding that follows the market is worth its price there, as in the app", () => {
  const row = { id: "h", account_id: "a", name: "Gold", kind: "metal", unit: "gram", currency: "MYR", asset_id: "metal/gold", price_source: "auto" };
  const entries = [entry("buy", "2026-06-10", 10, 300), entry("price", "2026-07-01", 0, 9)];
  const quote = (day: string, price: number) => ({ asset_id: "metal/gold", day, price, currency: "USD" });
  const prices = [quote("2026-01-01", 1), quote("2026-06-30", 3110.34768), quote("2026-07-01", 6220.69536), { ...quote("2026-07-02", 5), asset_id: "metal/silver" }];
  const rate = (from: string, to: string) => (from === to ? 1 : 4);
  const worth = (holding: object, found = prices, at: (from: string, to: string) => number | null = rate) => {
    const [only] = holdingsByAccount([{ ...row, ...holding }], entries, found, at).get("a")!;
    return holdingPosition(only!, only!.entries).value;
  };
  assert.equal(worth({}), 8000);
  assert.equal(worth({ unit: "ounce" }), 248827.81);
  const [gold] = holdingsByAccount([row], entries, prices, rate).get("a")!;
  assert.equal(holdingPosition(gold!, gold!.entries, "2026-06-30").value, 4000);
  // The market's day can start later than the user's: the day before stands in, and none older.
  assert.equal(worth({}, [quote("2026-06-09", 3110.34768)], rate), 90);
  const first = (day: string) => holdingPosition(gold!, holdingsByAccount([row], entries.slice(0, 1), [quote(day, 3110.34768)], rate).get("a")![0]!.entries).value;
  assert.deepEqual([first("2026-06-09"), first("2026-06-08")], [4000, 3000]);
  // Typed, of another kind now, without a rate, or from an app that has none: as typed.
  for (const typed of [worth({ price_source: "manual" }), worth({ kind: "stock" }), worth({}, prices, () => null), worth({}, [])]) {
    assert.equal(typed, 90);
  }
});

test("money put in is what came from outside, as in the app", () => {
  type Row = Record<string, never>;
  const rows = (table: keyof typeof shared.tables) => (shared.tables[table] as unknown as Row[]).filter((row) => !row.deleted_at);
  for (const { ringgitPerDollar, accounts } of shared.expected) {
    const convert = (amount: number, from: string, to: string) => (from === to ? amount : from === "USD" ? amount * ringgitPerDollar : amount / ringgitPerDollar);
    const owned = holdingsByAccount(rows("investment_holdings") as never, rows("investment_entries") as never, shared.tables.market_prices, (from, to) => convert(1, from, to));
    const moves = movedUnits([...owned.values()].flat());
    const byId = new Map(rows("transactions").map((row) => [row.id as string, row]));
    const currencyOf = (id: string) => rows("accounts").find((row) => row.id === id)?.currency;
    for (const [id, expected] of Object.entries(accounts)) {
      if (id === "single") continue;
      const account = rows("accounts").find((row) => row.id === id)!;
      let transferred: number = account.starting_balance;
      for (const row of byId.values()) {
        if (row.type !== "transfer") continue;
        if (row.to_account_id === id) transferred += row.to_amount ?? row.amount;
        if (row.from_account_id === id) transferred -= row.amount;
      }
      assert.equal(moneyPutIn({ id, currency: "MYR" }, transferred, owned.get(id)!, moves, (key) => byId.get(key), currencyOf, convert), expected.invested, `${id} at ${ringgitPerDollar}`);
    }
  }
});

test("the next contribution steps as the app does, back to its day after February", () => {
  const monthly = { amount: 100, pattern: "monthly", interval: 1, anchorDay: 31, startDate: "2026-01-31" };
  assert.equal(nextContribution(monthly, "2025-12-31"), "2026-01-31");
  assert.equal(nextContribution(monthly, "2026-01-31"), "2026-02-28");
  assert.equal(nextContribution(monthly, "2026-02-28"), "2026-03-31");
  assert.equal(nextContribution({ ...monthly, interval: 3 }, "2026-02-01"), "2026-04-30");
  assert.equal(nextContribution({ ...monthly, pattern: "yearly" }, "2026-06-01"), "2027-01-31");
  assert.equal(nextContribution({ ...monthly, pattern: "weekly" }, "2026-02-07"), "2026-02-14");
  // Moved off its anchor, it keeps the day it was moved to.
  assert.equal(nextContribution({ ...monthly, anchorDay: 1, startDate: "2026-12-29" }, "2026-12-29"), "2027-01-29");
});

test("interest is worked out to the day of the backup, as in the app", () => {
  const row = { id: "h", account_id: "a", name: "Pocket", kind: "savings", unit: "value", currency: "MYR", interest_every: "daily" };
  const lines = [entry("buy", "2026-01-06", 10_000, 1), entry("rate", "2026-01-06", 0, 3.65)];
  const [pocket] = holdingsByAccount([row], lines, [], undefined, "2026-01-16").get("a")!;
  const position = holdingPosition(pocket!, pocket!.entries);
  assert.deepEqual([position.value, position.gain, position.income], [10_010, 10, 10]);
  assert.equal(holdingPosition(pocket!, pocket!.entries, "2026-01-08").value, 10_002);
  assert.deepEqual(pocket!.interest, { rate: 3.65, maturesOn: null, matured: false });

  const deposit = { ...row, interest_every: "maturity", interest_start_date: "2026-01-06", interest_matures_on: "2026-07-06", interest_renews: 1 };
  const [held] = holdingsByAccount([deposit], lines, [], undefined, "2026-07-06").get("a")!;
  assert.equal(holdingPosition(held!, held!.entries).value, 10_181);
  assert.equal(held!.interest?.maturesOn, "2027-01-06");

  // One that does not renew says when it ended, or it would look as if it went on earning.
  const ends = { ...deposit, interest_renews: 0 };
  const termOf = (today: string) => holdingsByAccount([ends], lines, [], undefined, today).get("a")![0]!.interest;
  assert.deepEqual(termOf("2026-07-05"), { rate: 3.65, maturesOn: "2026-07-06", matured: false });
  assert.deepEqual(termOf("2026-12-23"), { rate: 3.65, maturesOn: "2026-07-06", matured: true });

  // From an older app, or in a way only a newer one knows, it is money that earns nothing.
  for (const other of [{ ...row, interest_every: null }, { ...row, interest_every: "hourly" }]) {
    const [plain] = holdingsByAccount([other], lines, [], undefined, "2026-01-16").get("a")!;
    assert.equal(holdingPosition(plain!, plain!.entries).value, 10_000);
    assert.equal(plain!.interest, null);
  }
});

test("investments count in net worth only when the app's setting has them in", () => {
  const broker = { type: "investment", include_in_totals: 1 };
  assert.equal(countsInNetWorth(broker, { include_investments_in_totals: 0 }), false);
  assert.equal(countsInNetWorth(broker, { include_investments_in_totals: 1 }), true);
  assert.equal(countsInNetWorth({ ...broker, include_in_totals: 0 }, { include_investments_in_totals: 1 }), false);
  assert.equal(countsInNetWorth({ type: "debit", include_in_totals: 1 }, { include_investments_in_totals: 0 }), true);
  // A backup from an app before the setting, which counted them.
  assert.equal(countsInNetWorth(broker, {}), true);
});
