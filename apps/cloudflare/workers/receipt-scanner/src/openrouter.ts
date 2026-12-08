// OpenRouter routing shared by the scan path (index.ts) and the assistant.
// Kept out of index.ts: the Worker's main module may export only handlers and
// entrypoints, and workerd refuses to start on an exported constant.

export const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';

// An Anthropic model runs on our own Anthropic key (BYOK) and never on
// OpenRouter credits, whichever slot it is in. OpenRouter also serves Claude
// from Bedrock, Vertex, Azure and Claude Platform on AWS, on its own accounts
// and so on credits, so the request names Anthropic alone and allows no other
// provider. The Anthropic key in OpenRouter (Settings, Integrations) must also
// be set never to use shared capacity, or a rate-limited key runs on
// OpenRouter's own Anthropic account instead of failing; no request field can
// say that. `byokBroken` checks both.
export const ANTHROPIC_ONLY = { only: ['anthropic'], allow_fallbacks: false };
// Set when an Anthropic answer says our key did not pay for it, so OpenRouter
// charged credits. The rest of this isolate's scans skip Anthropic models
// rather than risk another; a new isolate tries them again. The routing above
// rules this out, so it only fires if that routing stops holding.
let byokBroken = false;
/** Whether an Anthropic call in this isolate was billed to credits (see `byokBroken`). */
export const anthropicBilledToCredits = () => byokBroken;
/** An Anthropic answer said our key did not pay for it: skip Anthropic for the rest of this isolate. */
export function markAnthropicBilledToCredits(): void {
  byokBroken = true;
}

// Claude's prompt text, ahead of the receipt, goes in Anthropic's prompt cache:
// a hit is a tenth of the input price, a write 1.25x it for 5 minutes or 2x for
// an hour. The templates end with the user's settings (USER_SETTINGS_HEADING),
// so the text above them is the same for every user and is cached once for
// all: any user's scan keeps it warm. A scan follows another of its mode
// within an hour 100% (screenshot), 99% (quick) and 74% (itemized) of the time
// but within 5 minutes only 98%, 75% and 35%, which makes the hour the cheaper
// of the two for every mode. A hosted template from before the settings moved
// to the end has no shared part, so the whole prompt is cached per user, where
// the same user repeats within 5 minutes 36-40% of the time and barely more
// within an hour: 5 minutes is the cheaper there (22% hits to repay against
// over 52%).
export const SHARED_PROMPT_CACHE = { type: 'ephemeral', ttl: '1h' };

// OpenRouter's `~anthropic/…-latest` aliases are Claude too, so they get the
// same lock.
export function isAnthropicModel(model: string): boolean {
  return /^~?anthropic\//i.test(model);
}
