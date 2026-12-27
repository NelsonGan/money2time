import { readFileSync } from 'node:fs';
import path from 'node:path';

// SwiftUI flattens both ForEach collections in a lazy grid. Integer day
// offsets collided with the leading blank cells, hiding October 1–3, 2026. A
// month of days is told apart by its full date keys, including a financial
// month spanning two months with repeated day numbers.
const source = (file: string) =>
  readFileSync(path.resolve(__dirname, '../../plugins/widgets/ios', file), 'utf8');

it.each([
  ['CalendarView', 'SpendingWidgets.swift', 'data.days'],
  ['BillsMonthView', 'PlanningWidgets.swift', 'data.month'],
])('%s identifies dates by their full date, not by offsets', (name, file, days) => {
  const view = new RegExp(`struct ${name}: View \\{([\\s\\S]*?)\\n\\}`).exec(source(file))?.[1];
  expect(view).toContain(`ForEach(${days}, id: \\.dayKey)`);
  expect(view).not.toContain(`ForEach(Array(${days}.enumerated())`);
});
