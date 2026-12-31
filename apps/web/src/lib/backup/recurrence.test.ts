import assert from "node:assert/strict";
import { test } from "node:test";
import { firstRunOnWeekdays, formatWeekdays, maxRecurrenceInterval, parseWeekdays, recurrenceFrequencyOf, storedRecurrenceOf, toggleWeekday } from "./recurrence.ts";

test("quarterly and semi-annual choices save phone-compatible monthly intervals", () => {
  assert.deepEqual(storedRecurrenceOf("quarterly", 1), { pattern: "monthly", interval: 3 });
  assert.deepEqual(storedRecurrenceOf("semiannually", 1), { pattern: "monthly", interval: 6 });
  assert.deepEqual(storedRecurrenceOf("quarterly", 2), { pattern: "monthly", interval: 6 });
  assert.deepEqual(storedRecurrenceOf("semiannually", 3), { pattern: "monthly", interval: 18 });
});

test("opening and saving existing schedules keeps their stored pattern and interval", () => {
  for (const pattern of ["daily", "weekly", "monthly", "yearly"] as const) {
    for (const interval of [1, 2, 3, 6, 9, 12, 999]) {
      const choice = recurrenceFrequencyOf(pattern, interval);
      assert.deepEqual(storedRecurrenceOf(choice.frequency, choice.interval), { pattern, interval });
    }
  }
  assert.deepEqual(recurrenceFrequencyOf("monthly", 3), { frequency: "quarterly", interval: 1 });
  assert.deepEqual(recurrenceFrequencyOf("monthly", 6), { frequency: "semiannually", interval: 1 });
  assert.deepEqual(recurrenceFrequencyOf("monthly", 9), { frequency: "monthly", interval: 9 });
});

test("scaled intervals stay inside the phone's 999 interval edit limit", () => {
  for (const frequency of ["daily", "weekly", "monthly", "quarterly", "semiannually", "yearly"] as const) {
    const max = maxRecurrenceInterval(frequency);
    assert.ok(storedRecurrenceOf(frequency, max).interval <= 999);
    assert.ok(storedRecurrenceOf(frequency, max + 1).interval > 999);
  }
});

test("weekdays are read as the app stores them, for a weekly rule only", () => {
  assert.deepEqual(parseWeekdays("weekly", "1,2,3,4,5"), [1, 2, 3, 4, 5]);
  assert.equal(parseWeekdays("daily", "1,2"), null);
  assert.equal(parseWeekdays("weekly", "3"), null);
  assert.equal(parseWeekdays("weekly", undefined), null);
});

test("a weekend is taken off an every-day rule, and put back", () => {
  const daily = { pattern: "daily" as const, interval: 1, weekdays: null, date: "2027-01-02" };
  const noSunday = { ...daily, ...toggleWeekday(daily, 0) };
  const workdays = { ...noSunday, ...toggleWeekday(noSunday, 6) };
  assert.deepEqual(workdays, { pattern: "weekly", interval: 1, weekdays: [1, 2, 3, 4, 5], date: "2027-01-04" });
  assert.deepEqual(toggleWeekday({ ...workdays, weekdays: [0, 1, 2, 3, 4, 5] }, 6), { pattern: "daily", weekdays: null });
  assert.equal(firstRunOnWeekdays("2027-01-01", [1, 5]), "2027-01-01");
});

test("weekdays in a row read as a range", () => {
  const nameOf = (day: number) => ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][day]!;
  assert.equal(formatWeekdays([1, 2, 3, 4, 5], nameOf), "Mon–Fri");
  assert.equal(formatWeekdays([0, 5, 6], nameOf), "Fri–Sun");
  assert.equal(formatWeekdays([1, 3, 5], nameOf), "Mon, Wed, Fri");
  assert.equal(formatWeekdays([0, 6], nameOf), "Sat, Sun");
});
