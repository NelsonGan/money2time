import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  UsersRound,
  X,
} from 'lucide-react-native';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Keyboard, Pressable, ScrollView, TextInput, View } from 'react-native';
import {
  KeyboardAwareScrollView,
  type KeyboardAwareScrollViewRef,
} from 'react-native-keyboard-controller';
import Animated, { FadeIn } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { DatePickerModal } from '~/components/datePicker';
import {
  AccountLogo,
  AccountPickerSheet,
  buildCategoryPickerOptions,
  CategoryEmoji,
  CategoryPickerSheet,
  FatButton,
  Text,
} from '~/components/ui';
import { SINGLE_LINE_TEXT_INPUT_STYLE } from '~/components/ui/textInputStyles';
import { useApp, useTransactions } from '~/context/AppContext';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import type { RootStackParamList } from '~/navigation/rootStack';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { triggerHaptic } from '~/services/haptics';
import { deleteReceiptImage } from '~/services/userAssets';
import {
  dayKeyFromDateLocal,
  formatAmount,
  formatShortDate,
  normalizeMoneyAmount,
} from '~/utils/formatters';

import {
  evaluateExpression,
  formatMoney as formatCalcAmount,
  sanitizeInitialAmount,
} from '../components/editor/calculatorEngine';
import { MiniNumpad } from '../components/editor/MiniNumpad';
import {
  addFee,
  applyPercentToItems,
  buildDraftFromPersisted,
  buildDraftFromSeed,
  buildNameById,
  computeDraft,
  type DraftItem,
  draftItemsSubtotal,
  draftToRepositoryInput,
  draftToSplitInputs,
  formatDraftAmount,
  isSharedEqually,
  ME_PERSON_ID,
  newDraftItem,
  paidConflicts,
  type ReceiptSplitDraft,
  toAmountNumber,
  withoutEmptyFees,
  withPeopleCount,
} from '../components/receiptSplit/receiptSplitDraft';
import { pickDefaultAccountId, pickPaybackAccountId } from '../lib/entryDefaults';
import { consumeReceiptSplitLaunch, type ReceiptSplitLaunch } from '../lib/receiptSplitBridge';
import { friendLetter, splitQuantityLine } from '../lib/receiptSplitMath';
import { recentSplitPersonNames } from '../lib/settleUp';

type Step = 1 | 2 | 3;

/** What an item with no name typed reads as. */
const itemPlaceholder = (item: DraftItem): string =>
  String(
    I18n.t(
      item.isFee
        ? 'transactions.receiptSplit.fee_name_placeholder'
        : 'transactions.receiptSplit.item_name_placeholder',
    ),
  );

const MIN_PEOPLE = 2;
const MAX_PEOPLE = 12;
const DEFAULT_TAX_PERCENT = 0;
const MIN_TAX_PERCENT = -99;
const MAX_TAX_PERCENT = 100;
// Breathing room left between the keyboard and the focused input when the list
// scrolls a low row up (react-native-keyboard-controller's `bottomOffset`).
const KEYBOARD_BOTTOM_OFFSET = 28;
const STEP_SCROLL_STYLE = { flex: 1 } as const;
// Android pads a text field at the sides, which would set the name off its caption.
const ITEM_NAME_STYLE = [SINGLE_LINE_TEXT_INPUT_STYLE, { paddingHorizontal: 0 }];
// px-5 pb-6 with the step's row gap (2 → 8px on items, 3 → 12px on summary).
const ITEMS_CONTENT_STYLE = { paddingHorizontal: 20, paddingBottom: 24, gap: 8 } as const;
const SUMMARY_CONTENT_STYLE = { paddingHorizontal: 20, paddingBottom: 24, gap: 12 } as const;

/**
 * Split by Item — the itemized receipt split editor. Three steps: review the
 * scanned line items (Step 1) and optionally apply a tax/service % that scales
 * the item amounts, choose how many people are splitting and assign each item
 * to its host (Step 2), and confirm the computed per-person totals + expense
 * metadata (Step 3). Launched via the receiptSplitBridge; on save it writes the
 * parent expense, the bridge transaction_splits rows, and the itemized detail.
 * Unnamed people are labeled "Person A", "Person B", … — a custom name is
 * optional.
 */
export function ReceiptSplitScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const themeColors = useThemeColors();
  const { bottom: bottomInset } = useSafeAreaInsets();
  const {
    settings,
    accounts,
    accountGroups,
    categories,
    quickEntryPrefs,
    createTransactionWithSplits,
    updateTransactionReceiptSplit,
    getReceiptSplitForTransaction,
  } = useApp();
  const { transactions } = useTransactions();

  const [launch] = useState<ReceiptSplitLaunch | null>(() => consumeReceiptSplitLaunch());
  const editTransaction = useMemo(
    () =>
      launch?.mode === 'edit'
        ? (transactions.find((tx) => tx.id === launch.transactionId) ?? null)
        : null,
    // The edit target is snapshotted on mount; live churn must not reset the draft.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const [draft, setDraft] = useState<ReceiptSplitDraft>(() => {
    const defaults = {
      currency: settings.currencyCode,
      date: dayKeyFromDateLocal(new Date()),
      // Same account fallback as every other entry flow: the Quick Entry
      // default account when set, else the first account by sort order.
      accountId: pickDefaultAccountId(accounts, quickEntryPrefs.defaultAccountId),
    };
    if (launch?.mode === 'edit') {
      const persisted = getReceiptSplitForTransaction(launch.transactionId);
      if (persisted && editTransaction) {
        return buildDraftFromPersisted(persisted, editTransaction.splits ?? [], {
          date: editTransaction.date,
          categoryId: editTransaction.categoryId,
          accountId: editTransaction.accountId,
        });
      }
      return buildDraftFromSeed(
        editTransaction
          ? {
              items: [],
              merchant: editTransaction.note,
              currency: editTransaction.currency,
              date: editTransaction.date,
              receiptUri: editTransaction.receiptUri ?? null,
              categoryId: editTransaction.categoryId,
              accountId: editTransaction.accountId,
            }
          : undefined,
        defaults,
      );
    }
    return buildDraftFromSeed(launch?.seed, defaults);
  });

  const [step, setStep] = useState<Step>(1);
  const [selectedPersonId, setSelectedPersonId] = useState<string>(ME_PERSON_ID);
  const [numpadItemId, setNumpadItemId] = useState<string | null>(null);
  const [numpadExpression, setNumpadExpression] = useState('');
  const [activeMetaPicker, setActiveMetaPicker] = useState<'account' | 'category' | 'date' | null>(
    null,
  );
  // Tax/service percentage stepper — pending until "Apply" scales the items.
  const [taxPending, setTaxPending] = useState<number>(DEFAULT_TAX_PERCENT);

  const itemsScrollRef = useRef<KeyboardAwareScrollViewRef>(null);
  const savedRef = useRef(false);
  const dirtyRef = useRef(false);
  const scanOwnedReceiptRef = useRef<string | null>(null);
  scanOwnedReceiptRef.current =
    launch?.mode === 'create' && launch.source === 'scan' ? draft.receiptUri : null;

  const isEditMode = launch?.mode === 'edit';
  const priorSplits = useMemo(() => editTransaction?.splits ?? [], [editTransaction]);

  useEffect(() => {
    if (!launch) return;
    void trackEvent(
      isEditMode ? AnalyticsEvents.RECEIPT_SPLIT_REOPENED : AnalyticsEvents.RECEIPT_SPLIT_STARTED,
      {
        entryPoint: launch.entryPoint,
        entryMode: launch.mode === 'create' ? launch.source : 'edit',
      },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!launch) navigation.goBack();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(
    () =>
      navigation.addListener('beforeRemove', (event) => {
        if (savedRef.current || !dirtyRef.current) {
          if (!savedRef.current && launch) {
            if (scanOwnedReceiptRef.current) deleteReceiptImage(scanOwnedReceiptRef.current);
            void trackEvent(AnalyticsEvents.RECEIPT_SPLIT_ABANDONED, { step });
          }
          return;
        }
        event.preventDefault();
        Alert.alert(
          I18n.t('transactions.receiptSplit.discard_title'),
          I18n.t('transactions.receiptSplit.discard_message'),
          [
            { text: I18n.t('transactions.receiptSplit.keep_editing'), style: 'cancel' },
            {
              text: I18n.t('transactions.receiptSplit.discard_confirm'),
              style: 'destructive',
              onPress: () => {
                if (scanOwnedReceiptRef.current) deleteReceiptImage(scanOwnedReceiptRef.current);
                void trackEvent(AnalyticsEvents.RECEIPT_SPLIT_ABANDONED, { step });
                navigation.dispatch(event.data.action);
              },
            },
          ],
        );
      }),
    [navigation, launch, step],
  );

  const updateDraft = useCallback((updater: (prev: ReceiptSplitDraft) => ReceiptSplitDraft) => {
    dirtyRef.current = true;
    setDraft(updater);
  }, []);

  const computation = useMemo(() => computeDraft(draft), [draft]);
  const grandTotal = useMemo(() => draftItemsSubtotal(draft), [draft]);

  const formatDraftMoney = useCallback(
    (value: number) => formatAmount(value, settings, { currencyCode: draft.currency }),
    [settings, draft.currency],
  );

  const labelForLetter = useCallback(
    (letter: string) => I18n.t('transactions.receiptSplit.person_named', { label: letter }),
    [],
  );
  // Person id → display label ("Me", a custom name, or "Person A") and avatar
  // glyph (the friend's own letter for unnamed friends, so "Person A" shows "A",
  // not "P"). One walk keeps the label and initial on the same friend ordering.
  const peopleDisplay = useMemo(() => {
    const meLabel = I18n.t('transactions.editor.split.me_label');
    const map = new Map<string, { label: string; initial: string }>();
    let friendIndex = 0;
    for (const person of draft.people) {
      if (person.isSelf) {
        map.set(person.id, { label: meLabel, initial: (meLabel.slice(0, 1) || 'M').toUpperCase() });
        continue;
      }
      const named = person.name.trim();
      const letter = friendLetter(friendIndex);
      map.set(person.id, {
        label: named || labelForLetter(letter),
        initial: (named ? named.slice(0, 1) : letter).toUpperCase(),
      });
      friendIndex += 1;
    }
    return map;
  }, [draft.people, labelForLetter]);

  const personLabel = useCallback(
    (personId: string) => peopleDisplay.get(personId)?.label ?? '',
    [peopleDisplay],
  );
  const personInitial = useCallback(
    (personId: string) => peopleDisplay.get(personId)?.initial ?? '?',
    [peopleDisplay],
  );

  // numpad plumbing (item amounts only)

  const openNumpad = useCallback(
    (itemId: string) => {
      void triggerHaptic('selection');
      Keyboard.dismiss();
      const current = draft.items.find((item) => item.id === itemId)?.lineTotal ?? '';
      setNumpadExpression(sanitizeInitialAmount(current));
      setNumpadItemId(itemId);
    },
    [draft.items],
  );

  const writeItemAmount = useCallback(
    (itemId: string, raw: string) => {
      updateDraft((prev) => ({
        ...prev,
        items: prev.items.map((item) => (item.id === itemId ? { ...item, lineTotal: raw } : item)),
      }));
    },
    [updateDraft],
  );

  const handleNumpadChange = useCallback(
    (expression: string) => {
      setNumpadExpression(expression);
      if (!numpadItemId) return;
      writeItemAmount(numpadItemId, formatCalcAmount(evaluateExpression(expression)));
    },
    [numpadItemId, writeItemAmount],
  );

  const handleNumpadConfirm = useCallback(() => {
    if (numpadItemId) {
      writeItemAmount(numpadItemId, formatDraftAmount(evaluateExpression(numpadExpression)));
    }
    setNumpadItemId(null);
  }, [numpadItemId, numpadExpression, writeItemAmount]);

  // step 1 actions

  const handleAddItem = useCallback(() => {
    void triggerHaptic('selection');
    updateDraft((prev) => ({ ...prev, items: [...prev.items, newDraftItem()] }));
  }, [updateDraft]);

  const handleAddFee = useCallback(() => {
    void triggerHaptic('selection');
    Keyboard.dismiss();
    // The two a delivery order has; any more are named by the user.
    const used = new Set(draft.items.filter((item) => item.isFee).map((item) => item.name));
    const name = [
      String(I18n.t('transactions.receiptSplit.delivery_fee')),
      String(I18n.t('transactions.receiptSplit.packing_fee')),
    ].find((candidate) => !used.has(candidate));
    const next = addFee(draft, name ?? '');
    updateDraft(() => next);
    setNumpadExpression('');
    setNumpadItemId(next.items[next.items.length - 1]!.id);
    // The pad takes the bottom of the page, where the new fee is.
    setTimeout(() => itemsScrollRef.current?.scrollToEnd({ animated: true }), 80);
  }, [draft, updateDraft]);

  const handleDeleteItem = useCallback(
    (itemId: string) => {
      void triggerHaptic('selection');
      setNumpadItemId((current) => (current === itemId ? null : current));
      updateDraft((prev) => ({ ...prev, items: prev.items.filter((item) => item.id !== itemId) }));
    },
    [updateDraft],
  );

  const handleRenameItem = useCallback(
    (itemId: string, name: string) => {
      updateDraft((prev) => ({
        ...prev,
        items: prev.items.map((item) => (item.id === itemId ? { ...item, name } : item)),
      }));
    },
    [updateDraft],
  );

  const handleSplitSingles = useCallback(
    (item: DraftItem) => {
      const rows = splitQuantityLine({
        quantity: item.quantity,
        lineTotal: toAmountNumber(item.lineTotal),
      });
      if (!rows) return;
      void triggerHaptic('selection');
      updateDraft((prev) => {
        const index = prev.items.findIndex((candidate) => candidate.id === item.id);
        if (index < 0) return prev;
        const replacements = rows.map((row) =>
          newDraftItem({
            name: item.name,
            quantity: 1,
            lineTotal: formatDraftAmount(row.lineTotal),
            shares: item.shares.map((share) => ({ ...share })),
          }),
        );
        const items = [...prev.items];
        items.splice(index, 1, ...replacements);
        return { ...prev, items };
      });
    },
    [updateDraft],
  );

  const canApplyTax = draft.items.some((item) => !item.isFee) && taxPending !== 0;
  const handleApplyTax = useCallback(() => {
    if (!canApplyTax) return;
    void triggerHaptic('selection');
    updateDraft((prev) => ({ ...prev, items: applyPercentToItems(prev.items, taxPending) }));
  }, [canApplyTax, taxPending, updateDraft]);

  // step 2 actions (people count + assignment)

  const friends = useMemo(() => draft.people.filter((person) => !person.isSelf), [draft.people]);

  const handleChangePeopleCount = useCallback(
    (nextCount: number) => {
      const clamped = Math.max(MIN_PEOPLE, Math.min(MAX_PEOPLE, nextCount));
      void triggerHaptic('selection');
      updateDraft((prev) => withPeopleCount(prev, clamped));
      setSelectedPersonId((current) => {
        if (current === ME_PERSON_ID) return current;
        const stillThere = friends.slice(0, clamped - 1).some((person) => person.id === current);
        return stillThere ? current : ME_PERSON_ID;
      });
    },
    [updateDraft, friends],
  );

  const handleRenamePerson = useCallback(
    (personId: string, name: string) => {
      updateDraft((prev) => ({
        ...prev,
        people: prev.people.map((person) =>
          person.id === personId ? { ...person, name } : person,
        ),
      }));
    },
    [updateDraft],
  );

  // The full-history scan is memoized on `transactions` alone so it doesn't
  // re-run on every keystroke (the dependent filter below keys on draft.people).
  const recentNames = useMemo(() => recentSplitPersonNames(transactions), [transactions]);
  const nameSuggestions = useMemo(() => {
    const selected = draft.people.find((person) => person.id === selectedPersonId);
    if (!selected || selected.isSelf) return [];
    const query = selected.name.trim().toLowerCase();
    const used = new Set(
      draft.people
        .filter((person) => person.id !== selectedPersonId)
        .map((person) => person.name.trim().toLowerCase())
        .filter(Boolean),
    );
    return recentNames
      .filter((name) => !used.has(name.trim().toLowerCase()))
      .filter((name) => (query ? name.toLowerCase().includes(query) : true))
      .slice(0, 6);
  }, [draft.people, selectedPersonId, recentNames]);

  const handleToggleItemForSelected = useCallback(
    (itemId: string) => {
      void triggerHaptic('selection');
      updateDraft((prev) => ({
        ...prev,
        items: prev.items.map((item) => {
          if (item.id !== itemId) return item;
          const has = item.shares.some((share) => share.personId === selectedPersonId);
          return {
            ...item,
            shares: has
              ? item.shares.filter((share) => share.personId !== selectedPersonId)
              : [...item.shares, { personId: selectedPersonId, weight: 1 }],
          };
        }),
      }));
    },
    [updateDraft, selectedPersonId],
  );

  const handleAssignRestToMe = useCallback(() => {
    void triggerHaptic('selection');
    updateDraft((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.shares.length === 0
          ? { ...item, shares: [{ personId: ME_PERSON_ID, weight: 1 }] }
          : item,
      ),
    }));
  }, [updateDraft]);

  // step 3 / save

  const nameById = useMemo(
    () => buildNameById(draft.people, labelForLetter),
    [draft.people, labelForLetter],
  );

  const conflicts = useMemo(
    () => (isEditMode ? paidConflicts(computation, priorSplits, nameById) : []),
    [isEditMode, computation, priorSplits, nameById],
  );

  const handleSave = useCallback(() => {
    if (!launch) return;
    if (conflicts.length > 0) {
      Alert.alert(
        I18n.t('transactions.receiptSplit.paid_locked_title'),
        I18n.t('transactions.receiptSplit.paid_locked_message', { names: conflicts.join(', ') }),
      );
      return;
    }
    // Match the regular transaction editor: a category is required. If none is
    // picked, surface the category sheet instead of saving an uncategorized split.
    if (!draft.categoryId) {
      void triggerHaptic('warning');
      setActiveMetaPicker('category');
      return;
    }
    // New payback rows default to the Settle Up "paid to" account, falling back
    // to the first live account — the same effective default the Settle Up settings
    // screen advertises and the split-bill editor uses (never the expense's
    // own account).
    const fallbackPayback = pickPaybackAccountId(accounts, settings.defaultPaybackAccountId);
    const splits = draftToSplitInputs(draft, computation, fallbackPayback, nameById, priorSplits);
    const repositoryDraft = draftToRepositoryInput(
      draft,
      launch.mode === 'create' ? launch.source : 'manual',
      nameById,
    );
    // Match the regular transaction editor: an empty note falls back to the
    // selected category's name rather than saving a blank note.
    const categoryName = categories.find((c) => c.id === draft.categoryId)?.name?.trim() ?? '';
    // Paid-back shares already came off the expense (Mark paid lowers it by
    // what was paid), so an edit keeps them off: the expense is the receipt
    // total less what friends have paid back.
    const paidBack = splits.reduce(
      (sum, split) => (split.paid && !split.isSelf ? sum + split.amount : sum),
      0,
    );
    const parentInput = {
      type: 'expense' as const,
      amount: normalizeMoneyAmount(grandTotal - paidBack),
      currency: draft.currency,
      date: draft.date,
      accountId: draft.accountId,
      categoryId: draft.categoryId,
      note: draft.merchant.trim() || categoryName || null,
      sentiment: 'neutral' as const,
      receiptUri: draft.receiptUri,
    };

    savedRef.current = true;
    void triggerHaptic('success');
    void trackEvent(AnalyticsEvents.RECEIPT_SPLIT_SAVED, {
      itemCount: draft.items.length,
      personCount: computation.perPerson.length,
      sharedItemCount: draft.items.filter((item) => item.shares.length > 1).length,
      feeCount: draft.items.filter((item) => item.isFee).length,
      mode: launch.mode,
    });

    if (launch.mode === 'edit') {
      updateTransactionReceiptSplit(launch.transactionId, parentInput, splits, repositoryDraft);
      navigation.goBack();
      return;
    }
    const transactionId = createTransactionWithSplits(parentInput, splits, repositoryDraft);
    navigation.replace('SettleUpTransaction', { transactionId });
  }, [
    launch,
    conflicts,
    settings.defaultPaybackAccountId,
    accounts,
    categories,
    draft,
    computation,
    grandTotal,
    nameById,
    priorSplits,
    updateTransactionReceiptSplit,
    createTransactionWithSplits,
    navigation,
  ]);

  const hasItems = draft.items.length > 0;
  const friendsWithShares = useMemo(
    () => computation.perPerson.some((person) => !person.isSelf && person.total > 0),
    [computation],
  );
  const canLeaveStep1 = hasItems && grandTotal > 0;
  const canLeaveStep2 = computation.unassignedItemIds.length === 0 && friendsWithShares;

  const categoryOptions = useMemo(
    () => buildCategoryPickerOptions(categories.filter((category) => category.type === 'expense')),
    [categories],
  );
  const selectedCategory = useMemo(
    () => categories.find((category) => category.id === draft.categoryId) ?? null,
    [categories, draft.categoryId],
  );
  const selectedAccount = useMemo(
    () => accounts.find((account) => account.id === draft.accountId) ?? null,
    [accounts, draft.accountId],
  );
  const totalsByPersonId = useMemo(() => {
    const map = new Map<string, number>();
    for (const person of computation.perPerson) map.set(person.personKey, person.total);
    return map;
  }, [computation]);

  if (!launch) return <View className="flex-1 bg-background" />;

  const renderHeader = () => (
    <View className="flex-row items-center px-5 pb-2 pt-3">
      <Pressable
        accessibilityRole="button"
        className="h-9 w-9 items-center justify-center rounded-full bg-secondary"
        onPress={() => {
          if (step > 1) {
            setNumpadItemId(null);
            setStep((current) => (current - 1) as Step);
          } else {
            navigation.goBack();
          }
        }}
      >
        <ChevronLeft size={20} color={themeColors.text} />
      </Pressable>
      <View className="flex-1 items-center">
        <Text variant="headingSm">{I18n.t('transactions.receiptSplit.title')}</Text>
      </View>
      <View className="h-9 w-9" />
    </View>
  );

  const renderStepDots = () => (
    <View className="flex-row gap-1.5 px-5 pb-3">
      {[1, 2, 3].map((dot) => (
        <View
          key={dot}
          className="h-1.5 flex-1 rounded-full"
          style={{
            backgroundColor: dot <= step ? themeColors.primary : themeColors.backgroundSubtle,
          }}
        />
      ))}
    </View>
  );

  const renderTotalHero = (label: string, value: number) => (
    <View className="items-center px-4 pb-2 pt-4">
      <Text variant="caption" tone="muted">
        {label}
      </Text>
      <Text variant="title" className="mt-1 text-center">
        {formatDraftMoney(value)}
      </Text>
      <View className="mt-2 h-[3px] w-8 rounded-full bg-primary/30" />
    </View>
  );

  const renderAddButton = (label: string, onPress: () => void) => (
    <Pressable
      accessibilityRole="button"
      className="flex-1 flex-row items-center justify-center gap-1.5 rounded-2xl border border-dashed border-border px-2 py-3 active:opacity-70"
      onPress={onPress}
    >
      <Plus size={16} color={themeColors.primary} />
      <Text
        variant="bodyStrong"
        tone="primary"
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.75}
        className="shrink"
      >
        {label}
      </Text>
    </Pressable>
  );

  const renderItemRow = (item: DraftItem) => {
    const focused = numpadItemId === item.id;
    const singles = Number.isInteger(item.quantity) && item.quantity >= 2;
    return (
      <View
        key={item.id}
        className={`rounded-2xl border px-4 py-3 ${
          item.lowConfidence
            ? 'border-warning/40 bg-warning/5'
            : focused
              ? 'border-primary/50 bg-secondary/40'
              : item.isFee
                ? 'border-primary/20 bg-primary/5'
                : 'border-border/40 bg-secondary/30'
        }`}
      >
        <View className="flex-row items-center gap-3">
          {item.isFee ? (
            <View className="h-9 w-9 items-center justify-center rounded-full bg-primary/10">
              <UsersRound size={17} color={themeColors.primary} />
            </View>
          ) : null}
          <View className="min-w-0 flex-1">
            <TextInput
              value={item.name}
              onChangeText={(name) => handleRenameItem(item.id, name)}
              placeholder={itemPlaceholder(item)}
              placeholderTextColor={themeColors.mutedForeground}
              className="text-[15px] text-foreground"
              style={ITEM_NAME_STYLE}
              onFocus={() => setNumpadItemId(null)}
            />
            {item.isFee && isSharedEqually(item, draft.people) ? (
              <Text variant="caption" tone="muted">
                {I18n.t('transactions.receiptSplit.split_equally')}
              </Text>
            ) : null}
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => openNumpad(item.id)}
            className={`rounded-xl px-3 py-1.5 ${focused ? 'bg-primary/15' : 'bg-secondary'}`}
          >
            <Text variant="mono" tone={focused ? 'primary' : 'default'}>
              {item.lineTotal || '0.00'}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            className="h-7 w-7 items-center justify-center rounded-full bg-secondary"
            onPress={() => handleDeleteItem(item.id)}
          >
            <X size={14} color={themeColors.mutedForeground} />
          </Pressable>
        </View>
        {item.quantity !== 1 ? (
          <View className="mt-2 flex-row items-center gap-2">
            <Text variant="caption" tone="muted">
              {I18n.t('transactions.receiptSplit.quantity_prefix', {
                count: item.quantity,
              })}
            </Text>
            {singles ? (
              <Pressable
                accessibilityRole="button"
                className="rounded-full bg-secondary px-3 py-1"
                onPress={() => handleSplitSingles(item)}
              >
                <Text variant="caption" tone="secondary">
                  {I18n.t('transactions.receiptSplit.split_singles')}
                </Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}
      </View>
    );
  };

  const renderItemsStep = () => (
    <Animated.View key="step-1" entering={FadeIn.duration(250)} className="flex-1">
      {/* Lift a low item-name field above the keyboard (with a gap) when the list
          is long, so the keyboard never covers the tapped row. Amounts use the
          MiniNumpad, not the system keyboard, so they're unaffected. */}
      <KeyboardAwareScrollView
        ref={itemsScrollRef}
        style={STEP_SCROLL_STYLE}
        contentContainerStyle={ITEMS_CONTENT_STYLE}
        keyboardShouldPersistTaps="handled"
        bottomOffset={KEYBOARD_BOTTOM_OFFSET}
      >
        {renderTotalHero(I18n.t('transactions.receiptSplit.total_label'), grandTotal)}
        {draft.lowConfidence ? (
          <View className="flex-row items-center gap-2 rounded-2xl bg-warning/10 px-4 py-3">
            <AlertTriangle size={16} color={themeColors.error} />
            <Text variant="caption" tone="warning" className="flex-1">
              {I18n.t('transactions.receiptSplit.low_confidence_banner')}
            </Text>
          </View>
        ) : null}
        {draft.items.length === 0 ? (
          <View className="items-center gap-1 py-8">
            <Text variant="subheading">
              {I18n.t('transactions.receiptSplit.items_empty_title')}
            </Text>
            <Text variant="caption" tone="muted" className="text-center">
              {I18n.t('transactions.receiptSplit.items_empty_message')}
            </Text>
          </View>
        ) : null}
        {draft.items.filter((item) => !item.isFee).map(renderItemRow)}
        <View className="mt-1 flex-row gap-2">
          {renderAddButton(I18n.t('transactions.receiptSplit.add_item'), handleAddItem)}
          {renderAddButton(I18n.t('transactions.receiptSplit.add_fee'), handleAddFee)}
        </View>
        {draft.items.filter((item) => item.isFee).map(renderItemRow)}

        {renderTaxCard()}
      </KeyboardAwareScrollView>
    </Animated.View>
  );

  const renderTaxCard = () => (
    <View className="mt-3 overflow-hidden rounded-[20px] border border-border/25 bg-card/60">
      <View className="px-4 pb-1 pt-3">
        <Text variant="caption" tone="muted">
          {taxPending < 0
            ? I18n.t('transactions.editor.split.discount_title')
            : I18n.t('transactions.receiptSplit.tax_service_title')}
        </Text>
      </View>
      <View className="flex-row items-center gap-3 px-4 pb-3 pt-1">
        <Pressable
          onPress={() => {
            void triggerHaptic('selection');
            setTaxPending((p) => Math.max(MIN_TAX_PERCENT, p - 1));
          }}
          disabled={taxPending <= MIN_TAX_PERCENT}
          hitSlop={6}
          className="h-8 w-8 items-center justify-center rounded-full bg-secondary/60"
          style={{ opacity: taxPending <= MIN_TAX_PERCENT ? 0.4 : 1 }}
        >
          <Minus size={14} color={themeColors.text} />
        </Pressable>
        <Text variant="bodyStrong" className="min-w-[60px] text-center">
          {I18n.t('transactions.editor.split.percent_chip', { percent: taxPending })}
        </Text>
        <Pressable
          onPress={() => {
            void triggerHaptic('selection');
            setTaxPending((p) => Math.min(MAX_TAX_PERCENT, p + 1));
          }}
          disabled={taxPending >= MAX_TAX_PERCENT}
          hitSlop={6}
          className="h-8 w-8 items-center justify-center rounded-full bg-secondary/60"
          style={{ opacity: taxPending >= MAX_TAX_PERCENT ? 0.4 : 1 }}
        >
          <Plus size={14} color={themeColors.text} />
        </Pressable>
        <View className="flex-1" />
        <Pressable
          onPress={handleApplyTax}
          disabled={!canApplyTax}
          className={`rounded-full px-3.5 py-1.5 active:opacity-80 ${
            canApplyTax ? 'bg-primary' : 'bg-secondary/60'
          }`}
          style={{ opacity: canApplyTax ? 1 : 0.4 }}
        >
          <Text
            variant="caption"
            className={`font-medium ${
              canApplyTax ? 'text-primary-foreground' : 'text-muted-foreground'
            }`}
          >
            {I18n.t('transactions.editor.split.apply')}
          </Text>
        </Pressable>
      </View>
    </View>
  );

  const renderPeopleChips = () => (
    <View className="flex-row flex-wrap gap-2 px-5">
      {draft.people.map((person) => {
        const selected = person.id === selectedPersonId;
        return (
          <Pressable
            key={person.id}
            accessibilityRole="button"
            className={`flex-row items-center gap-2 rounded-full px-3.5 py-2 ${
              selected ? 'bg-primary' : 'bg-secondary'
            }`}
            onPress={() => {
              void triggerHaptic('selection');
              setSelectedPersonId(person.id);
            }}
          >
            <Text variant="bodyStrong" className={selected ? 'text-primary-foreground' : undefined}>
              {personLabel(person.id)}
            </Text>
            <Text
              variant="caption"
              className={selected ? 'text-primary-foreground/80' : undefined}
              tone={selected ? undefined : 'muted'}
            >
              {formatDraftMoney(totalsByPersonId.get(person.id) ?? 0)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );

  const renderAssignStep = () => {
    const unassignedCount = computation.unassignedItemIds.length;
    const unassignedIds = new Set(computation.unassignedItemIds);
    const selectedPerson = draft.people.find((person) => person.id === selectedPersonId);
    return (
      <Animated.View key="step-2" entering={FadeIn.duration(250)} className="flex-1">
        {/* People count stepper */}
        <View className="mx-5 mb-3 flex-row items-center justify-between rounded-2xl bg-secondary/40 px-4 py-2.5">
          <Text variant="bodyStrong">{I18n.t('transactions.receiptSplit.people_label')}</Text>
          <View className="flex-row items-center gap-3">
            <Pressable
              onPress={() => handleChangePeopleCount(draft.people.length - 1)}
              disabled={draft.people.length <= MIN_PEOPLE}
              hitSlop={6}
              className="h-8 w-8 items-center justify-center rounded-full bg-secondary"
              style={{ opacity: draft.people.length <= MIN_PEOPLE ? 0.4 : 1 }}
            >
              <Minus size={14} color={themeColors.text} />
            </Pressable>
            <Text variant="bodyStrong" className="min-w-[24px] text-center">
              {draft.people.length}
            </Text>
            <Pressable
              onPress={() => handleChangePeopleCount(draft.people.length + 1)}
              disabled={draft.people.length >= MAX_PEOPLE}
              hitSlop={6}
              className="h-8 w-8 items-center justify-center rounded-full bg-secondary"
              style={{ opacity: draft.people.length >= MAX_PEOPLE ? 0.4 : 1 }}
            >
              <Plus size={14} color={themeColors.text} />
            </Pressable>
          </View>
        </View>

        {renderPeopleChips()}

        {/* Optional name for the selected friend — a light inline underline so
            it reads as an in-place edit of the selected chip, not a heavy panel. */}
        {selectedPerson && !selectedPerson.isSelf ? (
          <View className="px-5 pt-3">
            <View className="flex-row items-center gap-2 border-b border-border/40 pb-1.5">
              <View className="h-6 w-6 items-center justify-center rounded-full bg-secondary">
                <Text variant="caption">{personInitial(selectedPerson.id)}</Text>
              </View>
              <TextInput
                value={selectedPerson.name}
                onChangeText={(name) => handleRenamePerson(selectedPerson.id, name)}
                placeholder={I18n.t('transactions.receiptSplit.optional_name')}
                placeholderTextColor={themeColors.mutedForeground}
                className="flex-1 text-[15px] text-foreground"
                style={SINGLE_LINE_TEXT_INPUT_STYLE}
                returnKeyType="done"
              />
              {selectedPerson.name.trim() ? (
                <Pressable
                  accessibilityRole="button"
                  hitSlop={8}
                  onPress={() => {
                    void triggerHaptic('selection');
                    handleRenamePerson(selectedPerson.id, '');
                  }}
                >
                  <X size={16} color={themeColors.mutedForeground} />
                </Pressable>
              ) : null}
            </View>
            {nameSuggestions.length > 0 ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerClassName="gap-2 pt-2"
                keyboardShouldPersistTaps="always"
              >
                {nameSuggestions.map((name) => (
                  <Pressable
                    key={name}
                    accessibilityRole="button"
                    className="rounded-full bg-secondary/60 px-3 py-1.5"
                    onPress={() => {
                      void triggerHaptic('selection');
                      handleRenamePerson(selectedPerson.id, name);
                    }}
                  >
                    <Text variant="caption">{name}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            ) : null}
          </View>
        ) : null}

        <Text variant="caption" tone="muted" className="px-5 pb-2 pt-3">
          {I18n.t('transactions.receiptSplit.assign_hint')}
        </Text>
        <ScrollView className="flex-1" contentContainerClassName="px-5 pb-6 gap-2">
          {draft.items.map((item) => {
            const isUnassigned = unassignedIds.has(item.id);
            const selectedHasShare = item.shares.some(
              (draftShare) => draftShare.personId === selectedPersonId,
            );
            return (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                className={`flex-row items-center gap-3 rounded-2xl border px-4 py-3 ${
                  selectedHasShare
                    ? 'border-primary/60 bg-primary/10'
                    : isUnassigned
                      ? 'border-warning/40 bg-warning/5'
                      : 'border-border/40 bg-secondary/30'
                }`}
                onPress={() => handleToggleItemForSelected(item.id)}
              >
                <View className="flex-1">
                  <Text variant="body" numberOfLines={1}>
                    {item.name || itemPlaceholder(item)}
                  </Text>
                  <Text variant="caption" tone="muted">
                    {formatDraftMoney(toAmountNumber(item.lineTotal))}
                  </Text>
                </View>
                {item.shares.length > 0 ? (
                  <View className="flex-row">
                    {item.shares.slice(0, 4).map((draftShare, index) => (
                      <View
                        key={draftShare.personId}
                        className="h-7 w-7 items-center justify-center rounded-full border border-background bg-secondary"
                        style={index > 0 ? { marginLeft: -8 } : undefined}
                      >
                        <Text variant="caption">{personInitial(draftShare.personId)}</Text>
                      </View>
                    ))}
                  </View>
                ) : (
                  <Text variant="caption" tone="warning">
                    {I18n.t('transactions.receiptSplit.unassigned_label')}
                  </Text>
                )}
              </Pressable>
            );
          })}
        </ScrollView>
        {unassignedCount > 0 ? (
          <View className="flex-row items-center justify-between border-t border-border/30 px-5 py-3">
            <Text variant="caption" tone="warning">
              {I18n.t('transactions.receiptSplit.unassigned_count', { count: unassignedCount })}
            </Text>
            <Pressable
              accessibilityRole="button"
              className="rounded-full bg-secondary px-3 py-1.5"
              onPress={handleAssignRestToMe}
            >
              <Text variant="caption" tone="secondary">
                {I18n.t('transactions.receiptSplit.assign_rest_me')}
              </Text>
            </Pressable>
          </View>
        ) : null}
      </Animated.View>
    );
  };

  const renderSummaryStep = () => {
    const itemNameById = new Map(
      draft.items.map((item) => [item.id, item.name || itemPlaceholder(item)]),
    );
    return (
      <Animated.View key="step-3" entering={FadeIn.duration(250)} className="flex-1">
        {/* Keep the merchant-note field (bottom of the summary) above the
            keyboard with a gap when it's focused. */}
        <KeyboardAwareScrollView
          style={STEP_SCROLL_STYLE}
          contentContainerStyle={SUMMARY_CONTENT_STYLE}
          keyboardShouldPersistTaps="handled"
          bottomOffset={KEYBOARD_BOTTOM_OFFSET}
        >
          {renderTotalHero(I18n.t('transactions.receiptSplit.total_label'), grandTotal)}
          {computation.perPerson.map((person) => (
            <View
              key={person.personKey}
              className="rounded-[22px] border border-border/40 bg-secondary/30 px-4 py-3.5"
            >
              <View className="flex-row items-center justify-between">
                <Text variant="bodyStrong">
                  {person.isSelf
                    ? I18n.t('transactions.receiptSplit.your_share')
                    : personLabel(person.personKey)}
                </Text>
                <Text variant="mono">{formatDraftMoney(person.total)}</Text>
              </View>
              <View className="mt-2 gap-1">
                {person.lines.map((line) => (
                  <View
                    key={`${person.personKey}-${line.itemId}`}
                    className="flex-row items-center justify-between"
                  >
                    <Text variant="caption" tone="muted" className="flex-1 pr-3" numberOfLines={1}>
                      {itemNameById.get(line.itemId)}
                    </Text>
                    <Text variant="caption" tone="muted">
                      {formatDraftMoney(line.amount)}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          ))}

          <View className="mt-1 rounded-[22px] border border-border/40 px-4 py-1">
            <Pressable
              accessibilityRole="button"
              className="flex-row items-center justify-between border-b border-border/30 py-3 active:opacity-60"
              onPress={() => {
                void triggerHaptic('selection');
                setActiveMetaPicker('account');
              }}
            >
              <Text variant="body" tone="muted">
                {I18n.t('transaction_detail.account')}
              </Text>
              <View className="flex-row items-center gap-2">
                {selectedAccount ? (
                  <AccountLogo
                    logoId={selectedAccount.logoId}
                    type={selectedAccount.type}
                    goalEmoji={selectedAccount.goalEmoji}
                    size={20}
                  />
                ) : null}
                <Text variant="body">
                  {selectedAccount?.name ?? I18n.t('ui.select.placeholder')}
                </Text>
                <ChevronRight size={16} color={themeColors.mutedForeground} />
              </View>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              className="flex-row items-center justify-between border-b border-border/30 py-3 active:opacity-60"
              onPress={() => {
                void triggerHaptic('selection');
                setActiveMetaPicker('category');
              }}
            >
              <Text variant="body" tone="muted">
                {I18n.t('transaction_detail.category')}
              </Text>
              <View className="flex-row items-center gap-1.5">
                {selectedCategory ? <CategoryEmoji icon={selectedCategory.icon} size={16} /> : null}
                <Text variant="body">
                  {selectedCategory?.name ?? I18n.t('ui.select.placeholder')}
                </Text>
                <ChevronRight size={16} color={themeColors.mutedForeground} />
              </View>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              className="flex-row items-center justify-between border-b border-border/30 py-3 active:opacity-60"
              onPress={() => {
                void triggerHaptic('selection');
                setActiveMetaPicker('date');
              }}
            >
              <Text variant="body" tone="muted">
                {I18n.t('transactions.receiptSplit.date_label')}
              </Text>
              <View className="flex-row items-center gap-2">
                <Text variant="body">{formatShortDate(draft.date)}</Text>
                <ChevronRight size={16} color={themeColors.mutedForeground} />
              </View>
            </Pressable>
            <View className="flex-row items-center justify-between py-3">
              <Text variant="body" tone="muted">
                {I18n.t('transaction_detail.note')}
              </Text>
              <TextInput
                value={draft.merchant}
                onChangeText={(merchant) => updateDraft((prev) => ({ ...prev, merchant }))}
                placeholder={I18n.t('transactions.receiptSplit.merchant_placeholder')}
                placeholderTextColor={themeColors.mutedForeground}
                className="flex-1 pl-6 text-right text-[15px] text-foreground"
                style={SINGLE_LINE_TEXT_INPUT_STYLE}
              />
            </View>
          </View>
        </KeyboardAwareScrollView>
      </Animated.View>
    );
  };

  const renderFooter = () => {
    if (numpadItemId) return null;
    if (step === 1) {
      return (
        <View className="px-5" style={{ paddingBottom: Math.max(bottomInset, 12) }}>
          <FatButton
            label={I18n.t('common.next')}
            disabled={!canLeaveStep1}
            color={themeColors.primary}
            onPress={() => {
              void triggerHaptic('selection');
              setDraft(withoutEmptyFees);
              setStep(2);
            }}
          />
        </View>
      );
    }
    if (step === 2) {
      return (
        <View className="px-5" style={{ paddingBottom: Math.max(bottomInset, 12) }}>
          <FatButton
            label={I18n.t('common.next')}
            disabled={!canLeaveStep2}
            color={themeColors.primary}
            onPress={() => {
              void triggerHaptic('selection');
              setStep(3);
            }}
          />
        </View>
      );
    }
    return (
      <View className="px-5" style={{ paddingBottom: Math.max(bottomInset, 12) }}>
        <FatButton
          label={I18n.t('transactions.receiptSplit.save_action')}
          color={themeColors.primary}
          onPress={handleSave}
        />
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      {renderHeader()}
      {renderStepDots()}
      {step === 1 ? renderItemsStep() : step === 2 ? renderAssignStep() : renderSummaryStep()}
      {renderFooter()}
      {numpadItemId ? (
        <MiniNumpad
          key={numpadItemId}
          initialExpression={numpadExpression}
          onValueChange={handleNumpadChange}
          onConfirm={handleNumpadConfirm}
        />
      ) : null}

      <AccountPickerSheet
        visible={activeMetaPicker === 'account'}
        onClose={() => setActiveMetaPicker(null)}
        accounts={accounts}
        accountGroups={accountGroups}
        selectedAccountId={draft.accountId}
        onSelect={(accountId) => {
          void triggerHaptic('selection');
          updateDraft((prev) => ({ ...prev, accountId }));
          setActiveMetaPicker(null);
        }}
      />

      <CategoryPickerSheet
        visible={activeMetaPicker === 'category'}
        onClose={() => setActiveMetaPicker(null)}
        parents={categoryOptions.parents}
        childByParent={categoryOptions.childByParent}
        allowParentSelection
        selectedCategoryId={draft.categoryId}
        onSelect={(categoryId) => {
          void triggerHaptic('selection');
          updateDraft((prev) => ({ ...prev, categoryId }));
          setActiveMetaPicker(null);
        }}
      />

      <DatePickerModal
        visible={activeMetaPicker === 'date'}
        value={draft.date}
        onSelect={(date) => {
          void triggerHaptic('selection');
          updateDraft((prev) => ({ ...prev, date }));
          setActiveMetaPicker(null);
        }}
        onClose={() => setActiveMetaPicker(null)}
      />
    </SafeAreaView>
  );
}
