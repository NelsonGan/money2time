jest.mock('~/services/requestSigning', () => ({
  ...jest.requireActual('~/services/requestSigning'),
  signingHeaders: () => ({}),
}));
jest.mock('~/features/assistant/lib/attachmentFiles', () => ({
  attachmentBase64: jest.fn(async () => 'JVBERi0xLjQKJcfsj6IKNSAwIG9iago='),
}));

import { StepError, type StepRequest } from '~/features/assistant/agent/protocol';
import { toolLabel } from '~/features/assistant/components/format';
import { workerTransport } from '~/features/assistant/services/assistantApi';

const request: StepRequest = {
  conversationId: 'chat-1',
  questionId: 'question-0001',
  step: 1,
  messages: [{ role: 'user', content: [{ type: 'text', text: 'How much did I spend?' }] }],
  toolset: 4,
  capabilities: ['read'],
};

const fetchMock = jest.fn();
const reply = (status: number, body: unknown) =>
  fetchMock.mockResolvedValueOnce({ ok: status < 400, status, json: async () => body });

beforeAll(() => {
  process.env.EXPO_PUBLIC_MONEY2TIME_WORKERS_RECEIPT_SCANNER = 'https://scanner.test';
  global.fetch = fetchMock as unknown as typeof fetch;
});
beforeEach(() => fetchMock.mockReset());

const transport = () => workerTransport('app-user', async () => 'session-token');
const codeOf = (promise: Promise<unknown>) =>
  promise.then(
    () => 'answered',
    (error: unknown) => (error instanceof StepError ? error.code : 'thrown'),
  );

describe('assistant transport', () => {
  it('reads a step and its credits', async () => {
    reply(200, {
      content: [{ type: 'text', text: 'You spent RM12.' }],
      stopReason: 'end_turn',
      credits: { plan: 'free', limit: 10, used: 1, remaining: 9, extra: 0, resetsAt: '2027-01-01' },
    });
    const step = await transport()(request);
    expect(step.content).toEqual([{ type: 'text', text: 'You spent RM12.' }]);
    expect(step.credits?.remaining).toBe(9);
  });

  it('maps the Worker errors to what the screen shows', async () => {
    reply(401, { error: 'sign_in' });
    reply(402, { error: 'no_credits' });
    reply(413, { error: 'too_long' });
    reply(409, { error: 'too_many_steps' });
    reply(429, { error: 'capacity' });
    reply(502, { error: 'failed' });
    const codes = [];
    for (let i = 0; i < 6; i++) codes.push(await codeOf(transport()(request)));
    expect(codes).toEqual([
      'sign_in',
      'no_credits',
      'too_long',
      'gave_up',
      'rate_limited',
      'unavailable',
    ]);
  });

  it('refuses a 200 that is not a step (a captive portal), not keeping an empty answer', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => {
        throw new SyntaxError('Unexpected token <');
      },
    });
    expect(await codeOf(transport()(request))).toBe('unavailable');
  });

  it('sends nothing for a question dropped before its request went', async () => {
    const controller = new AbortController();
    controller.abort();
    expect(await codeOf(transport()(request, controller.signal))).toBe('failed');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('shortens a long PDF name to what the Worker takes', async () => {
    reply(200, { content: [{ type: 'text', text: 'ok' }], stopReason: 'end_turn' });
    const name = `${'statement '.repeat(30)}.pdf`;
    await transport()({
      ...request,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'attachment',
              attachment: {
                id: 'a1',
                kind: 'pdf',
                name,
                mime: 'application/pdf',
                uri: 'file:///tmp/a1.pdf',
                path: 'files/a1.pdf',
                size: 20,
              },
            },
            { type: 'text', text: 'What is due?' },
          ],
        },
      ],
    });
    const sent = JSON.parse(fetchMock.mock.calls[0][1].body as string);
    const document = sent.messages[0].content[0];
    expect(document.type).toBe('document');
    expect(document.name.length).toBeLessThanOrEqual(200);
  });
});

describe('chart labels', () => {
  // Jest's i18n mock answers with the key: the label is the translated one.
  it('shows the tools’ English labels in the app’s language', () => {
    expect(toolLabel('Other (3)')).toBe('common.other (3)');
    expect(toolLabel('Uncategorized')).toBe('common.uncategorized');
    expect(toolLabel('Other people')).toBe('Other people');
    expect(toolLabel('Groceries')).toBe('Groceries');
  });
});
