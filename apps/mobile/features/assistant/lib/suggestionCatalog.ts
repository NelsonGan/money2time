import { CLAY_ICON_SOURCES, type ClayIconName } from '~/constants/clayIcons.generated';

import type { Suggestion } from './suggestions';

/**
 * The suggested questions, as the receipt-scanner Worker serves them from D1
 * (GET /assistant/suggestions; the source is
 * apps/cloudflare/d1/receipt-scanner/assistant-suggestions/). They change
 * without an app release, so everything here reads them defensively: a
 * question this app cannot read is left out, never shown wrong.
 */

/** What a page knows about what it shows: for conditions, and for {{blanks}} in the text. */
export type SuggestionFacts = Readonly<
  Record<string, string | number | boolean | null | undefined>
>;

export interface SuggestionSlot {
  /** The question's id, a key of `questions`. */
  q: string;
  icon?: string;
  /** When it applies; absent = always. */
  when?: Readonly<Record<string, unknown>>;
}

export interface SuggestionCatalog {
  version: string;
  locale: string;
  /** Question id → text, with {{name}} blanks for facts. */
  questions: Readonly<Record<string, string>>;
  /** Page id → its questions in order. A page id is a path: "insights/savings_rate". */
  pages: Readonly<Record<string, readonly SuggestionSlot[]>>;
}

const MAX_TEXT = 300;

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

// Ids and fact names come from D1, where rows can be added by hand: only an
// object's own keys count, so "constructor" or "__proto__" never reads as
// something Object.prototype has.
function own<T>(record: Readonly<Record<string, T>>, key: string): T | undefined {
  return Object.prototype.hasOwnProperty.call(record, key) ? record[key] : undefined;
}

/** The catalog from the Worker or the phone's copy, or null when it is not one. */
export function parseCatalog(raw: unknown): SuggestionCatalog | null {
  if (!isRecord(raw) || typeof raw.version !== 'string' || typeof raw.locale !== 'string') {
    return null;
  }
  if (!isRecord(raw.questions) || !isRecord(raw.pages)) return null;
  // No prototype: a "__proto__" id is a key like any other.
  const questions: Record<string, string> = Object.create(null);
  for (const [id, text] of Object.entries(raw.questions)) {
    if (typeof text === 'string' && text.trim() && text.length <= MAX_TEXT) questions[id] = text;
  }
  const pages: Record<string, SuggestionSlot[]> = Object.create(null);
  for (const [page, list] of Object.entries(raw.pages)) {
    if (!Array.isArray(list)) continue;
    const slots: SuggestionSlot[] = [];
    for (const item of list) {
      if (!isRecord(item) || typeof item.q !== 'string' || own(questions, item.q) === undefined) {
        continue;
      }
      if (item.when !== undefined && !isRecord(item.when)) continue;
      slots.push({
        q: item.q,
        ...(typeof item.icon === 'string' ? { icon: item.icon } : {}),
        ...(item.when !== undefined ? { when: item.when as Record<string, unknown> } : {}),
      });
    }
    pages[page] = slots;
  }
  return { version: raw.version, locale: raw.locale, questions, pages };
}

function truthy(value: SuggestionFacts[string]): boolean {
  return value !== undefined && value !== null && value !== false && value !== 0 && value !== '';
}

/**
 * Whether a slot's condition holds for these facts. Every key must hold:
 * `true`/`false` asks whether the fact is set (a missing fact is false), a
 * value asks for that value, a list for one of its values, and `any` for one
 * of several conditions. Anything else (a newer form this app does not know)
 * does not hold, so the question stays hidden.
 */
export function conditionHolds(when: unknown, facts: SuggestionFacts): boolean {
  if (when === undefined) return true;
  if (!isRecord(when)) return false;
  return Object.entries(when).every(([key, expected]) => {
    if (key === 'any') {
      return (
        Array.isArray(expected) && expected.some((condition) => conditionHolds(condition, facts))
      );
    }
    const actual = own(facts, key);
    if (typeof expected === 'boolean') return truthy(actual) === expected;
    if (typeof expected === 'string' || typeof expected === 'number') return actual === expected;
    if (Array.isArray(expected)) return expected.some((value) => value === actual);
    return false;
  });
}

/** The text with its {{blanks}} filled from the facts, or null when one has no value. */
export function fillQuestion(text: string, facts: SuggestionFacts): string | null {
  let missing = false;
  const filled = text.replace(/\{\{(\w+)\}\}/g, (_, name: string) => {
    const value = own(facts, name);
    if (typeof value === 'string' ? !value.trim() : typeof value !== 'number') {
      missing = true;
      return '';
    }
    return String(value);
  });
  return missing ? null : filled.trim();
}

/** "insights/savings_rate" → ["insights/savings_rate", "insights"]. */
export function pageChain(page: string): string[] {
  const parts = page.split('/').filter(Boolean);
  return parts.map((_, index) => parts.slice(0, parts.length - index).join('/'));
}

function iconOf(name: string | undefined): ClayIconName {
  return name && Object.prototype.hasOwnProperty.call(CLAY_ICON_SOURCES, name)
    ? (name as ClayIconName)
    : 'ui/ask';
}

/**
 * The questions `page` offers for these facts, in the catalog's order: the
 * page's own, or, while none of them apply, its parent page's, and so on up.
 */
export function catalogQuestions(
  catalog: SuggestionCatalog | null,
  page: string,
  facts: SuggestionFacts = {},
): Suggestion[] {
  if (!catalog) return [];
  for (const id of pageChain(page)) {
    const slots = own(catalog.pages, id);
    if (!slots?.length) continue;
    const out: Suggestion[] = [];
    for (const slot of slots) {
      if (!conditionHolds(slot.when, facts)) continue;
      const text = own(catalog.questions, slot.q);
      const question = text ? fillQuestion(text, facts) : null;
      if (question && !out.some((item) => item.question === question)) {
        out.push({ icon: iconOf(slot.icon), question });
      }
    }
    if (out.length) return out;
  }
  return [];
}
