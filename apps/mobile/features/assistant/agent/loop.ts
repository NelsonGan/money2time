import { newId as randomId } from '~/utils/id';

import { toolResultText } from '../engine/serialize';
import { runAssistantTool } from '../engine/tools';
import { type AssistantData, type Dataset, isToolError } from '../engine/types';
import {
  ASSISTANT_CAPABILITIES,
  ASSISTANT_TOOLSET_VERSION,
  type ConversationMessage,
  type CreditsState,
  type StepTransport,
  type ToolResultBlock,
} from './protocol';

/** Steps one question may take; the Worker enforces its own cap too. */
export const MAX_STEPS = 6;
/** Earlier questions kept in the conversation sent to the model. */
const HISTORY_QUESTIONS = 4;

export interface ToolCallRecord {
  name: string;
  input: Record<string, unknown>;
  ref: string;
  ok: boolean;
  /** Characters of the result the model read. */
  size: number;
  ms: number;
}

export interface QuestionResult {
  text: string;
  toolCalls: ToolCallRecord[];
  steps: number;
  credits?: CreditsState;
}

export type ProgressEvent = { kind: 'tools'; names: string[] };

/**
 * A conversation with the assistant. It holds the messages and every dataset
 * the tools returned (charts refer to them by ref), runs the tools on the
 * phone and talks to the Worker one step at a time.
 */
export class AssistantConversation {
  readonly id: string;
  readonly datasets = new Map<string, Dataset>();
  private messages: ConversationMessage[] = [];
  /** Index in `messages` where each question starts. */
  private starts: number[] = [];
  private refCount = 0;
  private questionCount = 0;

  constructor(
    private readonly transport: StepTransport,
    private readonly getData: () => AssistantData,
    id?: string,
  ) {
    this.id = id ?? randomId();
  }

  get hasStarted(): boolean {
    return this.questionCount > 0;
  }

  /**
   * Asks one question. `context` (the facts block) goes before the first
   * question, and again whenever the page context changes.
   */
  async ask(
    question: string,
    options: {
      context?: string;
      signal?: AbortSignal;
      onProgress?: (event: ProgressEvent) => void;
    } = {},
  ): Promise<QuestionResult> {
    const questionId = randomId();
    const content: { type: 'text'; text: string }[] = [];
    if (options.context) content.push({ type: 'text', text: options.context });
    content.push({ type: 'text', text: question });
    const start = this.messages.length;
    const messages: ConversationMessage[] = [...this.messages, { role: 'user', content }];
    const toolCalls: ToolCallRecord[] = [];
    let credits: CreditsState | undefined;

    for (let step = 1; step <= MAX_STEPS; step++) {
      const response = await this.transport(
        {
          conversationId: this.id,
          questionId,
          messages: this.trimmed(messages),
          toolset: ASSISTANT_TOOLSET_VERSION,
          capabilities: ASSISTANT_CAPABILITIES,
        },
        options.signal,
      );
      credits = response.credits ?? credits;
      messages.push({ role: 'assistant', content: response.content });
      const uses = response.content.filter((block) => block.type === 'tool_use');
      if (response.stopReason !== 'tool_use' || uses.length === 0) {
        this.commit(messages, start);
        const text = response.content
          .filter((block) => block.type === 'text')
          .map((block) => block.text)
          .join('\n\n');
        return { text, toolCalls, steps: step, credits };
      }
      options.onProgress?.({ kind: 'tools', names: uses.map((use) => use.name) });
      const data = this.getData();
      const results: ToolResultBlock[] = uses.map((use) => {
        const ref = `r${++this.refCount}`;
        const started = Date.now();
        const output = runAssistantTool(data, use.name, use.input ?? {}, ref);
        const text = toolResultText(output);
        const ok = !isToolError(output);
        if (ok) this.datasets.set(ref, output);
        toolCalls.push({
          name: use.name,
          input: use.input ?? {},
          ref,
          ok,
          size: text.length,
          ms: Date.now() - started,
        });
        return {
          type: 'tool_result',
          tool_use_id: use.id,
          content: text,
          ...(ok ? {} : { is_error: true }),
        };
      });
      messages.push({ role: 'user', content: results });
    }
    this.commit(messages, start);
    return { text: '', toolCalls, steps: MAX_STEPS, credits };
  }

  private commit(messages: ConversationMessage[], start: number) {
    // Reasoning only matters inside its own question's tool loop: drop it
    // from finished questions so later steps do not carry it.
    this.messages = messages.map((message) =>
      message.role === 'assistant' && message.content.some((block) => block.type === 'reasoning')
        ? { ...message, content: message.content.filter((block) => block.type !== 'reasoning') }
        : message,
    );
    this.starts.push(start);
    this.questionCount++;
  }

  /**
   * The conversation sent to the model: the last few questions in full. The
   * first question's context block stays, since it holds the dates and names.
   */
  private trimmed(messages: ConversationMessage[]): ConversationMessage[] {
    if (this.starts.length < HISTORY_QUESTIONS) return messages;
    const cut = this.starts[this.starts.length - HISTORY_QUESTIONS + 1];
    const first = messages[0];
    const context = first.role === 'user' ? first.content.slice(0, -1) : [];
    const rest = messages.slice(cut);
    if (!context.length || rest[0]?.role !== 'user') return rest;
    return [
      { role: 'user', content: [...context, ...rest[0].content] } as ConversationMessage,
      ...rest.slice(1),
    ];
  }
}
