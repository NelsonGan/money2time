import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useCallback, useMemo, useRef } from 'react';
import { Alert } from 'react-native';

import {
  useApp,
  usePaybackIndex,
  useTransactions,
  useTransferFeeIndex,
} from '~/context/AppContext';
import { TransactionAlbumSheet } from '~/features/albums/components/TransactionAlbumSheet';
import { albumBillRows, useAlbumBillTarget } from '~/features/albums/hooks/useAlbumBillTarget';
import { useAlbumCategories } from '~/features/albums/hooks/useAlbumCategories';
import { useGroupBillOrigin, useGroupOthers } from '~/features/albums/hooks/useGroupBillOrigin';
import { useTransactionAlbum } from '~/features/albums/hooks/useTransactionAlbum';
import {
  type AlbumCategoryDef,
  albumCategoryForCategory,
  albumCategoryId,
  keptAlbumCategoryList,
} from '~/features/albums/lib/albumCategories';
import {
  buildUserPaidGroupBillSplits,
  userPaidGroupBillTotal,
} from '~/features/albums/lib/groupBillEdit';
import { billHasPayments } from '~/features/albums/lib/groupRules';
import {
  listGroupExpenses,
  listGroupSettlements,
} from '~/features/albums/services/albumGroupStore';
import type { InstalmentChoice } from '~/features/instalments/components/InstalmentSheet';
import { useCanStartInstalmentPlan } from '~/features/instalments/hooks/useCanStartInstalmentPlan';
import {
  canConvertToInstalmentPlan,
  scheduleOfFrequency,
} from '~/features/instalments/lib/instalmentPlan';
import { locationOfTransaction } from '~/features/places/lib/placeLocation';
import { TransactionEditorScreen } from '~/features/transactions/components';
import { type SplitDraft, splitsHelpers } from '~/features/transactions/components/editor';
import type { TransactionEditorSubmitExtras } from '~/features/transactions/components/TransactionEditorScreen';
import {
  billPayer,
  draftPayer,
  friendPaidBillTotal,
  friendPaidExpense,
  friendShare,
  isPayBackPart,
  paidBackInParts,
} from '~/features/transactions/lib/splitPayer';
import { splitShareKey } from '~/features/transactions/lib/splitPayments';
import {
  transferFeeAccountAmount,
  type TransferFeeDraft,
  transferFeeDraftOf,
} from '~/features/transactions/lib/transferFee';
import { I18n } from '~/lib/i18n';
import {
  type CreateTransactionInput,
  locationInputOf,
} from '~/lib/repositories/transactionsRepository';
import type { RootStackParamList } from '~/navigation/rootStack';
import { requestHighlightTransaction } from '~/services/transactionsNavigation';
import type { TransactionType, TransactionWithRelations } from '~/types';
import { getErrorMessage } from '~/utils/errorHandling';
import { dateKeepingTimeOfDay, dayKeyFromIsoLocal, formatAmount } from '~/utils/formatters';
import { minutesOfStoredDate } from '~/utils/transactionDate';
import { editDropsDayOrder } from '~/utils/transactionSorting';

interface EditTransactionScreenProps {
  transaction: TransactionWithRelations;
  onClose: () => void;
  /** Open the Split Bill modal automatically when the editor mounts. Set by
   *  callers (e.g. activity list) when the tapped row has unpaid splits. */
  openSplitBillOnMount?: boolean;
}

/**
 * A transfer's fee is edited with its transfer, so opening the fee's own row
 * (from a category's list, say) opens the transfer it was charged on.
 */
export function EditTransactionScreen(props: EditTransactionScreenProps) {
  const transferId = useTransferFeeIndex().byFeeId.get(props.transaction.id)?.transferId;
  const { transactions } = useTransactions();
  const transfer = useMemo(
    () => (transferId ? (transactions.find((tx) => tx.id === transferId) ?? null) : null),
    [transactions, transferId],
  );
  return (
    <TransactionEditor
      key={transfer?.id ?? props.transaction.id}
      {...props}
      transaction={transfer ?? props.transaction}
    />
  );
}

function TransactionEditor({
  transaction,
  onClose,
  openSplitBillOnMount,
}: EditTransactionScreenProps) {
  // Opened from the calendar's route or inside Accounts: either way the plan
  // page is a root route, which navigate() reaches from a nested stack too.
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {
    updateTransaction,
    updateTransactionSplits,
    deleteTransaction,
    markSplitPaid,
    markSplitUnpaid,
    instalmentPlans,
    convertTransactionToInstalmentPlan,
    saveTransferFee,
    settings,
    getAccountById,
    saveAlbumBill,
    detachAlbumBill,
    saveAlbumBillOwnFields,
    categories,
    quickEntryPrefs,
  } = useApp();
  const { transactions } = useTransactions();
  // A shared album's bill is saved through its group: the entry here follows
  // from what the group holds. A bill split by item stays the user's own: the
  // group does not hold its items.
  const albumTarget = useAlbumBillTarget(transaction.id);
  // A shared album's expense is split only through its group: a bill of the
  // group, or an entry of the user's own there split with nobody, which
  // becomes the group's once it is split. Never a new local split with typed
  // names, which nobody else in the album would get. One already split with
  // others (from before a shared album took only its own bills: typed names,
  // a friend who paid, paybacks, items) keeps its own split: the group could
  // not take those names, and its paybacks would count twice.
  const albumGroupId =
    albumTarget &&
    (transaction.albumGroupId === albumTarget ||
      (!transaction.albumGroupId &&
        transaction.type === 'expense' &&
        !transaction.splits?.some((split) => !split.isSelf)))
      ? albumTarget
      : null;
  // The expense a part payment on a group's bill made follows that payment:
  // split, it would become a bill of its own under the payment's id. Looked
  // up once per entry, not on every write while the editor is open: an entry
  // is a payment's from when the payment makes it.
  const isGroupPayment = useMemo(
    () =>
      transactions.some(
        (tx) =>
          !!tx.albumGroupId &&
          !!tx.splits?.some((split) => split.paidTransactionId === transaction.id),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- see above
    [transaction.id],
  );
  // The album it is in, picked in the options panel and saved with it. Only
  // an expense of the user's own goes in one, as Add Transactions picks them:
  // not a group's bill or the entry a payment on one made.
  const transactionAlbum = useTransactionAlbum(
    transaction.id,
    transaction.type === 'expense' &&
      !transaction.albumGroupId &&
      !transaction.albumCategory &&
      !isGroupPayment,
    transaction.type,
  );
  const applyAlbum = transactionAlbum.apply;
  // A shared album's bill is filed under one of the album's categories, the
  // same for everyone. An entry of the user's own there, not split yet, keeps
  // its own category (split later, it goes to the group as the album
  // category it reads as).
  // An entry of an album no longer shared keeps its album category too.
  const groupBillHere = !!albumGroupId && transaction.albumGroupId === albumGroupId;
  const usesAlbumCategories =
    transaction.type === 'expense' && (groupBillHere || !!transaction.albumCategory);
  const groupCategoryList = useAlbumCategories(groupBillHere ? albumGroupId : null);
  // The album's categories; for an album no longer shared, the defaults and
  // the one the entry keeps (an added or renamed one, by its own name).
  const albumCategories = useMemo<readonly AlbumCategoryDef[] | null>(() => {
    if (!usesAlbumCategories) return null;
    if (groupBillHere) return groupCategoryList;
    return keptAlbumCategoryList({
      albumCategory: transaction.albumCategory,
      albumCategoryName: transaction.albumCategoryName,
      albumCategoryIcon: transaction.albumCategoryIcon,
    });
  }, [
    groupBillHere,
    groupCategoryList,
    transaction.albumCategory,
    transaction.albumCategoryIcon,
    transaction.albumCategoryName,
    usesAlbumCategories,
  ]);
  const initialCategoryId = useMemo(() => {
    if (!albumCategories) return transaction.categoryId;
    const bill = albumGroupId
      ? listGroupExpenses(albumGroupId).find((item) => item.id === transaction.id)
      : undefined;
    return albumCategoryId(
      bill?.category ??
        transaction.albumCategory ??
        albumCategoryForCategory(
          transaction.categoryId,
          categories,
          quickEntryPrefs.categoryMap,
          albumCategories,
        ),
    );
  }, [
    albumCategories,
    albumGroupId,
    categories,
    quickEntryPrefs.categoryMap,
    transaction.albumCategory,
    transaction.categoryId,
    transaction.id,
  ]);
  const canStartPlan = useCanStartInstalmentPlan();
  // The fee this transfer was charged, edited with it.
  const feeLink = useTransferFeeIndex().byTransferId.get(transaction.id) ?? null;
  const initialTransferFee = useMemo<TransferFeeDraft | null>(
    () =>
      transaction.type === 'transfer' && feeLink ? transferFeeDraftOf(transaction, feeLink) : null,
    // Read once: the editor keeps its own draft after it opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  // Saves the transfer's fee as the editor left it. A transfer re-typed as
  // something else keeps its fee as a plain expense (`updateTransactionsBulk`
  // drops the link), so only a transfer saves one here.
  const saveFeeFor = useCallback(
    (input: Partial<CreateTransactionInput>, fee: TransferFeeDraft | null) => {
      if ((input.type ?? transaction.type) !== 'transfer') return;
      const date =
        typeof input.date === 'string'
          ? dateKeepingTimeOfDay(input.date, transaction.date)
          : transaction.date;
      saveTransferFee(
        {
          id: transaction.id,
          date,
          fromAccountId:
            input.fromAccountId !== undefined ? input.fromAccountId : transaction.fromAccountId,
          toAccountId:
            input.toAccountId !== undefined ? input.toAccountId : transaction.toAccountId,
          memberId: input.memberId !== undefined ? input.memberId : transaction.memberId,
          createdAt: transaction.createdAt,
          // As the transfer's own save does (`updateTransactionsBulk`).
          dayOrder: editDropsDayOrder(transaction, date) ? null : transaction.dayOrder,
        },
        fee,
      );
    },
    [saveTransferFee, transaction],
  );
  // A payment of an instalment plan links back to it.
  const instalmentPlan = transaction.instalmentRuleId
    ? (instalmentPlans.find((plan) => plan.rule.id === transaction.instalmentRuleId) ?? null)
    : null;
  // A shared album's bill says which album it is from (anyone in it can
  // change it).
  const groupOrigin = useGroupBillOrigin(transaction);
  const groupMembers = useGroupOthers(albumGroupId);
  const albumNote = groupOrigin
    ? {
        albumName: groupOrigin.albumName ?? I18n.t<string>('albums.bill.shared_album'),
        onOpenAlbum: () =>
          navigation.navigate('AlbumDetail', { albumId: groupOrigin.albumId }, { pop: true }),
      }
    : undefined;
  // A shared album's bill with payments on it: changing or deleting it asks
  // first (the payments stay).
  const groupBillPaid =
    !!albumGroupId &&
    transaction.albumGroupId === albumGroupId &&
    billHasPayments(listGroupSettlements(albumGroupId), transaction.id);
  const headerNotice = instalmentPlan
    ? {
        label:
          transaction.instalmentNumber === 0
            ? I18n.t('instalments.edit_notice_payoff', { name: instalmentPlan.rule.name })
            : I18n.t('instalments.edit_notice', {
                number: transaction.instalmentNumber ?? 0,
                count: instalmentPlan.entries.length,
                name: instalmentPlan.rule.name,
              }),
        actionLabel: I18n.t('instalments.view_plan'),
        // Back to the plan page when it opened this payment, rather than a
        // second copy of it on top.
        onPress: () =>
          navigation.navigate('InstalmentPlan', { planId: instalmentPlan.rule.id }, { pop: true }),
      }
    : undefined;
  const isLegacyBalanceAdjustmentTransfer =
    transaction.type === 'transfer' &&
    !!transaction.accountId &&
    !transaction.fromAccountId &&
    !transaction.toAccountId;
  const isBalanceAdjustment =
    transaction.type === 'balance_adjustment' || isLegacyBalanceAdjustmentTransfer;
  // A plan's payment stays an expense of its own: as income, a transfer or a
  // split bill it would still count towards the plan.
  const isInstalmentPayment = !!transaction.instalmentRuleId;
  const restrictedTypes = useMemo<TransactionType[] | undefined>(
    () =>
      isBalanceAdjustment ? ['balance_adjustment'] : isInstalmentPayment ? ['expense'] : undefined,
    [isBalanceAdjustment, isInstalmentPayment],
  );

  // An expense saved already (often by a receipt scan or a notification) can
  // still be paid in instalments: the editor offers the same Instalments chip
  // as the add form, and saving turns the expense into the plan's payment 1.
  // Nothing in a shared album becomes a plan, as nothing added there starts
  // one: not its bills, an entry of the user's own in it, or the expense a
  // payment on a bill made (which follows its payment).
  const canConvertToPlan =
    canConvertToInstalmentPlan(transaction) && !albumTarget && !isGroupPayment;
  const instalmentOptions = useMemo(
    () =>
      canConvertToPlan
        ? {
            initialChoice: null,
            canStart: canStartPlan,
            onSubmitPlan: ({
              transaction: input,
              choice,
            }: {
              transaction: CreateTransactionInput;
              choice: InstalmentChoice;
            }) => {
              const { pattern, interval } = scheduleOfFrequency(choice.frequency);
              convertTransactionToInstalmentPlan(
                transaction.id,
                input,
                {
                  count: choice.count,
                  recurrencePattern: pattern,
                  recurrenceInterval: interval,
                  regularAmount: choice.amount ?? null,
                },
                // Flash the row once it is payment 1, with its "1/12" pill.
                () => requestHighlightTransaction(transaction.id),
              );
              applyAlbum(input.type);
            },
          }
        : undefined,
    [
      applyAlbum,
      canConvertToPlan,
      canStartPlan,
      convertTransactionToInstalmentPlan,
      transaction.id,
    ],
  );

  // A friend's payback transfer: deleting it undoes the payment, which goes
  // back on what they owe for the bill, so the confirmation says so.
  const paybackLink = usePaybackIndex().get(transaction.id) ?? null;

  const handleDelete = useCallback(() => {
    Alert.alert(
      I18n.t('transactions.editor.delete_transaction'),
      transaction.albumGroupId && albumGroupId
        ? // A shared album's bill is everyone's: deleting it deletes it for them too.
          I18n.t(groupBillPaid ? 'albums.bill.delete_shared_paid' : 'albums.bill.delete_shared')
        : paybackLink
          ? paybackLink.personName
            ? I18n.t('transactions.editor.delete_payback_confirm', { name: paybackLink.personName })
            : I18n.t('transactions.editor.delete_payback_confirm_unnamed')
          : feeLink
            ? I18n.t('transactions.editor.transfer_fee.delete_confirm', {
                fee: formatAmount(transferFeeAccountAmount(feeLink), settings, {
                  currencyCode:
                    (feeLink.accountId ? getAccountById(feeLink.accountId)?.currency : null) ??
                    feeLink.currency,
                }),
              })
            : I18n.t('transactions.editor.delete_confirm'),
      [
        { text: I18n.t('common.cancel'), style: 'cancel' },
        {
          text: I18n.t('common.delete'),
          style: 'destructive',
          onPress: () => {
            try {
              deleteTransaction(transaction.id);
              onClose();
            } catch (error) {
              Alert.alert(getErrorMessage(error, I18n.t('errors.generic_operation_failed')));
            }
          },
        },
      ],
    );
  }, [
    albumGroupId,
    deleteTransaction,
    feeLink,
    groupBillPaid,
    getAccountById,
    onClose,
    paybackLink,
    settings,
    transaction.albumGroupId,
    transaction.id,
  ]);

  // The bill as the editor opened it (its day, title and split), to tell a
  // save that changes the group's bill from one that only changes the user's
  // own fields, which never leaves the phone.
  const openedBillRef = useRef<string | null>(null);
  const openedSplitsRef = useRef<string | null>(null);

  const handleSubmit = useCallback(
    (input: Parameters<typeof updateTransaction>[1], extras?: TransactionEditorSubmitExtras) => {
      if (isLegacyBalanceAdjustmentTransfer) {
        updateTransaction(transaction.id, {
          ...input,
          type: 'transfer',
          categoryId: null,
          fromAccountId: null,
          toAccountId: null,
        });
        applyAlbum('transfer');
        return;
      }
      updateTransaction(transaction.id, input);
      saveFeeFor(input, extras?.transferFee ?? null);
      applyAlbum(input.type ?? transaction.type);
    },
    [
      applyAlbum,
      isLegacyBalanceAdjustmentTransfer,
      saveFeeFor,
      transaction.id,
      transaction.type,
      updateTransaction,
    ],
  );

  /** Saves a split bill that is the user's own (not a shared album's). */
  const saveOwnSplits = useCallback(
    (
      input: CreateTransactionInput,
      splits: SplitDraft[],
      extras?: TransactionEditorSubmitExtras,
    ) => {
      // A friend paid: the expense is the user's own share and nobody owes the
      // user, so there are no paybacks to flush. It stays on no account until
      // the user has paid that friend back, then keeps the one it was paid from.
      const payer = draftPayer(splits);
      if (payer) {
        // The Me row is the user's whole share; the bill itself is what is
        // left of it after the parts already paid back, which stay as they are.
        const share = Number(splits.find((s) => s.isSelf)?.amount) || 0;
        const paidBack = payer.paidBack ?? 0;
        const expense = friendPaidExpense(input, share - paidBack, !!payer.settled);
        const parts = (transaction.splits ?? []).filter(
          (s) => isPayBackPart(s) && s.partOfSplitId === payer.id,
        );
        updateTransactionSplits(transaction.id, [
          ...splitsHelpers
            .toSplitDraftInputs(splits, expense.accountId ?? null)
            .map((row) => (row.isSelf ? { ...row, amount: expense.amount } : row)),
          ...parts.map((part) => ({
            id: part.id,
            personName: payer.personName.trim() || null,
            amount: 0,
            isSelf: false,
            paybackAccountId: part.paybackAccountId,
            sortOrder: part.sortOrder,
            partOfSplitId: part.partOfSplitId,
            isPayer: false,
            shareAmount: part.shareAmount,
            memberId: part.memberId,
          })),
        ]);
        updateTransaction(transaction.id, expense);
        return;
      }

      // Diff editor splits against the persisted state to find newly paid /
      // newly unpaid rows. These were staged locally — flush them to the DB now.
      // NOTE: a brand-new split (no prior in DB) with `s.paid` set is also
      // routed through markSplitPaid below; updateTransactionSplits runs first
      // so the row exists in state by the time markSplitPaid looks it up.
      const persistedSplits = transaction.splits ?? [];
      const persistedById = new Map(persistedSplits.map((s) => [s.id, s]));
      const pendingMarkPaid: { id: string; paybackAccountId: string | null }[] = [];
      const pendingMarkUnpaid: string[] = [];
      splits.forEach((s) => {
        if (!s.id) return;
        const prior = persistedById.get(s.id);
        const wasPaid = prior ? !!prior.paidAt : false;
        const isPaid = !!s.paid;
        if (isPaid && !wasPaid) {
          pendingMarkPaid.push({
            id: s.id,
            paybackAccountId: s.paybackAccountId ?? input.accountId ?? null,
          });
        } else if (!isPaid && wasPaid) {
          pendingMarkUnpaid.push(s.id);
        }
      });

      // Persist split structure FIRST so any brand-new rows exist (in
      // optimistic state and queued for DB) before we ask markSplitPaid to
      // find them. updateTransactionSplits preserves the prior paid state on
      // existing rows; new rows are inserted unpaid (paidAt=null).
      updateTransactionSplits(
        transaction.id,
        splitsHelpers.toSplitDraftInputs(splits, input.accountId),
        { markingPaidIds: pendingMarkPaid.map((paid) => paid.id) },
      );

      // Then flip paid/unpaid — these adjust parent amount and create or
      // delete linked transfer transactions. Because they read parent from
      // setTransactions(prev=>...), they see the freshly-inserted splits
      // from the previous setter in the same React batch.
      pendingMarkPaid.forEach(({ id, paybackAccountId }) => {
        markSplitPaid(id, { paybackAccountId });
      });
      pendingMarkUnpaid.forEach((id) => {
        markSplitUnpaid(id);
      });

      // Finally write parent fields. The editor's amount already accounts for
      // all the user's paid/unpaid toggles (handleSplitMarkPaidLocal mutates
      // it in lockstep), so input.amount is the intended final value — this
      // overwrites the cumulative reductions from markSplitPaid above.
      updateTransaction(transaction.id, input);
      saveFeeFor(input, extras?.transferFee ?? null);
    },
    [
      markSplitPaid,
      markSplitUnpaid,
      saveFeeFor,
      transaction.id,
      transaction.splits,
      updateTransaction,
      updateTransactionSplits,
    ],
  );

  const handleSubmitWithSplits = useCallback(
    async (
      input: CreateTransactionInput,
      splits: SplitDraft[],
      extras?: TransactionEditorSubmitExtras,
    ): Promise<boolean> => {
      const isGroupBill = !!albumGroupId && !!transaction.albumGroupId;
      if (albumGroupId && splits.some((row) => !row.isSelf)) {
        // Only the user's own fields changed (account, longer note, receipt,
        // mood): saved here alone, with nothing sent or logged.
        if (isGroupBill && billSignature(input, splits) === openedBillRef.current) {
          saveAlbumBillOwnFields(transaction.id, {
            details: input.details ?? null,
            receiptUri: input.receiptUri ?? null,
            sentiment: input.sentiment ?? 'neutral',
            reimbursable: input.reimbursable ?? false,
            accountId: input.accountId ?? transaction.accountId,
            ...locationInputOf(input),
          });
          applyAlbum(input.type);
          return true;
        }
        // A shared album's bill is only ever saved through its group: when
        // that failed (offline, signed out, the user no longer in it), they
        // were told why, and the editor stays open with every edit.
        const saved = await saveAlbumBill(
          albumGroupId,
          { ...input, date: dateKeepingTimeOfDay(input.date, transaction.date) },
          albumBillRows(splits),
          transaction.id,
        );
        if (saved === null) return false;
        applyAlbum(input.type);
        return true;
      }
      // No longer split: the bill leaves the group, for everyone, and stays
      // the user's own entry (asked in `confirmSplitSubmit`, before closing).
      if (isGroupBill && !(await detachAlbumBill(transaction.id))) return false;
      saveOwnSplits(
        isGroupBill
          ? {
              ...input,
              albumCategory: null,
              albumCategoryName: null,
              albumCategoryIcon: null,
            }
          : input,
        splits,
        extras,
      );
      applyAlbum(input.type);
      return true;
    },
    [
      albumGroupId,
      applyAlbum,
      detachAlbumBill,
      saveAlbumBill,
      saveAlbumBillOwnFields,
      saveOwnSplits,
      transaction.accountId,
      transaction.albumGroupId,
      transaction.date,
      transaction.id,
    ],
  );

  // Taking everyone off a shared album's bill takes it from everyone else, so
  // that is asked while the editor is still open: Cancel keeps every edit.
  const confirmSplitSubmit = useCallback(
    (splits: SplitDraft[]) =>
      new Promise<boolean>((resolve) => {
        const leavesGroup =
          !!albumGroupId && !!transaction.albumGroupId && !splits.some((row) => !row.isSelf);
        if (!leavesGroup) {
          // A change to a bill with payments on it: they stay, and anything
          // paid past a share it lowers is owed back.
          if (groupBillPaid && splitsSignature(splits) !== openedSplitsRef.current) {
            Alert.alert(
              I18n.t('albums.bill.edit_paid_title'),
              I18n.t('albums.bill.edit_paid_message'),
              [
                { text: I18n.t('common.cancel'), style: 'cancel', onPress: () => resolve(false) },
                { text: I18n.t('common.save'), onPress: () => resolve(true) },
              ],
              { cancelable: true, onDismiss: () => resolve(false) },
            );
            return;
          }
          resolve(true);
          return;
        }
        // The bill stays in this album as the user's own, so the alert is the
        // sentence alone, not "Remove from album".
        Alert.alert(
          I18n.t('albums.bill.remove_shared'),
          undefined,
          [
            { text: I18n.t('common.cancel'), style: 'cancel', onPress: () => resolve(false) },
            { text: I18n.t('common.remove'), style: 'destructive', onPress: () => resolve(true) },
          ],
          { cancelable: true, onDismiss: () => resolve(false) },
        );
      }),
    [albumGroupId, groupBillPaid, transaction.albumGroupId],
  );

  const initialSplits = useMemo<SplitDraft[] | undefined>(() => {
    const persisted = transaction.splits;
    if (!persisted || persisted.length === 0) return undefined;
    // A bill a friend paid is edited whole: each friend's row shows its share
    // of the bill (stored beside a zero `amount`), and the payer's `paidAt`,
    // which is the user paying them back, is not a payback to the user.
    const payer = billPayer(persisted);
    if (payer) {
      // What the user already paid back in parts was cut out of the bill, so
      // their whole share is what is left plus those parts.
      const paidBack = paidBackInParts(persisted);
      return persisted
        .filter((s) => !s.partOfSplitId)
        .map((s) => ({
          id: s.id,
          personName: s.personName ?? '',
          amount: (s.isSelf ? s.amount + paidBack : friendShare(s)).toFixed(2),
          isSelf: s.isSelf,
          paybackAccountId: null,
          isPayer: s.id === payer.id,
          settled: s.id === payer.id && s.paidAt ? { paidAt: s.paidAt } : undefined,
          paidBack: s.id === payer.id && paidBack > 0 ? paidBack : undefined,
          memberId: s.memberId,
          albumMemberId: s.albumMemberId,
        }));
    }
    // A user-paid bill in a live shared album is also edited whole: fold any
    // part-payment rows back into their member's share and leave rows unlocked
    // (confirmSplitSubmit warns when the bill already has payments).
    if (groupBillHere) {
      return buildUserPaidGroupBillSplits(persisted);
    }
    return persisted.map((s) => ({
      id: s.id,
      personName: s.personName ?? '',
      amount: s.amount.toFixed(2),
      isSelf: s.isSelf,
      paybackAccountId: s.paybackAccountId,
      paid: s.paidAt ? { paidAt: s.paidAt, paidTransactionId: s.paidTransactionId } : undefined,
      shareKey: s.isSelf ? undefined : splitShareKey(s),
      memberId: s.memberId,
      albumMemberId: s.albumMemberId,
    }));
  }, [groupBillHere, transaction.splits]);
  openedSplitsRef.current ??= splitsSignature(initialSplits);
  openedBillRef.current ??= billSignature(
    {
      date: transaction.date,
      note: transaction.note,
      currency: transaction.currency,
      categoryId: initialCategoryId,
    },
    initialSplits,
  );

  return (
    <>
      <TransactionEditorScreen
        mode="edit"
        onClose={onClose}
        onDelete={handleDelete}
        onSubmit={handleSubmit}
        onSubmitWithSplits={handleSubmitWithSplits}
        confirmSplitSubmit={confirmSplitSubmit}
        restrictTypeOptions={
          transaction.albumGroupId && albumGroupId ? GROUP_BILL_TYPES : restrictedTypes
        }
        hideSplitMode={isInstalmentPayment || isGroupPayment}
        initialSplits={initialSplits}
        groupBill={albumGroupId !== null}
        albumCategories={albumCategories}
        initialTransferFee={initialTransferFee}
        openSplitBillOnMount={openSplitBillOnMount}
        headerNotice={headerNotice}
        albumNote={albumNote}
        albumOption={transactionAlbum.option}
        groupMembers={groupMembers}
        instalmentOptions={instalmentOptions}
        subtitleOverride={
          isBalanceAdjustment
            ? I18n.t('transactions.editor.subtitle_edit_balance_adjustment')
            : undefined
        }
        initialValues={{
          type: isBalanceAdjustment ? 'balance_adjustment' : transaction.type,
          // A shared album bill (or any bill a friend paid) is edited whole:
          // local `transaction.amount` shrinks as shares are paid back.
          amount: String(
            billPayer(transaction.splits)
              ? friendPaidBillTotal(transaction.splits ?? [], transaction.amount)
              : groupBillHere && transaction.splits?.length
                ? userPaidGroupBillTotal(transaction.splits, transaction.amount)
                : transaction.amount,
          ),
          date: dayKeyFromIsoLocal(transaction.date),
          time: minutesOfStoredDate(transaction.date),
          accountId: transaction.accountId,
          fromAccountId: transaction.fromAccountId,
          toAccountId: transaction.toAccountId,
          toAmount: transaction.toAmount,
          currency: transaction.currency,
          reportingCurrency: transaction.reportingCurrency,
          reportingAmount: transaction.reportingAmount,
          fxRate: transaction.fxRate,
          categoryId: initialCategoryId,
          note: transaction.note ?? '',
          details: transaction.details ?? '',
          receiptUri: transaction.receiptUri ?? null,
          sentiment: transaction.sentiment ?? 'neutral',
          reimbursable: transaction.reimbursable,
          reimbursedAt: transaction.reimbursedAt,
          countsAsExpense: transaction.countsAsExpense,
          createdBy: transaction.createdBy,
          memberId: transaction.memberId,
          location: locationOfTransaction(transaction),
        }}
      />
      <TransactionAlbumSheet {...transactionAlbum.sheet} />
    </>
  );
}

/** A shared album's bill as the group holds it (its day, title, category and split), as a string. */
function billSignature(
  input: Partial<Pick<CreateTransactionInput, 'date' | 'note' | 'currency' | 'categoryId'>>,
  splits?: readonly SplitDraft[],
): string {
  return JSON.stringify([
    input.date !== undefined ? dayKeyFromIsoLocal(input.date) : null,
    (input.note ?? '').trim(),
    input.currency ?? null,
    input.categoryId ?? null,
    splitsSignature(splits),
  ]);
}

/** A split draft's rows as a string, to tell an edited one from the one the editor opened with. */
function splitsSignature(rows: readonly SplitDraft[] | undefined): string {
  return JSON.stringify(
    (rows ?? []).map((row) => [
      row.isSelf,
      row.personName.trim(),
      Number(row.amount).toFixed(2),
      !!row.isPayer,
    ]),
  );
}

/** A shared album's bill stays an expense: to stop sharing it, take everyone off it. */
const GROUP_BILL_TYPES: TransactionType[] = ['expense'];
