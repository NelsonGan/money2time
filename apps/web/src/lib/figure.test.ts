import assert from "node:assert/strict";
import { test } from "node:test";

import { figureEms } from "./figure.ts";

/** What each figure measures in a browser, in ems, at the weight and spacing the site sets them in. */
const MEASURED: [string, number][] = [
  ["$4.50", 2.5],
  ["$2,800", 3.09],
  ["62,40 USD", 4.5],
  ["4,50 US$", 3.85],
  ["R 9 500", 3.37],
  ["₹32,000", 3.73],
  ["₱15,000", 3.58],
  ["25 min", 2.9],
  ["10 мин", 2.98],
];

test("a figure never sets wider than it is expected to, nor much narrower", () => {
  for (const [text, ems] of MEASURED) {
    const expected = figureEms(text);
    assert.ok(expected >= ems, `${text}: ${expected} is narrower than ${ems}`);
    assert.ok(expected <= ems * 1.12, `${text}: ${expected} is far wider than ${ems}`);
  }
});

test("marks that sit on another letter take no width", () => {
  assert.equal(figureEms("घंटे"), figureEms("घट"));
});
