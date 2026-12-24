// Whether a price is worth believing. Someone's savings are shown with it.

import type { ProviderDay, ProviderQuote } from './providers/types';

const HOUR = 3_600_000;
/** How far one price can be from the last before it has to prove itself. */
const JUMP: Record<string, number> = { crypto: 3 };
const USUAL_JUMP = 1.6;
/** How long a jump has to last, and how close it has to stay. */
const PROOF_MS = 6 * HOUR;
const SAME_WITHIN = 0.15;
/** A provider's clock can run a little ahead. */
const CLOCK_SLACK_MS = 10 * 60_000;

type Verdict = 'use' | 'hold' | 'reject';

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
  // By the provider's clock: the same quote given again proves nothing.
  const proven =
    held !== undefined &&
    quote.asOf - held.firstSeen >= PROOF_MS &&
    Math.abs(quote.price / held.price - 1) <= SAME_WITHIN;
  return proven ? 'use' : 'hold';
}

/** How far a day can be from the ones around it. */
const SPIKE: Record<string, number> = { crypto: 0.6 };
const USUAL_SPIKE = 0.2;
const AROUND = 5;

function middle(days: readonly ProviderDay[]): number {
  const prices = days.map(({ price }) => price).sort((a, b) => a - b);
  return prices[Math.floor(prices.length / 2)]!;
}

/** Leaves out days whose price was gone again soon after; a split or a crash stays. */
export function withoutSpikes(days: readonly ProviderDay[], kind: string): ProviderDay[] {
  const limit = Math.log(1 + (SPIKE[kind] ?? USUAL_SPIKE));
  const apart = (a: number, b: number) => Math.abs(Math.log(a / b));
  return days.filter(({ price }, at) => {
    const before = days.slice(Math.max(0, at - AROUND), at);
    const after = days.slice(at + 1, at + 1 + AROUND);
    if (before.length === 0 || after.length === 0) return true;
    const [was, became] = [middle(before), middle(after)];
    return (
      Math.min(apart(price, was), apart(price, became)) <= Math.max(limit, 2 * apart(was, became))
    );
  });
}
