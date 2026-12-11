import assert from "node:assert/strict";
import { test } from "node:test";
import { compareNewestFirst, TIE_KEY_MIN } from "./order.ts";

const at = (id: string, wall: string, extra: { createdAt?: string; dayOrder?: number | null } = {}) => ({
  id,
  date: new Date(wall),
  createdAt: extra.createdAt ?? "2026-12-11T00:00:00.000Z",
  dayOrder: extra.dayOrder ?? null,
});
const order = (rows: ReturnType<typeof at>[]) => [...rows].sort(compareNewestFirst).map((row) => row.id);

test("orders by day, then time, then the newest created", () => {
  const rows = [
    at("yesterday", "2026-12-10T21:00:00"),
    at("plain-old", "2026-12-11T00:00:00", { createdAt: "2026-12-11T01:00:00.000Z" }),
    at("plain-new", "2026-12-11T00:00:00", { createdAt: "2026-12-11T02:00:00.000Z" }),
    at("evening", "2026-12-11T18:30:00"),
  ];
  assert.deepEqual(order(rows), ["evening", "plain-new", "plain-old", "yesterday"]);
});

test("a slot places a dragged row without its time changing", () => {
  const rows = [
    at("evening", "2026-12-11T20:00:00"),
    at("morning", "2026-12-11T08:00:00"),
    at("late", "2026-12-11T23:00:00", { dayOrder: 14 * 3_600_000 }),
    at("bottom", "2026-12-11T21:00:00", { dayOrder: -1 }),
    at("plain", "2026-12-11T00:00:00"),
  ];
  assert.deepEqual(order(rows), ["evening", "late", "morning", "plain", "bottom"]);
});

test("a tie key orders a row among the rows at its own time", () => {
  const rows = [
    at("newer", "2026-12-11T00:00:00", { createdAt: "2026-12-11T05:00:00.000Z" }),
    at("dragged", "2026-12-11T00:00:00", { createdAt: "2026-12-11T01:00:00.000Z", dayOrder: Date.parse("2026-12-11T06:00:00Z") }),
    at("timed", "2026-12-11T09:00:00", { dayOrder: TIE_KEY_MIN * 100 }),
  ];
  assert.deepEqual(order(rows), ["timed", "dragged", "newer"]);
});

test("rows the app does not store come after stored rows at the same moment", () => {
  const payback = { id: "payback", date: new Date("2026-12-11T12:00:00") };
  const stored = at("stored", "2026-12-11T12:00:00");
  assert.deepEqual([payback, stored].sort(compareNewestFirst).map((row) => row.id), ["stored", "payback"]);
});
