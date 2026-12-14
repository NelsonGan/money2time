import { useMemo } from 'react';

import { useTransactions } from '~/context/AppContext';
import { collectTagUsage, knownTagSpellings, type TagUsage } from '~/utils/tags';

export interface TagUsageIndex {
  /** Every tag in use in this ledger, most recently used first. */
  usage: TagUsage[];
  /** Spellings by key, for `snapTagCasing`. */
  spellings: Map<string, string>;
}

/** The tags in use on the loaded transactions, for suggestions and casing. */
export function useTagUsage(): TagUsageIndex {
  const { transactions } = useTransactions();
  return useMemo(() => {
    const usage = collectTagUsage(transactions);
    return { usage, spellings: knownTagSpellings(usage) };
  }, [transactions]);
}
