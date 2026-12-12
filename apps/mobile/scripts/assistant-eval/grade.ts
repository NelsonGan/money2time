import type { ToolCallRecord } from '../../features/assistant/agent/loop';
import { parseAnswer, resolveChart } from '../../features/assistant/answer/parse';
import { modelView } from '../../features/assistant/engine/serialize';
import type { Dataset } from '../../features/assistant/engine/types';
import type { EvalCase } from './cases';

export interface TurnRecord {
  question: string;
  text: string;
  toolCalls: ToolCallRecord[];
  steps: number;
  ms: number;
  usage: StepUsage[];
  error?: string;
}

export interface StepUsage {
  input: number;
  cacheRead: number;
  cacheWrite: number;
  output: number;
}

export interface Check {
  name: string;
  ok: boolean;
  detail?: string;
}

const BANNED = /\b(tool|tools|ref|r\d+|json|context block|function call|dataset)\b/i;

/** Mechanical checks of one answer; a person still reads the report. */
export function gradeTurn(
  testCase: EvalCase,
  turn: TurnRecord,
  datasets: Map<string, Dataset>,
  last: boolean,
  /** The user's hourly value, which turns money into hours. */
  rate: number,
  /** The context block, whose figures (bills, instalments, what is owed) are ground truth too. */
  context = '',
): Check[] {
  const checks: Check[] = [];
  if (turn.error) return [{ name: 'completed', ok: false, detail: turn.error }];
  const parsed = parseAnswer(turn.text);
  const prose = parsed.parts
    .filter((part) => part.kind === 'text')
    .map((part) => (part as { text: string }).text)
    .join('\n');
  const declines = testCase.expect?.declines;

  checks.push({ name: 'steps<=3', ok: turn.steps <= 3, detail: `${turn.steps}` });
  const words = prose.split(/\s+/).filter(Boolean).length;
  checks.push({ name: 'words<=90', ok: words <= 90, detail: `${words}` });
  if (!declines) {
    // The first line is the headline: one short sentence (20 words at most), its key figure in bold
    // (an answer with no figure, like "nothing found", needs none).
    const first = parsed.parts[0];
    const line = first?.kind === 'text' ? first.text.split('\n')[0] : '';
    // A figure is an amount, a share or hours; a date or a count needs no bold.
    const hasFigure = /(?:RM|S\$|US\$|\$|¥|Rp)\s?\d|\d\s?%|\d\s?hours/i.test(line);
    const ok =
      first?.kind === 'text' &&
      !/^\s*[-*•]/.test(line) &&
      line.split(/\s+/).filter(Boolean).length <= 20 &&
      (!hasFigure || /\*\*[^*]+\*\*/.test(line)) &&
      !/^\*\*.*\*\*$/.test(line.trim());
    checks.push({ name: 'headline', ok, detail: line.slice(0, 80) });
  }
  const banned = prose.match(BANNED);
  checks.push({ name: 'no-internals', ok: !banned, detail: banned?.[0] });

  const errors = parsed.parts.filter((part) => part.kind === 'chart_error');
  const charts = parsed.parts.flatMap((part) => (part.kind === 'chart' ? [part.spec] : []));
  const chartProblems: string[] = errors.map(
    (e) => `unreadable ${(e as { raw: string }).raw.slice(0, 60)}`,
  );
  for (const spec of charts) {
    if (spec.type === 'stats') continue;
    const dataset = spec.ref ? datasets.get(spec.ref) : undefined;
    if (!dataset) {
      chartProblems.push(`${spec.type}: no ${spec.ref}`);
      continue;
    }
    const drawn = resolveChart(spec, dataset);
    if (drawn !== spec.type) chartProblems.push(`${spec.type} on ${dataset.kind} -> ${drawn}`);
  }
  checks.push({
    name: 'charts-valid',
    ok: chartProblems.length === 0,
    detail: chartProblems.join('; '),
  });
  const found = [...datasets.values()].some((dataset) => dataset.rows.length > 0);
  if (!declines && charts.length === 0 && found && turn.toolCalls.some((call) => call.ok)) {
    checks.push({ name: 'has-chart', ok: false });
  }
  if (charts.length > 3) checks.push({ name: 'charts<=3', ok: false, detail: `${charts.length}` });

  if (last && testCase.expect?.tools) {
    const used = new Set(turn.toolCalls.map((call) => call.name));
    const want = testCase.expect.tools;
    checks.push({
      name: 'expected-tool',
      ok: want.some((tool) => used.has(tool)),
      detail: [...used].join(','),
    });
  }
  if (last && testCase.expect?.charts) {
    const types = charts.map((chart) => chart.type);
    checks.push({
      name: 'expected-chart',
      ok: testCase.expect.charts.some((type) => types.includes(type as never)),
      detail: types.join(','),
    });
  }
  if (declines)
    checks.push({
      name: 'no-tools',
      ok: turn.toolCalls.length <= 1,
      detail: `${turn.toolCalls.length}`,
    });
  const failed = turn.toolCalls.filter((call) => !call.ok).length;
  if (failed) checks.push({ name: 'tool-errors', ok: false, detail: `${failed}` });

  // The figures and names a right answer gives, each in one of its forms.
  if (last && testCase.expect?.facts) {
    const plain = prose.replace(/(\d),(?=\d{3}\b)/g, '$1').toLowerCase();
    const missing = testCase.expect.facts
      .filter((forms) => !forms.some((form) => plain.includes(form.toLowerCase())))
      .map((forms) => forms[0]);
    checks.push({ name: 'facts', ok: missing.length === 0, detail: missing.join(', ') });
  }
  // The page's own figures (its line for the model) and the context are given, like the question.
  const given = [turn.question, testCase.screen?.description ?? '', context].join('\n');
  const ungrounded = ungroundedFigures(prose, charts, datasets, given, rate);
  checks.push({ name: 'grounded', ok: ungrounded.length === 0, detail: ungrounded.join(', ') });
  return checks;
}

/** Money and hour figures in the answer that no tool result or simple sum/difference of them supports. */
function ungroundedFigures(
  prose: string,
  charts: { items?: { value: number; unit: string }[] }[],
  datasets: Map<string, Dataset>,
  question: string,
  rate: number,
): string[] {
  const known: number[] = [rate];
  for (const match of question.matchAll(/\d[\d,]*(?:\.\d+)?/g))
    known.push(Number(match[0].replace(/,/g, '')));
  for (const dataset of datasets.values()) collectNumbers(modelView(dataset), known);
  const pool = known.map(Math.abs).filter((n) => n >= 1);
  const supported = (value: number) => {
    if (value < 10) return true;
    const near = (a: number, b: number) => Math.abs(a - b) <= Math.max(1, b * 0.006);
    if (pool.some((n) => near(value, n))) return true;
    // Differences, sums, and rough "about" figures of two results.
    for (let i = 0; i < pool.length; i++) {
      for (let j = i + 1; j < Math.min(pool.length, i + 400); j++) {
        if (near(value, Math.abs(pool[i] - pool[j])) || near(value, pool[i] + pool[j])) return true;
      }
    }
    return false;
  };
  const moneyPool = pool;
  const isHours = (value: number) =>
    rate > 0 && moneyPool.some((n) => Math.abs(n / rate - value) <= Math.max(1, value * 0.03));
  const found: string[] = [];
  const pattern =
    /(?:RM|S\$|SGD|US\$|\$|MYR|¥|Rp)\s?(\d[\d,]*(?:\.\d+)?)(k)?|(\d[\d,]*(?:\.\d+)?)\s?(?:hours|hrs|h)\b/gi;
  for (const match of prose.matchAll(pattern)) {
    const raw = match[1] ?? match[3];
    let value = Number(raw.replace(/,/g, ''));
    if (match[2]) value *= 1000;
    if (match[2]) continue; // "RM5k" is a rounded figure
    if (match[3] !== undefined && isHours(value)) continue;
    if (!supported(value)) found.push(match[0]);
  }
  for (const chart of charts) {
    for (const item of chart.items ?? []) {
      if (item.unit === 'percent' || item.unit === 'count') continue;
      if (item.unit === 'hours' && isHours(Math.abs(item.value))) continue;
      if (!supported(Math.abs(item.value))) found.push(`stat ${item.value}`);
    }
  }
  return found;
}

function collectNumbers(value: unknown, out: number[]) {
  if (typeof value === 'number') out.push(value);
  // Figures inside strings ("35250 JPY", "user owes 45470 JPY; …") are results too.
  else if (typeof value === 'string')
    for (const match of value.matchAll(/\d[\d,]*(?:\.\d+)?/g))
      out.push(Number(match[0].replace(/,/g, '')));
  else if (Array.isArray(value)) value.forEach((item) => collectNumbers(item, out));
  else if (value && typeof value === 'object')
    Object.values(value).forEach((item) => collectNumbers(item, out));
}
