import { useApp } from '~/context/AppContext';
import {
  type HoldingView,
  type InvestmentAccountView,
  useHolding,
} from '~/features/investments/hooks/useInvestmentAccounts';
import { useDismissWhenMissing } from '~/hooks/useDismissWhenMissing';
import type { InvestmentEntry } from '~/types';

/**
 * The holding a form is about, and the line of its history being corrected
 * (`entryId`; null for a new one). Leaves the form when either is gone.
 */
export function useHoldingEntry(
  holdingId: string,
  entryId: string | undefined,
  onClose: () => void,
): { view: InvestmentAccountView; item: HoldingView; entry: InvestmentEntry | null } | null {
  const { isLoading } = useApp();
  const found = useHolding(holdingId);
  const entry = found?.item.entries.find(({ id }) => id === entryId) ?? null;
  const missing = !found || (entryId !== undefined && !entry);
  useDismissWhenMissing(missing && !isLoading, onClose);
  return missing ? null : { ...found, entry };
}
