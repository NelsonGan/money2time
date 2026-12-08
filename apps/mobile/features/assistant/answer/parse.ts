import type { Dataset } from '../engine/types';

/** Chart types the model can ask for (the system prompt lists them). */
export const CHART_TYPES = [
  'stats',
  'bar',
  'donut',
  'line',
  'columns',
  'stacked',
  'heatmap',
  'transactions',
  'budget',
  'accounts',
  'recurring',
  'table',
] as const;
export type ChartType = (typeof CHART_TYPES)[number];

export type StatUnit = 'money' | 'hours' | 'count' | 'percent';

export interface StatItem {
  label: string;
  value: number;
  unit: StatUnit;
  /** Fraction against a baseline: 0.35 = up 35%. */
  change?: number | null;
}

export interface ChartSpec {
  type: ChartType;
  ref?: string;
  title?: string;
  limit?: number;
  average?: boolean;
  columns?: string[];
  items?: StatItem[];
}

export type AnswerPart =
  | { kind: 'text'; text: string }
  | { kind: 'chart'; spec: ChartSpec }
  | { kind: 'chart_error'; raw: string };

export interface ParsedAnswer {
  parts: AnswerPart[];
  followups: string[];
}

// The language, then anything else on the fence's line: the model sometimes
// writes stray characters after it (```followups">), which must not leave the
// block on screen as text. Only stray symbols or JSON after a language,
// though: prose or punctuation after an inline ```code``` ("``` is the
// total", "```.") is not a fence opening.
const FENCE = /```(?:([a-zA-Z_-]+)([^\S\n]*(?:[^\w\s`][^\n`]*)?)|[^\S\n]*)\n([\s\S]*?)(?:```|$)/g;
const UNITS: StatUnit[] = ['money', 'hours', 'count', 'percent'];

/**
 * Splits the model's answer into prose, chart requests and follow-up
 * questions. Tolerant: a chart block it cannot read becomes `chart_error`
 * (not shown to the user), a missing follow-ups block gives none, and an
 * unclosed fence at the end is still read.
 */
export function parseAnswer(text: string): ParsedAnswer {
  const parts: AnswerPart[] = [];
  let followups: string[] = [];
  let last = 0;
  const pushText = (chunk: string) => {
    const trimmed = chunk
      // Bold written as HTML is drawn like Markdown bold; other tags go.
      .replace(/<(b|strong)>(.*?)<\/\1>/gi, '**$2**')
      .replace(/<\/?[a-z][^>]*>/gi, '')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
    if (trimmed) parts.push({ kind: 'text', text: trimmed });
  };
  for (const match of text.matchAll(FENCE)) {
    pushText(text.slice(last, match.index));
    last = (match.index ?? 0) + match[0].length;
    const language = (match[1] ?? '').toLowerCase();
    // JSON started on the fence's own line belongs to the body.
    const sameLine = (match[2] ?? '').trim();
    const body = (/^[[{]/.test(sameLine) ? `${sameLine}\n${match[3]}` : match[3]).trim();
    if (language === 'followups') {
      followups = readFollowups(body);
    } else if (language === 'chart' || (language === 'json' && /"type"\s*:/.test(body))) {
      for (const spec of readCharts(body)) parts.push(spec);
    } else if ((CHART_TYPES as readonly string[]).includes(language)) {
      // ```stats {...}: the model named the chart type as the language.
      for (const spec of readCharts(body, language as ChartType)) parts.push(spec);
    } else {
      // Any other code block is shown as text; the model should not write one.
      pushText(body);
    }
  }
  pushText(text.slice(last));
  return { parts, followups };
}

function readFollowups(body: string): string[] {
  try {
    const value = JSON.parse(body);
    if (Array.isArray(value)) {
      return value
        .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
        .map((item) => item.trim())
        .slice(0, 3);
    }
  } catch {
    // One question per line works too.
  }
  return body
    .split('\n')
    .map((line) => line.replace(/^[-*\d.)\s"]+|[",\s]+$/g, '').trim())
    .filter(Boolean)
    .slice(0, 3);
}

function readCharts(body: string, type?: ChartType): AnswerPart[] {
  let value: unknown;
  try {
    value = JSON.parse(body);
  } catch {
    // Several objects, one per line.
    const lines = body.split('\n').filter((line) => line.trim());
    if (lines.length > 1) return lines.flatMap((line) => readCharts(line, type));
    return [{ kind: 'chart_error', raw: body }];
  }
  const list = Array.isArray(value) ? value : [value];
  return list.map((item) => {
    const withType =
      type && item && typeof item === 'object' && !('type' in item)
        ? { ...(item as object), type }
        : item;
    const spec = toSpec(withType);
    return spec ? { kind: 'chart', spec } : { kind: 'chart_error', raw: JSON.stringify(item) };
  });
}

/** Names a model may use for a chart the app draws under another name. */
const ALIASES: Record<string, ChartType> = {
  pie: 'donut',
  area: 'line',
  column: 'columns',
  stacked_columns: 'stacked',
  stacked_bar: 'stacked',
};

function toSpec(value: unknown): ChartSpec | null {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Record<string, unknown>;
  const named = typeof raw.type === 'string' ? raw.type.toLowerCase() : null;
  const type = named ? ((ALIASES[named] ?? named) as ChartType) : null;
  if (!type || !CHART_TYPES.includes(type)) return null;
  const spec: ChartSpec = { type };
  if (typeof raw.ref === 'string') spec.ref = raw.ref;
  if (typeof raw.title === 'string' && raw.title.trim()) spec.title = raw.title.trim();
  if (typeof raw.limit === 'number' && raw.limit > 0) spec.limit = Math.floor(raw.limit);
  if (raw.average === true) spec.average = true;
  if (Array.isArray(raw.columns))
    spec.columns = raw.columns.filter((c): c is string => typeof c === 'string');
  if (type === 'stats') {
    const items = Array.isArray(raw.items)
      ? raw.items.map(toStat).filter((s): s is StatItem => !!s)
      : [];
    if (!items.length) return null;
    spec.items = items.slice(0, 3);
  } else if (!spec.ref) {
    return null;
  }
  return spec;
}

function toStat(value: unknown): StatItem | null {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Record<string, unknown>;
  const number = typeof raw.value === 'number' ? raw.value : Number(raw.value);
  if (typeof raw.label !== 'string' || !Number.isFinite(number)) return null;
  const unit = UNITS.includes(raw.unit as StatUnit) ? (raw.unit as StatUnit) : 'money';
  const change = typeof raw.change === 'number' && Number.isFinite(raw.change) ? raw.change : null;
  return { label: raw.label, value: number, unit, change };
}

/** The kinds of data each chart type can draw. `table` draws anything. */
const DRAWS: Record<Exclude<ChartType, 'stats' | 'table'>, Dataset['kind'][]> = {
  bar: ['breakdown', 'comparison', 'recurring', 'series', 'transactions'],
  donut: ['breakdown'],
  line: ['series'],
  columns: ['series', 'cashflow'],
  stacked: ['series', 'cashflow'],
  heatmap: ['series'],
  transactions: ['transactions'],
  budget: ['budget'],
  accounts: ['accounts'],
  recurring: ['recurring'],
};

/** The chart to draw for the request, or `table` when the type does not fit the data. */
export function resolveChart(spec: ChartSpec, dataset: Dataset): ChartType {
  if (spec.type === 'stats' || spec.type === 'table') return spec.type;
  if (spec.type === 'heatmap' && dataset.meta.group_by !== 'day') {
    return dataset.kind === 'series' ? 'columns' : 'table';
  }
  if (spec.type === 'donut' && dataset.rows.length > 8) return 'bar';
  // Too many columns to tell apart, or nothing to stack: the nearest chart that fits.
  if ((spec.type === 'columns' || spec.type === 'stacked') && dataset.kind === 'series') {
    if (dataset.rows.length > 60) return 'line';
    if (spec.type === 'stacked' && !dataset.series?.length) return 'columns';
  }
  // Cashflow has no line of its own: income beside spending as columns.
  if (spec.type === 'line' && dataset.kind === 'cashflow') return 'columns';
  return DRAWS[spec.type].includes(dataset.kind) ? spec.type : 'table';
}

function close(a: number, b: number): boolean {
  return Math.abs(a - b) <= Math.max(0.5, Math.abs(b) * 0.005);
}

/** Every number in this chat's tool results (rows and totals). */
export function datasetNumbers(datasets: Iterable<Dataset>): number[] {
  const numbers: number[] = [];
  for (const dataset of datasets) {
    for (const row of dataset.rows) {
      for (const cell of Object.values(row)) if (typeof cell === 'number') numbers.push(cell);
    }
    for (const cell of Object.values(dataset.meta))
      if (typeof cell === 'number') numbers.push(cell);
  }
  return numbers;
}

/**
 * A stat tile only when its figure comes from a tool result (rounded as the
 * answer writes it), so a figure the model worked out itself is never drawn.
 * A percentage is matched as the fraction the tools return (0.31) or as
 * written (31), and comes back as a fraction. A change that is not found is
 * left off; the tile stays.
 */
export function groundStat(item: StatItem, numbers: readonly number[]): StatItem | null {
  const found = (value: number) => numbers.some((n) => close(value, n) || close(-value, n));
  // 0.31 or 31 for 31%; a large one is more likely written in percent, so try that first.
  const fraction = (value: number) =>
    (Math.abs(value) > 1.5 ? [value / 100, value] : [value, value / 100]).find((candidate) =>
      numbers.some((n) => Math.abs(Math.abs(n) - Math.abs(candidate)) <= 0.005),
    ) ?? null;
  const value =
    item.unit === 'percent' ? fraction(item.value) : found(item.value) ? item.value : null;
  if (value === null) return null;
  const change = item.change == null ? null : fraction(item.change);
  return { ...item, value, change };
}
