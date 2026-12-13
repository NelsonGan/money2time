// One model step of the assistant through OpenRouter's Chat Completions API.
// The app sends the conversation as Anthropic-style blocks; this turns them
// into OpenAI-style messages (tool_calls, role "tool"), which every model in
// the chain reads, and the answer back into blocks.
//
// Caching: the tool definitions and system prompt are the same for everyone,
// so they carry a one-hour breakpoint shared by all users (any question keeps
// it warm); the request's top-level cache_control adds Anthropic's automatic
// breakpoint at the end of the conversation, so each later step of a question
// (and the next question) reads the conversation so far from the cache.

import { ANTHROPIC_FIRST, SHARED_PROMPT_CACHE } from '../openrouter';
import type { OpenRouterUsage } from '../posthog';
import type { AssistantToolDefinition } from './tools';

export type TextBlock = { type: 'text'; text: string };
export type ToolUseBlock = { type: 'tool_use'; id: string; name: string; input: Record<string, unknown> };
export type ToolResultBlock = { type: 'tool_result'; tool_use_id: string; content: string; is_error?: boolean };
/** A photo attached to a question (the app sends JPEGs it has shrunk). */
export type ImageBlock = { type: 'image'; media_type: string; data: string };
/** A PDF attached to a question. */
export type DocumentBlock = { type: 'document'; media_type: 'application/pdf'; data: string; name?: string };
/**
 * Claude's reasoning for a step, as OpenRouter returns it (signed or
 * encrypted). The app keeps it and sends it back with the step's tool
 * results, as Claude requires when it thought before calling tools. Opaque to
 * the app; only Claude reads it.
 */
export type ReasoningBlock = { type: 'reasoning'; details: unknown[]; source?: 'anthropic' | 'other' };
export type AssistantBlock = TextBlock | ToolUseBlock | ReasoningBlock;
export type ConversationMessage =
  | { role: 'user'; content: (TextBlock | ToolResultBlock | ImageBlock | DocumentBlock)[] }
  | { role: 'assistant'; content: AssistantBlock[] };

/** Whether any question in the conversation carries a photo or a PDF. */
export function hasAttachments(messages: ConversationMessage[]): { images: boolean; documents: boolean } {
  let images = false;
  let documents = false;
  for (const message of messages) {
    if (message.role !== 'user') continue;
    for (const block of message.content) {
      if (block.type === 'image') images = true;
      else if (block.type === 'document') documents = true;
    }
  }
  return { images, documents };
}

export interface StepResult {
  content: AssistantBlock[];
  stopReason: 'tool_use' | 'end_turn' | 'max_tokens';
  usage?: OpenRouterUsage;
}

type ChatMessage =
  | { role: 'system'; content: Record<string, unknown>[] }
  | { role: 'user'; content: Record<string, unknown>[] }
  | {
      role: 'assistant';
      content: string | null;
      tool_calls?: { id: string; type: 'function'; function: { name: string; arguments: string } }[];
      reasoning_details?: unknown[];
    }
  | { role: 'tool'; tool_call_id: string; content: string };

/** The request body for one step, for any model in the chain. */
export function chatRequest(options: {
  model: string;
  anthropic: boolean;
  system: string;
  tools: AssistantToolDefinition[];
  messages: ConversationMessage[];
  maxTokens: number;
  reasoning: 'off' | 'low' | 'medium';
}): Record<string, unknown> {
  const messages: ChatMessage[] = [
    {
      role: 'system',
      content: [
        { type: 'text', text: options.system, ...(options.anthropic ? { cache_control: SHARED_PROMPT_CACHE } : {}) },
      ],
    },
    ...toChatMessages(options.messages, options.anthropic),
  ];
  // Claude reads a PDF itself; another model gets OpenRouter's text of it.
  const pdfText = !options.anthropic && hasAttachments(options.messages).documents;
  return {
    model: options.model,
    // Keep the privacy constraint on every provider, including credit fallback.
    provider: { ...(options.anthropic ? ANTHROPIC_FIRST : {}), data_collection: 'deny' },
    ...(options.anthropic ? { cache_control: { type: 'ephemeral' } } : { temperature: 0.2 }),
    max_tokens: options.maxTokens,
    reasoning: options.reasoning === 'off' ? { enabled: false } : { effort: options.reasoning },
    usage: { include: true },
    ...(pdfText ? { plugins: [{ id: 'file-parser', pdf: { engine: 'pdf-text' } }] } : {}),
    parallel_tool_calls: true,
    tools: options.tools.map((tool) => ({
      type: 'function',
      function: { name: tool.name, description: tool.description, parameters: tool.input_schema },
    })),
    messages,
  };
}

/** `withReasoning`: send Claude's earlier reasoning back (other models get none). */
export function toChatMessages(messages: ConversationMessage[], withReasoning = true): ChatMessage[] {
  const out: ChatMessage[] = [];
  for (const message of messages) {
    if (message.role === 'assistant') {
      const text = message.content
        .filter((block): block is TextBlock => block.type === 'text')
        .map((block) => block.text)
        .join('\n\n');
      const calls = message.content.filter((block): block is ToolUseBlock => block.type === 'tool_use');
      // Only Claude's own reasoning goes back to Claude: a backup model's
      // would be rejected.
      const reasoning = withReasoning
        ? message.content.flatMap((block) =>
            block.type === 'reasoning' && block.source === 'anthropic' ? block.details : [],
          )
        : [];
      out.push({
        role: 'assistant',
        content: text || null,
        ...(reasoning.length ? { reasoning_details: reasoning } : {}),
        ...(calls.length
          ? {
              tool_calls: calls.map((call) => ({
                id: call.id,
                type: 'function' as const,
                function: { name: call.name, arguments: JSON.stringify(call.input ?? {}) },
              })),
            }
          : {}),
      });
      continue;
    }
    // In the order sent: [context, ...files, question].
    const parts: Record<string, unknown>[] = [];
    for (const block of message.content) {
      if (block.type === 'tool_result') {
        out.push({ role: 'tool', tool_call_id: block.tool_use_id, content: block.content || '(empty)' });
      } else if (block.type === 'image') {
        parts.push({ type: 'image_url', image_url: { url: `data:${block.media_type};base64,${block.data}` } });
      } else if (block.type === 'document') {
        parts.push({
          type: 'file',
          file: { filename: block.name || 'document.pdf', file_data: `data:application/pdf;base64,${block.data}` },
        });
      } else if (block.text) {
        parts.push({ type: 'text', text: block.text });
      }
    }
    if (parts.length) out.push({ role: 'user', content: parts });
  }
  return out;
}

interface ChatCompletion {
  choices?: {
    finish_reason?: string;
    message?: {
      content?: string | null;
      reasoning_details?: unknown[];
      tool_calls?: { id?: string; function?: { name?: string; arguments?: string } }[];
    };
  }[];
  usage?: OpenRouterUsage;
}

/**
 * The answer as blocks. A tool call whose arguments are not a JSON object gets
 * `{ _invalid_arguments: true }`, which the app answers with an error the
 * model can retry from (every tool's arguments are optional, so `{}` would
 * quietly run it on its defaults).
 */
export function fromCompletion(completion: ChatCompletion, allowed: Set<string>, anthropic = true): StepResult {
  const choice = completion.choices?.[0];
  const content: AssistantBlock[] = [];
  const details = choice?.message?.reasoning_details;
  if (Array.isArray(details) && details.length) {
    content.push({ type: 'reasoning', details, source: anthropic ? 'anthropic' : 'other' });
  }
  const text = choice?.message?.content?.trim();
  if (text) content.push({ type: 'text', text });
  for (const [index, call] of (choice?.message?.tool_calls ?? []).entries()) {
    const name = call.function?.name ?? '';
    if (!allowed.has(name)) continue;
    let input: Record<string, unknown> = { _invalid_arguments: true };
    try {
      const parsed = JSON.parse(call.function?.arguments || '{}');
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) input = parsed;
    } catch {
      // Left marked invalid.
    }
    content.push({ type: 'tool_use', id: call.id || `call_${index}`, name, input });
  }
  const hasCalls = content.some((block) => block.type === 'tool_use');
  const hasText = content.some((block) => block.type === 'text');
  if (!hasCalls && !hasText) return { content: [], stopReason: 'end_turn', usage: completion.usage };
  const stopReason = hasCalls ? 'tool_use' : choice?.finish_reason === 'length' ? 'max_tokens' : 'end_turn';
  return { content, stopReason, usage: completion.usage };
}
