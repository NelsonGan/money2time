import { ChevronRight } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DatePickerModal } from '~/components/datePicker';
import { AccountLogo, AccountPickerSheet, Button, Text } from '~/components/ui';
import { BottomSheetModal } from '~/components/ui/bottom-sheet-modal';
import { useApp } from '~/context/AppContext';
import {
  evaluateExpression,
  sanitizeInitialAmount,
} from '~/features/transactions/components/editor/calculatorEngine';
import { MiniNumpad } from '~/features/transactions/components/editor/MiniNumpad';
import { pickPaybackAccountId } from '~/features/transactions/lib/entryDefaults';
import { planSplitPayment } from '~/features/transactions/lib/splitPayments';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { isAccountArchived } from '~/utils/accountArchive';
import { currencySymbolForCode } from '~/utils/currency';
import {
  dayKeyFromDateLocal,
  formatCurrency,
  formatRelativeDate,
  normalizeMoneyAmount,
} from '~/utils/formatters';

/** Money that is owed and is being marked paid. */
export interface PaymentTarget {
  /** Who paid, or what for. */
  label: string;
  /** Still owed. */
  owed: number;
  /** The whole amount, parts already paid included. */
  total: number;
  currency: string;
  /** The account it opens on; one archived since gives way to the usual one. */
  accountId: string | null;
  /** False when the payment moves no money, so there is no account to pick. */
  hasAccount?: boolean;
  /** `pay` when the money leaves the user's account. Coming in by default. */
  direction?: 'receive' | 'pay';
  /** The money can go to an investment account too. */
  canInvest?: boolean;
  /** Offers the day it was paid, today at first. */
  pickDate?: boolean;
  /**
   * Shown instead of the amount when it cannot be typed as one number (owed
   * in several currencies): all of it is paid.
   */
  wholeAmountText?: string;
}

export interface PaymentResult {
  amount: number;
  accountId: string | null;
  /** `YYYY-MM-DD`. */
  date: string;
}

interface PaymentSheetProps {
  target: PaymentTarget | null;
  onClose: () => void;
  onRecord: (payment: PaymentResult) => void;
}

/**
 * Mark paid, wherever money is paid back: Balances and Reimbursements. How
 * much was paid and through which account. It opens on everything still owed,
 * which settles it; lowering the amount records a part payment instead.
 */
export function PaymentSheet({ target, onClose, onRecord }: PaymentSheetProps) {
  const themeColors = useThemeColors();
  const insets = useSafeAreaInsets();
  const { accounts, accountGroups, getAccountById, settings } = useApp();

  const [expression, setExpression] = useState('');
  // Remounts the pad each time the sheet opens, so it starts on what is owed.
  const [padKey, setPadKey] = useState(0);
  const [accountId, setAccountId] = useState<string | null>(null);
  const [date, setDate] = useState(() => dayKeyFromDateLocal(new Date()));
  const [picker, setPicker] = useState<'account' | 'date' | null>(null);

  // Where the sheet opens paid to: the target's own account, unless the user
  // has archived or deleted it since, then where money is paid to now, so a payback never
  // lands in an account they put away. A ref, so the sheet re-seeds only when
  // it opens, not on every account change while it is open.
  const openingAccountId = useRef<(saved: string | null) => string | null>(() => null);
  openingAccountId.current = (saved) => {
    const account = saved ? getAccountById(saved) : null;
    return saved && (!account || isAccountArchived(account))
      ? pickPaybackAccountId(accounts, settings.defaultPaybackAccountId)
      : saved;
  };

  useEffect(() => {
    if (!target) return;
    // Seeded exactly as the pad seeds itself ("30.00"), so the amount shown is
    // the one Delete edits; showing "30" over a pad holding "30.00" made the
    // first two Deletes look like they did nothing.
    setExpression(sanitizeInitialAmount(String(normalizeMoneyAmount(target.owed))));
    setPadKey((key) => key + 1);
    setAccountId(openingAccountId.current(target.accountId));
    setDate(dayKeyFromDateLocal(new Date()));
    setPicker(null);
  }, [target]);

  const typing = !!target && !target.wholeAmountText;
  const amount = evaluateExpression(expression);
  const plan = target ? planSplitPayment(target.owed, amount) : null;
  const tooMuch = typing && amount > target.owed + 0.005;
  const symbol = currencySymbolForCode(target?.currency ?? '');
  const format = (value: number) => formatCurrency(value, symbol);

  const handleRecord = () => {
    if (!target || (typing && !plan)) {
      void triggerHaptic('warning');
      return;
    }
    void triggerHaptic('success');
    onRecord({
      amount: typing && plan ? plan.amount : target.owed,
      accountId: target.hasAccount === false ? null : accountId,
      date,
    });
  };

  const account = accountId ? getAccountById(accountId) : null;
  const markPaid = I18n.t('transactions.editor.split.mark_paid');

  return (
    <BottomSheetModal
      visible={target !== null}
      onClose={onClose}
      // The pad brings its own bottom inset.
      style={typing ? null : { paddingBottom: Math.max(insets.bottom, 16) + 8 }}
      overlay={
        <>
          <AccountPickerSheet
            overlay
            forTransfer={target?.canInvest}
            visible={picker === 'account'}
            onClose={() => setPicker(null)}
            accounts={accounts}
            accountGroups={accountGroups}
            selectedAccountId={accountId}
            onSelect={(picked) => {
              setAccountId(picked);
              setPicker(null);
            }}
          />
          {target?.pickDate ? (
            <DatePickerModal
              overlay
              visible={picker === 'date'}
              value={date}
              title={I18n.t('transactions.receiptSplit.date_label')}
              onSelect={(picked) => {
                setDate(picked);
                setPicker(null);
              }}
              onClose={() => setPicker(null)}
            />
          ) : null}
        </>
      }
    >
      {target ? (
        <>
          <View className="items-center pt-2.5">
            <View className="h-1 w-10 rounded-full bg-border/60" />
          </View>
          <View className="items-center px-6 pt-4">
            <Text variant="subheading">{markPaid}</Text>
            <Text variant="caption" tone="muted" numberOfLines={1} className="mt-0.5">
              {target.label}
            </Text>
            {typing ? (
              <>
                <View className="mt-4 flex-row items-baseline gap-1">
                  <Text variant="subheading" tone="muted">
                    {symbol}
                  </Text>
                  <Text
                    variant="display"
                    tone={tooMuch ? 'error' : 'default'}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    accessibilityLabel={`${I18n.t('transactions.settleUp.payment_amount')}, ${symbol}${expression || '0'}`}
                  >
                    {expression || '0'}
                  </Text>
                </View>
                <Text variant="caption" tone={tooMuch ? 'error' : 'muted'} className="mt-1">
                  {tooMuch
                    ? I18n.t('transactions.settleUp.payment_too_much', {
                        owed: format(target.owed),
                      })
                    : I18n.t('transactions.settleUp.payment_left_of', {
                        left: format(Math.max(0, normalizeMoneyAmount(target.owed - amount))),
                        total: format(target.total),
                      })}
                </Text>
              </>
            ) : (
              <Text variant="heading" numberOfLines={2} className="mt-4 text-center">
                {target.wholeAmountText}
              </Text>
            )}
          </View>

          {target.hasAccount === false && !target.pickDate ? (
            <View className="mb-3" />
          ) : (
            <View className="mx-4 mb-3 mt-4 rounded-2xl border border-border/25 bg-card/60 px-4">
              {target.hasAccount === false ? null : (
                <SheetRow
                  label={I18n.t(
                    target.direction === 'pay'
                      ? 'transactions.settleUp.paid_from'
                      : 'transactions.settleUp.payment_paid_to',
                  )}
                  value={account?.name ?? I18n.t('common.no_account')}
                  icon={
                    account ? (
                      <AccountLogo
                        logoId={account.logoId}
                        type={account.type}
                        goalEmoji={account.goalEmoji}
                        size={18}
                      />
                    ) : null
                  }
                  chevronColor={themeColors.textMuted}
                  onPress={() => setPicker('account')}
                />
              )}
              {target.pickDate ? (
                <>
                  <View className="h-px bg-border/20" />
                  <SheetRow
                    label={I18n.t('transactions.receiptSplit.date_label')}
                    value={formatRelativeDate(date, settings.locale)}
                    chevronColor={themeColors.textMuted}
                    onPress={() => setPicker('date')}
                  />
                </>
              ) : null}
            </View>
          )}

          {typing ? (
            <MiniNumpad
              key={padKey}
              initialExpression={expression}
              onValueChange={setExpression}
              onConfirm={handleRecord}
              confirmLabel={
                plan?.kind === 'partial' ? I18n.t('transactions.settleUp.part_paid') : markPaid
              }
            />
          ) : (
            <View className="px-4 pt-1">
              <Button onPress={handleRecord} className="w-full">
                <Text>{markPaid}</Text>
              </Button>
            </View>
          )}
        </>
      ) : null}
    </BottomSheetModal>
  );
}

function SheetRow({
  label,
  value,
  icon,
  chevronColor,
  onPress,
}: {
  label: string;
  value: string;
  icon?: React.ReactNode;
  chevronColor: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={() => {
        void triggerHaptic('selection');
        onPress();
      }}
      accessibilityRole="button"
      className="flex-row items-center gap-2 py-3 active:opacity-70"
    >
      <Text variant="body" tone="muted" className="flex-1">
        {label}
      </Text>
      {icon}
      <Text variant="bodyStrong" numberOfLines={1} className="max-w-[55%]">
        {value}
      </Text>
      <ChevronRight size={16} color={chevronColor} />
    </Pressable>
  );
}
