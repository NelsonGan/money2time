import assert from "node:assert/strict";
import { test } from "node:test";
import { balancesByAlbum, billPayer, isPayBackPart, netByCurrency, netByPerson, owedToPayers, partyKey, sharedAlbumIds } from "./split-payer.ts";

const dinner = [
  { id: "me", transaction_id: "dinner", amount: 30, is_self: 1 },
  { id: "aisha", transaction_id: "dinner", person_name: " Aisha ", amount: 0, is_payer: 1, share_amount: 30 },
  { id: "ben", transaction_id: "dinner", person_name: "Ben", amount: 0, share_amount: 30 },
];
const hotel = [
  { id: "h-me", transaction_id: "hotel", amount: 200, is_self: 1 },
  { id: "h-aisha", transaction_id: "hotel", person_name: "Aisha", amount: 200 },
];

test("the payer is the friend whose row carries is_payer; a bill the user paid has none", () => {
  assert.equal(billPayer(dinner)?.id, "aisha");
  assert.equal(billPayer(hotel), null);
  // Rows from an app before the column read as a bill the user paid.
  assert.equal(billPayer([{ id: "x", transaction_id: "t", amount: 10 }]), null);
  assert.equal(billPayer([{ id: "x", transaction_id: "t", amount: 10, is_payer: 1, is_self: 1 }]), null);
  assert.equal(billPayer([{ id: "x", transaction_id: "t", amount: 10, is_payer: 1, part_of_split_id: "root" }]), null);
});

test("the user owes the payer their own share, once per bill", () => {
  assert.deepEqual(owedToPayers([...dinner, ...hotel], () => 0), [{ txId: "dinner", splitId: "aisha", person: "Aisha", key: "aisha", amount: 30, paidAt: null }]);
});

test("a debt paid back carries when; a bill with no Me row owes the expense itself", () => {
  const paid = dinner.map((row) => (row.id === "aisha" ? { ...row, paid_at: "2026-11-12T08:00:00.000Z" } : row));
  assert.equal(owedToPayers(paid, () => 0)[0].paidAt, "2026-11-12T08:00:00.000Z");
  assert.equal(owedToPayers([dinner[1]], () => 42)[0].amount, 42);
});

test("balances net per person, biggest either way first", () => {
  const balances = netByPerson(
    [
      { person: "Aisha", amountBase: 200 },
      { person: "Ben", amountBase: 20 },
    ],
    [
      { person: "aisha", amountBase: 30 },
      { person: "Cal", amountBase: 250 },
    ],
  );
  assert.deepEqual(balances, [
    { person: "Cal", net: -250, count: 1 },
    { person: "Aisha", net: 170, count: 2 },
    { person: "Ben", net: 20, count: 1 },
  ]);
});

test("a part paid back leaves what is still owed on the Me row", () => {
  const partPaid = [
    { id: "me", transaction_id: "dinner", amount: 20, is_self: 1 },
    { id: "aisha", transaction_id: "dinner", person_name: "Aisha", amount: 0, is_payer: 1, share_amount: 30 },
    { id: "part", transaction_id: "dinner", person_name: "Aisha", amount: 0, share_amount: 10, part_of_split_id: "aisha", paid_at: "2026-11-08T09:00:00.000Z", paid_transaction_id: "tx" },
  ];
  assert.equal(owedToPayers(partPaid, () => 0)[0].amount, 20);
  assert.deepEqual(partPaid.map(isPayBackPart), [false, false, true]);
  // A friend's part payment on a bill the user paid keeps its amount in `amount`.
  assert.equal(isPayBackPart({ id: "x", transaction_id: "t", amount: 10, part_of_split_id: "root", paid_at: "2026-11-08" }), false);
});

test("a real user is one person whatever name they were typed under", () => {
  assert.equal(partyKey(" Aisha "), "aisha");
  assert.equal(partyKey("Aisha", "u1"), "member:u1");
  const balances = netByPerson(
    [
      { person: "Aisha", key: "member:u1", amountBase: 40 },
      { person: "Aisha B.", key: "member:u1", amountBase: 10 },
      { person: "Aisha", key: "aisha", amountBase: 5 },
    ],
    [],
  );
  assert.deepEqual(balances, [
    { person: "Aisha", key: "member:u1", net: 50, count: 2 },
    { person: "Aisha", key: "aisha", net: 5, count: 1 },
  ]);
});

test("a shared album answers for its own bills, and the people list for the rest", () => {
  const balances = balancesByAlbum(
    [
      { person: "Aisha", amountBase: 30, amount: 30, currency: "USD", txId: "dinner" },
      { person: "Ben", amountBase: 30, amount: 30, currency: "USD", txId: "dinner" },
      { person: "Aisha", amountBase: 12, amount: 12, currency: "USD", txId: "lunch" },
    ],
    [{ person: "aisha", amountBase: 40, amount: 40, currency: "USD", txId: "boat" }],
    [
      { id: "bali", name: "Bali trip", txIds: ["dinner", "boat"] },
      { id: "quiet", name: "Nothing open", txIds: ["paid"] },
    ],
    new Set(["bali", "quiet"]),
  );
  assert.deepEqual(balances.people, [{ person: "Aisha", net: 12, count: 1 }]);
  assert.deepEqual(balances.albums, [
    {
      id: "bali",
      name: "Bali trip",
      net: 20,
      netByCurrency: [{ currency: "USD", amount: 20 }],
      people: [
        { person: "Ben", net: 30, count: 1 },
        { person: "Aisha", net: -10, count: 2 },
      ],
    },
  ]);
});

test("an album of the user's own is settled on the Balances page like any bill", () => {
  const balances = balancesByAlbum(
    [
      { person: "Aisha", amountBase: 30, amount: 30, currency: "USD", txId: "dinner" },
      { person: "Ben", amountBase: 20, amount: 20, currency: "USD", txId: "taxi" },
    ],
    [],
    [
      { id: "bali", name: "Bali trip", txIds: ["dinner"] },
      { id: "home", name: "Weekend", txIds: ["taxi"] },
    ],
    new Set(["bali"]),
  );
  assert.deepEqual(balances.people, [{ person: "Ben", net: 20, count: 1 }]);
  assert.deepEqual(
    balances.albums.map((album) => album.id),
    ["bali"],
  );
});

test("an album is shared when its group's bills are in the data", () => {
  const ids = sharedAlbumIds([{ albumGroupId: "bali" }, {}, { albumGroupId: "bali" }, { albumGroupId: "ski" }]);
  assert.deepEqual([...ids].sort(), ["bali", "ski"]);
});

test("an album's balance stays in each currency, never converted, the main currency first", () => {
  const balances = balancesByAlbum(
    [{ person: "Tess", amountBase: 49.5, amount: 49.5, currency: "MYR", txId: "food" }],
    [
      { person: "Tess", amountBase: 48, amount: 48, currency: "MYR", txId: "groceries" },
      { person: "Tess", amountBase: 138.6, amount: 33, currency: "USD", txId: "hotel" },
    ],
    [{ id: "vn", name: "Vietnam Trip", txIds: ["food", "groceries", "hotel"] }],
    new Set(["vn"]),
    "MYR",
  );
  assert.deepEqual(balances.albums[0].netByCurrency, [
    { currency: "MYR", amount: 1.5 },
    { currency: "USD", amount: -33 },
  ]);
  assert.equal(balances.albums[0].net, -137.1);
});

test("a currency that nets to nothing is left out of an album's balance", () => {
  assert.deepEqual(netByCurrency([{ amount: 10, currency: "EUR" }, { amount: 5, currency: "USD" }], [{ amount: 10, currency: "EUR" }]), [
    { currency: "USD", amount: 5 },
  ]);
});

test("balancesByAlbum converts multi-currency, foreign-only and level shared album nets with toMain", () => {
  const rates: Record<string, number> = { MYR: 1, JPY: 0.03 };
  const toMain = (amount: number, currency: string) => (rates[currency] ? amount * rates[currency] : null);
  const multi = balancesByAlbum(
    [{ person: "Alice", amountBase: 50, amount: 50, currency: "MYR", txId: "b1" }],
    [],
    [{ id: "jp", name: "Japan", txIds: ["b1"] }],
    new Set(["jp"]),
    "MYR",
    () => ({ netByCurrency: [{ currency: "MYR", amount: 10 }, { currency: "JPY", amount: -10000 }], count: 2 }),
    toMain,
  );
  assert.equal(multi.albums[0].net, -290);

  const foreignOnly = balancesByAlbum(
    [],
    [],
    [{ id: "jp", name: "Japan", txIds: [] }],
    new Set(["jp"]),
    "MYR",
    () => ({ netByCurrency: [{ currency: "JPY", amount: -10000 }], count: 1 }),
    toMain,
  );
  assert.equal(foreignOnly.albums[0].net, -300);

  const level = balancesByAlbum(
    [{ person: "Alice", amountBase: 50, amount: 50, currency: "MYR", txId: "b1" }],
    [],
    [{ id: "jp", name: "Japan", txIds: ["b1"] }],
    new Set(["jp"]),
    "MYR",
    () => ({ netByCurrency: [], count: 1 }),
    toMain,
  );
  assert.equal(level.albums[0].net, 0);
});
