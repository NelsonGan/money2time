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
/**
 * History: once this many questions (or characters) pile up, the conversation
 * sent to the model drops all but the last KEEP_QUESTIONS earlier ones in one
 * cut. Cutting in jumps, not one question at a time, keeps the start of the
 * conversation the same from question to question, so it reads from the cache.
 */
const HISTORY_QUESTIONS = 6;
const HISTORY_CHARS = 60_000;
const KEEP_QUESTIONS = 2;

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
  /** Index in `messages` where the history sent to the model starts. */
  private base = 0;
  /** The latest context block, put back in front when the history is cut. */
  private context: { text: string; at: number } | null = null;
  private refCount = 0;
  private questionCount = 0;

  constructor(
    private readonly transport: StepTransport,
    private getData: () => AssistantData,
    id?: string,
  ) {
    this.id = id ?? randomId();
  }

  /**
   * Reads the data from here on. A conversation outlives the screen that made
   * it (it is kept for a while), so each screen that picks it up passes its
   * own, current data.
   */
  useData(getData: () => AssistantData) {
    this.getData = getData;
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
      /**
       * The question's id. Asking a failed question again under its id is
       * free: the Worker charges an id once.
       */
      questionId?: string;
    } = {},
  ): Promise<QuestionResult> {
    const questionId = options.questionId ?? randomId();
    const content: { type: 'text'; text: string }[] = [];
    if (options.context) content.push({ type: 'text', text: options.context });
    content.push({ type: 'text', text: question });
    const start = this.messages.length;
    this.moveBase();
    const messages: ConversationMessage[] = [...this.messages, { role: 'user', content }];
    const toolCalls: ToolCallRecord[] = [];
    let credits: CreditsState | undefined;

    for (let step = 1; step <= MAX_STEPS; step++) {
      const response = await this.transport(
        {
          conversationId: this.id,
          questionId,
          step,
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
        this.commit(messages, start, options.context);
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
    this.commit(messages, start, options.context);
    return { text: '', toolCalls, steps: MAX_STEPS, credits };
  }

  private commit(messages: ConversationMessage[], start: number, context?: string) {
    // Kept as sent, reasoning included: changing earlier messages would make
    // the next question miss the cache from that point on.
    this.messages = messages;
    if (context) this.context = { text: context, at: start };
    this.starts.push(start);
    this.questionCount++;
  }

  /** Cuts the history once it is long (see HISTORY_QUESTIONS), never between steps. */
  private moveBase() {
    const kept = this.starts.filter((start) => start >= this.base);
    const chars = JSON.stringify(this.messages.slice(this.base)).length;
    if (kept.length < HISTORY_QUESTIONS && chars < HISTORY_CHARS) return;
    this.base =
      kept.length > KEEP_QUESTIONS ? kept[kept.length - KEEP_QUESTIONS] : this.messages.length;
  }

  /**
   * The conversation sent to the model: everything since the last cut, with
   * the latest context block in front when the cut dropped it (it holds the
   * dates and names the model needs).
   */
  private trimmed(messages: ConversationMessage[]): ConversationMessage[] {
    if (this.base === 0) return messages;
    const rest = messages.slice(this.base);
    const first = rest[0];
    if (!this.context || this.context.at >= this.base || first?.role !== 'user') return rest;
    if (first.content.length > 1) return rest; // it brings its own context
    return [
      { role: 'user', content: [{ type: 'text', text: this.context.text }, ...first.content] },
      ...rest.slice(1),
    ];
  }
}
