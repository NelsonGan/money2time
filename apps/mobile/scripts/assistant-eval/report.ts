import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { type ChartSpec, parseAnswer, resolveChart } from '../../features/assistant/answer/parse';
import { modelView } from '../../features/assistant/engine/serialize';
import type { Dataset } from '../../features/assistant/engine/types';
import type { CaseResult } from './run.eval';

const esc = (value: unknown) =>
  String(value ?? '').replace(
    /[&<>"]/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!,
  );

function inline(text: string): string {
  return esc(text).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
}

function prose(text: string): string {
  const lines = text.split('\n');
  let html = '';
  let list = false;
  for (const line of lines) {
    const bullet = line.match(/^\s*[-*•]\s+(.*)/);
    if (bullet) {
      if (!list) html += '<ul>';
      list = true;
      html += `<li>${inline(bullet[1])}</li>`;
      continue;
    }
    if (list) html += '</ul>';
    list = false;
    if (line.trim()) html += `<p>${inline(line)}</p>`;
  }
  return list ? `${html}</ul>` : html;
}

function chart(spec: ChartSpec, datasets: Record<string, Dataset>): string {
  if (spec.type === 'stats') {
    return `<div class="stats">${(spec.items ?? [])
      .map(
        (item) =>
          `<div class="stat"><small>${esc(item.label)}</small><b>${esc(item.value)} ${esc(item.unit)}</b>${
            item.change != null
              ? `<i>${item.change > 0 ? '+' : ''}${Math.round(item.change * 100)}%</i>`
              : ''
          }</div>`,
      )
      .join('')}</div>`;
  }
  const dataset = spec.ref ? datasets[spec.ref] : undefined;
  if (!dataset) return `<div class="chart bad">${esc(spec.type)} → missing ${esc(spec.ref)}</div>`;
  const drawn = resolveChart(spec, dataset);
  const view = modelView(dataset) as { cols: string[]; rows: unknown[][] };
  const rows = view.rows.slice(0, spec.limit ?? 14);
  const valueCol = [
    'value',
    'diff',
    'net_worth',
    'spent',
    'balance',
    'amount',
    'per_month',
    'expense',
  ].find((key) => view.cols.includes(key));
  const vi = valueCol ? view.cols.indexOf(valueCol) : -1;
  const max = vi >= 0 ? Math.max(1, ...rows.map((row) => Math.abs(Number(row[vi]) || 0))) : 1;
  const body = rows
    .map(
      (row) =>
        `<tr>${row.map((cell) => `<td>${esc(cell)}</td>`).join('')}${
          vi >= 0
            ? `<td class="barcell"><span style="width:${Math.round((Math.abs(Number(row[vi]) || 0) / max) * 100)}%"></span></td>`
            : ''
        }</tr>`,
    )
    .join('');
  return `<div class="chart${drawn !== spec.type ? ' bad' : ''}"><div class="ctitle"><span class="type">${esc(spec.type)}${
    drawn !== spec.type ? ` → ${drawn}` : ''
  }</span> ${esc(spec.title ?? '')} <small>${esc(spec.ref)} · ${dataset.kind} · ${view.rows.length} rows${
    spec.average ? ' · avg' : ''
  }</small></div><table><tr>${view.cols.map((col) => `<th>${esc(col)}</th>`).join('')}${vi >= 0 ? '<th></th>' : ''}</tr>${body}</table></div>`;
}

export function writeReport(
  out: string,
  results: CaseResult[],
  meta: { system: string; effort: string },
): string {
  const turns = results.flatMap((result) => result.turns);
  const checkNames = [...new Set(turns.flatMap((turn) => turn.checks.map((check) => check.name)))];
  const rate = (name: string) => {
    const relevant = turns.flatMap((turn) => turn.checks.filter((check) => check.name === name));
    return `${relevant.filter((check) => check.ok).length}/${relevant.length}`;
  };
  const avg = (values: number[]) =>
    values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0;
  const usage = turns.flatMap((turn) => turn.usage);
  const lastUsage = turns.map((turn) => turn.usage.at(-1)).filter(Boolean);
  const stats = {
    turns: turns.length,
    passed: turns.filter((turn) => turn.checks.every((check) => check.ok)).length,
    avgMs: Math.round(avg(turns.map((turn) => turn.ms))),
    avgSteps: avg(turns.map((turn) => turn.steps)).toFixed(2),
    avgToolCalls: avg(turns.map((turn) => turn.toolCalls.length)).toFixed(2),
    avgOutput: Math.round(avg(lastUsage.map((u) => u!.output))),
    avgPromptPerStep: Math.round(avg(usage.map((u) => u.input + u.cacheRead + u.cacheWrite))),
    cacheReadShare: (
      usage.reduce((s, u) => s + u.cacheRead, 0) /
      Math.max(
        1,
        usage.reduce((s, u) => s + u.input + u.cacheRead + u.cacheWrite, 0),
      )
    ).toFixed(2),
  };
  const summary = [
    `turns ${stats.passed}/${stats.turns} clean · ${stats.avgMs} ms · ${stats.avgSteps} steps · ${stats.avgToolCalls} tool calls · prompt/step ${stats.avgPromptPerStep} · cache read share ${stats.cacheReadShare} · final output ${stats.avgOutput} tok`,
    checkNames.map((name) => `${name} ${rate(name)}`).join(' · '),
  ].join('\n');

  const cards = results
    .map((result) => {
      const turnsHtml = result.turns
        .map((turn) => {
          const parsed = parseAnswer(turn.text);
          const answer = parsed.parts
            .map((part) =>
              part.kind === 'text'
                ? prose(part.text)
                : part.kind === 'chart'
                  ? chart(part.spec, result.datasets)
                  : `<div class="chart bad">unreadable chart ${esc(part.raw)}</div>`,
            )
            .join('');
          const calls = turn.toolCalls
            .map(
              (call) =>
                `<code class="${call.ok ? '' : 'err'}">${esc(call.ref)} ${esc(call.name)}(${esc(JSON.stringify(call.input))}) ${call.size}ch</code>`,
            )
            .join('');
          const checks = turn.checks
            .map(
              (check) =>
                `<span class="pill ${check.ok ? 'ok' : 'no'}" title="${esc(check.detail)}">${esc(check.name)}${
                  !check.ok && check.detail ? `: ${esc(check.detail)}` : ''
                }</span>`,
            )
            .join('');
          const tokens = turn.usage
            .map((u) => `in ${u.input}+${u.cacheRead}r+${u.cacheWrite}w out ${u.output}`)
            .join(' | ');
          return `<div class="turn"><div class="q">${esc(turn.question)}</div><div class="calls">${calls}</div>
<div class="phone">${answer || `<p class="err">${esc(turn.error ?? 'no answer')}</p>`}
<div class="chips">${parsed.followups.map((f) => `<span>${esc(f)}</span>`).join('')}</div></div>
<div class="meta">${turn.ms} ms · ${turn.steps} steps · ${esc(tokens)}</div><div>${checks}</div>
<details><summary>raw</summary><pre>${esc(turn.text)}</pre></details></div>`;
        })
        .join('');
      return `<section id="${esc(result.testCase.id)}"><h2>${esc(result.testCase.id)} <small>${esc(result.testCase.profile)}${
        result.testCase.language ? ` · ${esc(result.testCase.language)}` : ''
      }${result.testCase.screen ? ` · from ${esc(result.testCase.screen.source)}` : ''}</small></h2>${turnsHtml}</section>`;
    })
    .join('');

  const html = `<!doctype html><meta charset="utf-8"><title>Assistant eval</title><style>
body{font:14px/1.45 -apple-system,system-ui,sans-serif;margin:24px;background:#f6f4f2;color:#222}
section{background:#fff;border-radius:14px;padding:14px 18px;margin:14px 0;max-width:980px}
h2{font-size:16px;margin:0 0 8px}h2 small{color:#888;font-weight:400}
.q{font-weight:600;margin:10px 0 4px}.q:before{content:"Q: ";color:#a0526d}
.calls code{display:inline-block;background:#f1eef8;border-radius:6px;padding:2px 6px;margin:2px;font-size:12px}
.calls code.err,.err{background:#fde8e8;color:#a11}
.phone{border:1px solid #eee;border-radius:12px;padding:8px 14px;margin:6px 0;max-width:420px}
.phone p{margin:6px 0}.phone ul{margin:4px 0;padding-left:18px}
.chart{border:1px solid #e5e0ea;border-radius:10px;padding:6px 8px;margin:8px 0;font-size:12px;overflow:auto}
.chart.bad{border-color:#e33;background:#fff5f5}
.ctitle{font-weight:600;margin-bottom:4px}.ctitle small{color:#999;font-weight:400}
.type{background:#a0526d;color:#fff;border-radius:5px;padding:1px 6px;margin-right:4px}
table{border-collapse:collapse}td,th{padding:1px 6px;text-align:left;white-space:nowrap}th{color:#888;font-weight:500}
.barcell{width:120px}.barcell span{display:block;height:8px;background:#d9a3b5;border-radius:4px}
.stats{display:flex;gap:8px;margin:8px 0}.stat{flex:1;border:1px solid #eee;border-radius:10px;padding:6px}
.stat small{display:block;color:#888}.stat i{color:#a0526d;margin-left:6px}
.chips span{display:inline-block;border:1px solid #d9c2cb;border-radius:14px;padding:2px 10px;margin:3px 3px 0 0;font-size:12px}
.meta{color:#999;font-size:12px}.pill{display:inline-block;border-radius:8px;padding:1px 7px;margin:2px;font-size:11px}
.pill.ok{background:#e6f4ea;color:#276738}.pill.no{background:#fde8e8;color:#a11}
pre{white-space:pre-wrap;font-size:12px;background:#faf9f8;padding:8px;border-radius:8px}
</style><h1>Assistant eval</h1><pre>${esc(summary)}\neffort: ${esc(meta.effort)}</pre>
<details><summary>system prompt</summary><pre>${esc(meta.system)}</pre></details>${cards}`;
  writeFileSync(join(out, 'report.html'), html);
  return summary;
}
