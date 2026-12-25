import { Image } from 'expo-image';
import { Camera, ChevronRight, ImageIcon, Trash2, X } from 'lucide-react-native';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DatePickerModal } from '~/components/datePicker';
import {
  AccountPickerSheet,
  CurrencyPickerSheet,
  fieldErrorClassName,
  FormFieldError,
  FormScrollView,
  FormSwitchRow,
  Input,
  SettingsActionBar,
  SettingsHeader,
  Text,
  useFormValidation,
} from '~/components/ui';
import { CategoryIconField } from '~/components/ui/CategoryIconField';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { useApp, useTransactions } from '~/context/AppContext';
import { findGoalAutoSaveRule, type GoalAutoSaveCadence } from '~/features/goals/lib/goalMath';
import type { CategoryIconPickerSession } from '~/features/settings/lib/categoryIconPickerBridge';
import { useProGate } from '~/hooks/useProGate';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { triggerHaptic } from '~/services/haptics';
import { pickLibraryImage } from '~/services/libraryImagePicker';
import { deleteGoalCover, getGoalCoverUri, saveGoalCover } from '~/services/userAssets';
import { cn } from '~/utils';
import { suggestCategoryIcon } from '~/utils/categoryIconMatcher';
import { convert, currencySymbolForCode } from '~/utils/currency';
import { dayKeyFromDateLocal, formatAmount, formatShortDate } from '~/utils/formatters';
import { storedDateNow } from '~/utils/transactionDate';
import { type Filled, filledMoney, parseTypedAmount } from '~/utils/typedAmount';

interface GoalEditorScreenProps {
  accountId?: string;
  onClose: () => void;
  onOpenIconPicker: (session: CategoryIconPickerSession) => void;
}

const SCROLL_CONTENT = { padding: 20, paddingBottom: 40 } as const;

/** A friendly default deadline for a brand-new goal: three months out, so
 *  toggling the target date on lands on a valid future date instead of today
 *  (which would immediately fail the "must be in the future" check). */
function defaultTargetDate(): string {
  const now = new Date();
  return dayKeyFromDateLocal(new Date(now.getFullYear(), now.getMonth() + 3, now.getDate()));
}

/**
 * When a new or re-timed auto-save first runs. A monthly one starts a month
 * from today, shortened to that month's length (an unclamped Jan 31 would roll
 * to Mar 3 and skip February), and is anchored on today's day of the month so
 * it returns to the 31st after a shorter month.
 */
function autoSaveSchedule(cadence: GoalAutoSaveCadence): {
  nextRunDate: string;
  anchorDay?: number;
} {
  const now = new Date();
  if (cadence === 'weekly') {
    return {
      nextRunDate: dayKeyFromDateLocal(
        new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7),
      ),
    };
  }
  const next = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const lastDay = new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate();
  next.setDate(Math.min(now.getDate(), lastDay));
  return { nextRunDate: dayKeyFromDateLocal(next), anchorDay: now.getDate() };
}

export function GoalEditorScreen({ accountId, onClose, onOpenIconPicker }: GoalEditorScreenProps) {
  const {
    accounts,
    settings,
    fxCurrencies,
    rateTable,
    accountGroups,
    createAccount,
    updateAccount,
    changeAccountCurrency,
    deleteAccount,
    recurringRules,
    createRecurringRule,
    updateRecurringRule,
    deleteRecurringRule,
    createTransaction,
    currentMonthWage,
  } = useApp();
  const { accountBalances } = useTransactions();
  const { checkLimit } = useProGate();
  const themeColors = useThemeColors();

  const existing = useMemo(
    () => accounts.find((a) => a.id === accountId && a.type === 'goal') ?? null,
    [accountId, accounts],
  );
  const isEditing = existing != null;

  const [name, setName] = useState(existing?.name ?? '');
  const [emoji, setEmoji] = useState<string>(existing?.goalEmoji ?? '');
  const [coverPath, setCoverPath] = useState<string | null>(existing?.goalCoverUri ?? null);
  const [emojiManuallyPicked, setEmojiManuallyPicked] = useState(isEditing);
  const [target, setTarget] = useState(
    () => filledMoney(existing?.goalTargetAmount, existing?.currency ?? '')?.text ?? '',
  );
  const [currency, setCurrency] = useState(existing?.currency ?? settings.currencyCode);
  const [hasTargetDate, setHasTargetDate] = useState(existing?.goalTargetDate != null);
  const [targetDate, setTargetDate] = useState(existing?.goalTargetDate ?? defaultTargetDate());
  const [startingAmount, setStartingAmount] = useState('');
  // Edit mode: correcting the saved amount, recorded as a transaction on save
  // (the account editor's current-balance pattern).
  const [filledBalance] = useState(() =>
    existing
      ? filledMoney(
          accountBalances.find((b) => b.accountId === existing.id)?.balance ??
            existing.startingBalance,
          existing.currency,
        )
      : null,
  );
  const [balanceInput, setBalanceInput] = useState(filledBalance?.text ?? '');
  const [includeInTotals, setIncludeInTotals] = useState(existing?.includeInTotals ?? true);
  // Edit mode: the auto-save rule the goal already has, read once so a refresh
  // mid-edit cannot swap the rule the form was seeded from. A rule the inline
  // form cannot represent is left alone and pointed at the recurring editor.
  // An archived goal has had its auto-saves switched off on purpose, so it
  // gets no inline section to turn one back on from.
  const [existingAutoSave] = useState(() =>
    existing ? findGoalAutoSaveRule(recurringRules, existing.id, existing.currency) : null,
  );
  const inlineRule = existingAutoSave?.inlineEditable ? existingAutoSave.rule : null;
  const showAutoSave =
    !isEditing || (existing?.goalArchivedAt == null && existingAutoSave?.inlineEditable !== false);
  const [autoSaveEnabled, setAutoSaveEnabled] = useState(inlineRule != null);
  // What the screen itself wrote into the fields, which reads back exactly.
  const [written, setWritten] = useState<{
    target?: Filled | null;
    starting?: Filled | null;
    balance?: Filled | null;
    autoSave?: Filled | null;
  }>(() => ({
    target: filledMoney(existing?.goalTargetAmount, existing?.currency ?? ''),
    balance: filledBalance,
    autoSave: filledMoney(inlineRule?.amount, inlineRule?.currency ?? ''),
  }));
  const [autoSaveAmount, setAutoSaveAmount] = useState(written.autoSave?.text ?? '');
  const [autoSaveCadence, setAutoSaveCadence] = useState<GoalAutoSaveCadence>(
    inlineRule?.recurrencePattern === 'weekly' ? 'weekly' : 'monthly',
  );
  const [autoSaveSourceId, setAutoSaveSourceId] = useState<string | null>(
    inlineRule?.fromAccountId ?? null,
  );

  const [showCurrencyPicker, setShowCurrencyPicker] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showSourcePicker, setShowSourcePicker] = useState(false);

  // A picked photo is copied to disk immediately so the preview can show it,
  // which means an abandoned edit would leave a file behind. Track what the
  // goal came in with, what is staged now, and whether a save actually landed,
  // so the unmount below can unlink a pick nothing is pointing at. The saved
  // goal's own previous file is not this screen's problem: `updateAccount`
  // unlinks it once the new path is written.
  const initialCoverRef = useRef<string | null>(existing?.goalCoverUri ?? null);
  const stagedCoverRef = useRef<string | null>(existing?.goalCoverUri ?? null);
  const committedRef = useRef(false);
  const stageCover = useCallback((next: string | null) => {
    const previous = stagedCoverRef.current;
    stagedCoverRef.current = next;
    setCoverPath(next);
    // Only ever unlink a file this screen wrote; the one the goal arrived with
    // stays until a save replaces it.
    if (previous && previous !== initialCoverRef.current) deleteGoalCover(previous);
  }, []);
  useEffect(
    () => () => {
      if (committedRef.current) return;
      const staged = stagedCoverRef.current;
      if (staged && staged !== initialCoverRef.current) deleteGoalCover(staged);
    },
    [],
  );

  const coverUri = useMemo(() => getGoalCoverUri(coverPath), [coverPath]);
  // Skip a uri that failed to load natively; see CategoryEmoji for why.
  const [brokenCoverUri, setBrokenCoverUri] = useState<string | null>(null);
  const effectiveCoverUri = coverUri !== brokenCoverUri ? coverUri : null;

  const pickCover = useCallback(async () => {
    void triggerHaptic('selection');
    await pickLibraryImage(
      (uri) => {
        stageCover(saveGoalCover(uri));
      },
      {
        aspect: [3, 2],
        kind: 'cover',
        permissionAlert: {
          title: I18n.t('goals.cover_permission_title'),
          message: I18n.t('goals.cover_permission_body'),
        },
      },
    );
  }, [stageCover]);

  const removeCover = useCallback(() => {
    void triggerHaptic('selection');
    stageCover(null);
  }, [stageCover]);

  // Suggest an emoji from the name, debounced (the category editor's pattern).
  // Doing suggestCategoryEmoji + setEmoji synchronously inside onChangeText ran
  // the matcher and re-selected across the 46-chip grid on every keystroke;
  // deferring keeps each keystroke cheap and matches CategoriesScreen.
  useEffect(() => {
    if (emojiManuallyPicked) return;
    const timer = setTimeout(() => {
      const suggested = suggestCategoryIcon(name);
      if (suggested) setEmoji(suggested);
    }, 400);
    return () => clearTimeout(timer);
  }, [name, emojiManuallyPicked]);

  const currencySymbol = currencySymbolForCode(currency);
  const parsedTarget = parseTypedAmount(target, currency, written.target) ?? NaN;
  const parsedStarting = parseTypedAmount(startingAmount, currency, written.starting) ?? NaN;
  const parsedAutoSave = parseTypedAmount(autoSaveAmount, currency, written.autoSave) ?? NaN;
  const todayKey = dayKeyFromDateLocal(new Date());
  const targetDateValid = !hasTargetDate || targetDate > todayKey;
  // Inline auto-save keeps v1 simple: only accounts already denominated in the
  // goal's currency can feed it. Cross-currency rules stay possible through
  // the full recurring editor.
  const autoSaveSourceAccounts = useMemo(
    () => accounts.filter((a) => a.type !== 'goal' && a.currency === currency),
    [accounts, currency],
  );
  const autoSaveSource = autoSaveSourceAccounts.find((a) => a.id === autoSaveSourceId) ?? null;

  // The source must still be one the picker offers: a rule loaded for editing
  // can point at an account deleted or re-denominated since, and saving that
  // id back would keep a transfer the engine can never make.
  const autoSaveValid =
    !showAutoSave ||
    !autoSaveEnabled ||
    (Number.isFinite(parsedAutoSave) && parsedAutoSave > 0 && autoSaveSource != null);
  // Strict (null for what is not one amount) so a typo like "1.2.3" blocks Save instead
  // of silently writing an adjustment to 1.2 — this field moves real money.
  const parsedBalance = parseTypedAmount(balanceInput, currency, written.balance) ?? NaN;
  const balanceValid =
    !isEditing || (balanceInput.trim().length > 0 && Number.isFinite(parsedBalance));
  // Save stays tappable; a gap is named under its field and scrolled to.
  const form = useFormValidation();
  const autoSaveOn = showAutoSave && autoSaveEnabled;
  const saveErrors = useMemo(
    () => ({
      name: name.trim().length === 0 && I18n.t('form_errors.name_required'),
      target:
        !(Number.isFinite(parsedTarget) && parsedTarget > 0) &&
        I18n.t('form_errors.amount_positive'),
      balance:
        !balanceValid &&
        I18n.t(
          balanceInput.trim().length === 0
            ? 'form_errors.amount_required'
            : 'form_errors.amount_invalid',
        ),
      targetDate: !targetDateValid && I18n.t('goals.target_date_past_error'),
      autoSaveAmount:
        autoSaveOn &&
        !(Number.isFinite(parsedAutoSave) && parsedAutoSave > 0) &&
        I18n.t('form_errors.amount_positive'),
      autoSaveSource:
        autoSaveOn && autoSaveSource == null && I18n.t('form_errors.account_required'),
    }),
    [
      autoSaveOn,
      autoSaveSource,
      balanceInput,
      balanceValid,
      name,
      parsedAutoSave,
      parsedTarget,
      targetDateValid,
    ],
  );
  const canSave =
    name.trim().length > 0 &&
    Number.isFinite(parsedTarget) &&
    parsedTarget > 0 &&
    targetDateValid &&
    balanceValid &&
    autoSaveValid;

  const currencyCodes = useMemo(
    () => Array.from(new Set([settings.currencyCode, ...fxCurrencies, currency])),
    [settings.currencyCode, fxCurrencies, currency],
  );

  const handleSave = useCallback(() => {
    if (!form.validate(saveErrors)) return;
    if (!canSave) return;
    const autoSaveRuleName = (goalName: string) =>
      I18n.t('goals.auto_save_rule_name', { name: goalName });
    const autoSaveInput = (goalId: string, goalName: string) => ({
      name: autoSaveRuleName(goalName),
      type: 'transfer' as const,
      amount: parsedAutoSave,
      currency,
      fromAccountId: autoSaveSourceId,
      toAccountId: goalId,
      recurrencePattern: autoSaveCadence,
      recurrenceInterval: 1,
      ...autoSaveSchedule(autoSaveCadence),
    });
    // canSave has already checked the amount and source of an enabled auto-save.
    const wantsAutoSave = showAutoSave && autoSaveEnabled;
    if (!isEditing) {
      const activeGoalCount = accounts.filter(
        (account) => account.type === 'goal' && account.goalArchivedAt == null,
      ).length;
      if (!checkLimit('goals', activeGoalCount)) return;
    }
    void triggerHaptic('success');
    const trimmedName = name.trim();
    const goalFields = {
      goalTargetAmount: parsedTarget,
      goalTargetDate: hasTargetDate ? targetDate : null,
      goalEmoji: emoji.trim() || null,
      goalCoverUri: coverPath,
    };

    if (existing) {
      // The target input always shows (and parses) the currently selected
      // currency: picking a new currency converts the field in place, so the
      // typed value is saved verbatim. On a currency change the balance is
      // still native to the old currency here, so compare in the new units.
      const balance =
        accountBalances.find((b) => b.accountId === existing.id)?.balance ??
        existing.startingBalance;
      const currencyChanged = currency !== existing.currency;
      const balanceInSelected = currencyChanged
        ? convert(balance, existing.currency, currency, rateTable).value
        : balance;
      // Raising the target back above the saved balance revives the goal:
      // clear the achievement stamp so the celebration can fire again.
      const clearsAchievement = existing.goalAchievedAt != null && parsedTarget > balanceInSelected;
      const updates = {
        name: trimmedName,
        includeInTotals,
        ...goalFields,
        ...(clearsAchievement ? { goalAchievedAt: null } : {}),
      };
      // Bring the goal's auto-save rule in line with the form: create, update
      // or remove it. The schedule restarts only when the cadence changes, so
      // editing the amount never moves the next run. The rule's name follows
      // a goal rename only while it still carries the generated name.
      const syncAutoSave = () => {
        if (!showAutoSave) return;
        if (!wantsAutoSave) {
          if (inlineRule) deleteRecurringRule(inlineRule.id);
          return;
        }
        const input = autoSaveInput(existing.id, trimmedName);
        if (!inlineRule) {
          createRecurringRule(input);
          return;
        }
        const cadenceChanged = inlineRule.recurrencePattern !== autoSaveCadence;
        const keepsGeneratedName = inlineRule.name === autoSaveRuleName(existing.name);
        const unchanged =
          !cadenceChanged &&
          inlineRule.amount === input.amount &&
          inlineRule.currency === input.currency &&
          inlineRule.fromAccountId === input.fromAccountId &&
          (!keepsGeneratedName || inlineRule.name === input.name);
        if (unchanged) return;
        updateRecurringRule(inlineRule.id, {
          amount: input.amount,
          currency: input.currency,
          fromAccountId: input.fromAccountId,
          recurrencePattern: input.recurrencePattern,
          ...(keepsGeneratedName ? { name: input.name } : {}),
          ...(cadenceChanged ? autoSaveSchedule(autoSaveCadence) : {}),
        });
      };

      // A currency change re-denominates the goal's whole history, so it warns
      // first and runs as its own operation (the account editor's contract) —
      // the saved-amount field is left for a follow-up edit rather than
      // stacking a second prompt on top of this one.
      if (currencyChanged) {
        Alert.alert(
          I18n.t('accounts.currency_change_title'),
          I18n.t('accounts.currency_change_message', {
            from: existing.currency,
            to: currency,
          }),
          [
            { text: I18n.t('common.cancel'), style: 'cancel' },
            {
              text: I18n.t('accounts.currency_change_action'),
              style: 'destructive',
              onPress: () => {
                committedRef.current = true;
                changeAccountCurrency(existing.id, currency, updates);
                syncAutoSave();
                void trackEvent(AnalyticsEvents.GOAL_UPDATED);
                onClose();
              },
            },
          ],
        );
        return;
      }

      const applyAccountUpdates = () => {
        committedRef.current = true;
        updateAccount(existing.id, updates);
        syncAutoSave();
        void trackEvent(AnalyticsEvents.GOAL_UPDATED);
      };

      // An edited saved amount follows the account editor's current-balance
      // pattern: ask whether the difference is a plain adjustment or real
      // income/spending, then record it as a transaction.
      const delta = Number.isFinite(parsedBalance) ? parsedBalance - balanceInSelected : 0;
      const adjustmentAmount = Math.abs(delta);
      if (adjustmentAmount > 0.000001) {
        const flowType = delta > 0 ? ('income' as const) : ('expense' as const);
        const adjustmentBase = {
          currency,
          date: storedDateNow(),
          accountId: existing.id,
          fromAccountId: null,
          toAccountId: null,
          categoryId: null,
          note: String(I18n.t('accounts.balance_adjustment_transaction_note')),
        };
        Alert.alert(
          I18n.t('accounts.balance_adjustment_prompt_title'),
          I18n.t('accounts.balance_adjustment_prompt_message', {
            amount: formatAmount(adjustmentAmount, settings, {
              showSign: false,
              trueHourlyRate: currentMonthWage?.trueHourlyRate ?? 0,
            }),
          }),
          [
            { text: I18n.t('common.cancel'), style: 'cancel' },
            {
              text: I18n.t('accounts.record_as_difference'),
              onPress: () => {
                applyAccountUpdates();
                createTransaction({ type: 'balance_adjustment', amount: delta, ...adjustmentBase });
                onClose();
              },
            },
            {
              text:
                flowType === 'income'
                  ? I18n.t('accounts.record_as_income')
                  : I18n.t('accounts.record_as_expense'),
              onPress: () => {
                applyAccountUpdates();
                createTransaction({ type: flowType, amount: adjustmentAmount, ...adjustmentBase });
                onClose();
              },
            },
          ],
        );
        return;
      }

      applyAccountUpdates();
    } else {
      committedRef.current = true;
      const id = createAccount({
        name: trimmedName,
        type: 'goal',
        accountGroup: null,
        logoId: null,
        creditStatementDay: null,
        creditDueDay: null,
        currency,
        startingBalance: Number.isFinite(parsedStarting) ? parsedStarting : 0,
        includeInTotals,
        ...goalFields,
      });
      if (wantsAutoSave) createRecurringRule(autoSaveInput(id, trimmedName));
      void trackEvent(AnalyticsEvents.GOAL_CREATED, {
        hasTargetDate,
        hasAutoSave: autoSaveEnabled,
        hasCover: coverPath != null,
      });
    }
    onClose();
  }, [
    accountBalances,
    accounts,
    autoSaveCadence,
    autoSaveEnabled,
    autoSaveSourceId,
    canSave,
    checkLimit,
    changeAccountCurrency,
    coverPath,
    createAccount,
    createRecurringRule,
    createTransaction,
    currency,
    currentMonthWage?.trueHourlyRate,
    deleteRecurringRule,
    inlineRule,
    showAutoSave,
    updateRecurringRule,
    parsedBalance,
    settings,
    emoji,
    existing,
    form,
    hasTargetDate,
    isEditing,
    name,
    onClose,
    parsedAutoSave,
    includeInTotals,
    parsedStarting,
    parsedTarget,
    rateTable,
    saveErrors,
    targetDate,
    updateAccount,
  ]);

  const handleDelete = useCallback(() => {
    if (!existing) return;
    void triggerHaptic('warning');
    Alert.alert(I18n.t('goals.delete_title'), I18n.t('goals.delete_message'), [
      { text: I18n.t('common.cancel'), style: 'cancel' },
      {
        text: I18n.t('common.delete'),
        style: 'destructive',
        onPress: () => {
          deleteAccount(existing.id);
          onClose();
        },
      },
    ]);
  }, [deleteAccount, existing, onClose]);

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="px-5">
        <SettingsHeader
          className="px-0 pt-5 pb-3"
          onBack={onClose}
          title={isEditing ? I18n.t('goals.edit_title') : I18n.t('goals.new_goal')}
          rightAccessory={
            isEditing ? (
              <Pressable
                onPress={handleDelete}
                hitSlop={8}
                className="h-10 w-10 items-center justify-center rounded-full border border-border/30 bg-card"
                accessibilityRole="button"
                accessibilityLabel={I18n.t('common.delete')}
              >
                <Trash2 size={18} color={themeColors.coral} />
              </Pressable>
            ) : undefined
          }
        />
      </View>

      <FormScrollView form={form} contentContainerStyle={SCROLL_CONTENT}>
        <View className="gap-4">
          {/* Optional cover photo. Same 2:1 band the goal card and the detail
              hero crop to, so what is framed here is what shows up there. */}
          <Pressable
            onPress={pickCover}
            accessibilityRole="button"
            accessibilityLabel={
              effectiveCoverUri ? I18n.t('goals.change_cover') : I18n.t('goals.add_cover')
            }
            className="overflow-hidden rounded-[22px] border border-border/30 bg-secondary/30"
            style={{ aspectRatio: 2 }}
          >
            {effectiveCoverUri ? (
              <>
                <Image
                  {...REPLAY_PRIVATE}
                  source={{ uri: effectiveCoverUri }}
                  style={{ width: '100%', height: '100%' }}
                  contentFit="cover"
                  transition={120}
                  onError={() => setBrokenCoverUri(effectiveCoverUri)}
                />
                <View
                  className="absolute bottom-3 left-3 flex-row items-center gap-1.5 rounded-full px-3 py-1.5"
                  style={{ backgroundColor: 'rgba(0,0,0,0.45)' }}
                  pointerEvents="none"
                >
                  <Camera size={14} color="#ffffff" />
                  <Text variant="label" className="text-white">
                    {I18n.t('goals.change_cover')}
                  </Text>
                </View>
                <Pressable
                  onPress={removeCover}
                  hitSlop={10}
                  accessibilityRole="button"
                  accessibilityLabel={I18n.t('goals.remove_cover')}
                  className="absolute right-3 top-3 h-8 w-8 items-center justify-center rounded-full active:opacity-70"
                  style={{ backgroundColor: 'rgba(0,0,0,0.45)' }}
                >
                  <X size={16} color="#ffffff" />
                </Pressable>
              </>
            ) : (
              <View className="flex-1 items-center justify-center gap-2">
                <ImageIcon size={26} color={themeColors.textMuted} />
                <Text variant="caption" tone="muted">
                  {I18n.t('goals.add_cover')}
                </Text>
              </View>
            )}
          </Pressable>

          {/* Icon and name share a row: the tile is the height of the input
              shell, and `items-end` lines the two up under the name's label
              rather than centring the tile against it. Same as the category
              editor, so the two forms open the same way. */}
          <View className="flex-row items-end gap-3">
            <CategoryIconField
              label={null}
              value={emoji}
              onChange={(next) => {
                setEmojiManuallyPicked(true);
                setEmoji(next);
              }}
              onOpenIconPicker={onOpenIconPicker}
            />
            <View className="flex-1">
              <Input
                ref={form.field('name')}
                label={I18n.t('goals.name_label')}
                required
                invalid={!!form.errorFor(saveErrors.name)}
                value={name}
                onChangeText={setName}
                placeholder={I18n.t('goals.name_placeholder')}
              />
            </View>
          </View>
          {/* Under the row, so the icon tile stays level with the field. */}
          <FormFieldError message={form.errorFor(saveErrors.name)} className="-mt-2" />

          <View className="flex-row gap-3">
            <View className="flex-1">
              <Input
                ref={form.field('target')}
                label={I18n.t('goals.target_label')}
                required
                error={form.errorFor(saveErrors.target)}
                variant="currency"
                currencySymbol={currencySymbol}
                value={target}
                onChangeText={setTarget}
                placeholder="0.00"
              />
            </View>
            <View className="w-[110px]">
              <Text variant="label" tone="muted" className="mb-2.5 px-1">
                {I18n.t('items.currency_label')}
              </Text>
              <Pressable
                onPress={() => setShowCurrencyPicker(true)}
                className="h-[54px] flex-row items-center justify-between rounded-[22px] border border-border/30 bg-secondary/30 px-3"
              >
                <Text variant="body">{currency}</Text>
                <ChevronRight size={16} color={themeColors.textMuted} />
              </Pressable>
            </View>
          </View>

          {isEditing ? (
            <Input
              ref={form.field('balance')}
              label={I18n.t('accounts.current_balance')}
              required
              error={form.errorFor(saveErrors.balance)}
              variant="currency"
              currencySymbol={currencySymbol}
              value={balanceInput}
              onChangeText={setBalanceInput}
              placeholder="0.00"
            />
          ) : null}

          <FormSwitchRow
            label={I18n.t('goals.target_date_toggle')}
            info={I18n.t('goals.target_date_hint')}
            value={hasTargetDate}
            onValueChange={setHasTargetDate}
          />

          {hasTargetDate ? (
            <View className="gap-1.5">
              <Pressable
                ref={form.field('targetDate')}
                onPress={() => setShowDatePicker(true)}
                className={fieldErrorClassName(
                  targetDateValid ? undefined : 'invalid',
                  'flex-row items-center justify-between rounded-2xl border border-border/30 bg-secondary/30 px-4 py-3',
                )}
              >
                <Text variant="body">{formatShortDate(targetDate, settings.locale)}</Text>
                <ChevronRight size={16} color={themeColors.textMuted} />
              </Pressable>
              {!targetDateValid ? (
                <Text variant="caption" tone="error">
                  {I18n.t('goals.target_date_past_error')}
                </Text>
              ) : null}
            </View>
          ) : null}

          <FormSwitchRow
            label={I18n.t('accounts.include_in_totals')}
            info={I18n.t('accounts.include_in_totals_hint')}
            value={includeInTotals}
            onValueChange={setIncludeInTotals}
          />

          {!isEditing ? (
            <Input
              label={I18n.t('goals.starting_amount_label')}
              variant="currency"
              currencySymbol={currencySymbol}
              value={startingAmount}
              onChangeText={setStartingAmount}
              placeholder="0.00"
            />
          ) : null}

          {showAutoSave ? (
            <>
              <FormSwitchRow
                label={I18n.t('goals.auto_save_toggle')}
                info={I18n.t('goals.auto_save_hint')}
                value={autoSaveEnabled}
                onValueChange={setAutoSaveEnabled}
              />

              {autoSaveEnabled ? (
                <View className="gap-4">
                  <View className="flex-row gap-3">
                    <View className="flex-1">
                      <Input
                        ref={form.field('autoSaveAmount')}
                        label={I18n.t('goals.auto_save_amount_label')}
                        required
                        error={form.errorFor(saveErrors.autoSaveAmount)}
                        variant="currency"
                        currencySymbol={currencySymbol}
                        value={autoSaveAmount}
                        onChangeText={setAutoSaveAmount}
                        placeholder="0.00"
                      />
                    </View>
                    <View className="w-[150px]">
                      <Text variant="label" tone="muted" className="mb-2.5 px-1">
                        {I18n.t('goals.auto_save_cadence_label')}
                      </Text>
                      <View className="h-[54px] flex-row overflow-hidden rounded-[22px] border border-border/30">
                        {(['monthly', 'weekly'] as const).map((cadence) => (
                          <Pressable
                            key={cadence}
                            onPress={() => {
                              void triggerHaptic('selection');
                              setAutoSaveCadence(cadence);
                            }}
                            accessibilityRole="button"
                            accessibilityState={{ selected: autoSaveCadence === cadence }}
                            className={cn(
                              'flex-1 items-center justify-center',
                              autoSaveCadence === cadence ? 'bg-primary/15' : 'bg-secondary/30',
                            )}
                          >
                            <Text
                              variant="caption"
                              className={
                                autoSaveCadence === cadence
                                  ? 'text-primary'
                                  : 'text-muted-foreground'
                              }
                            >
                              {I18n.t(`goals.cadence_${cadence}`)}
                            </Text>
                          </Pressable>
                        ))}
                      </View>
                    </View>
                  </View>

                  <View className="gap-1.5">
                    <Text variant="label" tone="muted">
                      {I18n.t('goals.auto_save_source_label')}
                    </Text>
                    <Pressable
                      ref={form.field('autoSaveSource')}
                      onPress={() => setShowSourcePicker(true)}
                      className={fieldErrorClassName(
                        form.errorFor(saveErrors.autoSaveSource),
                        'flex-row items-center justify-between rounded-2xl border border-border/30 bg-secondary/30 px-4 py-3',
                      )}
                    >
                      <Text variant="body" tone={autoSaveSource ? 'default' : 'muted'}>
                        {autoSaveSource?.name ?? I18n.t('goals.auto_save_source_placeholder')}
                      </Text>
                      <ChevronRight size={16} color={themeColors.textMuted} />
                    </Pressable>
                    <FormFieldError message={form.errorFor(saveErrors.autoSaveSource)} />
                    {autoSaveSourceAccounts.length === 0 ? (
                      <Text variant="caption" tone="muted">
                        {I18n.t('goals.auto_save_no_source', { currency })}
                      </Text>
                    ) : null}
                  </View>
                </View>
              ) : null}
            </>
          ) : existingAutoSave && existing?.goalArchivedAt == null ? (
            <View className="gap-0.5">
              <Text variant="body">{I18n.t('goals.auto_save_toggle')}</Text>
              <Text variant="caption" tone="muted">
                {I18n.t('goals.auto_save_managed_in_recurring', {
                  settings: I18n.t('settings.title'),
                  recurring: I18n.t('settings.recurring'),
                })}
              </Text>
            </View>
          ) : null}
        </View>
      </FormScrollView>

      <SettingsActionBar onCancel={onClose} onSave={handleSave} />

      <CurrencyPickerSheet
        visible={showCurrencyPicker}
        onClose={() => setShowCurrencyPicker(false)}
        selectedCode={currency}
        restrictToCodes={currencyCodes}
        onSelect={(code) => {
          if (code !== currency) {
            // Convert the visible inputs in place (the account editor's
            // balance pattern) so what the user sees next to the new symbol
            // is what gets saved, with no hidden save-time conversion.
            const convertField = (parsed: number, set: (v: string) => void) => {
              if (!Number.isFinite(parsed)) return null;
              const value = parsed > 0 ? convert(parsed, currency, code, rateTable).value : parsed;
              const filled = filledMoney(value, code);
              set(filled?.text ?? '');
              return filled;
            };
            setWritten({
              target: convertField(parsedTarget, setTarget),
              autoSave: convertField(parsedAutoSave, setAutoSaveAmount),
              ...(isEditing
                ? { balance: convertField(parsedBalance, setBalanceInput) }
                : { starting: convertField(parsedStarting, setStartingAmount) }),
            });
            // The source must share the goal's currency, so a new currency
            // needs a new source; re-picking the same one keeps it.
            setAutoSaveSourceId(null);
          }
          setCurrency(code);
          setShowCurrencyPicker(false);
        }}
      />
      <DatePickerModal
        visible={showDatePicker}
        value={targetDate}
        title={I18n.t('goals.target_date_toggle')}
        onSelect={(date) => {
          setTargetDate(date);
          setShowDatePicker(false);
        }}
        onClose={() => setShowDatePicker(false)}
      />
      <AccountPickerSheet
        visible={showSourcePicker}
        onClose={() => setShowSourcePicker(false)}
        accounts={autoSaveSourceAccounts}
        accountGroups={accountGroups}
        selectedAccountId={autoSaveSourceId}
        onSelect={(id) => {
          setAutoSaveSourceId(id);
          setShowSourcePicker(false);
        }}
      />
    </SafeAreaView>
  );
}
