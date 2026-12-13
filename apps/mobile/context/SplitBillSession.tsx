import React, { createContext, useContext, useState } from 'react';

import type { SplitDraft } from '~/features/transactions/components/editor';
import type { Account, AccountGroup } from '~/types';
import type { formatAmount } from '~/utils/formatters';

/**
 * Everything the pushed Split Bill screen needs to edit the transaction
 * editor's live split draft. The editor publishes this while the route is open;
 * the screen consumes it. Callbacks write straight back into the editor's state,
 * so the two screens stay in sync without duplicating the draft.
 */
export interface SplitBillSession {
  /** Current parent expense amount (already reduced by any paid splits). */
  total: number;
  /**
   * Itemized ("split before amount") mode: no fixed total; the editor derives
   * the amount from the rows on Done. Decided when the flow opened and
   * constant for the visit.
   */
  itemized: boolean;
  defaultAccountId: string | null;
  splits: SplitDraft[];
  /** A percentage adjustment also replaces the parent total in fixed-total mode. */
  onChange: (splits: SplitDraft[], adjustedTotal?: number) => void;
  splitEvenly: boolean;
  onSplitEvenlyChange: (value: boolean) => void;
  accounts: Account[];
  accountGroups: AccountGroup[];
  currencySymbol: string;
  formatSettings?: Parameters<typeof formatAmount>[1];
  onMarkPaid?: (splitId: string) => void;
  onMarkUnpaid?: (splitId: string) => void;
  newlyPaidIds: Set<string>;
  /**
   * Commit staged edits (editor keeps them). A promise: Done also adds the
   * bill. The page stays up while the editor saves (and closes itself
   * underneath, when the save ends the form), and closes once it settles, so
   * the form is never seen again on the way out.
   */
  onDone: () => void | Promise<void>;
  /** The Done button's word when committing also saves the bill ("Add"). */
  doneLabel?: string;
  /**
   * A shared album's bill: the people it can be split with (everyone who
   * joined but the user). Rows are only ever these, added from a list, and
   * the user is always the payer.
   */
  groupMembers?: readonly { id: string; name: string }[];
  /** Discard staged edits back to the snapshot taken when the flow opened. */
  onCancel: () => void;
}

const SplitBillSessionContext = createContext<SplitBillSession | null>(null);
const SetSplitBillSessionContext = createContext<(session: SplitBillSession | null) => void>(
  () => {},
);

export function SplitBillSessionProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<SplitBillSession | null>(null);
  return (
    <SetSplitBillSessionContext.Provider value={setSession}>
      <SplitBillSessionContext.Provider value={session}>
        {children}
      </SplitBillSessionContext.Provider>
    </SetSplitBillSessionContext.Provider>
  );
}

/** Read the active split session (null when no split flow is open). */
export function useSplitBillSession(): SplitBillSession | null {
  return useContext(SplitBillSessionContext);
}

/**
 * Publish (or clear) the active split session. The editor uses this; it never
 * reads the session back, so pushing updates can't re-render it into a loop.
 */
export function useSetSplitBillSession(): (session: SplitBillSession | null) => void {
  return useContext(SetSplitBillSessionContext);
}
