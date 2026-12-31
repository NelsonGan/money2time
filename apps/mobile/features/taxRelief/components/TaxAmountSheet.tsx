import { ChevronRight, Link2, Trash2 } from 'lucide-react-native';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Keyboard,
  type LayoutChangeEvent,
  Pressable,
  ScrollView,
  TextInput,
  type TextInputInstance,
  View,
} from 'react-native';
import { useKeyboardState, useReanimatedKeyboardAnimation } from 'react-native-keyboard-controller';
import Animated, { interpolate, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import { CategoryEmoji, Text } from '~/components/ui';
import { BottomSheetModal } from '~/components/ui/bottom-sheet-modal';
import { ReceiptThumbnailStrip } from '~/components/ui/ReceiptThumbnailStrip';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { useApp } from '~/context/AppContext';
import { ReceiptViewerModal } from '~/features/transactions/components/editor';
import {
  evaluateExpression,
  sanitizeInitialAmount,
} from '~/features/transactions/components/editor/calculatorEngine';
import { MiniNumpad } from '~/features/transactions/components/editor/MiniNumpad';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { triggerHaptic } from '~/services/haptics';
import type { ReceiptSource } from '~/services/receiptPicker';
import { deleteReceiptImage, getReceiptUri, saveReceiptImage } from '~/services/userAssets';
import type { TransactionWithRelations } from '~/types';
import { currencySymbolForCode } from '~/utils/currency';
import { allReceipts, splitReceipts } from '~/utils/receiptList';

import { useReceiptPrompt } from '../hooks/useSnapReceipt';
import { entryClaimLabel } from '../lib/claimMath';
import { formatTaxDate, formatTaxMoney } from '../lib/format';
import { TaxEntryChooser } from './TaxEntryChooser';

/** What an amount is: what the sheet opens with, and what it saves. */
export interface TaxAmountDraft {
  amount: number | null;
  label: string | null;
  /** The amount's own receipts, in order (a tagged entry's stay on the entry). */
  receiptUris: string[];
  /** The one entry tagged to it, if any. */
  transactionId: string | null;
}

interface TaxAmountSheetProps {
  visible: boolean;
  currency: string;
  /** Asks for receipts too: a line that needs them. */
  withReceipt?: boolean;
  descriptionPlaceholder?: string;
  /** The amount being edited; null for a new one. */
  initial?: TaxAmountDraft | null;
  /** The entries that can be tagged (the line's, in its year, not tagged elsewhere), newest first. */
  entries: readonly TransactionWithRelations[];
  /** An entry's value in the profile's currency, to fill an empty amount in once. */
  entryValue: (transactionId: string) => number | null | undefined;
  /**
   * What the amount typed so far would take off the tax, shown under it as it
   * is typed. Absent when there is no estimate to show (no income entered, no
   * Pro, or a line that adds income).
   */
  taxSaving?: ((amount: number) => number) | null;
  onClose: () => void;
  /** The caller deletes the receipt files the amount no longer keeps. */
  onSave: (draft: TaxAmountDraft & { amount: number; label: string }) => void;
  /** Removes the amount being edited (after the user confirms). */
  onRemove?: () => void;
  /**
   * The paywall is opening (a free limit): the sheet steps aside with what is
   * typed so far, for the caller to open again with it (`initial`, and
   * `initialPicked` for the receipts picked and not saved yet). Without it the
   * sheet just closes.
   */
  onPark?: (draft: TaxAmountDraft, picked: string[], tickedIds?: string[]) => void;
  /** Receipts in `initial` picked in an earlier open and not saved yet. */
  initialPicked?: string[];
  /** Whether `count` more entries (one by default) may be tagged (the free claim limit); false opens the paywall. */
  canTag?: (count?: number) => boolean;
  /** Makes an amount of each of several entries at once. Only for a new amount. */
  onAddEntries?: (entryIds: string[]) => void;
  /** Entries ticked before the sheet stepped aside: it opens on them again. */
  initialTickedIds?: string[];
}

/** Which receipt the viewer shows: one of the amount's own, or one on its tagged entry. */
type OpenReceipt = { kind: 'own'; index: number } | { kind: 'entry'; index: number } | null;

/**
 * An amount claimed on a tax line: what it is, the amount (on the app's
 * calculator pad, with the tax it saves as it is typed), its receipts (photos
 * and PDFs, several at once) and, optionally, the one entry it came from.
 * Every claim is one of these; tagging an entry fills an empty amount and
 * description in once, and the amount then stays as typed.
 */
export function TaxAmountSheet({
  visible,
  currency,
  withReceipt = false,
  descriptionPlaceholder,
  initial,
  entries,
  entryValue,
  taxSaving,
  onClose,
  onSave,
  onRemove,
  onPark,
  initialPicked,
  canTag,
  onAddEntries,
  initialTickedIds,
}: TaxAmountSheetProps) {
  const themeColors = useThemeColors();
  const { updateTransaction } = useApp();
  const askForReceipt = useReceiptPrompt();
  const [expression, setExpression] = useState('');
  // Remounts the pad on each open, seeded with that open's amount (and when
  // a tagged entry fills an empty one in).
  const [pad, setPad] = useState({ key: 0, seed: '' });
  const [label, setLabel] = useState('');
  const [receipts, setReceipts] = useState<string[]>([]);
  const [transactionId, setTransactionId] = useState<string | null>(null);
  const [chooserOpen, setChooserOpen] = useState(false);
  const [openReceipt, setOpenReceipt] = useState<OpenReceipt>(null);
  // Receipts picked in this sheet and not yet saved with a claim: dropped on close.
  const pickedRef = useRef<string[]>([]);
  // Receipts added with Add (not a replace or a crop of one), and where the
  // last came from: what the analytics event sent on save counts.
  const addedRef = useRef<Set<string>>(new Set());
  const sourceRef = useRef<ReceiptSource>('camera');
  const labelInputRef = useRef<TextInputInstance>(null);

  // The pad steps aside while an on-screen keyboard shows. Android's Back
  // hides it without a blur, and a hardware keyboard never shows it: either
  // way the pad (and its Save key) stays. The chooser's search has a keyboard
  // too, so the chooser puts it away when it closes (closeChooser).
  const keyboardVisible = useKeyboardState((state) => state.isVisible);
  const padHidden = keyboardVisible;

  // The pad and the keyboard take turns in one slot at the bottom, which
  // grows or shrinks between their heights frame by frame with the keyboard.
  // Hiding the pad at once while the keyboard slid in or out left the sheet
  // jumping: it dropped by the pad's height and rose again with the keyboard,
  // and on the way back stood a pad plus a keyboard tall for a moment.
  const keyboard = useReanimatedKeyboardAnimation();
  const padHeight = useSharedValue(0);
  const onPadLayout = (event: LayoutChangeEvent) => padHeight.set(event.nativeEvent.layout.height);
  const slotStyle = useAnimatedStyle(() => {
    const measured = padHeight.get();
    // Its own height until the pad is measured (the sheet's first layout).
    if (measured === 0) return {};
    const progress = keyboard.progress.get();
    const keyboardSpace = Math.max(0, -keyboard.height.get()) + 16 * progress;
    return { height: measured * (1 - progress) + keyboardSpace };
  });
  const padStyle = useAnimatedStyle(() => ({
    opacity: interpolate(keyboard.progress.get(), [0, 0.5], [1, 0], 'clamp'),
  }));

  // No avoidKeyboard on the sheet (the slot makes room), so it puts the
  // keyboard away itself on close.
  const wasVisible = useRef(visible);
  useEffect(() => {
    if (wasVisible.current && !visible) Keyboard.dismiss();
    wasVisible.current = visible;
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    const seed = initial?.amount != null ? String(initial.amount) : '';
    setExpression(sanitizeInitialAmount(seed));
    setPad((current) => ({ key: current.key + 1, seed }));
    setLabel(initial?.label ?? '');
    setReceipts(initial?.receiptUris ?? []);
    setTransactionId(initial?.transactionId ?? null);
    setChooserOpen(!!initialTickedIds?.length);
    setOpenReceipt(null);
    pickedRef.current = (initialPicked ?? []).filter((path) =>
      (initial?.receiptUris ?? []).includes(path),
    );
    addedRef.current = new Set(pickedRef.current);
    // Each open starts from what it was opened with, not from later renders.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const entry = useMemo(
    () =>
      transactionId ? (entries.find((candidate) => candidate.id === transactionId) ?? null) : null,
    [entries, transactionId],
  );
  const entryReceipts = entry ? allReceipts(entry.receiptUri, entry.extraReceiptUris) : [];

  const parsed = Math.max(0, evaluateExpression(expression));
  // Not rerun for each letter of the description.
  const saving = useMemo(
    () => (taxSaving && parsed > 0 ? taxSaving(parsed) : null),
    [taxSaving, parsed],
  );
  // Shown in whole units: a saving under half of one reads as none.
  const savingText =
    saving == null
      ? null
      : Math.round(saving) > 0
        ? I18n.t('tax_relief.line.saves_live', {
            amount: formatTaxMoney(saving, currency, true),
          })
        : I18n.t('tax_relief.line.saves_none');
  const symbol = currencySymbolForCode(currency);
  const amountText = `${symbol}${expression || '0'}`;

  const dropPicked = (keep: readonly string[]) => {
    for (const path of pickedRef.current) if (!keep.includes(path)) deleteReceiptImage(path);
    pickedRef.current = [];
  };

  const close = () => {
    dropPicked([]);
    onClose();
  };

  // Its search keyboard would otherwise stay up over the sheet, with the pad
  // stepped aside for it.
  const closeChooser = () => {
    Keyboard.dismiss();
    setChooserOpen(false);
  };

  // Android's Back, and a tap on the dim: what is on top closes first.
  const handleSheetClose = () => {
    if (openReceipt) {
      setOpenReceipt(null);
      return;
    }
    if (chooserOpen) {
      closeChooser();
      return;
    }
    close();
  };

  /** Steps aside for the paywall, keeping what is typed (see `onPark`). */
  const park = (tickedIds?: string[]) => {
    if (!onPark) {
      close();
      return;
    }
    const picked = pickedRef.current;
    pickedRef.current = [];
    const amount = Math.max(0, evaluateExpression(expression));
    onPark(
      {
        amount: amount > 0 ? Math.round(amount * 100) / 100 : null,
        label: label.trim() || null,
        receiptUris: receipts,
        transactionId,
      },
      picked,
      tickedIds,
    );
  };

  const openChooser = () => {
    Keyboard.dismiss();
    // Changing a tag keeps the count; a first one adds to it.
    if (!transactionId && canTag && !canTag()) {
      park();
      return;
    }
    void triggerHaptic('selection');
    setChooserOpen(true);
  };

  const save = (typed: string = expression) => {
    const value = Math.max(0, evaluateExpression(typed));
    if (!(value > 0 && !!label.trim())) {
      void triggerHaptic('warning');
      // The pad has no disabled state: point at the missing description.
      if (value > 0 && !label.trim()) labelInputRef.current?.focus();
      return;
    }
    void triggerHaptic('success');
    const kept = withReceipt ? receipts : (initial?.receiptUris ?? []);
    dropPicked(kept);
    // Counted once kept with the claim, not when picked: closing the sheet
    // drops a pick.
    const added = kept.filter((path) => addedRef.current.has(path)).length;
    if (added > 0) {
      void trackEvent(AnalyticsEvents.TAX_RECEIPT_SNAPPED, {
        source: sourceRef.current,
        target: 'amount',
        count: added,
      });
    }
    onSave({
      amount: Math.round(value * 100) / 100,
      label: label.trim(),
      receiptUris: kept,
      transactionId,
    });
  };

  const pickReceipts = () =>
    askForReceipt({
      title: I18n.t('transactions.editor.receipt.label'),
      // Picks not saved yet count toward the free limit too.
      pending: pickedRef.current.length,
      onSaved: (paths, source) => {
        pickedRef.current.push(...paths);
        for (const path of paths) addedRef.current.add(path);
        sourceRef.current = source;
        setReceipts((current) => [...current, ...paths]);
      },
      onBlocked: () => park(),
    });

  /** Swaps one of the amount's own receipts (a pick not saved is deleted now; a kept one on save). */
  const replaceOwn = (index: number, next: string | null) => {
    const previous = receipts[index];
    if (!previous) return;
    if (next) pickedRef.current.push(next);
    if (pickedRef.current.includes(previous)) {
      deleteReceiptImage(previous);
      pickedRef.current = pickedRef.current.filter((path) => path !== previous);
    }
    setReceipts((current) =>
      next
        ? current.map((path, at) => (at === index ? next : path))
        : current.filter((_, at) => at !== index),
    );
  };

  /** Changes the tagged entry's own receipts, on the entry, right away. */
  const replaceOnEntry = (index: number, next: string | null) => {
    if (!entry) return;
    const previous = entryReceipts[index];
    if (!previous) return;
    const list = next
      ? entryReceipts.map((path, at) => (at === index ? next : path))
      : entryReceipts.filter((_, at) => at !== index);
    updateTransaction(entry.id, splitReceipts(list));
    deleteReceiptImage(previous);
  };

  const shownReceipts = [
    ...entryReceipts.map((path) => ({
      path,
      linked: true,
      hint: I18n.t('tax_relief.line.linked_receipt_hint'),
    })),
    ...receipts
      .filter((path) => !entryReceipts.includes(path))
      .map((path) => ({ path, linked: false })),
  ];
  const openPath =
    openReceipt?.kind === 'own'
      ? receipts[openReceipt.index]
      : openReceipt?.kind === 'entry'
        ? entryReceipts[openReceipt.index]
        : undefined;

  const tagEntry = (picked: TransactionWithRelations) => {
    closeChooser();
    setTransactionId(picked.id);
    // Filled in once from the entry; the amount then stays as typed.
    if (!label.trim()) setLabel(entryClaimLabel(picked) ?? '');
    if (parsed <= 0) {
      const value = entryValue(picked.id);
      if (value != null && value > 0) {
        const seed = String(value);
        setExpression(sanitizeInitialAmount(seed));
        setPad((current) => ({ key: current.key + 1, seed }));
      }
    }
  };

  const confirmRemove = () => {
    if (!onRemove) return;
    void triggerHaptic('warning');
    Alert.alert(I18n.t('tax_relief.line.remove_title'), I18n.t('tax_relief.line.remove_message'), [
      { text: I18n.t('common.cancel'), style: 'cancel' },
      {
        text: I18n.t('tax_relief.line.remove'),
        style: 'destructive',
        onPress: () => {
          dropPicked([]);
          onRemove();
        },
      },
    ]);
  };

  // What is typed is about one entry, so several can only be ticked before.
  const canTagMany =
    !!onAddEntries && !transactionId && !label.trim() && parsed <= 0 && receipts.length === 0;
  const addEntries = (entryIds: string[]) => {
    if (canTag && !canTag(entryIds.length)) {
      park(entryIds);
      return;
    }
    Keyboard.dismiss();
    void triggerHaptic('success');
    onAddEntries?.(entryIds);
  };

  const showTagSection = entries.length > 0 || !!transactionId;

  return (
    <BottomSheetModal
      visible={visible}
      onClose={handleSheetClose}
      maxHeight="92%"
      overlay={
        <>
          <TaxEntryChooser
            visible={chooserOpen}
            entries={entries}
            selectedId={transactionId}
            onSelect={tagEntry}
            many={
              canTagMany
                ? {
                    initialIds: initialTickedIds ?? [],
                    valueOf: entryValue,
                    currency,
                    onAdd: addEntries,
                  }
                : undefined
            }
            onClear={() => {
              closeChooser();
              setTransactionId(null);
            }}
            onClose={closeChooser}
          />
          <ReceiptViewerModal
            inline
            visible={!!openPath}
            fileUri={getReceiptUri(openPath)}
            onClose={() => setOpenReceipt(null)}
            onReplace={() => {
              const target = openReceipt;
              if (!target) return;
              askForReceipt({
                title: I18n.t('transactions.editor.receipt.label'),
                replacing: true,
                onSaved: ([path]) => {
                  if (!path) return;
                  setOpenReceipt(null);
                  if (target.kind === 'own') {
                    replaceOwn(target.index, path);
                  } else {
                    replaceOnEntry(target.index, path);
                  }
                },
              });
            }}
            onCrop={(croppedFileUri) => {
              const target = openReceipt;
              if (!target) return;
              const path = saveReceiptImage(croppedFileUri);
              if (target.kind === 'own') replaceOwn(target.index, path);
              else replaceOnEntry(target.index, path);
            }}
            onRemove={() => {
              const target = openReceipt;
              if (!target) return;
              void triggerHaptic('warning');
              Alert.alert(
                I18n.t('transactions.editor.receipt.remove_title'),
                target.kind === 'entry'
                  ? I18n.t('tax_relief.line.remove_entry_receipt')
                  : undefined,
                [
                  { text: I18n.t('common.cancel'), style: 'cancel' },
                  {
                    text: I18n.t('transactions.editor.receipt.remove'),
                    style: 'destructive',
                    onPress: () => {
                      setOpenReceipt(null);
                      if (target.kind === 'own') replaceOwn(target.index, null);
                      else replaceOnEntry(target.index, null);
                    },
                  },
                ],
              );
            }}
          />
        </>
      }
    >
      <View className="items-center pt-2.5">
        <View className="h-1 w-10 rounded-full bg-border/60" />
      </View>
      <ScrollView
        bounces={false}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="gap-4 px-6 pt-4">
          <View className="flex-row items-center gap-3">
            <Text variant="heading" className="flex-1">
              {I18n.t('tax_relief.line.amount_title')}
            </Text>
            {onRemove ? (
              <Pressable
                onPress={confirmRemove}
                accessibilityRole="button"
                accessibilityLabel={I18n.t('tax_relief.line.remove')}
                hitSlop={8}
                testID="tax-amount-remove"
                className="h-9 w-9 items-center justify-center rounded-full bg-secondary/50 active:opacity-70"
              >
                <Trash2 size={17} color={themeColors.textMuted} />
              </Pressable>
            ) : null}
          </View>
          <View className="gap-1.5">
            <Text variant="caption" tone="muted">
              {I18n.t('tax_relief.line.description_label')}
            </Text>
            <TextInput
              ref={labelInputRef}
              value={label}
              onChangeText={setLabel}
              placeholder={
                descriptionPlaceholder ?? I18n.t('tax_relief.line.description_placeholder')
              }
              placeholderTextColor={themeColors.textMuted}
              maxLength={80}
              returnKeyType="next"
              submitBehavior="blurAndSubmit"
              className="rounded-2xl border border-border/40 bg-card px-4 py-3 text-[16px]"
              style={{ color: themeColors.text }}
              accessibilityLabel={I18n.t('tax_relief.line.description_label')}
            />
          </View>
          <Pressable
            onPress={Keyboard.dismiss}
            accessible
            accessibilityLabel={I18n.t('tax_relief.line.amount_label', { currency })}
            // The label replaces the children's text: the saving goes here too.
            accessibilityValue={{ text: savingText ? `${amountText}, ${savingText}` : amountText }}
            testID="tax-amount-value"
            className="items-center gap-1.5 rounded-3xl border border-primary/20 bg-primary/5 px-4 py-4"
          >
            <Text variant="caption" tone="muted">
              {I18n.t('tax_relief.line.amount_label', { currency })}
            </Text>
            <Text
              variant="display"
              numberOfLines={1}
              adjustsFontSizeToFit
              tone={expression ? undefined : 'muted'}
              className="text-center"
              {...REPLAY_PRIVATE}
            >
              {amountText}
            </Text>
            {saving != null ? (
              <View
                testID="tax-amount-saving"
                className={`min-h-6 justify-center rounded-full px-3 py-0.5 ${Math.round(saving) > 0 ? 'bg-success/10' : ''}`}
              >
                <Text
                  variant="caption"
                  tone={Math.round(saving) > 0 ? 'success' : 'muted'}
                  className="font-semibold"
                >
                  {savingText}
                </Text>
              </View>
            ) : null}
          </Pressable>
          {withReceipt ? (
            <View className="gap-2">
              <Text variant="caption" tone="muted">
                {I18n.t('tax_relief.line.receipts_label')}
              </Text>
              <ReceiptThumbnailStrip
                receipts={shownReceipts}
                testID="tax-amount-receipts"
                onPressReceipt={(index) => {
                  const receipt = shownReceipts[index];
                  if (!receipt) return;
                  setOpenReceipt(
                    receipt.linked
                      ? { kind: 'entry', index: entryReceipts.indexOf(receipt.path) }
                      : { kind: 'own', index: receipts.indexOf(receipt.path) },
                  );
                }}
                onAdd={pickReceipts}
              />
            </View>
          ) : null}
          {showTagSection ? (
            <View className="gap-2">
              <Text variant="caption" tone="muted">
                {I18n.t('tax_relief.line.transaction_label')}
              </Text>
              {entry ? (
                <Pressable
                  onPress={openChooser}
                  accessibilityRole="button"
                  accessibilityHint={I18n.t('tax_relief.line.change_tag')}
                  testID="tax-amount-tag"
                  className="flex-row items-center gap-3 rounded-2xl border border-border/40 bg-card px-3 py-2.5 active:opacity-70"
                >
                  <View className="h-10 w-10 items-center justify-center rounded-2xl bg-secondary/50">
                    <CategoryEmoji icon={entry.categoryIcon ?? 'document'} size={26} />
                  </View>
                  <View className="flex-1 gap-0.5">
                    <Text variant="body" numberOfLines={1}>
                      {entryClaimLabel(entry) ?? ''}
                    </Text>
                    <Text variant="caption" tone="muted" numberOfLines={1} {...REPLAY_PRIVATE}>
                      {`${formatTaxDate(entry.date)} · ${formatTaxMoney(Math.abs(entry.amount), entry.currency)}`}
                    </Text>
                  </View>
                  <Text variant="caption" tone="primary" className="font-semibold">
                    {I18n.t('tax_relief.line.change_tag')}
                  </Text>
                </Pressable>
              ) : (
                <Pressable
                  onPress={openChooser}
                  accessibilityRole="button"
                  testID="tax-amount-tag"
                  className="flex-row items-center gap-2 rounded-2xl border border-dashed border-border/60 bg-card px-4 py-3 active:opacity-70"
                >
                  <Link2 size={18} color={themeColors.primary} />
                  <Text variant="bodyStrong" tone="primary" className="flex-1">
                    {I18n.t(
                      canTagMany ? 'tax_relief.line.tag_many_title' : 'tax_relief.line.tag_title',
                    )}
                  </Text>
                  <ChevronRight size={16} color={themeColors.textMuted} />
                </Pressable>
              )}
            </View>
          ) : null}
        </View>
      </ScrollView>
      {/* Kept mounted while the description has the keyboard, so what was
          typed on it stays. The pad brings its own bottom inset. */}
      <Animated.View style={slotStyle} className="overflow-hidden">
        <Animated.View
          onLayout={onPadLayout}
          style={padStyle}
          className="pt-4"
          pointerEvents={padHidden ? 'none' : 'auto'}
          accessibilityElementsHidden={padHidden}
          importantForAccessibility={padHidden ? 'no-hide-descendants' : 'auto'}
        >
          <MiniNumpad
            key={pad.key}
            initialExpression={pad.seed}
            onValueChange={setExpression}
            onConfirm={save}
            confirmLabel={I18n.t('common.save')}
          />
        </Animated.View>
      </Animated.View>
    </BottomSheetModal>
  );
}
