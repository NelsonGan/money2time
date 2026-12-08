// The list logic is pure; the files themselves are not touched here.
jest.mock('expo-file-system/next', () => ({}));

import { AssistantConversation } from '~/features/assistant/agent/loop';
import type { StepTransport } from '~/features/assistant/agent/protocol';
import { demoAssistantData } from '~/features/assistant/dev/demoAssistantData';
import {
  chatGroupOf,
  MAX_THREADS,
  parseIndex,
  type ThreadSummary,
  upsertSummary,
} from '~/features/assistant/lib/threads';

const summary = (id: string, updatedAt: number): ThreadSummary => ({
  id,
  key: 'acct:ledger',
  title: `Question ${id}`,
  createdAt: updatedAt,
  updatedAt,
  questions: 1,
});

describe('chat list', () => {
  it('puts the chat just saved first and replaces its old entry', () => {
    const list = [summary('a', 3), summary('b', 2), summary('c', 1)];
    const { list: next, dropped } = upsertSummary(list, summary('c', 9));
    expect(next.map((item) => item.id)).toEqual(['c', 'a', 'b']);
    expect(dropped).toEqual([]);
  });

  it('drops the oldest chats past the limit', () => {
    const list = Array.from({ length: MAX_THREADS }, (_, i) => summary(`t${i}`, 1000 - i));
    const { list: next, dropped } = upsertSummary(list, summary('new', 5000));
    expect(next).toHaveLength(MAX_THREADS);
    expect(next[0].id).toBe('new');
    expect(dropped).toEqual([`t${MAX_THREADS - 1}`]);
  });

  it('reads a damaged index as empty and skips bad entries', () => {
    expect(parseIndex('not json')).toEqual([]);
    expect(parseIndex(JSON.stringify([summary('a', 1), { id: 3 }]))).toEqual([summary('a', 1)]);
  });
});

describe('a kept conversation', () => {
  it('carries on with its messages, refs and chart data', async () => {
    const { data } = demoAssistantData('malaysia', '2026-12-07');
    let sent: unknown[] = [];
    let call = 0;
    const transport: StepTransport = async (request) => {
      sent = [...request.messages];
      call += 1;
      return call === 1
        ? {
            content: [{ type: 'tool_use', id: 'u1', name: 'summarize', input: {} }],
            stopReason: 'tool_use',
          }
        : { content: [{ type: 'text', text: 'Done.' }], stopReason: 'end_turn' };
    };
    const first = new AssistantConversation(transport, () => data);
    await first.ask('Where did my money go?');
    const state = JSON.parse(JSON.stringify(first.snapshot()));

    const again = new AssistantConversation(transport, () => data, state);
    expect(again.id).toBe(first.id);
    expect([...again.datasets.keys()]).toEqual(['r1']);
    call = 1;
    await again.ask('And last month?');
    // The earlier question and its tool result went along with the new one.
    expect(sent).toHaveLength(5);
    expect(JSON.stringify(sent)).toContain('Where did my money go?');
  });
});

describe('chatGroupOf', () => {
  const now = new Date(2026, 11, 8, 13, 0);
  const at = (month: number, day: number, hour = 9) => new Date(2026, month, day, hour).getTime();

  it('groups chats under the headings ChatGPT uses', () => {
    expect(chatGroupOf(at(11, 8, 0), now)).toBe('today');
    expect(chatGroupOf(at(11, 7, 23), now)).toBe('yesterday');
    expect(chatGroupOf(at(11, 2), now)).toBe('week');
    expect(chatGroupOf(at(10, 12), now)).toBe('month');
    expect(chatGroupOf(at(9, 20), now)).toBe('2026-10');
  });
});
