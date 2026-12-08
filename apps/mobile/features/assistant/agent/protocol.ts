// What the app and the receipt-scanner Worker's /assistant route say to each
// other. The Worker runs one model step per request and the app runs the
// tools, so the conversation lives on the phone and travels with each step.
// Blocks follow Anthropic's Messages format.

export type TextBlock = { type: 'text'; text: string };
export type ToolUseBlock = {
  type: 'tool_use';
  id: string;
  name: string;
  input: Record<string, unknown>;
};
export type ToolResultBlock = {
  type: 'tool_result';
  tool_use_id: string;
  content: string;
  is_error?: boolean;
};
/** The model's reasoning for a step: opaque, kept only to send back with the step's tool results. */
export type ReasoningBlock = { type: 'reasoning'; details: unknown[]; source?: string };
export type AssistantBlock = TextBlock | ToolUseBlock | ReasoningBlock;

export type ConversationMessage =
  | { role: 'user'; content: (TextBlock | ToolResultBlock)[] }
  | { role: 'assistant'; content: AssistantBlock[] };

/**
 * The tools this app version can run. The Worker only offers the model tools
 * from this set, so a newer Worker never asks an older app for a tool it lacks.
 * Write actions will be a new capability ('propose'): the model's write tools
 * come back as proposals the user confirms on the phone.
 */
export const ASSISTANT_TOOLSET_VERSION = 1;
export const ASSISTANT_CAPABILITIES = ['read'] as const;

export interface StepRequest {
  conversationId: string;
  /** One id per question: the first step of a new id uses a credit, later steps of it do not. */
  questionId: string;
  /** This step's number within this attempt at the question (a retry starts at 1 again). */
  step: number;
  messages: ConversationMessage[];
  toolset: number;
  capabilities: readonly string[];
}

export interface CreditsState {
  limit: number;
  used: number;
  remaining: number;
  /** Extra credits (granted or bought) left after the monthly allowance. */
  extra: number;
  /** When the monthly allowance starts again (ISO). */
  resetsAt: string;
  plan: 'free' | 'pro';
}

export interface StepResponse {
  content: AssistantBlock[];
  stopReason: 'tool_use' | 'end_turn' | 'max_tokens' | 'max_steps';
  credits?: CreditsState;
}

export type StepErrorCode =
  | 'sign_in'
  | 'no_credits'
  | 'rate_limited'
  | 'unavailable'
  | 'too_long'
  | 'failed';

export class StepError extends Error {
  constructor(
    readonly code: StepErrorCode,
    message: string,
    readonly credits?: CreditsState,
  ) {
    super(message);
  }
}

export type StepTransport = (request: StepRequest, signal?: AbortSignal) => Promise<StepResponse>;
