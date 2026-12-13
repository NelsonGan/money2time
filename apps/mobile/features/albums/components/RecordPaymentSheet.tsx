import { ArrowRight, ChevronDown, ChevronRight, Trash2 } from 'lucide-react-native';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, View } from 'react-native';

import { AccountLogo, AccountPickerSheet, Text } from '~/components/ui';
import { BottomSheetModal } from '~/components/ui/bottom-sheet-modal';
import { useApp } from '~/context/AppContext';
import {
  evaluateExpression,
  sanitizeInitialAmount,
} from '~/features/transactions/components/editor/calculatorEngine';
import { MiniNumpad } from '~/features/transactions/components/editor/MiniNumpad';
import { PersonAvatar } from '~/features/transactions/components/PersonAvatar';
import { debtPartyKey } from '~/features/transactions/lib/debtParty';
import { pickPaybackAccountId } from '~/features/transactions/lib/entryDefaults';
import { useSelfPerson } from '~/hooks/useSelfPerson';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import type { AlbumMember, AlbumSettlement } from '~/types';
import { cn } from '~/utils';
import { currencySymbolForCode } from '~/utils/currency';
import { formatCurrency, normalizeMoneyAmount } from '~/utils/formatters';

import {
  type GroupDebt,
  type OpenShare,
  pairwiseDebts,
  recordPaymentRows,
} from '../lib/groupDebts';

/** A payment as the sheet records it: `from` gave `to` `amount` in `currency`. */
export interface RecordedPayment {
  from: string;
  to: string;
  amount: number;
  currency: string;
}

interface RecordPaymentSheetProps {
  visible: boolean;
  /** The group's live members, the user among them. */
  members: readonly AlbumMember[];
  selfId: string;
  /** Open shares with the payment being edited left out. */
  open: readonly OpenShare[];
  previous?: readonly AlbumSettlement[];
  /** The group's currencies (never empty), the one a payment starts in first. */
  currencies: readonly string[];
  onClose: () => void;
  /** The account the user's money moved through (null when not theirs, or none). */
  onConfirm: (payment: RecordedPayment, accountId: string | null) => void;
  /**
   * A payment already recorded, being changed: the sheet opens on it, saves
   * over it, and can delete it (`onDelete`). `debts` then leave it out.
   */
  editing?: RecordedPayment | null;
  onDelete?: () => void;
}

type Side = 'from' | 'to';

/**
 * Record a payment: any member gave any other any amount (cash handed over,
 * a bank transfer), with no debt to pick first. Two avatars say who paid
 * whom; tapping one picks it from the member chips below. What the payer owes
 * the other is paid by it as Settle up would; anything past that is owed back
 * the other way, which the line under the amount says before it is recorded.
 */
export function RecordPaymentSheet({
  visible,
  members,
  selfId,
  open,
  previous,
  currencies,
  onClose,
  onConfirm,
  editing = null,
  onDelete,
}: RecordPaymentSheetProps) {
  const debts = useMemo(() => pairwiseDebts(open), [open]);
  const themeColors = useThemeColors();
  const me = useSelfPerson();
  const { accounts, accountGroups, getAccountById, settings } = useApp();

  const [from, setFrom] = useState(selfId);
  const [to, setTo] = useState<string | null>(null);
  const [side, setSide] = useState<Side>('to');
  const [currency, setCurrency] = useState(currencies[0] ?? '');
  const [expression, setExpression] = useState('');
  const [accountId, setAccountId] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  // The pad is remounted for each opening, so it starts empty.
  const [padKey, setPadKey] = useState(0);
  const [initialExpression, setInitialExpression] = useState('');

  // Seeded as the sheet opens: the user pays whoever they owe the most; else
  // whoever owes the user the most pays them; else the user pays the first
  // other member. Paybacks' account by default.
  const opening = useRef<() => void>(() => {});
  opening.current = () => {
    const largest = (list: readonly GroupDebt[]) =>
      [...list].sort((a, b) => b.amount - a.amount)[0] ?? null;
    const owing = largest(debts.filter((debt) => debt.from === selfId));
    const owedBy = owing ? null : largest(debts.filter((debt) => debt.to === selfId));
    const first = members.find((member) => member.id !== selfId)?.id ?? null;
    // As the pad holds it ("50.00"), so the amount shown is the one edited;
    // the first digit typed replaces it.
    const start = editing ? sanitizeInitialAmount(String(editing.amount)) : '';
    setFrom(editing ? editing.from : owedBy ? owedBy.from : selfId);
    setTo(editing ? editing.to : owedBy ? selfId : (owing?.to ?? first));
    setSide(editing || !owedBy ? 'to' : 'from');
    setCurrency(editing?.currency ?? (owing ?? owedBy)?.currency ?? currencies[0] ?? '');
    setExpression(start);
    setInitialExpression(start);
    setAccountId(pickPaybackAccountId(accounts, settings.defaultPaybackAccountId));
    setPickerOpen(false);
    setPadKey((key) => key + 1);
  };
  useEffect(() => {
    if (visible) opening.current();
  }, [visible]);

  const nameOf = (memberId: string | null) =>
    memberId === selfId
      ? I18n.t('albums.activity.you')
      : (members.find((member) => member.id === memberId)?.name ??
        I18n.t('transactions.settleUp.someone'));
  const avatar = (memberId: string | null, size: number) => {
    const isSelf = memberId === selfId;
    const name = (isSelf ? me.name : nameOf(memberId)) ?? null;
    return (
      <PersonAvatar
        name={name}
        partyKey={isSelf ? null : debtPartyKey(name)}
        size={size}
        imageUri={isSelf ? me.avatarUri : null}
      />
    );
  };

  // Picking someone for one side who is on the other swaps the two.
  const pick = (memberId: string) => {
    void triggerHaptic('selection');
    const other = side === 'from' ? to : from;
    if (side === 'from') {
      setFrom(memberId);
      if (other === memberId) setTo(from);
    } else {
      setTo(memberId);
      if (other === memberId) setFrom(to ?? selfId);
    }
  };

  const typed = expression ? evaluateExpression(expression) : 0;
  const amount = Number.isFinite(typed) ? normalizeMoneyAmount(typed) : 0;
  const symbol = currencySymbolForCode(currency);
  const format = (value: number) => formatCurrency(value, symbol);
  const mine = from === selfId ? 'pay' : to === selfId ? 'receive' : null;

  // What the payer owes the other now, which the payment pays first, and
  // what the other owes the payer, which it adds to.
  const owedOf = (a: string | null, b: string | null) =>
    debts.find((debt) => debt.from === a && debt.to === b && debt.currency === currency)?.amount ??
    0;
  const owed = owedOf(from, to);
  const net = normalizeMoneyAmount(owed - owedOf(to, from));
  // Before the first digit, check whether even one cent would use a bill.
  const planned = to
    ? recordPaymentRows(open, { from, to, currency, amount: amount > 0 ? amount : 0.01 }, previous)
    : [];
  const after = normalizeMoneyAmount(net - amount);

  /** "Sam owes you", "You owe Sam", "Sam owes Ali": `a` owing `b`. */
  const owesLine = (a: string | null, b: string | null) =>
    a === selfId
      ? I18n.t('transactions.settleUp.section_you_owe', { name: nameOf(b) })
      : b === selfId
        ? I18n.t('albums.balances.owes_you', { name: nameOf(a) })
        : I18n.t('albums.balances.owes', { from: nameOf(a), to: nameOf(b) });
  // Where the two stand now, then after the payment: "Sam owes you RM300 ·
  // RM180 left after this", or "After this: you owe Sam RM20".
  const effect = (() => {
    // A routed payment reduces several debts, so a single pair's
    // before/after line would claim the wrong balance.
    if (!to || planned.some((row) => row.from !== from && row.from !== to)) return null;
    const now =
      net > 0.005
        ? `${owesLine(from, to)} ${format(net)}`
        : net < -0.005
          ? `${owesLine(to, from)} ${format(-net)}`
          : null;
    if (!(amount > 0)) return now;
    const then =
      net > 0.005 && after > 0.005
        ? I18n.t('albums.balances.record_left', { left: format(after) })
        : Math.abs(after) <= 0.005
          ? I18n.t('albums.balances.record_settles')
          : I18n.t('albums.balances.record_then', {
              after:
                after > 0
                  ? `${owesLine(from, to)} ${format(after)}`
                  : `${owesLine(to, from)} ${format(-after)}`,
            });
    return now ? `${now} · ${then}` : then;
  })();

  const canRecord = !!to && to !== from && amount > 0;
  const confirm = () => {
    if (!canRecord || !to) {
      void triggerHaptic('warning');
      return;
    }
    void triggerHaptic('success');
    onConfirm({ from, to, amount, currency }, showAccount ? accountId : null);
  };

  const confirmDelete = () => {
    if (!onDelete) return;
    void triggerHaptic('selection');
    Alert.alert(I18n.t('albums.balances.record_delete_title'), '', [
      { text: I18n.t('common.cancel'), style: 'cancel' },
      { text: I18n.t('common.delete'), style: 'destructive', onPress: onDelete },
    ]);
  };

  const account = accountId ? getAccountById(accountId) : null;
  // The account the user's money moved through: only what pays a debt goes
  // on it (a payment past one is the group's alone).
  const showAccount =
    mine !== null && accounts.length > 0 && planned.some((row) => row.expenseId !== null);

  const sideButton = (which: Side) => {
    const memberId = which === 'from' ? from : to;
    const active = side === which;
    const label = nameOf(memberId);
    return (
      <Pressable
        onPress={() => {
          void triggerHaptic('selection');
          setSide(which);
        }}
        accessibilityRole="button"
        accessibilityState={{ selected: active }}
        accessibilityLabel={I18n.t(
          which === 'from' ? 'albums.balances.record_paid_by' : 'albums.balances.record_paid_to',
          { name: label },
        )}
        testID={`record-payment-${which}`}
        className="w-28 items-center active:opacity-70"
      >
        <View
          className={cn(
            'rounded-full border-2 p-0.5',
            active ? 'border-primary' : 'border-transparent',
          )}
        >
          {avatar(memberId, 56)}
        </View>
        <View className="mt-1.5 flex-row items-center gap-0.5">
          <Text
            variant="bodyStrong"
            numberOfLines={1}
            className={cn('max-w-[88px]', active ? 'text-primary' : '')}
          >
            {label}
          </Text>
          <ChevronDown size={14} color={active ? themeColors.primary : themeColors.textMuted} />
        </View>
      </Pressable>
    );
  };

  const chosen = side === 'from' ? from : to;

  return (
    <BottomSheetModal
      visible={visible}
      onClose={onClose}
      overlay={
        <AccountPickerSheet
          overlay
          visible={pickerOpen}
          onClose={() => setPickerOpen(false)}
          accounts={accounts}
          accountGroups={accountGroups}
          selectedAccountId={accountId}
          onSelect={(picked) => {
            setAccountId(picked);
            setPickerOpen(false);
          }}
        />
      }
    >
      <View className="items-center pt-2.5">
        <View className="h-1 w-10 rounded-full bg-border/60" />
      </View>
      <View className="flex-row items-center justify-center px-4 pt-4">
        <Text variant="heading" className="text-center">
          {I18n.t(editing ? 'albums.balances.record_edit_title' : 'albums.balances.record_payment')}
        </Text>
        {editing && onDelete ? (
          <Pressable
            onPress={confirmDelete}
            accessibilityRole="button"
            accessibilityLabel={I18n.t('common.delete')}
            hitSlop={10}
            testID="record-payment-delete"
            className="absolute right-4 top-4 h-8 w-8 items-center justify-center rounded-full bg-destructive/10 active:opacity-70"
          >
            <Trash2 size={16} color={themeColors.error} />
          </Pressable>
        ) : null}
      </View>

      <View className="flex-row items-center justify-center gap-2 pt-4">
        {sideButton('from')}
        <ArrowRight size={22} color={themeColors.textMuted} />
        {sideButton('to')}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-2 px-4 pt-3.5"
        // Centred while the chips fit; scrolled once they do not.
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
        className="grow-0"
      >
        {members.map((member) => {
          const selected = member.id === chosen;
          return (
            <Pressable
              key={member.id}
              onPress={() => pick(member.id)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              testID={`record-payment-member-${member.id}`}
              className={cn(
                'rounded-full border px-4 py-1.5 active:opacity-70',
                selected ? 'border-primary bg-primary/10' : 'border-border/30 bg-secondary/40',
              )}
            >
              <Text
                variant="caption"
                numberOfLines={1}
                className={cn('font-semibold', selected ? 'text-primary' : '')}
              >
                {nameOf(member.id)}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {currencies.length > 1 ? (
        <View className="flex-row justify-center gap-1.5 pt-3">
          {currencies.map((code) => (
            <Pressable
              key={code}
              onPress={() => {
                void triggerHaptic('selection');
                setCurrency(code);
              }}
              accessibilityRole="button"
              accessibilityState={{ selected: code === currency }}
              className={cn(
                'rounded-full px-3 py-1 active:opacity-70',
                code === currency ? 'bg-secondary' : '',
              )}
            >
              <Text variant="caption" tone={code === currency ? undefined : 'muted'}>
                {code}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      <View className="items-center px-6 pt-3">
        <Text
          variant="display"
          numberOfLines={1}
          adjustsFontSizeToFit
          accessibilityLabel={I18n.t('transactions.settleUp.payment_amount')}
          testID="record-payment-amount"
          className={cn(
            'text-center',
            mine === 'pay' ? 'text-destructive' : mine === 'receive' ? 'text-success' : '',
          )}
        >
          {`${symbol}${expression || '0'}`}
        </Text>
        <Text
          variant="caption"
          tone="muted"
          numberOfLines={2}
          className="mt-1 min-h-[16px] text-center"
        >
          {effect ?? ''}
        </Text>
      </View>

      {showAccount ? (
        <Pressable
          onPress={() => {
            void triggerHaptic('selection');
            setPickerOpen(true);
          }}
          accessibilityRole="button"
          className="mx-4 mt-4 flex-row items-center gap-2 rounded-2xl border border-border/25 bg-card/60 px-4 py-3 active:opacity-70"
        >
          <Text variant="body" tone="muted" className="flex-1">
            {I18n.t(
              mine === 'pay'
                ? 'transactions.settleUp.paid_from'
                : 'transactions.settleUp.payment_paid_to',
            )}
          </Text>
          {account ? (
            <AccountLogo
              logoId={account.logoId}
              type={account.type}
              goalEmoji={account.goalEmoji}
              size={18}
            />
          ) : null}
          <Text variant="bodyStrong" numberOfLines={1} className="max-w-[55%]">
            {account?.name ?? I18n.t('common.no_account')}
          </Text>
          <ChevronRight size={16} color={themeColors.textMuted} />
        </Pressable>
      ) : null}

      <View className="pt-3">
        <MiniNumpad
          key={padKey}
          initialExpression={initialExpression}
          onValueChange={setExpression}
          onConfirm={confirm}
          confirmLabel={I18n.t(editing ? 'common.save' : 'albums.balances.record_others_confirm')}
        />
      </View>
    </BottomSheetModal>
  );
}
