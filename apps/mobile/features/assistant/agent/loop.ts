import { newId as randomId } from '~/utils/id';

import { toolResultText } from '../engine/serialize';
import { runAssistantTool } from '../engine/tools';
import { type AssistantData, type Dataset, isToolError } from '../engine/types';
import { type ChatAttachment, MAX_ATTACHMENT_BYTES } from '../lib/attachmentRules';
import {
  ASSISTANT_CAPABILITIES,
  ASSISTANT_TOOLSET_VERSION,
  type ConversationMessage,
  type CreditsState,
  type StepResponse,
  type StepTransport,
  type ToolResultBlock,
  type UserBlock,
} from './protocol';

/**
 * A guard against a runaway loop only: the Worker sets the real limit, and its
 * last step may not call tools, so a question ends in an answer before this.
 */
const MAX_STEPS = 12;
/**
 * History: once this many questions (or characters) pile up, the conversation
 * drops all but the last KEEP_QUESTIONS earlier ones in one cut. Cutting in
 * jumps, not one question at a time, keeps the start of the conversation the
 * same from question to question, so it reads from the cache.
 */
const HISTORY_QUESTIONS = 6;
const HISTORY_CHARS = 60_000;
/**
 * Attached files travel with every step of every later question. Once the
 * earlier ones and the new question's add up to more than this, the history
 * goes whole (its files with it), so a request never carries more than one
 * question's worth of files (MAX_ATTACHMENT_BYTES) and the Worker's limit holds.
 */
const HISTORY_ATTACHMENTS = 6;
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

interface QuestionResult {
  text: string;
  toolCalls: ToolCallRecord[];
  steps: number;
  credits?: CreditsState;
}

type ProgressEvent = { kind: 'tools'; names: string[] };

interface PendingQuestion {
  questionId: string;
  /** Where the question starts in the conversation. */
  start: number;
  /** The conversation up to the step that failed, ready to send again. */
  messages: ConversationMessage[];
  toolCalls: ToolCallRecord[];
  step: number;
}

/** A conversation as kept on the phone (Chats), to pick up again later. */
export interface ConversationState {
  id: string;
  messages: ConversationMessage[];
  starts: number[];
  carried?: string;
  refCount: number;
  datasets: [string, Dataset][];
}

/**
 * A conversation with the assistant. It holds the messages and every dataset
 * the tools returned (charts refer to them by ref), runs the tools on the
 * phone and talks to the Worker one step at a time.
 */
export class AssistantConversation {
  readonly id: string;
  readonly datasets = new Map<string, Dataset>();
  /** The conversation the model sees; only ever added to, except by a cut. */
  private messages: ConversationMessage[] = [];
  /** Index in `messages` where each question starts. */
  private starts: number[] = [];
  /** The context block for the next question, when a cut kept no question. */
  private carried: string | undefined;
  private refCount = 0;
  /**
   * A question whose step failed, as far as it got: asked again under its id,
   * it carries on from there, so the steps it already took are not asked (or
   * paid for) twice.
   */
  private pending: PendingQuestion | null = null;

  constructor(
    private readonly transport: StepTransport,
    private getData: () => AssistantData,
    state?: ConversationState,
  ) {
    this.id = state?.id ?? randomId();
    if (state) {
      this.messages = state.messages;
      this.starts = state.starts;
      this.carried = state.carried;
      this.refCount = state.refCount;
      for (const [ref, dataset] of state.datasets) this.datasets.set(ref, dataset);
    }
  }

  /** Everything needed to carry on later; the charts' data included. */
  snapshot(): ConversationState {
    return {
      id: this.id,
      messages: this.messages,
      starts: this.starts,
      ...(this.carried ? { carried: this.carried } : {}),
      refCount: this.refCount,
      datasets: [...this.datasets.entries()],
    };
  }

  /**
   * Reads the data from here on. A conversation outlives the screen that made
   * it (it is kept for a while), so each screen that picks it up passes its
   * own, current data.
   */
  useData(getData: () => AssistantData) {
    this.getData = getData;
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
       * free (the Worker charges an id once) and carries on from the step
       * that failed.
       */
      questionId?: string;
      /** Photos and PDFs the question is about, kept with the chat (keepAttachments). */
      attachments?: readonly ChatAttachment[];
    } = {},
  ): Promise<QuestionResult> {
    const questionId = options.questionId ?? randomId();
    const resumed = this.pending?.questionId === questionId ? this.pending : null;
    this.pending = null;
    let start: number;
    let messages: ConversationMessage[];
    if (resumed) {
      ({ start, messages } = resumed);
    } else {
      this.cutHistory(options.attachments ?? []);
      const context = options.context ?? this.carried;
      // [context, ...files, question]: the files before the words, as Anthropic advises.
      const content: UserBlock[] = [];
      if (context) content.push({ type: 'text', text: context });
      for (const attachment of options.attachments ?? []) {
        content.push({ type: 'attachment', attachment });
      }
      content.push({ type: 'text', text: question });
      start = this.messages.length;
      messages = [...this.messages, { role: 'user', content }];
    }
    const toolCalls: ToolCallRecord[] = resumed?.toolCalls ?? [];
    let credits: CreditsState | undefined;

    for (let step = resumed?.step ?? 1; step <= MAX_STEPS; step++) {
      let response: StepResponse;
      try {
        response = await this.transport(
          {
            conversationId: this.id,
            questionId,
            step,
            messages,
            toolset: ASSISTANT_TOOLSET_VERSION,
            capabilities: ASSISTANT_CAPABILITIES,
          },
          options.signal,
        );
      } catch (error) {
        this.pending = { questionId, start, messages, toolCalls, step };
        throw error;
      }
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
    // Kept as sent, reasoning included: changing earlier messages would make
    // the next question miss the cache from that point on.
    this.messages = messages;
    this.starts.push(start);
    this.carried = undefined;
  }

  /**
   * Cuts the history once it is long (see HISTORY_QUESTIONS), before a
   * question and never between its steps. The first question kept gets the
   * latest context block in front if it had none (it holds the dates and names
   * the model needs); if the cut kept no question, the next question carries it.
   *
   * The kept turns lose Claude's reasoning: a reasoning block is valid only
   * while everything sent before it is unchanged, which the cut breaks, and
   * Claude drops (or refuses) one sent after a changed start.
   */
  private cutHistory(incoming: readonly ChatAttachment[]) {
    const files = [
      ...this.messages.flatMap((message) =>
        message.role === 'user'
          ? message.content.flatMap((block) =>
              block.type === 'attachment' ? [block.attachment] : [],
            )
          : [],
      ),
      ...incoming,
    ];
    const filesOver =
      files.length > HISTORY_ATTACHMENTS ||
      files.reduce((sum, file) => sum + file.size, 0) > MAX_ATTACHMENT_BYTES;
    const long =
      filesOver ||
      this.starts.length >= HISTORY_QUESTIONS ||
      JSON.stringify(this.messages).length >= HISTORY_CHARS;
    if (!long || !this.messages.length) return;
    const from =
      !filesOver && this.starts.length > KEEP_QUESTIONS
        ? this.starts[this.starts.length - KEEP_QUESTIONS]
        : this.messages.length;
    const context = this.contextBefore(from);
    const kept = this.messages.slice(from).map(withoutReasoning);
    this.starts = this.starts.filter((start) => start >= from).map((start) => start - from);
    this.messages = kept;
    const first = kept[0];
    if (!first) this.carried = context;
    else if (context && first.role === 'user' && !hasContext(first)) {
      kept[0] = { role: 'user', content: [{ type: 'text', text: context }, ...first.content] };
    }
  }

  /** The context block of the latest question before `index` that had one. */
  private contextBefore(index: number): string | undefined {
    for (const start of this.starts.filter((at) => at < index).reverse()) {
      const message = this.messages[start];
      if (message?.role === 'user' && hasContext(message)) {
        const block = message.content[0];
        if (block.type === 'text') return block.text;
      }
    }
    return undefined;
  }
}

/** A question is [context, ...files, question] or [...files, question]: does it lead with a context block? */
function hasContext(message: Extract<ConversationMessage, { role: 'user' }>): boolean {
  return message.content.length > 1 && message.content[0].type === 'text';
}

function withoutReasoning(message: ConversationMessage): ConversationMessage {
  return message.role === 'assistant'
    ? { role: 'assistant', content: message.content.filter((block) => block.type !== 'reasoning') }
    : message;
}
