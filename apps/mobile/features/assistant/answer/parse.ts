import type { Dataset } from '../engine/types';

/** Chart types the model can ask for (the system prompt lists them). */
export const CHART_TYPES = [
  'stats',
  'bar',
  'donut',
  'line',
  'columns',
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

const FENCE = /```([a-zA-Z_-]*)[^\S\n]*\n([\s\S]*?)(?:```|$)/g;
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
    const language = match[1].toLowerCase();
    const body = match[2].trim();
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

function toSpec(value: unknown): ChartSpec | null {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Record<string, unknown>;
  const type = typeof raw.type === 'string' ? (raw.type.toLowerCase() as ChartType) : null;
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
  return DRAWS[spec.type].includes(dataset.kind) ? spec.type : 'table';
}
