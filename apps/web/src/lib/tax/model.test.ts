import assert from "node:assert/strict";
import { test } from "node:test";

import { readBackup } from "../backup/parse.ts";
import { estimateTax, parseIncome, taxCountryRules } from "./engine.ts";
import { defaultTaxProfile, nextDeadline, taxBook } from "./model.ts";

const T = "2026-11-20T10:00:00.000Z";
const answers = { resident: true, marital: "single", incomeTypes: ["salary"] };

const tx = (id: string, amount: number, extra: Record<string, unknown> = {}) => ({
  id,
  type: "expense",
  amount,
  currency: "MYR",
  date: "2026-03-01",
  note: id,
  created_at: T,
  updated_at: T,
  deleted_at: null,
  ...extra,
});
const claim = (id: string, reliefKey: string, transactionId: string | null, extra: Record<string, unknown> = {}) => ({
  id,
  profile_id: "me",
  relief_key: reliefKey,
  transaction_id: transactionId,
  amount: null,
  label: null,
  date: null,
  note: null,
  created_at: T,
  updated_at: T,
  deleted_at: null,
  ...extra,
});

function backup(tables: Record<string, unknown> = {}) {
  return readBackup({
    version: 3,
    exportedAt: T,
    tables: {
      accounts: [{ id: "sgd", name: "DBS", type: "debit", currency: "SGD" }],
      transactions: [
        tx("laptop", 1299, { receipt_uri: "receipts/laptop.jpg", date: "2026-02-02" }),
        tx("books", 156, { date: "2026-02-18" }),
        tx("gone", 500, { deleted_at: T }),
        // Spent in dollars, saved with its ringgit value.
        tx("racket", 100, { currency: "USD", reporting_currency: "MYR", reporting_amount: 450 }),
        tx("dentist", 300),
        tx("tithe", 100),
        // In Singapore dollars with no ringgit value anywhere: it cannot be valued.
        tx("clinic", 80, { currency: "SGD", account_id: "sgd", account_amount: 80 }),
        // Spent the year before, and money in rather than out.
        tx("lastYear", 700, { date: "2025-12-31" }),
        tx("salary", 5_000, { type: "income" }),
      ],
      tax_profiles: [
        {
          id: "me",
          ledger_id: "default",
          country: "MY",
          year: 2026,
          name: "Nelson",
          answers_json: JSON.stringify(answers),
          income_json: JSON.stringify({ salary: 60_000, withheld: 3_000, confirmed: true }),
          sort_order: 0,
          created_at: T,
          updated_at: T,
          deleted_at: null,
        },
        {
          id: "old",
          country: "MY",
          year: 2026,
          name: "Deleted",
          answers_json: "{}",
          income_json: "{}",
          created_at: T,
          updated_at: T,
          deleted_at: T,
        },
      ],
      tax_claims: [
        claim("c1", "lifestyle", "laptop"),
        claim("c2", "lifestyle", "books"),
        // The entry was deleted after it was claimed: the claim drops out.
        claim("c3", "lifestyle", "gone"),
        // A deleted claim.
        claim("c4", "lifestyle", "laptop", { deleted_at: T }),
        claim("c5", "lifestyle", null, { amount: 200, label: "Gym app", date: "2026-04-01" }),
        claim("c6", "sports", "racket"),
        claim("c7", "epf", null, { amount: 3_000, label: "EPF statement", date: "2026-12-31" }),
        // An amount tagged to an entry, less than it.
        claim("c8", "dental", "dentist", { amount: 120 }),
        // A line these answers no longer give (no zakat): set aside, not counted.
        claim("c9", "zakat", "tithe"),
        // Not this year's, and not the line's kind: set aside too.
        claim("c12", "lifestyle", "lastYear"),
        claim("c13", "lifestyle", "salary"),
        claim("c10", "checkup", "clinic"),
        // Another (deleted) profile's claim.
        claim("c11", "lifestyle", "books", { profile_id: "old" }),
      ],
      ...tables,
    },
  });
}

test("a profile's estimate counts its live claims as the app does", () => {
  const book = taxBook(backup().tables, "MYR");
  assert.equal(book.length, 1);
  const [{ profile, view }] = book;
  assert.equal(profile.name, "Nelson");
  assert.ok(view);

  const line = (key: string) => view.resultByLine.get(key)!;
  assert.equal(line("individual").allowed, 9_000);
  assert.equal(line("lifestyle").claimed, 1_299 + 156 + 200);
  assert.equal(line("sports").claimed, 450);
  assert.equal(line("epf").claimed, 3_000);
  assert.equal(line("dental").claimed, 120);
  assert.equal(line("checkup").claimed, 0);
  assert.equal(view.resultByLine.has("zakat"), false);

  // 60,000 less 14,225 of reliefs is 45,775 chargeable: 150 + 450 + 646.50 of
  // tax, less the 3,000 withheld from pay, is a 1,753.50 refund.
  assert.equal(view.estimate.reliefs, 9_000 + 1_655 + 450 + 3_000 + 120);
  assert.equal(view.estimate.chargeableIncome, 45_775);
  assert.equal(view.estimate.taxPayable, 1_246.5);
  assert.equal(view.estimate.balance, -1_753.5);
  assert.equal(view.filing.form, "BE");

  // The same figures as the app's engine given the same totals.
  const rules = taxCountryRules("MY")!.rules(2026, answers)!;
  const totals = new Map([
    ["lifestyle", 1_655],
    ["sports", 450],
    ["epf", 3_000],
    ["dental", 120],
    ["checkup", 0],
  ]);
  assert.deepEqual(view.estimate, estimateTax(rules, totals, parseIncome({ salary: 60_000, withheld: 3_000, confirmed: true })));
});

test("claims list newest first, with their receipts and values", () => {
  const view = taxBook(backup().tables, "MYR")[0].view!;
  const lifestyle = view.claimsByLine.get("lifestyle")!;
  assert.deepEqual(
    lifestyle.map((c) => [c.id, c.value, c.hasReceipt, c.missingReceipt]),
    [
      // Typed in on a receipt line with no photo of its own: missing too.
      ["c5", 200, false, true],
      ["c2", 156, false, true],
      ["c1", 1_299, true, false],
    ],
  );
  assert.equal(view.claimsByLine.get("dental")![0].value, 120);
  assert.equal(view.claimsByLine.get("checkup")![0].value, null);
  // Set aside: a line the answers do not give, and entries the line cannot take.
  assert.equal(view.claimsByLine.has("zakat"), false);
  // Books, the racket, the dentist and the clinic (entries), and the gym app
  // (typed in): claims on receipt lines with no photo.
  assert.deepEqual(view.missingReceipts.map((c) => c.id).sort(), ["c10", "c2", "c5", "c6", "c8"]);
  // EPF is a statement: no receipt needed, typed in or not.
  assert.equal(view.claimsByLine.get("epf")![0].missingReceipt, false);
});

test("a typed-in amount's own receipt photo counts as its receipt", () => {
  const data = backup();
  const gym = data.tables.tax_claims!.find((c) => c.id === "c5")!;
  gym.receipt_uri = "receipts/gym.jpg";
  const view = taxBook(data.tables, "MYR")[0].view!;
  const claim = view.claimsByLine.get("lifestyle")!.find((c) => c.id === "c5")!;
  assert.equal(claim.hasReceipt, true);
  assert.equal(claim.missingReceipt, false);
  assert.equal(view.missingReceipts.some((c) => c.id === "c5"), false);
});

test("a backup from an app without Tax Relief still opens, with no profiles", () => {
  const old = readBackup({ version: 3, tables: { accounts: [], transactions: [tx("a", 10)] } });
  assert.equal(old.tables.tax_profiles, undefined);
  assert.deepEqual(taxBook(old.tables, "MYR"), []);
  assert.equal(defaultTaxProfile([], "2026-12-04"), null);
});

test("a year this page does not know keeps its profile, with no view", () => {
  const book = taxBook(
    backup({
      tax_profiles: [
        {
          id: "future",
          country: "MY",
          year: 2031,
          name: "Later",
          answers_json: "not json",
          created_at: T,
          updated_at: T,
        },
      ],
      tax_claims: [],
    }).tables,
    "MYR",
  );
  assert.equal(book.length, 1);
  assert.equal(book[0].view, null);
  assert.deepEqual(book[0].profile.answers, {});
});

test("the profile opened first is the oldest still in its filing season, else the latest", () => {
  const profile = (id: string, year: number, sort = 0) => ({
    id,
    country: "MY",
    year,
    name: id,
    sort_order: sort,
    created_at: T,
    updated_at: T,
  });
  const book = taxBook(
    backup({
      tax_profiles: [profile("b", 2027), profile("a", 2026), profile("c", 2026, 1)],
      tax_claims: [],
    }).tables,
    "MYR",
  );
  assert.deepEqual(
    book.map((e) => e.profile.id),
    ["a", "c", "b"],
  );
  // In May 2027 YA2026 is still being filed; in August it is YA2027's turn.
  assert.equal(defaultTaxProfile(book, "2027-05-01")?.profile.id, "a");
  assert.equal(defaultTaxProfile(book, "2027-08-01")?.profile.id, "b");
  assert.equal(defaultTaxProfile(book, "2030-01-01")?.profile.id, "b");
  // YA2027 is a budget not yet law.
  assert.equal(book[2].view?.rules.status, "proposed");
});

test("the next deadline is the first instalment still ahead", () => {
  const rules = taxCountryRules("MY")!;
  const filing = rules.filing(2026, { ...answers, incomeTypes: ["salary", "business"] });
  assert.equal(filing.form, "B");
  assert.equal(nextDeadline(filing, "2026-11-20")?.date, "2027-01-01");
  assert.equal(nextDeadline(filing, "2027-02-01"), null);
  assert.equal(nextDeadline(rules.filing(2026, answers), "2026-01-01"), null);
});

test("a Singapore profile computes YA2027 tax with 250% donations, CPF and SRS", () => {
  const sgAnswers = {
    resident: true,
    citizenship: "citizen_pr",
    ageBand: "under55",
    marital: "single",
    incomeTypes: ["salary"],
    nsmanSelf: "general_active",
  };
  const book = taxBook(
    backup({
      transactions: [
        tx("ipc", 1_000, { currency: "SGD", date: "2026-06-15", receipt_uri: "receipts/ipc.jpg" }),
        tx("sub", 500, { currency: "SGD", date: "2026-03-10", receipt_uri: "receipts/sub.jpg" }),
      ],
      tax_profiles: [
        {
          id: "sg-me",
          country: "SG",
          year: 2026,
          name: "Wei Lin",
          answers_json: JSON.stringify(sgAnswers),
          income_json: JSON.stringify({ salary: 100_000, confirmed: true }),
          sort_order: 0,
          created_at: T,
          updated_at: T,
          deleted_at: null,
        },
      ],
      tax_claims: [
        claim("sg1", "sg_cpf_employee", null, { profile_id: "sg-me", amount: 18_000, label: "CPF statement", date: "2026-12-31" }),
        claim("sg2", "sg_srs", null, { profile_id: "sg-me", amount: 15_300, label: "DBS SRS", date: "2026-12-01" }),
        claim("sg3", "sg_donations", "ipc", { profile_id: "sg-me" }),
        claim("sg4", "sg_employment_expense", "sub", { profile_id: "sg-me" }),
      ],
    }).tables,
    "SGD",
  );
  assert.equal(book.length, 1);
  const [{ view }] = book;
  assert.ok(view);
  assert.equal(taxCountryRules("SG")!.yearLabel(2026), "YA2027");
  assert.equal(view.filing.form, "B1");
  assert.equal(view.filing.dueDate, "2027-04-18");
  // Employment expenses: 500 -> aggregate income = 99,500 (separate from donations).
  // Automatic: 1,000 EIR + 3,000 NSman = 4,000. Claimed: 18,000 CPF + 15,300 SRS = 33,300. Total reliefs = 37,300.
  // Donations: 1,000 * 2.5 = 2,500. Chargeable = 99,500 - 2,500 - 37,300 = 59,700.
  // Tax on 59,700: 550 (first 40k) + 7% * 19,700 (1,379) = 1,929.
  assert.equal(view.estimate.employmentExpenses, 500);
  assert.equal(view.estimate.donations, 2_500);
  assert.equal(view.estimate.reliefs, 37_300);
  assert.equal(view.estimate.chargeableIncome, 59_700);
  assert.equal(view.estimate.taxPayable, 1_929);
  assert.equal(view.estimate.balance, 1_929);
  assert.equal(view.missingReceipts.length, 0);
});

test("every claim is its amount: not capped by, and not set aside for, its entry", () => {
  const view = taxBook(
    backup({
      tax_claims: [
        // More than the entry (edited down since): still the amount.
        claim("more", "dental", "dentist", { amount: 450, label: "Crown", date: "2026-05-02" }),
        // Tagged to last year's entry and to an income entry: the amount counts.
        claim("old", "lifestyle", "lastYear", { amount: 70, label: "Laptop bag" }),
        claim("inc", "lifestyle", "salary", { amount: 30 }),
        // The tagged entry was deleted, or never came over: set aside.
        claim("gone", "lifestyle", "gone", { amount: 500 }),
        claim("missing", "lifestyle", "nowhere", { amount: 40 }),
        // An older app's claim with no amount: the whole entry, as before.
        claim("whole", "sports", "racket"),
        claim("wholeOld", "lifestyle", "lastYear"),
      ],
    }).tables,
    "MYR",
  )[0].view!;
  assert.equal(view.resultByLine.get("dental")!.claimed, 450);
  assert.equal(view.resultByLine.get("lifestyle")!.claimed, 100);
  assert.equal(view.resultByLine.get("sports")!.claimed, 450);
  assert.deepEqual(
    view.claimsByLine
      .get("lifestyle")!
      .map((c) => c.id)
      .sort(),
    ["inc", "old"],
  );
  const crown = view.claimsByLine.get("dental")![0];
  assert.equal(crown.label, "Crown");
  // Its own date comes before its entry's.
  assert.equal(crown.date, "2026-05-02");
  // With no date of its own, its entry's.
  assert.equal(view.claimsByLine.get("lifestyle")!.find((c) => c.id === "old")!.date, "2025-12-31");
});

test("a claim's receipts are its entry's and its own, every one of them", () => {
  const view = taxBook(
    backup({
      transactions: [
        tx("desk", 800, {
          receipt_uri: "receipts/desk.jpg",
          extra_receipt_uris: JSON.stringify(["receipts/desk-2.jpg", "receipts/desk.jpg", "receipts/warranty.pdf"]),
        }),
        // An older app cleared the first but the rest stayed.
        tx("chair", 300, { receipt_uri: null, extra_receipt_uris: '["receipts/chair.jpg"]' }),
        // Not a list: no extras.
        tx("lamp", 60, { extra_receipt_uris: "[not json" }),
      ],
      tax_claims: [
        claim("desk", "lifestyle", "desk", { amount: 800, receipt_uri: "receipts/desk-claim.jpg", extra_receipt_uris: '["receipts/desk-2.jpg"]' }),
        claim("chair", "lifestyle", "chair", { amount: 300 }),
        claim("lamp", "lifestyle", "lamp", { amount: 60 }),
        claim("typed", "lifestyle", null, { amount: 99, label: "Course", receipt_uri: "receipts/course.jpg", extra_receipt_uris: '["receipts/course-2.jpg", 7, ""]' }),
      ],
    }).tables,
    "MYR",
  )[0].view!;
  const byId = new Map(view.claimsByLine.get("lifestyle")!.map((c) => [c.id, c]));
  assert.deepEqual(byId.get("desk")!.receipts, ["receipts/desk.jpg", "receipts/desk-2.jpg", "receipts/warranty.pdf", "receipts/desk-claim.jpg"]);
  assert.deepEqual(byId.get("chair")!.receipts, ["receipts/chair.jpg"]);
  assert.equal(byId.get("chair")!.hasReceipt, true);
  assert.deepEqual(byId.get("lamp")!.receipts, []);
  assert.equal(byId.get("lamp")!.missingReceipt, true);
  assert.deepEqual(byId.get("typed")!.receipts, ["receipts/course.jpg", "receipts/course-2.jpg"]);
  assert.deepEqual(
    view.missingReceipts.map((c) => c.id),
    ["lamp"],
  );
});
