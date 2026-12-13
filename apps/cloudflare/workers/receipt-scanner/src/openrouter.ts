// OpenRouter routing shared by the scan path (index.ts) and the assistant.
// Kept out of index.ts: the Worker's main module may export only handlers and
// entrypoints, and workerd refuses to start on an exported constant.

export const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';

// OpenRouter tries our prioritized Anthropic key first, then other eligible
// Haiku endpoints on credits within the same request and timeout.
export const ANTHROPIC_FIRST = { order: ['anthropic'], allow_fallbacks: true };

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
// same routing.
export function isAnthropicModel(model: string): boolean {
  return /^~?anthropic\//i.test(model);
}
