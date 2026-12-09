/**
 * Reads the Assistant's suggested questions from their own Worker
 * (apps/cloudflare/workers/assistant-suggestions). GET /suggestions is the same
 * for everyone, so it is neither signed nor sent with a session.
 */
import { parseCatalog, type SuggestionCatalog } from '../lib/suggestionCatalog';

const TIMEOUT_MS = 15000;
const DEFAULT_BASE_URL = 'https://workers-assistant-suggestions.money2time.com';

// `EXPO_PUBLIC_MONEY2TIME_WORKERS_ASSISTANT_SUGGESTIONS` points a dev build at a local Worker.
function apiBaseUrl(): string {
  const raw =
    process.env.EXPO_PUBLIC_MONEY2TIME_WORKERS_ASSISTANT_SUGGESTIONS?.trim() || DEFAULT_BASE_URL;
  return raw.replace(/\/+$/, '');
}

/**
 * The suggested questions in `locale`, or 'current' when the catalog of
 * `version` the phone holds is still the latest. Null when they could not be
 * read (offline, the Worker failing): the phone keeps what it has.
 */
export async function fetchSuggestionCatalog(
  locale: string,
  version?: string,
): Promise<SuggestionCatalog | 'current' | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(
      `${apiBaseUrl()}/suggestions?locale=${encodeURIComponent(locale)}`,
      {
        headers: version ? { 'If-None-Match': `"${version}"` } : undefined,
        signal: controller.signal,
      },
    );
    if (response.status === 304) return version ? 'current' : null;
    if (!response.ok) return null;
    return parseCatalog(await response.json());
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}
