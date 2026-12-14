import { ArrowRight, ChevronDown, ChevronRight, Trash2 } from 'lucide-react-native';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Pressable, View } from 'react-native';

import { AccountLogo, AccountPickerSheet, CurrencyPickerSheet, Text } from '~/components/ui';
import { BottomSheetModal } from '~/components/ui/bottom-sheet-modal';
import { useApp } from '~/context/AppContext';
import {
  evaluateExpression,
  sanitizeInitialAmount,
} from '~/features/transactions/components/editor/calculatorEngine';
import { MiniNumpad } from '~/features/transactions/components/editor/MiniNumpad';
import { PaidByPickerSheet } from '~/features/transactions/components/editor/PaidByPickerSheet';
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
import { normalizeMoneyAmount } from '~/utils/formatters';

import {
  type GroupDebt,
  type OpenShare,
  pairwiseDebts,
  recordPaymentRows,
  settleDebt,
  settlesGroupDebt,
  simplifyDebts,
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
  /** Every member row (removed/left included) so edited/prefilled debts keep their name. */
  allMembers?: readonly AlbumMember[];
  selfId: string;
  /** Open shares with the payment being edited left out. */
  open: readonly OpenShare[];
  /** Whether the group simplifies debts (matching payments settle along that route). */
  simplified?: boolean;
  previous?: readonly AlbumSettlement[];
  /** The group's currencies (never empty), the one a payment starts in first. */
  currencies: readonly string[];
  onClose: () => void;
  /** The account the user's money moved through (null when not theirs, or none). */
  onConfirm: (payment: RecordedPayment, accountId: string | null) => void;
  /**
   * Prefilled values when opened from a balance row: seeds people, currency
   * and amount, while still letting the user change any of them.
   */
  prefill?: RecordedPayment | null;
  /**
   * A payment already recorded, being changed: the sheet opens on it, saves
   * over it, and can delete it (`onDelete`). `open` then leaves it out.
   */
  editing?: RecordedPayment | null;
  /** The existing payment's local account when editing, preserved unless the user picks another. */
  editingAccountId?: string | null;
  onDelete?: () => void;
}

type Side = 'from' | 'to';

export function RecordPaymentSheet({
  visible,
  members,
  allMembers,
  selfId,
  open,
  simplified = false,
  previous,
  currencies,
  onClose,
  onConfirm,
  prefill = null,
  editing = null,
  editingAccountId,
  onDelete,
}: RecordPaymentSheetProps) {
  const debts = useMemo(
    () => (simplified ? simplifyDebts(open) : pairwiseDebts(open)),
    [open, simplified],
  );
  const themeColors = useThemeColors();
  const me = useSelfPerson();
  const { accounts, accountGroups, getAccountById, settings } = useApp();

  const [from, setFrom] = useState(selfId);
  const [to, setTo] = useState<string | null>(null);
  const [picker, setPicker] = useState<Side | 'currency' | 'account' | null>(null);
  const [currency, setCurrency] = useState(currencies[0] ?? '');
  const [expression, setExpression] = useState('');
  const [accountId, setAccountId] = useState<string | null>(null);

  // The pad is remounted for each opening so its pristine seed resets.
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
    const seed = editing ?? prefill;
    const start = seed ? sanitizeInitialAmount(String(normalizeMoneyAmount(seed.amount))) : '';
    setFrom(seed ? seed.from : owedBy ? owedBy.from : selfId);
    setTo(seed ? seed.to : owedBy ? selfId : (owing?.to ?? first));

    setCurrency(seed?.currency ?? (owing ?? owedBy)?.currency ?? currencies[0] ?? '');
    setExpression(start);
    setInitialExpression(start);
    const preservedAccountId =
      editing && editingAccountId && accounts.some((item) => item.id === editingAccountId)
        ? editingAccountId
        : null;
    setAccountId(
      preservedAccountId ?? pickPaybackAccountId(accounts, settings.defaultPaybackAccountId),
    );
    setPicker(null);
    setPadKey((key) => key + 1);
  };
  useEffect(() => {
    if (visible) opening.current();
  }, [visible]);

  const nameOf = (memberId: string | null) =>
    memberId === selfId
      ? I18n.t('albums.activity.you')
      : (members.find((member) => member.id === memberId)?.name ??
        allMembers?.find((member) => member.id === memberId)?.name ??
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
    setPicker(null);
    if (picker === 'from') {
      setFrom(memberId);
      if (to === memberId) setTo(from);
    } else {
      setTo(memberId);
      if (from === memberId) setFrom(to ?? selfId);
    }
  };

  const typed = expression ? evaluateExpression(expression) : 0;
  const amount = Number.isFinite(typed) ? normalizeMoneyAmount(typed) : 0;
  const symbol = currencySymbolForCode(currency);
  const canChangeCurrency = currencies.length > 1;
  // Some group currencies share a symbol, e.g. JPY and CNY.
  const sharedSymbol = currencies.some(
    (code) => code !== currency && currencySymbolForCode(code) === symbol,
  );
  const mine = from === selfId ? 'pay' : to === selfId ? 'receive' : null;

  // Before the first digit, check whether even one cent would use a bill.
  const probe = { from, to: to ?? '', currency, amount: amount > 0 ? amount : 0.01 };
  const settlesDebt =
    !editing && !!to && settlesGroupDebt(debts, probe, { simplified, prefilled: Boolean(prefill) });
  const planned = to
    ? settlesDebt
      ? settleDebt(open, probe, { simplified })
      : recordPaymentRows(open, probe, previous)
    : [];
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
    mine !== null &&
    accounts.length > 0 &&
    planned.some((row) => row.expenseId !== null && (row.from === selfId || row.to === selfId));

  const sideButton = (which: Side) => {
    const memberId = which === 'from' ? from : to;

    const label = nameOf(memberId);
    return (
      <Pressable
        onPress={() => {
          void triggerHaptic('selection');
          setPicker(which);
        }}
        accessibilityRole="button"
        accessibilityLabel={I18n.t(
          which === 'from' ? 'albums.balances.record_paid_by' : 'albums.balances.record_paid_to',
          { name: label },
        )}
        testID={`record-payment-${which}`}
        className="flex-1 items-center active:opacity-70"
      >
        {avatar(memberId, 56)}
        <View className="mt-2 flex-row items-center gap-1">
          <Text variant="bodyStrong" numberOfLines={2} className="shrink text-center">
            {label}
          </Text>
          <ChevronDown size={14} color={themeColors.textMuted} />
        </View>
      </Pressable>
    );
  };

  const chosen = picker === 'from' ? from : to;

  return (
    <BottomSheetModal
      visible={visible}
      onClose={onClose}
      overlay={
        <AccountPickerSheet
          overlay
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
      }
    >
      <View className="items-center pt-2.5">
        <View className="h-1 w-10 rounded-full bg-border/60" />
      </View>
      {editing ? (
        <View className="flex-row items-center justify-center px-4 pt-4">
          <Text variant="heading" className="text-center">
            {I18n.t('albums.balances.record_edit_title')}
          </Text>
          {onDelete ? (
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
      ) : null}

      <View className={cn('flex-row items-start gap-1 px-3', editing ? 'pt-5' : 'pt-6')}>
        {sideButton('from')}
        <View className="h-14 justify-center">
          <ArrowRight size={22} color={themeColors.textMuted} />
        </View>
        {sideButton('to')}
      </View>

      <View className="flex-row items-center justify-center gap-2 px-6 pt-4">
        {canChangeCurrency ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={I18n.t('exchange_rates.choose_currency')}
            accessibilityValue={{ text: currency }}
            testID="record-payment-currency"
            onPress={() => {
              void triggerHaptic('selection');
              setPicker('currency');
            }}
            hitSlop={6}
            className="min-h-11 max-w-[40%] flex-row items-center gap-0.5 active:opacity-70"
          >
            <Text variant="heading" className="shrink" numberOfLines={1} adjustsFontSizeToFit>
              {sharedSymbol ? currency : symbol}
            </Text>
            <ChevronDown size={16} color={themeColors.textMuted} />
          </Pressable>
        ) : null}
        <Text
          variant="display"
          numberOfLines={1}
          adjustsFontSizeToFit
          accessibilityLabel={I18n.t('transactions.settleUp.payment_amount')}
          testID="record-payment-amount"
          className={cn(
            'shrink text-center',
            mine === 'pay' ? 'text-destructive' : mine === 'receive' ? 'text-success' : '',
          )}
        >
          {`${canChangeCurrency ? '' : symbol}${expression || '0'}`}
        </Text>
      </View>

      {showAccount ? (
        <Pressable
          onPress={() => {
            void triggerHaptic('selection');
            setPicker('account');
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
      <PaidByPickerSheet
        visible={picker === 'from' || picker === 'to'}
        title={picker === 'to' ? I18n.t('transactions.settleUp.payment_paid_to') : undefined}
        options={members.map(({ id, name }) => ({
          key: id,
          rowIndex: null,
          name: id === selfId ? (nameOf(id) ?? name) : name,
          partyKey: id === selfId ? null : debtPartyKey(name),
          selected: id === chosen,
        }))}
        onSelect={({ key }) => pick(key)}
        onClose={() => setPicker(null)}
      />
      <CurrencyPickerSheet
        visible={picker === 'currency'}
        selectedCode={currency}
        restrictToCodes={currencies}
        onSelect={setCurrency}
        onClose={() => setPicker(null)}
      />
    </BottomSheetModal>
  );
}
