import { useMemo } from 'react';

import { useTransactions } from '~/context/AppContext';
import { type TagUsageIndex, tagUsageIndexOf } from '~/utils/tags';

export type { TagUsageIndex };

/** The tags in use on the loaded transactions, for suggestions and casing. */
export function useTagUsage(): TagUsageIndex {
  const { transactions } = useTransactions();
  return useMemo(() => tagUsageIndexOf(transactions), [transactions]);
}
