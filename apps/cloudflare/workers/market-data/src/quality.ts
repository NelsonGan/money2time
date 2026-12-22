// Whether a price is worth believing. Someone's savings are shown with it.

import type { ProviderQuote } from './providers/types';

const HOUR = 3_600_000;
/** How far one price can be from the last before it has to prove itself. */
const JUMP: Record<string, number> = { crypto: 3 };
const USUAL_JUMP = 1.6;
/** How long a jump has to last, and how close it has to stay. */
const PROOF_MS = 6 * HOUR;
const SAME_WITHIN = 0.15;
/** A provider's clock can run a little ahead. */
const CLOCK_SLACK_MS = 10 * 60_000;

export type Verdict = 'use' | 'hold' | 'reject';

export function judge(
  quote: ProviderQuote,
  {
    kind,
    maxAgeMs,
    last,
    held,
    now,
  }: {
    kind: string;
    maxAgeMs: number;
    last: { price: number; currency: string } | undefined;
    held: { price: number; firstSeen: number } | undefined;
    now: number;
  },
): Verdict {
  if (!Number.isFinite(quote.price) || quote.price <= 0) return 'reject';
  if (now - quote.asOf > maxAgeMs || quote.asOf - now > CLOCK_SLACK_MS) return 'reject';
  if (!last || last.currency !== quote.currency) return 'use';
  const ratio = quote.price / last.price;
  const jump = JUMP[kind] ?? USUAL_JUMP;
  if (ratio < jump && ratio > 1 / jump) return 'use';
  const proven =
    held !== undefined &&
    now - held.firstSeen >= PROOF_MS &&
    Math.abs(quote.price / held.price - 1) <= SAME_WITHIN;
  return proven ? 'use' : 'hold';
}
