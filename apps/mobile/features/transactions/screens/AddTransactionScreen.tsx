import React, { useCallback, useMemo } from 'react';

import { useApp } from '~/context/AppContext';
import { albumBillRows, useAlbumBillTarget } from '~/features/albums/hooks/useAlbumBillTarget';
import { useAlbumCategories } from '~/features/albums/hooks/useAlbumCategories';
import { useAlbumGroup } from '~/features/albums/hooks/useAlbumGroup';
import { useGroupOthers } from '~/features/albums/hooks/useGroupBillOrigin';
import { ownCategoryIdFor } from '~/features/albums/lib/albumCategories';
import { splitWithPeople } from '~/features/albums/lib/albumPeople';
import {
  DEFAULT_INSTALMENT_CHOICE,
  type InstalmentChoice,
} from '~/features/instalments/components/InstalmentSheet';
import { useCanStartInstalmentPlan } from '~/features/instalments/hooks/useCanStartInstalmentPlan';
import { scheduleOfFrequency } from '~/features/instalments/lib/instalmentPlan';
import { TransactionEditorScreen } from '~/features/transactions/components';
import { type SplitDraft, splitsHelpers } from '~/features/transactions/components/editor';
import type { TransactionEditorSubmitExtras } from '~/features/transactions/components/TransactionEditorScreen';
import { useNewTransactionGate } from '~/features/transactions/hooks/useNewTransactionGate';
import { draftPayer, friendPaidExpense } from '~/features/transactions/lib/splitPayer';
import {
  type CreateTransactionInput,
  locationInputOf,
} from '~/lib/repositories/transactionsRepository';
import type { AddTransactionInitialValues } from '~/navigation/rootStack';
import { requestHighlightTransaction } from '~/services/transactionsNavigation';

import { TransactionEntryBlockedScreen } from './TransactionEntryBlockedScreen';

interface AddTransactionScreenProps {
  onClose: () => void;
  onSubmitReady?: (input: CreateTransactionInput) => void;
  initialAccountId?: string;
  initialValues?: AddTransactionInitialValues;
  /** Open the Split Bill sheet on mount (used for the manual-split add flow). */
  openSplitBillOnMount?: boolean;
  /** Start with "pay in instalments" on. */
  startInstalmentPlan?: boolean;
  /** The album the entry goes into and starts split with; the active album when not given. */
  albumId?: string;
}

export function AddTransactionScreen({
  onClose,
  onSubmitReady,
  initialAccountId,
  initialValues,
  openSplitBillOnMount,
  startInstalmentPlan = false,
  albumId,
}: AddTransactionScreenProps) {
  const {
    createTransaction,
    createTransactionWithSplits,
    markSplitPaid,
    createInstalmentPlan,
    albums,
    activeAlbumId,
    saveAlbumBill,
    categories,
    quickEntryPrefs,
  } = useApp();
  // The people of the album the entry goes into (the one it was opened from,
  // else the active one): a new expense starts split with them. In a shared
  // album that is everyone in its group, once this phone has said who it is;
  // there the bill is saved through the group, and counts toward no free
  // limit (a shared album has none).
  const targetAlbumId = albumId ?? activeAlbumId;
  const targetAlbum = albums.find((album) => album.id === targetAlbumId) ?? null;
  const albumGroup = useAlbumGroup(targetAlbum);
  const albumGroupId = useAlbumBillTarget(undefined, albumId);
  // In a shared album every split is the group's, made from its members:
  // never typed names, even before this phone has said who it is (the save
  // then says it could not be made).
  const groupBill = albumGroupId !== null;
  // A shared album's bill is split only between people who joined it.
  const groupMembers = useGroupOthers(albumGroupId);
  const groupCategories = useAlbumCategories(albumGroupId);
  // A new entry in a shared album picks from the album's categories even with
  // no one else on the split; saved as the user's own, it goes under their
  // matching category, read against this album's list (one it added or
  // renamed by its own name), or the one it came in with while that still
  // reads as the album category picked.
  const withOwnCategory = useCallback(
    (input: CreateTransactionInput): CreateTransactionInput =>
      groupBill
        ? {
            ...input,
            categoryId: ownCategoryIdFor(
              input.categoryId,
              categories,
              quickEntryPrefs.categoryMap,
              groupCategories,
              initialValues?.categoryId,
            ),
          }
        : input,
    [
      categories,
      groupBill,
      groupCategories,
      initialValues?.categoryId,
      quickEntryPrefs.categoryMap,
    ],
  );
  // Shared groups and offline split albums start a new expense split with
  // their people. The instalment plans page's add button: a plan's payments
  // are the user's own, so the form does not start split with the album's people.
  const splitWith = useMemo(
    () =>
      !startInstalmentPlan &&
      albumGroup.available &&
      (albumGroup.share ? !!albumGroup.self : albumGroup.others.length > 0)
        ? splitWithPeople(albumGroup.people, !!albumGroup.share)
        : [],
    [albumGroup, startInstalmentPlan],
  );
  const { blocked, activeAccountCount } = useNewTransactionGate();
  const canStartPlan = useCanStartInstalmentPlan();

  // "Pay in instalments": the form's amount is the total and its date the
  // first payment. The plan keeps the note as its name and hands the receipt,
  // reimbursement tick, longer note and mood to the first payment (the editor
  // only allows a receipt or the tick when that payment is made today).
  const instalmentOptions = useMemo(
    () => ({
      initialChoice: startInstalmentPlan ? DEFAULT_INSTALMENT_CHOICE : null,
      canStart: canStartPlan,
      onSubmitPlan: ({
        transaction,
        choice,
      }: {
        transaction: CreateTransactionInput;
        choice: InstalmentChoice;
      }) => {
        if (!transaction.accountId || !transaction.categoryId) return;
        const { pattern, interval } = scheduleOfFrequency(choice.frequency);
        const created = createInstalmentPlan({
          name: transaction.note?.trim() || '',
          total: transaction.amount,
          count: choice.count,
          currency: transaction.currency,
          accountId: transaction.accountId,
          categoryId: transaction.categoryId,
          note: transaction.note ?? null,
          recurrencePattern: pattern,
          recurrenceInterval: interval,
          startDate: transaction.date,
          regularAmount: choice.amount ?? null,
          memberId: transaction.memberId,
          firstPayment: {
            details: transaction.details ?? null,
            receiptUri: transaction.receiptUri ?? null,
            sentiment: transaction.sentiment,
            reimbursable: transaction.reimbursable ?? false,
            ...locationInputOf(transaction),
          },
        });
        if (created?.firstPaymentId) requestHighlightTransaction(created.firstPaymentId);
      },
    }),
    [canStartPlan, createInstalmentPlan, startInstalmentPlan],
  );

  // Create the transaction and briefly flash its row so the user can spot the
  // one they just added once the list lands on its day. When opened from a
  // specific album, pass `albumId` into the deferred write so it files directly
  // into that album instead of racing the active-album auto-add.
  const handleCreate = useCallback(
    (input: CreateTransactionInput, extras?: TransactionEditorSubmitExtras) => {
      const meta =
        extras?.transferFee || albumId
          ? {
              ...(extras?.transferFee ? { transferFee: extras.transferFee } : null),
              ...(albumId ? { albumId } : null),
            }
          : undefined;
      const id = createTransaction(withOwnCategory(input), meta);
      requestHighlightTransaction(id);
    },
    [albumId, createTransaction, withOwnCategory],
  );

  const handleSubmitWithSplits = useCallback(
    async (requestedInput: CreateTransactionInput, splits: SplitDraft[]): Promise<boolean> => {
      // A shared album's bill is the group's: this phone's entry follows from
      // it. Never kept as a bill of the user's own in its place, which nobody
      // else would get: when it did not go, the user was told why and the
      // editor stays open.
      if (albumGroupId && splits.some((row) => !row.isSelf)) {
        const saved = await saveAlbumBill(albumGroupId, requestedInput, albumBillRows(splits));
        if (saved?.mine) requestHighlightTransaction(saved.id);
        return saved !== null;
      }
      const input = withOwnCategory(requestedInput);
      const splitMeta = albumId ? { albumId } : undefined;
      // A friend paid: the expense is the user's own share, on no account
      // until they pay that friend back, and nobody owes the user anything.
      if (draftPayer(splits)) {
        const share = Number(splits.find((s) => s.isSelf)?.amount) || 0;
        createTransactionWithSplits(
          friendPaidExpense(input, share, false),
          splitsHelpers.toSplitDraftInputs(splits, null),
          undefined,
          splitMeta,
        );
        return true;
      }

      // Stage the locally-marked-paid friends so we can flush them via
      // markSplitPaid AFTER the parent + splits are created. This mirrors
      // EditTransactionScreen — the markSplitPaid path is the one that
      // correctly reduces the parent amount, creates the payback transfer for
      // cross-account paybacks, and writes paidAt/paidTransactionId.
      const pendingMarkPaid: { id: string; paybackAccountId: string | null }[] = [];
      splits.forEach((s) => {
        if (!s.id || s.isSelf || !s.paid) return;
        pendingMarkPaid.push({
          id: s.id,
          paybackAccountId: s.paybackAccountId ?? input.accountId ?? null,
        });
      });

      // Editor `input.amount` has already been reduced by each Mark Paid
      // toggle. Reconstruct the original bill total (sum of every split,
      // paid and unpaid) so the parent starts at the full amount; markSplitPaid
      // will then back the paid splits out, matching EDIT mode's final state.
      const originalTotal = splits.reduce((acc, s) => acc + (Number(s.amount) || 0), 0);

      // Drop the local `paid` flag so createTransactionWithSplits inserts
      // every split unpaid. The markSplitPaid calls below flip the paid ones.
      const unpaidDrafts = splits.map((s) => ({ ...s, paid: undefined }));

      createTransactionWithSplits(
        { ...input, amount: originalTotal },
        splitsHelpers.toSplitDraftInputs(unpaidDrafts, input.accountId),
        undefined,
        splitMeta,
      );

      pendingMarkPaid.forEach(({ id, paybackAccountId }) => {
        markSplitPaid(id, { paybackAccountId });
      });
      return true;
    },
    [
      albumGroupId,
      albumId,
      createTransactionWithSplits,
      markSplitPaid,
      saveAlbumBill,
      withOwnCategory,
    ],
  );

  if (blocked) {
    return (
      <TransactionEntryBlockedScreen activeAccountCount={activeAccountCount} onClose={onClose} />
    );
  }

  return (
    <TransactionEditorScreen
      mode="create"
      onClose={onClose}
      onSubmit={handleCreate}
      onSubmitWithSplits={handleSubmitWithSplits}
      onSubmitReady={onSubmitReady}
      initialAccountId={initialAccountId}
      initialValues={initialValues}
      openSplitBillOnMount={openSplitBillOnMount}
      // A new bill in a shared album is never paid in instalments: everyone
      // in the album has a side of it, and a plan's payments are the user's
      // own. The plans page's add button still starts one.
      instalmentOptions={albumGroupId && !startInstalmentPlan ? undefined : instalmentOptions}
      defaultSplitWith={splitWith}
      // "Just for me" takes the album's split off this one expense.
      defaultSplitAlbumName={splitWith.length > 0 ? targetAlbum?.name : undefined}
      // Split with the album's people: Add shows the split before it saves.
      confirmSplitBeforeAdd={splitWith.length > 0}
      groupBill={groupBill}
      // A plan started from the plans page is the user's own: their categories.
      albumCategories={groupBill && !startInstalmentPlan ? groupCategories : null}
      groupMembers={groupBill ? groupMembers : undefined}
    />
  );
}
