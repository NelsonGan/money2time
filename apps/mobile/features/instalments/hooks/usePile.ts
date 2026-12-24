import { useState } from 'react';

import type { InstalmentProgress } from '../lib/instalmentPlan';
import { type HeldPile, holdPile } from '../lib/paymentCard';

/** The plans on the pile, in an order that holds while the page is watched (`holdPile`). */
export function usePile(
  plans: readonly InstalmentProgress[],
  isShown: boolean,
): { pile: InstalmentProgress[]; finished: InstalmentProgress[] } {
  const active = plans.filter((plan) => !plan.complete).map((plan) => plan.rule.id);
  const [held, setHeld] = useState<HeldPile>({ ids: active, isShown });
  const current = holdPile(held, active, isShown);
  if (current !== held) setHeld(current);

  const byId = new Map(plans.map((plan) => [plan.rule.id, plan]));
  return {
    pile: current.ids.flatMap((id) => byId.get(id) ?? []),
    finished: plans.filter((plan) => plan.complete && !current.ids.includes(plan.rule.id)),
  };
}
