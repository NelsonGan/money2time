import {
  ArrowRight,
  CalendarClock,
  CalendarOff,
  CircleCheck,
  Pencil,
  Power,
  Repeat,
  Timer,
  Trash2,
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DatePickerModal } from '~/components/datePicker';
import { TabletContentContainer } from '~/components/layout/TabletContentContainer';
import {
  AccountLogo,
  Button,
  CategoryEmoji,
  FormFieldError,
  FormScrollView,
  HeaderIconButton,
  SettingsHeader,
  SettingsRow,
  SettingsRowGroup,
  SettingsSelectRow,
  SettingsSwitchRow,
  Text,
} from '~/components/ui';
import { SINGLE_LINE_TEXT_INPUT_STYLE } from '~/components/ui/textInputStyles';
import { useApp } from '~/context/AppContext';
import {
  KEYBOARD_FOOTER_OFFSET,
  KeyboardFooter,
} from '~/features/investments/components/KeyboardFooter';
import { IntervalStepper } from '~/features/settings/components/IntervalStepper';
import { ChargeTile } from '~/features/settings/components/recurringCalendar/ChargeSticker';
import { WeekdayPicker } from '~/features/settings/components/WeekdayPicker';
import { formatCadence } from '~/features/settings/lib/recurringCadence';
import {
  endsBeforeNextRun,
  pickNextRun,
  type RecurringDetails,
  type RecurringTemplate,
  ruleLogoOf,
  ruleNameOf,
  shownWeekdays,
  toggleWeekday,
} from '~/features/settings/lib/recurringRuleDraft';
import type { SubscriptionLogoPickerSession } from '~/features/settings/lib/subscriptionLogoPickerBridge';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import type { Account } from '~/types';
import { cn } from '~/utils';
import { resolveCategoryIcon } from '~/utils/categoryIcons';
import { dateFormat } from '~/utils/dateFormat';
import { FONT } from '~/utils/fonts';
import { dateFromDayKeyLocal, formatAmount } from '~/utils/formatters';
import {
  RECURRENCE_FREQUENCIES,
  type RecurrenceFrequency,
  storedRecurrenceOf,
} from '~/utils/recurringRules';

const TILE_SIZE = 60;
const SCROLL_CONTENT = { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 32, gap: 20 };

function formatDay(dayKey: string): string {
  return dateFormat({ weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }).format(
    dateFromDayKeyLocal(dayKey),
  );
}

interface RecurringRuleScreenProps {
  template: RecurringTemplate;
  details: RecurringDetails;
  onDetailsChange: (change: Partial<RecurringDetails>) => void;
  /** A saved rule's details as the page opened, null for a new one. */
  opened: RecurringDetails | null;
  onClose: () => void;
  /** Opens the rule's transaction in the transaction editor. */
  onEditTransaction: () => void;
  onOpenLogoPicker: (session: SubscriptionLogoPickerSession) => void;
  onSave: (fallbackName: string) => void;
  onPayEarly?: () => void;
  onDelete?: () => void;
  /**
   * The money comes from no account. What it goes into keeps it then, under its
   * own name and with no last day.
   */
  untracked?: boolean;
}

/** A recurring rule: the transaction it writes on top, then when it repeats. */
export function RecurringRuleScreen({
  template: { transaction, transferFee },
  details,
  onDetailsChange,
  opened,
  onClose,
  onEditTransaction,
  onOpenLogoPicker,
  onSave,
  onPayEarly,
  onDelete,
  untracked = false,
}: RecurringRuleScreenProps) {
  const themeColors = useThemeColors();
  const { accounts, settings, getCategoryById } = useApp();
  const [datePicker, setDatePicker] = useState<'next' | 'end' | null>(null);
  const [showsErrors, setShowsErrors] = useState(false);

  const accountOf = (id: string | null | undefined) =>
    accounts.find((account) => account.id === id);
  const isTransfer = transaction.type === 'transfer';
  const from = accountOf(isTransfer ? transaction.fromAccountId : transaction.accountId);
  const to = isTransfer ? accountOf(transaction.toAccountId) : undefined;
  const category = transaction.categoryId ? getCategoryById(transaction.categoryId) : undefined;
  const categoryParent = category?.parentId ? getCategoryById(category.parentId) : undefined;

  const fallbackName = to?.name ?? category?.name ?? String(I18n.t('recurring.title'));
  const suggestedName = ruleNameOf(null, transaction, fallbackName);
  const logoId = ruleLogoOf(details.logoId, ruleNameOf(details.name, transaction, fallbackName));
  const money = (amount: number, currency: string) =>
    formatAmount(
      amount,
      { ...settings, displayMode: 'money' },
      { currencyCode: currency === settings.currencyCode ? undefined : currency },
    );
  const feeAccount = transferFee?.side === 'to' ? to : from;

  const stored = storedRecurrenceOf(details.frequency, details.interval);
  // Money from no account is the investment's own to add, which has no weekdays.
  const weekdays = untracked ? null : shownWeekdays(details);
  const frequencies = useMemo(
    () =>
      RECURRENCE_FREQUENCIES.map((value) => ({
        value,
        label: String(I18n.t(`transactions.editor.${value}`)),
      })),
    [],
  );
  // From no account it has no last day, though one can be left from before that was picked.
  const endError =
    !untracked && endsBeforeNextRun(details, opened)
      ? String(I18n.t('transactions.editor.error.valid_end_date'))
      : undefined;

  const handleSave = () => {
    if (endError) {
      void triggerHaptic('warning');
      setShowsErrors(true);
      return;
    }
    onSave(fallbackName);
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <TabletContentContainer style={styles.fill}>
        <SettingsHeader
          className="px-5 pb-3 pt-5"
          onBack={onClose}
          title={I18n.t(opened ? 'recurring.edit_rule' : 'recurring.new_rule')}
          rightAccessory={
            onDelete ? (
              <HeaderIconButton
                onPress={onDelete}
                icon={<Trash2 size={18} color={themeColors.coral} />}
                label={I18n.t('recurring.delete_rule')}
              />
            ) : undefined
          }
        />
        <FormScrollView
          className="flex-1"
          bottomOffset={KEYBOARD_FOOTER_OFFSET}
          contentContainerStyle={SCROLL_CONTENT}
        >
          <View className="overflow-hidden rounded-3xl border border-border/30 bg-card">
            {untracked ? null : (
              <>
                <View className="flex-row items-center gap-4 px-4 py-4">
                  <Pressable
                    onPress={() => {
                      void triggerHaptic('selection');
                      onOpenLogoPicker({
                        selectedLogoId: logoId,
                        onSelect: (next) => onDetailsChange({ logoId: next }),
                      });
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={I18n.t('recurring.logo.label')}
                    className="active:opacity-70"
                  >
                    <ChargeTile
                      size={TILE_SIZE}
                      art={{
                        type: isTransfer
                          ? 'transfer'
                          : transaction.type === 'income'
                            ? 'income'
                            : 'expense',
                        logoId,
                        categoryIcon: category?.icon ?? null,
                        categoryParentIcon: categoryParent?.icon ?? null,
                      }}
                    />
                    <View className="absolute -bottom-1.5 -right-1.5 h-6 w-6 items-center justify-center rounded-full border-2 border-card bg-primary">
                      <Pencil size={10} color="#FFFFFF" />
                    </View>
                  </Pressable>
                  <TextInput
                    value={details.name ?? suggestedName}
                    onChangeText={(name) => onDetailsChange({ name })}
                    placeholder={suggestedName}
                    placeholderTextColor={`${themeColors.mutedForeground}99`}
                    accessibilityLabel={I18n.t('transactions.editor.rule_name')}
                    returnKeyType="done"
                    autoCorrect={false}
                    selectionColor={themeColors.primary}
                    style={[SINGLE_LINE_TEXT_INPUT_STYLE, styles.name, { color: themeColors.text }]}
                  />
                </View>
                <View className="mx-4 h-[1px] bg-border/40" />
              </>
            )}
            <Pressable
              onPress={() => {
                void triggerHaptic('selection');
                onEditTransaction();
              }}
              accessibilityRole="button"
              accessibilityHint={I18n.t('common.edit')}
              className="flex-row items-center gap-3 px-4 py-3.5 active:bg-secondary/40"
            >
              <View className="min-w-0 flex-1 gap-1.5">
                <Text
                  variant="heading"
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  className={cn(
                    transaction.type === 'expense'
                      ? 'text-destructive'
                      : transaction.type === 'income'
                        ? 'text-success'
                        : 'text-foreground',
                  )}
                >
                  {money(transaction.amount, transaction.currency)}
                </Text>
                <View className="flex-row flex-wrap items-center gap-x-3 gap-y-1">
                  {from ? <AccountName account={from} /> : null}
                  {untracked ? (
                    <Text variant="caption" tone="muted" numberOfLines={1}>
                      {I18n.t('investments.not_tracked')}
                    </Text>
                  ) : null}
                  {to ? (
                    <>
                      <ArrowRight size={13} color={themeColors.textMuted} />
                      <AccountName account={to} />
                    </>
                  ) : null}
                  {category ? (
                    <View className="shrink flex-row items-center gap-1.5">
                      <CategoryEmoji
                        icon={resolveCategoryIcon(category.icon, categoryParent?.icon ?? null)}
                        size={16}
                      />
                      <Text variant="caption" tone="muted" numberOfLines={1} className="shrink">
                        {category.name}
                      </Text>
                    </View>
                  ) : null}
                  {transferFee && feeAccount ? (
                    <Text variant="caption" tone="muted">
                      {I18n.t('transactions.editor.transfer_fee.chip_active', {
                        amount: money(transferFee.amount, feeAccount.currency),
                      })}
                    </Text>
                  ) : null}
                </View>
              </View>
              <View className="h-9 w-9 items-center justify-center rounded-full bg-primary/10">
                <Pencil size={15} color={themeColors.primary} />
              </View>
            </Pressable>
            {onPayEarly && from && category ? (
              <Button
                variant="ghost"
                size="sm"
                className="mx-3 mb-3 h-11 gap-2 bg-primary/10 active:bg-primary/20"
                onPress={() =>
                  Alert.alert(
                    I18n.t('recurring.pay_early_title', { name: details.name }),
                    I18n.t('recurring.pay_early_message', {
                      amount: money(transaction.amount, transaction.currency),
                      account: from.name,
                      date: formatDay(details.nextRunDate),
                    }),
                    [
                      { text: I18n.t('common.cancel'), style: 'cancel' },
                      { text: I18n.t('transactions.editor.split.mark_paid'), onPress: onPayEarly },
                    ],
                  )
                }
              >
                <CircleCheck size={18} color={themeColors.primary} />
                <Text className="text-primary">{I18n.t('recurring.pay_early')}</Text>
              </Button>
            ) : null}
          </View>

          <View>
            <SettingsRowGroup>
              <View>
                <SettingsSelectRow
                  icon={Repeat}
                  label={I18n.t('transactions.editor.repeat')}
                  value={details.frequency}
                  options={frequencies}
                  optionsLayout="list"
                  onChange={(next) => {
                    // The sheet reports the frequency already picked too, which keeps its interval.
                    if (next === details.frequency) return;
                    onDetailsChange({
                      frequency: next as RecurrenceFrequency,
                      interval: 1,
                      weekdays: null,
                    });
                  }}
                />
                {weekdays ? (
                  <WeekdayPicker
                    selected={weekdays}
                    weekStartsOn={settings.weekStartsOn}
                    onToggle={(day) => onDetailsChange(toggleWeekday(details, day))}
                  />
                ) : null}
              </View>
              <SettingsRow
                icon={Timer}
                label={I18n.t('transactions.editor.every_interval')}
                detail={
                  details.interval > 1 ? formatCadence(stored.pattern, stored.interval) : undefined
                }
              >
                <IntervalStepper
                  value={details.interval}
                  onChange={(interval) => onDetailsChange({ interval })}
                />
              </SettingsRow>
              <SettingsRow
                icon={CalendarClock}
                label={I18n.t(opened ? 'recurring.next_run' : 'recurring.starts')}
                value={formatDay(details.nextRunDate)}
                onPress={() => setDatePicker('next')}
              />
              {untracked ? null : (
                <SettingsSwitchRow
                  icon={CalendarOff}
                  label={I18n.t('transactions.editor.end_date')}
                  detail={details.endDate ? formatDay(details.endDate) : undefined}
                  value={details.endDate !== null}
                  onPress={details.endDate ? () => setDatePicker('end') : undefined}
                  onValueChange={(on) => {
                    if (on) setDatePicker('end');
                    else onDetailsChange({ endDate: null });
                  }}
                />
              )}
            </SettingsRowGroup>
            <FormFieldError className="mt-1.5" message={showsErrors ? endError : undefined} />
          </View>

          {opened ? (
            <SettingsRowGroup>
              <SettingsSwitchRow
                icon={Power}
                label={I18n.t('transactions.editor.active')}
                value={details.isActive}
                onValueChange={(isActive) => onDetailsChange({ isActive })}
              />
            </SettingsRowGroup>
          ) : null}
        </FormScrollView>
        <KeyboardFooter>
          <SafeAreaView edges={['bottom']} className="bg-background">
            <View className="px-5 pb-3 pt-3">
              <Button onPress={handleSave}>
                <Text>{I18n.t('common.save')}</Text>
              </Button>
            </View>
          </SafeAreaView>
        </KeyboardFooter>
      </TabletContentContainer>
      <DatePickerModal
        visible={datePicker !== null}
        value={
          datePicker === 'end' ? (details.endDate ?? details.nextRunDate) : details.nextRunDate
        }
        title={
          datePicker === 'end'
            ? I18n.t('transactions.editor.end_date')
            : I18n.t(opened ? 'recurring.next_run' : 'recurring.starts')
        }
        onSelect={(day) => {
          onDetailsChange(datePicker === 'end' ? { endDate: day } : pickNextRun(details, day));
          setDatePicker(null);
        }}
        onClose={() => setDatePicker(null)}
      />
    </SafeAreaView>
  );
}

function AccountName({ account }: { account: Account }) {
  return (
    <View className="shrink flex-row items-center gap-1.5">
      <AccountLogo
        logoId={account.logoId}
        type={account.type}
        goalEmoji={account.goalEmoji}
        size={16}
      />
      <Text variant="caption" tone="muted" numberOfLines={1} className="shrink">
        {account.name}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  name: { flex: 1, minWidth: 0, fontFamily: FONT.bold, fontSize: 22, fontWeight: '700' },
});
