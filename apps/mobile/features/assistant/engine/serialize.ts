import type { Cell, Dataset, ToolOutput } from './types';
import { isToolError } from './types';

/**
 * What the model reads for a tool result: the dataset as compact JSON, its
 * columns once and each row as an array, without the app-only `_` fields. A
 * hundred-row series costs a few hundred tokens this way rather than a few
 * thousand as objects.
 */
export function toolResultText(output: ToolOutput): string {
  if (isToolError(output)) return JSON.stringify(output);
  return JSON.stringify(modelView(output));
}

export function modelView(dataset: Dataset): Record<string, unknown> {
  const keys = dataset.columns.map((column) => column.key);
  // Extra row fields a tool added beyond its declared columns still matter
  // to the model (a goal's target, a foreign amount), so they are appended.
  const extra = new Set<string>();
  for (const row of dataset.rows) {
    for (const key of Object.keys(row)) {
      if (!key.startsWith('_') && !keys.includes(key)) extra.add(key);
    }
  }
  const cols = [...keys, ...extra];
  const rows = dataset.rows.map((row) =>
    cols.map((key): Cell => (row[key] === undefined ? null : row[key])),
  );
  // App-only meta (`_current`) stays on the phone like the row fields.
  const meta = Object.fromEntries(
    Object.entries(dataset.meta).filter(([key]) => !key.startsWith('_')),
  );
  return { ref: dataset.ref, kind: dataset.kind, ...meta, cols, rows };
}
