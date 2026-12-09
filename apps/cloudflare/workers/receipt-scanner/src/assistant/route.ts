// POST /assistant: one model step of the in-app money assistant.
// POST /assistant/credits: the user's credits, without a step.
// POST /assistant/cancel: the user dropped a question before its answer.
//
// The phone runs the loop: it sends the conversation, this route asks the
// model for the next step and returns it; when that step calls tools, the
// phone runs them on its own data and sends the results in the next request.
// Nothing about the conversation is stored here, only the credit it used.
// Read-only today: the tools only read. Write actions will be tools the app
// turns into proposals the user confirms, offered only to apps that say they
// can (`capabilities`).
//
// Only a signed-in app may ask: the request carries the Cloud Sync session
// token (no need to turn sync on), and credits belong to that account, so
// they follow it across phones and reinstalls. Pro is the account's too: the
// Pro allowance comes from a purchase linked to the account, not the phone.

import { claudeBlockedIn, type Env, json, log, logError, requestCountry, verifyAppUser } from '../index';
import { anthropicBilledToCredits, isAnthropicModel, markAnthropicBilledToCredits, OPENROUTER_URL } from '../openrouter';
import { AiTrace, readSessionId } from '../posthog';
import { cancelQuestion, claimStep, markAnswered, readCredits, releaseStep } from './credits';
import { chatRequest, type ConversationMessage, fromCompletion, hasAttachments, type StepResult } from './model';
import { assistantPromptVersion, assistantSystemPrompt } from './prompt';
import { toolsFor } from './tools';
import { runWorkersAiStep, WorkersAiFailed, workersAiRequest } from './workersAi';

export interface AssistantEnv {
  /** The assistant's model; default MODEL (Claude Haiku). */
  ASSISTANT_MODEL?: string;
  /** Tried when ASSISTANT_MODEL fails, and first where Claude is refused. */
  ASSISTANT_BACKUP_MODEL?: string;
  /**
   * The backup for a conversation with a photo or a PDF in it: one that reads
   * images (default BACKUP_MODEL, the scans' backup, which does).
   */
  ASSISTANT_VISION_BACKUP_MODEL?: string;
  /** Model steps one question may take (default 6). The last one cannot call tools. */
  ASSISTANT_MAX_STEPS?: string;
  /**
   * off | low | medium: Claude's thinking effort. With thinking on, its
   * reasoning travels back and forth with the app between steps.
   */
  ASSISTANT_REASONING?: string;
  /** Per IP address, before anything is read (index.ts). */
  ASSISTANT_LIMITER?: RateLimit;
  /** Per account, once the session says whose the request is: one account cannot spread over many addresses. */
  ASSISTANT_ACCOUNT_LIMITER?: RateLimit;
  /**
   * Local development only (`wrangler dev --var`): send steps to
   * dev/assistant-bridge.mjs, which answers with Claude Haiku through `claude -p`
   * on a Claude subscription. Honoured only for a loopback address (devBridge).
   */
  ASSISTANT_DEV_BRIDGE?: string;
}

const DEFAULT_BACKUP_MODEL = 'deepseek/deepseek-v4.1-flash-1017';
const DEFAULT_VISION_BACKUP_MODEL = 'qwen/qwen3.7-flash';
// The app gives a step 90 s. The whole step (every model tried) ends within
// STEP_DEADLINE_MS of the request; a model call gets at most MODEL_TIMEOUT_MS
// of it, so a backup still has 25 s or more after the first model times out.
// Haiku writes ~270 tokens a second, so a call ends on time near 16K tokens.
const STEP_DEADLINE_MS = 85000;
const MODEL_TIMEOUT_MS = 60000;
// Thinking counts towards this and is not held to a budget at low effort: a
// usual question thinks ~600-900 tokens and answers in ~400, but checking a
// statement against the app's entries thought 2,800 to 4,200, and at 3,000 the
// answer was cut off mid-sentence (2026-12-09). 16K is what Haiku writes in
// MODEL_TIMEOUT_MS, so only time ends a real answer. No higher: OpenRouter bills
// a call that is not streamed in full even after the Worker stops waiting, so
// the cap is what one timed-out call can cost.
const MAX_TOKENS = 16000;
const MAX_MESSAGES = 120;
// The app trims the conversation to well under this (a tool result is <12K
// characters). It keeps a request far below 100K tokens, where the price
// steps up, so a modified client cannot use the route as a big prompt proxy.
const MAX_BODY_CHARS = 150_000;
const MAX_BLOCK_CHARS = 20_000;
// Photos and PDFs come on top, as base64: at most a question's worth (the app
// lets one question carry 10 MB of files and drops earlier files past that),
// and at most six files in the whole conversation.
const MAX_ATTACHMENT_CHARS = 14_200_000;
const MAX_ATTACHMENTS = 6;
// One PDF: the app's 5 MB (lib/attachmentRules.ts MAX_PDF_BYTES) as base64.
const MAX_PDF_CHARS = Math.ceil((5 * 1024 * 1024) / 3) * 4;
const MAX_FILE_NAME = 200;
const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const BASE64_START = /^[A-Za-z0-9+/]{16}/;
const QUESTION_ID = /^[A-Za-z0-9_-]{8,64}$/;

interface StepBody {
  appUserId: string;
  conversationId: string;
  questionId: string;
  messages: ConversationMessage[];
  toolset: number;
  capabilities: string[];
  /** Characters of base64 the photos and PDFs take up. */
  attachmentChars: number;
}

function readBody(raw: unknown): StepBody | string {
  if (!raw || typeof raw !== 'object') return 'invalid_body';
  const body = raw as Record<string, unknown>;
  if (typeof body.appUserId !== 'string' || !body.appUserId || body.appUserId.length > 200) {
    return 'missing_app_user_id';
  }
  if (typeof body.questionId !== 'string' || !QUESTION_ID.test(body.questionId)) return 'invalid_question_id';
  const conversationId = typeof body.conversationId === 'string' ? body.conversationId.slice(0, 64) : '';
  if (!Array.isArray(body.messages) || body.messages.length === 0 || body.messages.length > MAX_MESSAGES) {
    return 'invalid_messages';
  }
  let attachmentChars = 0;
  let attachments = 0;
  for (const message of body.messages as unknown[]) {
    if (!message || typeof message !== 'object') return 'invalid_messages';
    const { role, content } = message as { role?: unknown; content?: unknown };
    if ((role !== 'user' && role !== 'assistant') || !Array.isArray(content)) return 'invalid_messages';
    for (const block of content as Record<string, unknown>[]) {
      if (!block || typeof block !== 'object') return 'invalid_messages';
      const type = block.type;
      if (role === 'user' && (type === 'image' || type === 'document')) {
        const mediaOk =
          type === 'image' ? IMAGE_TYPES.has(String(block.media_type)) : block.media_type === 'application/pdf';
        if (!mediaOk || typeof block.data !== 'string' || !BASE64_START.test(block.data)) return 'invalid_messages';
        if (block.name !== undefined && typeof block.name !== 'string') return 'invalid_messages';
        // A long name is cut, not refused, by characters (code points), so an
        // emoji is never split into half a pair the model's provider refuses.
        if (typeof block.name === 'string') {
          const chars = Array.from(block.name);
          if (chars.length > MAX_FILE_NAME) block.name = chars.slice(0, MAX_FILE_NAME).join('');
        }
        if (type === 'document' && block.data.length > MAX_PDF_CHARS) return 'too_long';
        attachmentChars += block.data.length;
        attachments++;
        if (attachmentChars > MAX_ATTACHMENT_CHARS || attachments > MAX_ATTACHMENTS) return 'too_long';
        continue;
      }
      const ok =
        role === 'user'
          ? (type === 'text' && typeof block.text === 'string') ||
            (type === 'tool_result' && typeof block.tool_use_id === 'string' && typeof block.content === 'string')
          : (type === 'text' && typeof block.text === 'string') ||
            (type === 'tool_use' &&
              typeof block.id === 'string' &&
              typeof block.name === 'string' &&
              !!block.input &&
              typeof block.input === 'object') ||
            (type === 'reasoning' && Array.isArray(block.details));
      if (!ok) return 'invalid_messages';
      const text = type === 'text' ? block.text : type === 'tool_result' ? block.content : '';
      if (typeof text === 'string' && text.length > MAX_BLOCK_CHARS) return 'too_long';
    }
  }
  const last = body.messages[body.messages.length - 1] as { role: string };
  if (last.role !== 'user') return 'invalid_messages';
  return {
    appUserId: body.appUserId,
    conversationId,
    questionId: body.questionId,
    messages: body.messages as ConversationMessage[],
    toolset: Number(body.toolset) || 1,
    capabilities: Array.isArray(body.capabilities)
      ? body.capabilities.filter((c): c is string => typeof c === 'string')
      : ['read'],
    attachmentChars,
  };
}

interface SessionAccount {
  accountId: string;
  /** Whether the account has Pro (a purchase linked to it), whichever phone asks. */
  isPro: boolean;
}

/**
 * The signed-in account of the request's session token (`Authorization: Bearer`),
 * or null when it has none or it is not a live session. The cloud-sync Worker
 * answers, with whether the account has Pro, in one call.
 */
async function sessionAccount(request: Request, env: Env): Promise<SessionAccount | null> {
  const header = request.headers.get('authorization') ?? '';
  const token = /^Bearer\s+(.+)$/i.exec(header)?.[1]?.trim();
  if (!token) return null;
  if (!env.CLOUD_SYNC_PRO) throw new Error('accounts unavailable');
  return env.CLOUD_SYNC_PRO.sessionAccount(token);
}

/** The account's own rate limit, on top of the per-address one. */
async function accountOverLimit(env: Env, accountId: string): Promise<boolean> {
  if (!env.ASSISTANT_ACCOUNT_LIMITER) return false;
  return !(await env.ASSISTANT_ACCOUNT_LIMITER.limit({ key: accountId })).success;
}

async function readJson(request: Request, attachments = false): Promise<{ value: unknown; chars: number }> {
  // Refuse a large body before reading it (a JSON character is at least one byte).
  const extra = attachments ? MAX_ATTACHMENT_CHARS : 0;
  if (Number(request.headers.get('content-length')) > MAX_BODY_CHARS * 4 + extra) throw new Error('too_long');
  const text = await request.text();
  if (text.length > MAX_BODY_CHARS + extra) throw new Error('too_long');
  return { value: JSON.parse(text), chars: text.length };
}

export async function handleAssistantCredits(request: Request, env: Env): Promise<Response> {
  let raw: unknown;
  try {
    raw = (await readJson(request)).value;
  } catch {
    return json({ error: 'invalid_json' }, 400);
  }
  const appUserId = (raw as { appUserId?: unknown })?.appUserId;
  if (typeof appUserId !== 'string' || !appUserId) return json({ error: 'missing_app_user_id' }, 400);
  if (!(await verifyAppUser(request, appUserId, env))) return json({ error: 'unauthorized' }, 401);
  try {
    const account = await sessionAccount(request, env);
    if (!account) return json({ error: 'sign_in' }, 401);
    if (await accountOverLimit(env, account.accountId)) return json({ error: 'rate_limited' }, 429);
    const credits = await readCredits(env, account.accountId, account.isPro, new Date());
    return json({ credits }, 200);
  } catch (error) {
    logError('assistant_credits_error', { appUserId, error: String(error).slice(0, 300) });
    return json({ error: 'failed' }, 503);
  }
}

/**
 * POST /assistant/cancel {appUserId, questionId}: the user dropped a question
 * before its answer (started a new chat, opened another one, deleted them all). Its
 * credit goes back; once answered, it keeps it. A step still running for it
 * returns no answer (step).
 */
export async function handleAssistantCancel(request: Request, env: Env): Promise<Response> {
  let raw: unknown;
  try {
    raw = (await readJson(request)).value;
  } catch {
    return json({ error: 'invalid_json' }, 400);
  }
  const { appUserId, questionId } = (raw ?? {}) as { appUserId?: unknown; questionId?: unknown };
  if (typeof appUserId !== 'string' || !appUserId) return json({ error: 'missing_app_user_id' }, 400);
  if (typeof questionId !== 'string' || !QUESTION_ID.test(questionId)) {
    return json({ error: 'invalid_question_id' }, 400);
  }
  if (!(await verifyAppUser(request, appUserId, env))) return json({ error: 'unauthorized' }, 401);
  try {
    const account = await sessionAccount(request, env);
    if (!account) return json({ error: 'sign_in' }, 401);
    if (await accountOverLimit(env, account.accountId)) return json({ error: 'rate_limited' }, 429);
    const credits = await cancelQuestion(env, account.accountId, account.isPro, questionId, new Date());
    log('assistant_question_cancelled', { appUserId, accountId: account.accountId });
    return json({ credits }, 200);
  } catch (error) {
    logError('assistant_cancel_error', { appUserId, error: String(error).slice(0, 300) });
    return json({ error: 'failed' }, 503);
  }
}

export async function handleAssistantStep(
  request: Request,
  env: Env,
  ctx: ExecutionContext,
): Promise<Response> {
  const reqId = crypto.randomUUID();
  const startedAt = Date.now();
  let raw: unknown;
  let chars: number;
  try {
    ({ value: raw, chars } = await readJson(request, true));
  } catch (error) {
    const tooLong = error instanceof Error && error.message === 'too_long';
    return json({ error: tooLong ? 'too_long' : 'invalid_json' }, tooLong ? 413 : 400);
  }
  const body = readBody(raw);
  // Everything but the files is held to the usual limit.
  const tooLong = typeof body !== 'string' && chars - body.attachmentChars > MAX_BODY_CHARS;
  if (typeof body === 'string' || tooLong) {
    const error = typeof body === 'string' ? body : 'too_long';
    logError('bad_request', { reqId, route: 'assistant', error });
    return json({ error }, error === 'too_long' ? 413 : 400);
  }
  if (!(await verifyAppUser(request, body.appUserId, env))) {
    logError('bad_signature', { reqId, route: 'assistant', appUserId: body.appUserId });
    return json({ error: 'unauthorized' }, 401);
  }

  try {
    const account = await sessionAccount(request, env);
    if (!account) return json({ error: 'sign_in' }, 401);
    if (await accountOverLimit(env, account.accountId)) return json({ error: 'rate_limited' }, 429);
    return await step(request, env, ctx, body, account.accountId, account.isPro, reqId, startedAt);
  } catch (error) {
    // D1, RevenueCat or the accounts Worker failing: a JSON answer the app understands.
    logError('assistant_error', { reqId, appUserId: body.appUserId, error: String(error).slice(0, 300) });
    return json({ error: 'failed' }, 503);
  }
}

async function step(
  request: Request,
  env: Env,
  ctx: ExecutionContext,
  body: StepBody,
  accountId: string,
  isPro: boolean,
  reqId: string,
  startedAt: number,
): Promise<Response> {
  const now = new Date();
  const maxSteps = Math.max(2, Number(env.ASSISTANT_MAX_STEPS) || 6);
  // A retry carries on from the step that failed (the app keeps the steps
  // before it), so a question never takes more than maxSteps in all.
  const claim = await claimStep(env, accountId, isPro, body.questionId, maxSteps, now);
  if (!claim.ok) {
    if (claim.reason === 'no_credits') {
      log('assistant_no_credits', { reqId, appUserId: body.appUserId, accountId, isPro, limit: claim.credits.limit });
      return json({ error: 'no_credits', credits: claim.credits }, 402);
    }
    // The user dropped it before this step arrived: nobody waits for it.
    if (claim.reason === 'cancelled') return json({ error: 'cancelled', credits: claim.credits }, 409);
    // The question id has used its whole step budget: asking again under it
    // cannot work, so the app says so rather than offering a retry.
    return json({ error: 'too_many_steps', credits: claim.credits }, 409);
  }
  const stepNumber = claim.step;

  const tools = toolsFor(body.toolset, body.capabilities);
  // The last step may not call tools, so every question ends in an answer.
  const finalStep = stepNumber >= maxSteps;
  const trace = new AiTrace(
    reqId,
    body.appUserId,
    {
      is_pro: isPro,
      assistant_step: stepNumber,
      assistant_prompt_version: assistantPromptVersion(body.toolset),
      assistant_toolset: body.toolset,
    },
    readSessionId(request),
  );
  let result: StepResult;
  let model: string;
  try {
    ({ result, model } = await runStep(
      env,
      reqId,
      body,
      tools,
      finalStep,
      requestCountry(request),
      trace,
      stepNumber,
      startedAt + STEP_DEADLINE_MS,
    ));
  } catch (error) {
    ctx.waitUntil(trace.flush(env));
    const failure = error instanceof StepFailed ? error : new StepFailed(error, false);
    // No model answered (an HTTP error, a dropped connection, no capacity): the
    // step costs nothing. One a model may have billed (it answered, if only with
    // nothing usable, or ran out of time) keeps its credit and its step, so a
    // retry under the same id is free but cannot loop on our bill.
    const credits = failure.billed
      ? claim.credits
      : await releaseStep(env, accountId, isPro, body.questionId, claim, now).catch(() => claim.credits);
    const capacity = failure.last instanceof ModelError && failure.last.status === 429;
    logError('assistant_failed', {
      reqId,
      appUserId: body.appUserId,
      step: stepNumber,
      capacity,
      billed: failure.billed,
      error: failure.message.slice(0, 300),
    });
    return json({ error: capacity ? 'capacity' : 'failed', credits }, capacity ? 429 : 502);
  }
  ctx.waitUntil(trace.flush(env));
  // The answer: from now on, dropping the question gives nothing back. A
  // question the user dropped while this step ran gets no answer either.
  // (The app reads a step with no tool call left in it as the answer too.)
  const answered = result.stopReason !== 'tool_use' || !result.content.some((block) => block.type === 'tool_use');
  if (answered && !(await markAnswered(env, accountId, body.questionId))) {
    log('assistant_cancelled', { reqId, appUserId: body.appUserId, step: stepNumber });
    return json({ error: 'cancelled', credits: claim.credits }, 409);
  }

  log('assistant_step', {
    reqId,
    appUserId: body.appUserId,
    step: stepNumber,
    model,
    stop: result.stopReason,
    tools: result.content.filter((block) => block.type === 'tool_use').map((block) => (block as { name: string }).name),
    promptTokens: result.usage?.prompt_tokens,
    cachedTokens: result.usage?.prompt_tokens_details?.cached_tokens,
    cacheWriteTokens: result.usage?.prompt_tokens_details?.cache_write_tokens,
    outputTokens: result.usage?.completion_tokens,
    reasoningTokens: result.usage?.completion_tokens_details?.reasoning_tokens,
    remaining: claim.credits.remaining,
    ms: Date.now() - startedAt,
  });
  return json({ content: result.content, stopReason: result.stopReason, credits: claim.credits }, 200);
}

/** A model call that failed with an HTTP status (429: the model is out of capacity). */
class ModelError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

/** A step no model answered; `billed` when a model call may still have cost us (see step). */
class StepFailed extends Error {
  constructor(
    readonly last: unknown,
    readonly billed: boolean,
  ) {
    super(last instanceof Error ? last.message : String(last));
  }
}

/** A call the Worker stopped waiting for: the model may have run (and billed) to the end. */
function timedOut(error: unknown): boolean {
  return error instanceof Error && (error.name === 'TimeoutError' || error.name === 'AbortError');
}

const LOOPBACK_HOSTS = new Set(['127.0.0.1', 'localhost', '[::1]']);

/** The dev bridge's URL, only when it is on this machine, so production never sends steps elsewhere. */
function devBridge(env: Env): string | null {
  const raw = env.ASSISTANT_DEV_BRIDGE?.trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    return LOOPBACK_HOSTS.has(url.hostname) ? raw.replace(/\/$/, '') : null;
  } catch {
    return null;
  }
}

interface Choice {
  model: string;
  anthropic: boolean;
  isBackup: boolean;
  /** OpenRouter, or Cloudflare's Workers AI (the `AI` binding, ./workersAi.ts). */
  provider: 'openrouter' | 'workers-ai';
}

function modelChain(env: Env, country: string | null, files = false): Choice[] {
  const primary = env.ASSISTANT_MODEL?.trim() || env.MODEL?.trim() || 'anthropic/claude-haiku-5.5';
  // A photo or a PDF needs a backup that reads images (the scans' backup does).
  const backup = files
    ? env.ASSISTANT_VISION_BACKUP_MODEL?.trim() || env.BACKUP_MODEL?.trim() || DEFAULT_VISION_BACKUP_MODEL
    : env.ASSISTANT_BACKUP_MODEL?.trim() || DEFAULT_BACKUP_MODEL;
  // As for scans: no Claude where it is refused, or once one was billed to credits.
  const skipClaude = claudeBlockedIn(env, country) || anthropicBilledToCredits();
  const chain: Choice[] = [primary, backup]
    .filter((model, i, all) => all.indexOf(model) === i)
    .map((model, i) => ({ model, anthropic: isAnthropicModel(model), isBackup: i > 0, provider: 'openrouter' as const }))
    .filter((choice) => !(choice.anthropic && skipClaude));
  // Last, as for scans: Workers AI answers where OpenRouter refuses the user
  // (mainland China) or is down.
  const workersAi = env.WORKERS_AI_MODEL?.trim();
  if (env.AI && workersAi) chain.push({ model: workersAi, anthropic: false, isBackup: true, provider: 'workers-ai' });
  return chain;
}

async function runStep(
  env: Env,
  reqId: string,
  body: StepBody,
  tools: ReturnType<typeof toolsFor>,
  finalStep: boolean,
  country: string | null,
  trace: AiTrace,
  step: number,
  deadline: number,
): Promise<{ result: StepResult; model: string }> {
  // The last step answers: a tool call a model makes anyway is dropped.
  const allowed = new Set(finalStep ? [] : tools.map((tool) => tool.name));
  const bridge = devBridge(env);
  if (bridge) {
    const res = await fetch(`${bridge}/step`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        conversationId: body.conversationId || body.questionId,
        system: assistantSystemPrompt(body.toolset),
        tools: finalStep ? [] : tools,
        messages: body.messages,
        effort: env.ASSISTANT_REASONING === 'off' ? undefined : env.ASSISTANT_REASONING || 'low',
      }),
    });
    const out = (await res.json()) as { content?: StepResult['content']; stop_reason?: string; error?: string };
    // The bridge runs on a Claude subscription: nothing is billed.
    if (!res.ok) throw new StepFailed(new ModelError(`bridge ${res.status}: ${out.error ?? ''}`, res.status), false);
    return {
      result: { content: out.content ?? [], stopReason: out.stop_reason === 'tool_use' ? 'tool_use' : 'end_turn' },
      model: 'dev-bridge',
    };
  }
  const reasoning = (['off', 'low', 'medium'] as const).find((r) => r === env.ASSISTANT_REASONING) ?? 'low';
  let lastError: unknown = new Error('no model');
  // Whether any call may have cost us: a model answered (if only with nothing
  // usable) or ran past the time the Worker waits. An HTTP error is not billed.
  let billed = false;
  const files = hasAttachments(body.messages);
  for (const choice of modelChain(env, country, files.images || files.documents)) {
    const calledAt = Date.now();
    // Too late for another model to answer before the app gives up.
    if (deadline - calledAt < 5000) break;
    let httpStatus: number | undefined;
    let usage: StepResult['usage'];
    let failure: string | undefined;
    try {
      if (choice.provider === 'workers-ai' && env.AI) {
        const result = await runWorkersAiStep(
          env.AI,
          choice.model,
          workersAiRequest({
            system: assistantSystemPrompt(body.toolset),
            tools,
            messages: body.messages,
            maxTokens: MAX_TOKENS,
            finalStep,
          }),
          allowed,
          Math.min(MODEL_TIMEOUT_MS, deadline - calledAt),
        ).catch((error: unknown) => {
          if (error instanceof WorkersAiFailed) {
            billed ||= error.billed;
            usage = error.usage;
          }
          throw error;
        });
        httpStatus = 200;
        usage = result.usage;
        return { result, model: choice.model };
      }
      const request = chatRequest({
        model: choice.model,
        anthropic: choice.anthropic,
        system: assistantSystemPrompt(body.toolset),
        tools,
        messages: body.messages,
        maxTokens: MAX_TOKENS,
        reasoning,
      });
      if (finalStep) request.tool_choice = 'none';
      const res = await fetch(OPENROUTER_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://money2time.com',
          'X-Title': 'Money2Time',
        },
        signal: AbortSignal.timeout(Math.min(MODEL_TIMEOUT_MS, deadline - calledAt)),
        body: JSON.stringify(request),
      });
      httpStatus = res.status;
      if (!res.ok) {
        // Error bodies can quote the input, which is the user's data: status only.
        throw new ModelError(`openrouter ${res.status}`, res.status);
      }
      // A parse error quotes the body, which can hold the user's data: a fixed
      // message. A body that never arrived whole may still have been billed.
      const completion = (await res.json().catch(() => {
        billed = true;
        throw new Error('openrouter invalid json');
      })) as Parameters<typeof fromCompletion>[0] | null;
      if (completion?.usage || completion?.choices?.length) billed = true;
      const result = fromCompletion(completion ?? {}, allowed, choice.anthropic);
      usage = result.usage;
      if (choice.anthropic && usage?.is_byok === false) {
        markAnthropicBilledToCredits();
        logError('byok_billed_to_credits', { reqId, model: choice.model });
      }
      if (!result.content.length) throw new Error('empty answer');
      return { result, model: choice.model };
    } catch (error) {
      failure = error instanceof Error ? error.message : String(error);
      lastError = error;
      if (timedOut(error)) billed = true;
      log('assistant_model_failed', { reqId, model: choice.model, error: failure.slice(0, 200) });
    } finally {
      trace.recordGeneration({
        model: choice.model,
        spanName: 'assistant_step',
        startedAt: calledAt,
        endedAt: Date.now(),
        httpStatus,
        usage,
        maxTokens: MAX_TOKENS,
        isBackupModel: choice.isBackup,
        attempt: step,
        prompt: { name: 'assistant', version: assistantPromptVersion(body.toolset), source: 'bundled' },
        promptCache: choice.anthropic ? 'shared' : undefined,
        provider: choice.provider,
        error: failure,
      });
    }
  }
  throw new StepFailed(lastError, billed);
}
