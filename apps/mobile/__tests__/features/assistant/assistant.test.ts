import { parseAnswer, resolveChart } from '~/features/assistant/answer/parse';
import { demoAssistantData } from '~/features/assistant/dev/demoAssistantData';
import { buildContextBlock } from '~/features/assistant/engine/context';
import { toolResultText } from '~/features/assistant/engine/serialize';
import { ASSISTANT_TOOL_NAMES, runAssistantTool } from '~/features/assistant/engine/tools';
import { type Dataset, isToolError } from '~/features/assistant/engine/types';

// require, not import: the app's typecheck does not know Workers types.
const worker = require('../../../../cloudflare/workers/receipt-scanner/src/assistant/tools');

const TODAY = '2026-12-07';
const { data } = demoAssistantData('malaysia', TODAY);

function run(name: string, input: Record<string, unknown> = {}): Dataset {
  const output = runAssistantTool(data, name, input, 'r1');
  if (isToolError(output)) throw new Error(`${name}: ${output.error}`);
  return output;
}

describe('assistant tools', () => {
  it('runs exactly the tools the Worker offers the model', () => {
    expect([...ASSISTANT_TOOL_NAMES].sort()).toEqual([...worker.ASSISTANT_TOOL_NAMES].sort());
  });

  it('offers only read tools to an app that can only read', () => {
    const names = worker
      .toolsFor(worker.ASSISTANT_TOOLSET, ['read'])
      .map((tool: { name: string }) => tool.name);
    expect(names.sort()).toEqual([...worker.ASSISTANT_TOOL_NAMES].sort());
    expect(worker.toolsFor(worker.ASSISTANT_TOOLSET, [])).toEqual([]);
  });

  it('adds up a month the same way category by category and in total', () => {
    const month = run('summarize', { from: '2026-11', to: '2026-11' });
    expect(month.kind).toBe('breakdown');
    const sum = month.rows.reduce((total, row) => total + Number(row.value), 0);
    expect(sum).toBeCloseTo(Number(month.meta.total), 2);
    const shares = month.rows.reduce((total, row) => total + Number(row.share ?? 0), 0);
    expect(shares).toBeCloseTo(1, 2);
  });

  it('lists the biggest entries first, with ids the app opens', () => {
    const list = run('list_transactions', {
      sort: 'amount_desc',
      limit: 5,
      from: '2026-11',
      to: '2026-11',
    });
    expect(list.rows).toHaveLength(5);
    const amounts = list.rows.map((row) => Math.abs(Number(row.amount)));
    expect(amounts).toEqual([...amounts].sort((a, b) => b - a));
    const ids = new Set(data.transactions.map((tx) => tx.id));
    for (const row of list.rows) expect(ids.has(String(row._id))).toBe(true);
  });

  it('finds a trip by its group name', () => {
    const trip = run('list_transactions', { search: 'bali', limit: 50 });
    expect(trip.rows.length).toBeGreaterThan(0);
  });

  it('answers a misspelt category with the names it knows', () => {
    const output = runAssistantTool(data, 'summarize', { categories: ['Foood'] }, 'r1');
    expect(isToolError(output) ? output.hint : '').toMatch(/Food/);
  });

  it('keeps every result small enough to send back', () => {
    for (const [name, input] of [
      ['summarize', { group_by: 'month', from: '2025-01', to: '2026-12' }],
      ['list_transactions', { limit: 200 }],
      ['get_recurring', {}],
      ['get_accounts', {}],
      ['get_budgets', {}],
      ['net_worth_history', { months: 24 }],
      ['compare', {}],
    ] as const) {
      expect(toolResultText(run(name, input)).length).toBeLessThan(12_000);
    }
  });

  it('starts a conversation with a short context block', () => {
    const block = buildContextBlock(data, {
      language: 'English',
      userName: 'Aiman',
      groupNames: ['Bali Trip'],
    });
    expect(block).toContain(TODAY);
    expect(block.length).toBeLessThan(4_000);
  });
});

describe('parseAnswer', () => {
  it('splits an answer into its headline, charts and follow-ups', () => {
    const answer = parseAnswer(
      [
        'You spent **RM2,610** on food in November.',
        '```chart',
        '{"type":"donut","ref":"r1","title":"Food"}',
        '```',
        '- Mostly eating out.',
        '```followups',
        '["And October?","Biggest meals?"]',
        '```',
      ].join('\n'),
    );
    expect(answer.parts.map((part) => part.kind)).toEqual(['text', 'chart', 'text']);
    expect(answer.followups).toEqual(['And October?', 'Biggest meals?']);
  });

  it('reads a chart written with its type as the fence language', () => {
    const answer = parseAnswer('```stats\n{"items":[{"label":"Nov","value":12}]}\n```');
    expect(answer.parts[0]).toMatchObject({ kind: 'chart', spec: { type: 'stats' } });
  });

  it('keeps a broken chart out of the answer instead of failing', () => {
    const answer = parseAnswer('Total **RM5**.\n```chart\n{"type":"bar"\n```');
    expect(answer.parts.map((part) => part.kind)).toEqual(['text', 'chart_error']);
  });

  it('draws a chart that does not fit its data as the next best thing', () => {
    const breakdown = run('summarize', { from: '2026-11', to: '2026-11' });
    expect(resolveChart({ type: 'donut', ref: 'r1' }, breakdown)).toBe(
      breakdown.rows.length > 8 ? 'bar' : 'donut',
    );
    expect(resolveChart({ type: 'line', ref: 'r1' }, breakdown)).toBe('table');
  });
});
