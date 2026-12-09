// One Assistant step on Cloudflare's Workers AI (the `AI` binding), the last
// model in the chain. OpenRouter refuses many requests from mainland China
// ("Request path cannot be relayed", 400, since 2026-11-25) and Claude is
// refused there too, so without this a user there had no Assistant at all.
// Workers AI is not refused by where the user is, and it also answers when
// OpenRouter is down.
//
// The model (WORKERS_AI_MODEL, Qwen 3.8 27B today) takes OpenAI-style chat
// messages and tools and answers in the same shape, so the conversation goes
// as model.ts builds it for OpenRouter, with two differences: it reads photos
// but not PDFs (a PDF becomes a line saying it could not be read), and no
// reasoning travels with it.

import type { OpenRouterUsage } from '../posthog';
import { type WorkersAiBinding, workersAiUsage, type WorkersAiUsage } from '../workersAi';
import { type ConversationMessage, fromCompletion, type StepResult, toChatMessages } from './model';
import type { AssistantToolDefinition } from './tools';

/** What the model is told in place of a PDF it cannot read. */
export const PDF_NOT_READ =
  'A PDF was attached here, but it could not be read on this connection. Say so, and answer from the rest.';

/** The inputs for `env.AI.run`: the step as OpenAI-style chat, PDFs replaced by a note. */
export function workersAiRequest(options: {
  system: string;
  tools: AssistantToolDefinition[];
  messages: ConversationMessage[];
  maxTokens: number;
  /** The last step: no tools, so it answers. */
  finalStep: boolean;
}): Record<string, unknown> {
  const messages = toChatMessages(options.messages, false).map((message) =>
    message.role === 'user'
      ? {
          ...message,
          content: message.content.map((part) => (part.type === 'file' ? { type: 'text', text: PDF_NOT_READ } : part)),
        }
      : message,
  );
  return {
    messages: [{ role: 'system', content: options.system }, ...messages],
    ...(options.finalStep
      ? {}
      : {
          tools: options.tools.map((tool) => ({
            type: 'function',
            function: { name: tool.name, description: tool.description, parameters: tool.input_schema },
          })),
        }),
    max_tokens: options.maxTokens,
    temperature: 0.2,
    // Off, as for scans: with thinking on, Qwen spent its budget thinking and
    // took several times as long, and the step has a deadline.
    chat_template_kwargs: { enable_thinking: false },
  };
}

/** Why a Workers AI step failed, and whether it may still have cost us. */
export class WorkersAiFailed extends Error {
  constructor(
    message: string,
    readonly billed: boolean,
    readonly usage?: OpenRouterUsage,
  ) {
    super(message);
  }
}

/**
 * Runs one step. Rejects with WorkersAiFailed: `billed` when the model
 * answered (if only with nothing usable) or ran past `timeoutMs` (the binding
 * takes no abort signal, so the call may still run to the end); a binding
 * error is not billed.
 */
export async function runWorkersAiStep(
  ai: WorkersAiBinding,
  model: string,
  inputs: Record<string, unknown>,
  allowed: Set<string>,
  timeoutMs: number,
): Promise<StepResult> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<'timeout'>((resolve) => {
    timer = setTimeout(() => resolve('timeout'), timeoutMs);
  });
  let completion: unknown;
  try {
    completion = await Promise.race([ai.run(model, inputs), timeout]);
  } catch (error) {
    // The message can quote the input, which is the user's data: none of it.
    throw new WorkersAiFailed(`workers-ai error${error instanceof Error && error.name ? ` (${error.name})` : ''}`, false);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
  if (completion === 'timeout') throw new WorkersAiFailed('workers-ai timed out', true);
  const answer = (completion ?? {}) as {
    choices?: Parameters<typeof fromCompletion>[0]['choices'];
    usage?: WorkersAiUsage;
  };
  const result = fromCompletion({ choices: answer.choices }, allowed, false);
  result.usage = workersAiUsage(answer.usage);
  if (!result.content.length) throw new WorkersAiFailed('workers-ai empty answer', true, result.usage);
  return result;
}
