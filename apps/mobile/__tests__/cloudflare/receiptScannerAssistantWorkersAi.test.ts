// The Assistant's last model, on Cloudflare's Workers AI: the step goes as
// OpenAI-style chat (PDFs replaced by a note, since the model reads photos but
// not PDFs) and comes back as the step's blocks, with what a failure cost.
const {
  PDF_NOT_READ,
  runWorkersAiStep,
  WorkersAiFailed,
  workersAiRequest,
} = require('../../../cloudflare/workers/receipt-scanner/src/assistant/workersAi');

const IMAGE = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB';
const PDF = 'JVBERi0xLjcKJcfsj6IKMSAwIG9iago8PA==';
const TOOL = {
  name: 'summarize',
  description: 'Totals, grouped.',
  input_schema: { type: 'object', properties: { group_by: { type: 'string' } } },
};
const ALLOWED = new Set(['summarize']);

const conversation = [
  {
    role: 'user',
    content: [
      { type: 'text', text: '<context/>' },
      { type: 'image', media_type: 'image/jpeg', data: IMAGE },
      { type: 'document', media_type: 'application/pdf', data: PDF, name: 'nov.pdf' },
      { type: 'text', text: 'What is this?' },
    ],
  },
  {
    role: 'assistant',
    content: [
      { type: 'reasoning', details: [{ secret: true }], source: 'anthropic' },
      { type: 'tool_use', id: 'call_1', name: 'summarize', input: { group_by: 'category' } },
    ],
  },
  {
    role: 'user',
    content: [{ type: 'tool_result', tool_use_id: 'call_1', content: '{"rows":[]}' }],
  },
];

const request = (finalStep = false) =>
  workersAiRequest({
    system: 'You help.',
    tools: [TOOL],
    messages: conversation,
    maxTokens: 900,
    finalStep,
  });

const fakeAi = (answer: unknown) => ({ run: jest.fn(async () => answer) });

describe('workersAiRequest', () => {
  it('sends the system prompt, photos as they are and a note for each PDF', () => {
    const { messages } = request();
    expect(messages[0]).toEqual({ role: 'system', content: 'You help.' });
    expect(messages[1].content).toEqual([
      { type: 'text', text: '<context/>' },
      { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${IMAGE}` } },
      { type: 'text', text: PDF_NOT_READ },
      { type: 'text', text: 'What is this?' },
    ]);
  });

  it('carries the tool calls and results, but never Claude’s reasoning', () => {
    const { messages } = request();
    expect(messages[2]).toEqual({
      role: 'assistant',
      content: null,
      tool_calls: [
        {
          id: 'call_1',
          type: 'function',
          function: { name: 'summarize', arguments: '{"group_by":"category"}' },
        },
      ],
    });
    expect(messages[3]).toEqual({ role: 'tool', tool_call_id: 'call_1', content: '{"rows":[]}' });
  });

  it('offers the tools, but none on the last step, and turns thinking off', () => {
    expect(request().tools).toEqual([
      {
        type: 'function',
        function: {
          name: 'summarize',
          description: 'Totals, grouped.',
          parameters: TOOL.input_schema,
        },
      },
    ]);
    expect(request(true).tools).toBeUndefined();
    expect(request().chat_template_kwargs).toEqual({ enable_thinking: false });
    expect(request().max_tokens).toBe(900);
  });
});

describe('runWorkersAiStep', () => {
  const run = (ai: unknown, timeoutMs = 1000) =>
    runWorkersAiStep(ai, '@cf/qwen/qwen3.8-27b', request(), ALLOWED, timeoutMs);

  it('turns a tool call into a tool_use block, with the cost of its neurons', async () => {
    const result = await run(
      fakeAi({
        choices: [
          {
            finish_reason: 'tool_calls',
            message: {
              content: null,
              tool_calls: [
                {
                  id: 'chatcmpl-tool-1',
                  function: { name: 'summarize', arguments: '{"from":"2026-11"}' },
                },
                { id: 'chatcmpl-tool-2', function: { name: 'delete_everything', arguments: '{}' } },
              ],
            },
          },
        ],
        usage: { prompt_tokens: 355, completion_tokens: 70, total_tokens: 425, neurons: 1000 },
      }),
    );
    expect(result.stopReason).toBe('tool_use');
    expect(result.content).toEqual([
      { type: 'tool_use', id: 'chatcmpl-tool-1', name: 'summarize', input: { from: '2026-11' } },
    ]);
    expect(result.usage).toMatchObject({ prompt_tokens: 355, completion_tokens: 70 });
    expect(result.usage.cost).toBeCloseTo(0.011);
  });

  it('turns a text answer into the step’s answer', async () => {
    const result = await run(
      fakeAi({
        choices: [{ finish_reason: 'stop', message: { content: 'You spent **RM812**.' } }],
      }),
    );
    expect(result).toMatchObject({
      stopReason: 'end_turn',
      content: [{ type: 'text', text: 'You spent **RM812**.' }],
    });
  });

  it('counts an empty answer as billed', async () => {
    const failure = await run(
      fakeAi({ choices: [{ message: { content: ' ' } }], usage: { neurons: 10 } }),
    ).catch((error: unknown) => error);
    expect(failure).toBeInstanceOf(WorkersAiFailed);
    expect(failure).toMatchObject({ billed: true, message: 'workers-ai empty answer' });
    expect(failure.usage.cost).toBeGreaterThan(0);
  });

  it('counts a binding error as not billed, without quoting it', async () => {
    const ai = {
      run: jest.fn(async () => {
        throw new Error('3010: Invalid input: what did I spend on Grab');
      }),
    };
    const failure = await run(ai).catch((error: unknown) => error);
    expect(failure).toMatchObject({ billed: false });
    expect(failure.message).not.toContain('Grab');
  });

  it('gives up at the deadline and counts the call as billed', async () => {
    const ai = { run: jest.fn(() => new Promise(() => undefined)) };
    const failure = await run(ai, 20).catch((error: unknown) => error);
    expect(failure).toMatchObject({ billed: true, message: 'workers-ai timed out' });
  });
});
