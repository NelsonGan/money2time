import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { dayKeyOf, financialMonthRange, isCalendarMonth, parseLocalDate, setPhoneTimeZone } from "./dates.ts";

afterEach(() => setPhoneTimeZone(null));

const wallClockOf = (date: Date | null) =>
  date && [dayKeyOf(date), date.getHours(), date.getMinutes(), date.getSeconds(), date.getMilliseconds()];

test("a day without a time is that day, whatever zone the phone is in", () => {
  setPhoneTimeZone("Asia/Ho_Chi_Minh");
  assert.deepEqual(wallClockOf(parseLocalDate("2026-12-01")), ["2026-12-01", 0, 0, 0, 0]);
});

test("a day with its clock time is that wall clock, not shifted to the phone's zone", () => {
  // Entered at 23:30 in Kuala Lumpur, exported from a phone now in Hanoi.
  setPhoneTimeZone("Asia/Ho_Chi_Minh");
  assert.deepEqual(wallClockOf(parseLocalDate("2026-12-01T23:30:05.120")), [
    "2026-12-01",
    23,
    30,
    5,
    120,
  ]);
});

test("an instant from an older backup is still read on the phone's clock", () => {
  setPhoneTimeZone("Asia/Kuala_Lumpur");
  assert.equal(dayKeyOf(parseLocalDate("2026-11-30T16:00:00.000Z")!), "2026-12-01");
  setPhoneTimeZone("Asia/Ho_Chi_Minh");
  assert.equal(dayKeyOf(parseLocalDate("2026-11-30T16:00:00.000Z")!), "2026-11-30");
});

test("text that is not a date is no date", () => {
  assert.equal(parseLocalDate("soon"), null);
  assert.equal(parseLocalDate(""), null);
  assert.equal(parseLocalDate(null), null);
});

test("a month is a calendar month only when it runs from the 1st to its last day", () => {
  const whole = (key: string, cycle: Parameters<typeof financialMonthRange>[1]) => {
    const { start, end } = financialMonthRange(key, cycle);
    return isCalendarMonth(start, end);
  };
  assert.equal(whole("2026-11", { defaultDay: 1, overrides: {} }), true);
  assert.equal(whole("2028-02", { defaultDay: 1, overrides: {} }), true);
  assert.equal(whole("2026-11", { defaultDay: 25, overrides: {} }), false);
  // Starts on the 1st but runs into a December pinned to the 5th.
  assert.equal(whole("2026-11", { defaultDay: 1, overrides: { "2026-12": 5 } }), false);
});
