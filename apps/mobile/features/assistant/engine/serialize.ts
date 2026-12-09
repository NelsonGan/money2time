import type { Cell, Dataset, ToolOutput } from './types';
import { isToolError } from './types';

/**
 * The longest tool result the model is sent. The Worker refuses any block
 * over 20,000 characters (after the question's credit is taken), so a result
 * stays well under it: rows past this are left out and the result says so.
 */
export const MAX_RESULT_CHARS = 16_000;
/** The longest text one cell or field carries to the model (a long note). */
const MAX_TEXT_CHARS = 500;

function clip(value: Cell): Cell {
  return typeof value === 'string' && value.length > MAX_TEXT_CHARS
    ? `${value.slice(0, MAX_TEXT_CHARS - 1)}…`
    : value;
}

/**
 * What the model reads for a tool result: the dataset as compact JSON, its
 * columns once and each row as an array, without the app-only `_` fields. A
 * hundred-row series costs a few hundred tokens this way rather than a few
 * thousand as objects. A result too long to send keeps as many rows as fit
 * (a time series its latest ones) and says how many were left out; the
 * totals in its meta still cover them all.
 */
export function toolResultText(output: ToolOutput): string {
  if (isToolError(output)) {
    const text = JSON.stringify(output);
    if (text.length <= MAX_RESULT_CHARS) return text;
    return JSON.stringify({
      error: output.error.slice(0, MAX_RESULT_CHARS / 2),
      ...(output.hint ? { hint: output.hint.slice(0, MAX_RESULT_CHARS / 4) } : {}),
    });
  }
  const view = modelView(output);
  const full = JSON.stringify(view);
  if (full.length <= MAX_RESULT_CHARS) return full;

  const rows = (view.rows as Cell[][]).map((row) => row.map(clip));
  const meta = Object.fromEntries(
    Object.entries(view).map(([key, value]) => [
      key,
      key === 'rows' || key === 'cols' ? value : clip(value as Cell),
    ]),
  );
  // A time series keeps its latest rows; a ranked list its top ones.
  const fromEnd = output.kind === 'series';
  const textWith = (count: number) => {
    const kept = fromEnd ? rows.slice(rows.length - count) : rows.slice(0, count);
    const omitted = rows.length - count;
    return JSON.stringify({
      ...meta,
      ...(omitted > 0
        ? {
            truncated: `${omitted} of ${rows.length} rows left out to fit (${
              fromEnd ? 'the earliest' : 'the last'
            }); totals cover them all. Ask for a shorter range or a coarser group for the rest.`,
          }
        : {}),
      rows: kept,
    });
  };
  // The most rows that fit, found by halving.
  let low = 0;
  let high = rows.length;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (textWith(mid).length <= MAX_RESULT_CHARS) low = mid;
    else high = mid - 1;
  }
  const text = textWith(low);
  if (text.length <= MAX_RESULT_CHARS) return text;
  // Even without rows the meta is too long: only what the result is.
  return JSON.stringify({
    ref: output.ref,
    kind: output.kind,
    truncated: 'The result was too long to send; ask for a narrower one.',
  });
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
