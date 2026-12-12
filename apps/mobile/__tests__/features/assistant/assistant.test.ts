import { AssistantConversation } from '~/features/assistant/agent/loop';
import type { StepRequest, StepResponse } from '~/features/assistant/agent/protocol';
import { groundStat, parseAnswer, resolveChart } from '~/features/assistant/answer/parse';
import { columnTitle, compareCells } from '~/features/assistant/components/charts/table';
import { formatRange, splitFigures } from '~/features/assistant/components/format';
import { demoAssistantData } from '~/features/assistant/dev/demoAssistantData';
import { buildContextBlock } from '~/features/assistant/engine/context';
import { toolResultText } from '~/features/assistant/engine/serialize';
import { ASSISTANT_TOOL_NAMES, runAssistantTool } from '~/features/assistant/engine/tools';
import { type Dataset, isToolError } from '~/features/assistant/engine/types';
import { questionWithQuote } from '~/features/assistant/lib/quote';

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

  it('offers split_by and the charts that draw it only to apps that know them', () => {
    const prompt = require('../../../../cloudflare/workers/receipt-scanner/src/assistant/prompt');
    const summarize = (toolset: number) =>
      worker
        .toolsFor(toolset, ['read'])
        .find((tool: { name: string }) => tool.name === 'summarize');
    expect(summarize(1).input_schema.properties.split_by).toBeUndefined();
    expect(summarize(1).description).not.toMatch(/split_by/);
    expect(summarize(2).input_schema.properties.split_by).toBeDefined();
    expect(prompt.assistantSystemPrompt(1)).not.toMatch(/stacked/);
    expect(prompt.assistantSystemPrompt(2)).toMatch(/- stacked:/);
    expect(prompt.assistantPromptVersion(1)).toBe(5);
    expect(prompt.ASSISTANT_SYSTEM_PROMPT).not.toMatch(/followups/);
    // An app from the future gets the newest the Worker knows.
    expect(prompt.assistantSystemPrompt(99)).toBe(prompt.ASSISTANT_SYSTEM_PROMPT);
  });

  it('offers albums only to apps that can run them, leaving older toolsets as they were', () => {
    const prompt = require('../../../../cloudflare/workers/receipt-scanner/src/assistant/prompt');
    const names = (toolset: number) =>
      worker.toolsFor(toolset, ['read']).map((tool: { name: string }) => tool.name);
    const inputs = (toolset: number) =>
      worker
        .toolsFor(toolset, ['read'])
        .flatMap((tool: { input_schema: { properties: object } }) =>
          Object.keys(tool.input_schema.properties),
        );
    for (const toolset of [1, 2]) {
      expect(names(toolset)).not.toContain('get_albums');
      expect(inputs(toolset)).not.toContain('albums');
      expect(prompt.assistantSystemPrompt(toolset)).not.toMatch(/get_albums/);
    }
    expect(names(3)).toContain('get_albums');
    expect(inputs(3)).toContain('albums');
    expect(prompt.assistantSystemPrompt(3)).toMatch(/get_albums gives them all/);
    expect(prompt.assistantSystemPrompt(3)).toMatch(/account…; get_albums\)/);
    expect(prompt.assistantPromptVersion(2)).toBe(6);
    expect(prompt.assistantPromptVersion(3)).toBe(7);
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

  it('lists every album with what was spent in it, the biggest first', () => {
    const albums = run('get_albums');
    expect(albums.rows.map((row) => row.label)).toEqual(['Bali Trip', 'Penang Food Hunt']);
    expect(albums.rows[1]).toMatchObject({ value: 306.6, count: 3, status: 'archived' });
    expect(albums.meta).toMatchObject({ albums: 2, groups: 0 });
    // The same spend the category breakdown shows on the album's own line.
    const all = run('summarize', { from: '2020-01-01', to: TODAY, limit: 50 });
    const bali = all.rows.find((row) => row.label === 'Bali Trip');
    expect(albums.rows[0].value).toBeCloseTo(Number(bali?.value), 2);
    // A range only counts the entries in it, and leaves out albums with none.
    const recent = run('get_albums', { from: '2026-10', to: TODAY });
    expect(recent.rows.map((row) => row.label)).toEqual(['Bali Trip']);
    expect(run('get_albums', { include_archived: false }).rows).toHaveLength(1);
  });

  it('looks inside a named album by category instead of one line for the album', () => {
    const trip = run('summarize', { albums: ['penang'] });
    expect(trip.meta.from).not.toBe(trip.meta.to);
    expect(trip.rows.map((row) => row.label).sort()).toEqual(['Food', 'Travel']);
    expect(trip.meta.total).toBeCloseTo(306.6, 2);
    const entries = run('list_transactions', { albums: ['Penang Food Hunt'], limit: 50 });
    expect(entries.rows).toHaveLength(3);
    const unknown = runAssistantTool(data, 'summarize', { albums: ['Tokyo'] }, 'r1');
    expect(isToolError(unknown) ? unknown.hint : '').toMatch(/Bali Trip, Penang Food Hunt/);
    // An empty albums list names none: the default month and album lines stay.
    const month = run('summarize');
    expect(run('summarize', { albums: [] })).toEqual(month);
  });

  it('names at most 30 albums when one is unknown', () => {
    const albums = Array.from({ length: 40 }, (_, i) => ({
      id: `a${i}`,
      name: `Trip ${i}`,
      icon: null,
      kind: 'album' as const,
      archived: false,
      autoAdd: false,
      startDate: null,
      endDate: null,
      placeName: null,
      transactionIds: [],
    }));
    const output = runAssistantTool({ ...data, albums }, 'summarize', { albums: ['x'] }, 'r1');
    const hint = isToolError(output) ? output.hint : '';
    expect(hint).toMatch(/Trip 29 and 10 more \(get_albums lists them\)$/);
    expect(hint).not.toMatch(/Trip 30/);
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
      ['get_albums', {}],
    ] as const) {
      expect(toolResultText(run(name, input)).length).toBeLessThan(12_000);
    }
  });

  it('names the budget spending outside the lines, groups included', () => {
    const november = run('get_budgets', { date: '2026-11' });
    const outside = november.rows.filter((row) => row.line !== 'budget');
    expect(outside.map((row) => row.label)).toContain('Bali Trip');
    const named = outside.reduce((sum, row) => sum + Number(row.spent), 0);
    expect(named).toBeCloseTo(
      Number(november.meta.unbudgeted_spent) + Number(november.meta.group_spent),
      1,
    );
  });

  it('keeps net worth whole when only some account types are listed', () => {
    const all = run('get_accounts');
    const cards = run('get_accounts', { types: ['credit'] });
    expect(cards.rows.every((row) => row.type === 'credit')).toBe(true);
    expect(cards.meta.net_worth).toBe(all.meta.net_worth);
  });

  it('never adds recurring income to the bills total', () => {
    const bills = run('get_recurring', { type: 'expense' });
    const income = run('get_recurring', { type: 'income' });
    const both = run('get_recurring', { type: 'all' });
    expect(both.meta.per_month_total).toBe(bills.meta.per_month_total);
    expect(both.meta.income_per_month_total).toBe(income.meta.per_month_total);
  });

  it('compares months given as plain strings', () => {
    const fromStrings = run('compare', { period: '2026-11', baseline: '2026-10' });
    const fromRanges = run('compare', {
      period: { from: '2026-11', to: '2026-11' },
      baseline: { from: '2026-10', to: '2026-10' },
    });
    expect(fromStrings.meta).toEqual(fromRanges.meta);
  });

  it('answers a call with broken arguments with an error, not the defaults', () => {
    expect(
      isToolError(runAssistantTool(data, 'summarize', { _invalid_arguments: true }, 'r1')),
    ).toBe(true);
  });

  it('starts a conversation with a short context block', () => {
    const block = buildContextBlock(data, {
      language: 'English',
      userName: 'Aiman',
    });
    expect(block).toContain(TODAY);
    // Every album, not only the one new entries go to (the 2026-12-09 bug).
    expect(block).toContain('Albums: Bali Trip; Penang Food Hunt (archived).');
    expect(block.length).toBeLessThan(4_000);
  });
});

describe('parseAnswer', () => {
  it('splits an answer into its headline and charts, dropping a stray follow-ups block', () => {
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
  });

  it('drops a follow-ups block with stray characters after its language', () => {
    const answer = parseAnswer(
      [
        'November was the only month to fall.',
        '```followups">',
        '["What changed in December 2026?","Show my savings goals"]',
        '```',
      ].join('\n'),
    );
    expect(answer.parts).toEqual([{ kind: 'text', text: 'November was the only month to fall.' }]);
  });

  it('keeps prose after inline triple backticks followed by punctuation', () => {
    const answer = parseAnswer('The total is ```RM5```.\nFood led the month.');
    expect(answer.parts).toEqual([
      { kind: 'text', text: 'The total is ```RM5```.\nFood led the month.' },
    ]);
  });

  it('reads a chart whose JSON starts on the fence line', () => {
    const answer = parseAnswer('```chart {"type":"bar","ref":"r1"}\n```');
    expect(answer.parts).toEqual([{ kind: 'chart', spec: { type: 'bar', ref: 'r1' } }]);
  });

  it('draws HTML bold as bold and drops other tags', () => {
    const { parts } = parseAnswer('Spending is <b>RM3,676</b> so far.<br>');
    expect(parts).toEqual([{ kind: 'text', text: 'Spending is **RM3,676** so far.' }]);
  });

  it('reads a chart written with its type as the fence language', () => {
    const answer = parseAnswer('```stats\n{"items":[{"label":"Nov","value":12}]}\n```');
    expect(answer.parts[0]).toMatchObject({ kind: 'chart', spec: { type: 'stats' } });
  });

  it('keeps a broken chart out of the answer instead of failing', () => {
    const answer = parseAnswer('Total **RM5**.\n```chart\n{"type":"bar"\n```');
    expect(answer.parts.map((part) => part.kind)).toEqual(['text', 'chart_error']);
  });

  it('reads the names a model may use for a chart under another name', () => {
    const parsed = parseAnswer(
      'Hi\n```chart\n{"type":"pie","ref":"r1"}\n```\n```chart\n{"type":"stacked_columns","ref":"r2"}\n```',
    );
    expect(
      parsed.parts.map((part) => (part.kind === 'chart' ? part.spec.type : part.kind)),
    ).toEqual(['text', 'donut', 'stacked']);
  });

  it('stacks a split series and draws an unsplit one as columns', () => {
    const split = run('summarize', {
      from: '2026-06',
      to: '2026-11',
      group_by: 'month',
      split_by: 'category',
    });
    const plain = run('summarize', { from: '2026-06', to: '2026-11', group_by: 'month' });
    expect(resolveChart({ type: 'stacked', ref: 'r1' }, split)).toBe('stacked');
    expect(resolveChart({ type: 'stacked', ref: 'r1' }, plain)).toBe('columns');
    const cashflow = run('summarize', { type: 'cashflow', from: '2026-06', to: '2026-11' });
    expect(resolveChart({ type: 'line', ref: 'r1' }, cashflow)).toBe('columns');
  });

  it('draws a chart that does not fit its data as the next best thing', () => {
    const breakdown = run('summarize', { from: '2026-11', to: '2026-11' });
    expect(resolveChart({ type: 'donut', ref: 'r1' }, breakdown)).toBe(
      breakdown.rows.length > 8 ? 'bar' : 'donut',
    );
    expect(resolveChart({ type: 'line', ref: 'r1' }, breakdown)).toBe('table');
  });
});

describe('AssistantConversation', () => {
  function scripted() {
    const requests: StepRequest[] = [];
    let n = 0;
    const transport = async (request: StepRequest): Promise<StepResponse> => {
      requests.push(JSON.parse(JSON.stringify(request)));
      n++;
      // Odd steps call a tool (with reasoning), even steps answer.
      return n % 2
        ? {
            content: [
              { type: 'reasoning', details: [{ n }], source: 'anthropic' },
              { type: 'tool_use', id: `t${n}`, name: 'summarize', input: {} },
            ],
            stopReason: 'tool_use',
          }
        : { content: [{ type: 'text', text: `Answer ${n}` }], stopReason: 'end_turn' };
    };
    return { requests, chat: new AssistantConversation(transport, () => data) };
  }

  it('sends earlier questions exactly as before, so they read from the cache', async () => {
    const { requests, chat } = scripted();
    await chat.ask('First?', { context: '<context>x</context>' });
    await chat.ask('Second?');
    const firstAnswerStep = requests[1].messages;
    const nextQuestion = requests[2].messages;
    expect(nextQuestion.slice(0, firstAnswerStep.length)).toEqual(firstAnswerStep);
  });

  it('cuts the history in one jump and keeps the context in front', async () => {
    const { requests, chat } = scripted();
    await chat.ask('Q1', { context: '<context>x</context>' });
    for (let i = 2; i <= 7; i++) await chat.ask(`Q${i}`);
    const last = requests.at(-1)!.messages;
    const first = last[0];
    expect(first.role).toBe('user');
    expect(first.content[0]).toEqual({ type: 'text', text: '<context>x</context>' });
    expect(JSON.stringify(last)).not.toContain('Q1"');
    expect(JSON.stringify(last)).toContain('Q5');
  });

  it('drops the reasoning a cut would invalidate, then only adds to the history', async () => {
    const { requests, chat } = scripted();
    await chat.ask('Q1', { context: '<context>x</context>' });
    for (let i = 2; i <= 7; i++) await chat.ask(`Q${i}`);
    const cutAt = requests.findIndex((request) =>
      JSON.stringify(request.messages).includes('"Q7"'),
    );
    const kept = requests[cutAt].messages.slice(0, -1);
    expect(JSON.stringify(kept)).not.toContain('reasoning');
    // Reasoning from the question asked after the cut is kept and resent.
    expect(JSON.stringify(requests.at(-1)!.messages.at(-2))).toContain('reasoning');
    await chat.ask('Q8');
    const before = requests[requests.length - 3].messages;
    const after = requests.at(-2)!.messages;
    expect(after.slice(0, before.length)).toEqual(before);
  });

  it('carries a failed question on from the step that failed when asked again', async () => {
    const requests: StepRequest[] = [];
    let fail = true;
    const transport = async (request: StepRequest): Promise<StepResponse> => {
      requests.push(JSON.parse(JSON.stringify(request)));
      if (request.step === 1) {
        return {
          content: [{ type: 'tool_use', id: 't1', name: 'summarize', input: {} }],
          stopReason: 'tool_use',
        };
      }
      if (fail) {
        fail = false;
        throw new Error('dropped');
      }
      return { content: [{ type: 'text', text: 'Done' }], stopReason: 'end_turn' };
    };
    const chat = new AssistantConversation(transport, () => data);
    await expect(chat.ask('Q?', { questionId: 'q-1' })).rejects.toThrow('dropped');
    const result = await chat.ask('Q?', { questionId: 'q-1' });
    expect(result.text).toBe('Done');
    // Step 1 (and its tool) ran once; the retry sent step 2 again, as it stood.
    expect(requests.map((request) => request.step)).toEqual([1, 2, 2]);
    expect(requests[2].messages).toEqual(requests[1].messages);
    expect(result.toolCalls).toHaveLength(1);
    expect(result.steps).toBe(2);
  });

  it('starts a new question afresh after another one failed', async () => {
    const requests: StepRequest[] = [];
    let fail = true;
    const transport = async (request: StepRequest): Promise<StepResponse> => {
      requests.push(JSON.parse(JSON.stringify(request)));
      if (fail) {
        fail = false;
        throw new Error('dropped');
      }
      return { content: [{ type: 'text', text: 'Done' }], stopReason: 'end_turn' };
    };
    const chat = new AssistantConversation(transport, () => data);
    await expect(chat.ask('First?', { questionId: 'q-1' })).rejects.toThrow('dropped');
    await chat.ask('Second?', { questionId: 'q-2' });
    expect(JSON.stringify(requests[1].messages)).not.toContain('First?');
  });

  it('keeps the question id it is given, for a free retry', async () => {
    const { requests, chat } = scripted();
    await chat.ask('Again?', { questionId: 'question-123' });
    expect(new Set(requests.map((request) => request.questionId))).toEqual(
      new Set(['question-123']),
    );
  });
});

describe('questionWithQuote', () => {
  it('puts the page a question came from in front of it', () => {
    expect(
      questionWithQuote('How does that compare with usual?', {
        title: 'Breakdown · December 2026',
        detail: 'Home · RM2,422.90 · 31%',
      }),
    ).toBe(
      '[Asked from Breakdown · December 2026: Home · RM2,422.90 · 31%]\nHow does that compare with usual?',
    );
    expect(questionWithQuote('How much have I spent?')).toBe('How much have I spent?');
  });
});

describe('splitFigures', () => {
  const figures = (text: string, symbol = 'RM') =>
    splitFigures(text, symbol)
      .filter((piece) => piece.figure)
      .map((piece) => piece.text);

  it('finds money and percentages, not the full stop after them', () => {
    expect(figures('Home stayed between RM2,316 and RM2,423.')).toEqual(['RM2,316', 'RM2,423']);
    expect(figures('Home averaged about 39% of spending, up +4 %.')).toEqual(['39%', '+4 %']);
    expect(figures('Spent −RM12.50 less, S$45 and €1,200.50 abroad', 'RM')).toEqual([
      '−RM12.50',
      'S$45',
      '€1,200.50',
    ]);
  });

  it('leaves plain counts, years and codes as words', () => {
    expect(figures('In the last 13 months of 2026, Q3 was quiet')).toEqual([]);
    expect(figures('From RM10-RM20 a week, 5-8% of it')).toEqual(['RM10', 'RM20', '8%']);
  });

  it('knows the ledger symbol, before or after the number', () => {
    expect(figures('Wydano 120 zł i 30,50 zł', 'zł')).toEqual(['120 zł', '30,50 zł']);
    expect(figures('Rp50.000 for parking', 'Rp')).toEqual(['Rp50.000']);
  });

  it('keeps every character in order', () => {
    const text = 'Total RM7,883 is 12% above **usual**.';
    expect(
      splitFigures(text, 'RM')
        .map((piece) => piece.text)
        .join(''),
    ).toBe(text);
  });
});

describe('groundStat', () => {
  const numbers = [4812.37, 0.31, 2.0, 18, -120.5];

  it('keeps figures from tool results, rounded as answers write them', () => {
    expect(groundStat({ label: 'Nov', value: 4812, unit: 'money' }, numbers)?.value).toBe(4812);
    expect(groundStat({ label: 'Refund', value: 120.5, unit: 'money' }, numbers)?.value).toBe(
      120.5,
    );
    expect(
      groundStat({ label: 'assistant.chart.columns.entries', value: 18, unit: 'count' }, numbers)
        ?.value,
    ).toBe(18);
  });

  it('drops a figure the model worked out itself', () => {
    expect(groundStat({ label: 'Average', value: 267.35, unit: 'money' }, numbers)).toBeNull();
  });

  it('reads a percentage as a fraction or as written', () => {
    expect(groundStat({ label: 'Share', value: 31, unit: 'percent' }, numbers)?.value).toBe(0.31);
    expect(groundStat({ label: 'Share', value: 0.31, unit: 'percent' }, numbers)?.value).toBe(0.31);
    expect(groundStat({ label: 'Rise', value: 2, unit: 'percent' }, numbers)?.value).toBe(2);
  });

  it('leaves off a change that is not in the results', () => {
    const item = groundStat({ label: 'Nov', value: 4812, unit: 'money', change: 0.77 }, numbers);
    expect(item).toMatchObject({ value: 4812, change: null });
  });
});

describe('table columns', () => {
  it('names the usual columns and the label after the grouping', () => {
    expect(columnTitle('label', { group_by: 'category' })).toBe('assistant.chart.columns.category');
    expect(columnTitle('label', { group_by: 'month' })).toBe('assistant.chart.columns.period');
    expect(columnTitle('label', { group_by: 'none' })).toBe('assistant.chart.columns.name');
    expect(columnTitle('label', { _group_by: 'payee' })).toBe('assistant.chart.columns.payee');
    expect(columnTitle('value', { group_by: 'category' })).toBe('assistant.chart.columns.amount');
    expect(columnTitle('count', {})).toBe('assistant.chart.columns.entries');
    expect(columnTitle('member_share', { member: 'Chloe' })).toBe(
      'assistant.chart.columns.member_share',
    );
    expect(columnTitle('net_worth', {})).toBe('Net worth');
    // Split columns are named after the user's groups, which can match built-ins.
    expect(columnTitle('constructor', {})).toBe('Constructor');
    expect(columnTitle('label', { group_by: 'toString' })).toBe('assistant.chart.columns.name');
  });

  it("names a comparison's amounts after their periods", () => {
    const meta = {
      period_from: '2026-11-01',
      period_to: '2026-11-30',
      baseline_from: '2026-10-01',
      baseline_to: '2026-10-31',
    };
    expect(columnTitle('period', meta)).toBe(formatRange('2026-11-01', '2026-11-30'));
    expect(columnTitle('baseline', meta)).toBe(formatRange('2026-10-01', '2026-10-31'));
    // The same days a year apart keep their years apart.
    const yearApart = {
      period_from: '2026-12-01',
      period_to: '2026-12-08',
      baseline_from: '2025-12-01',
      baseline_to: '2025-12-08',
    };
    expect(columnTitle('period', yearApart)).not.toBe(columnTitle('baseline', yearApart));
  });

  it('sorts numbers by size and keeps blanks last', () => {
    const cells = [3, null, 10, 1];
    expect([...cells].sort(compareCells)).toEqual([1, 3, 10, null]);
    expect(['b', '', 'a'].sort(compareCells)).toEqual(['a', 'b', '']);
  });
});

describe('formatRange', () => {
  it('reads whole months and years as one label, and adds years when asked', () => {
    expect(formatRange('2026-11-01', '2026-11-30')).toBe(
      formatRange('2026-11-01', '2026-11-30', true),
    );
    expect(formatRange('2026-01-01', '2026-12-31')).toBe('2026');
    const plain = formatRange('2026-12-01', '2026-12-08');
    expect(plain).toBe(formatRange('2025-12-01', '2025-12-08'));
    expect(formatRange('2026-12-01', '2026-12-08', true)).not.toBe(
      formatRange('2025-12-01', '2025-12-08', true),
    );
  });
});
