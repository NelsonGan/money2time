import { ChevronRight, CircleSlash, type LucideIcon, Repeat } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import { DatePickerModal } from '~/components/datePicker';
import {
  ACCOUNT_PICKER_ICON_SIZE,
  AccountLogo,
  type AccountPickerChoice,
  AccountPickerSheet,
  buildCategoryPickerOptions,
  CategoryEmoji,
  CategoryPickerSheet,
  Text,
} from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { InvestmentLogo } from '~/features/investments/components/InvestmentLogo';
import { formatPastDay } from '~/features/investments/lib/investmentFormat';
import { soloAccountIds } from '~/features/investments/lib/soloInvestments';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import type { Account, InvestmentHolding } from '~/types';
import { isAccountArchived } from '~/utils/accountArchive';
import { resolveRate } from '~/utils/currency';
import { dayKeyFromDateLocal } from '~/utils/formatters';

/** A day: up to today for what happened, or from today on (`from`) for what is still to come; `any` takes both. */
export function DayField({
  value,
  onChange,
  label = String(I18n.t('investments.date')),
  labelled = true,
  from,
  disabled = false,
}: {
  value: string;
  onChange: (day: string) => void;
  label?: string;
  /** Whether the label shows over the field, or is only read out. */
  labelled?: boolean;
  from?: 'today' | 'any';
  /** Only tells the day. */
  disabled?: boolean;
}) {
  const { settings } = useApp();
  const themeColors = useThemeColors();
  const [open, setOpen] = useState(false);
  const shown = formatPastDay(value, settings.locale);
  return (
    <View>
      {labelled ? (
        <Text variant="label" tone="muted" className="mb-2.5 px-1">
          {label}
        </Text>
      ) : null}
      <Pressable
        onPress={() => {
          void triggerHaptic('selection');
          setOpen(true);
        }}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        accessibilityLabel={`${label}, ${shown}`}
        className="h-[54px] flex-row items-center justify-between rounded-[22px] border border-border/30 bg-card px-4"
      >
        <Text variant="body" tone={disabled ? 'muted' : undefined} numberOfLines={1}>
          {shown}
        </Text>
        {disabled ? null : <ChevronRight size={16} color={themeColors.textMuted} />}
      </Pressable>
      <DatePickerModal
        visible={open}
        value={value}
        title={label}
        onSelect={(day) => {
          const today = dayKeyFromDateLocal(new Date());
          const outside = from === 'today' ? day < today : from !== 'any' && day > today;
          onChange(outside ? today : day);
          setOpen(false);
        }}
        onClose={() => setOpen(false)}
      />
    </View>
  );
}

/** Chosen instead of an account: the app should touch none of them. */
export const NOT_TRACKED = 'none';
/** Chosen instead of an account: what was paid out bought more at once. */
export const REINVESTED = 'reinvested';
/** Chosen instead of an account: it was never paid out, as EPF credits its dividend. */
export const KEPT_IN = 'kept_in';

/** The choice of no account, as a picker lists it. */
export function notTrackedChoice(): AccountPickerChoice {
  return {
    value: NOT_TRACKED,
    label: String(I18n.t('investments.not_tracked')),
    icon: <ChoiceIcon icon={CircleSlash} />,
  };
}

/** Stands where an account's logo does, for a choice that is not an account. */
function ChoiceIcon({ icon: Icon }: { icon: LucideIcon }) {
  const themeColors = useThemeColors();
  return (
    <View
      className="items-center justify-center bg-secondary"
      // The corners AccountLogo gives a logo.
      style={{
        width: ACCOUNT_PICKER_ICON_SIZE,
        height: ACCOUNT_PICKER_ICON_SIZE,
        borderRadius: Math.round(ACCOUNT_PICKER_ICON_SIZE * 0.22),
      }}
    >
      <Icon size={16} color={themeColors.textMuted} />
    </View>
  );
}

/**
 * Where a purchase was paid from, or a sale paid to: the investment account's
 * own cash, another account, or nowhere the app should touch.
 */
export function MoneyAccountField({
  account,
  currency,
  type,
  value,
  onChange,
  reinvestsIn,
  keptIn,
}: {
  /** The account it is in, whose cash can pay; null for one that has none of its own. */
  account: Account | null;
  /** What the investment is priced in. An account with no rate from it cannot pay or be paid. */
  currency: string;
  type: 'buy' | 'sell';
  value: string | null;
  onChange: (accountId: string | null) => void;
  /** Offers `REINVESTED` too, through the investment account's cash, kept in this currency. */
  reinvestsIn?: string;
  /** Offers `KEPT_IN` first, in this investment. */
  keptIn?: Pick<InvestmentHolding, 'name' | 'logoId' | 'kind'>;
}) {
  const { accounts, accountGroups, investmentHoldings, rateTable } = useApp();
  const themeColors = useThemeColors();
  const [open, setOpen] = useState(false);
  const choices = useMemo(() => {
    const list: AccountPickerChoice[] = [];
    if (keptIn) {
      list.push({
        value: KEPT_IN,
        label: String(I18n.t('investments.kept_in', { name: keptIn.name })),
        icon: (
          <InvestmentLogo
            logoId={keptIn.logoId}
            kind={keptIn.kind}
            size={ACCOUNT_PICKER_ICON_SIZE}
          />
        ),
      });
    }
    list.push(notTrackedChoice());
    if (reinvestsIn && resolveRate(currency, reinvestsIn, rateTable) !== null) {
      list.push({
        value: REINVESTED,
        label: String(I18n.t('investments.reinvested')),
        icon: <ChoiceIcon icon={Repeat} />,
      });
    }
    return list;
  }, [currency, keptIn, rateTable, reinvestsIn]);
  const payable = useMemo(() => {
    const solo = soloAccountIds(investmentHoldings);
    const pays = (other: Account) => resolveRate(currency, other.currency, rateTable) !== null;
    const own = account && (pays(account) || value === account.id) ? account : null;
    return [
      ...(own
        ? [{ ...own, name: String(I18n.t('investments.account_cash', { name: own.name })) }]
        : []),
      ...accounts.filter(
        (other) =>
          other.id !== account?.id &&
          // An investment on its own has no cash to pay with. One a transfer
          // already goes to or comes from stays.
          (other.id === value || !solo.has(other.id)) &&
          // The one already picked stays, even archived since.
          (other.id === value ||
            ((other.type === 'debit' || other.type === 'goal' || other.type === 'investment') &&
              !isAccountArchived(other) &&
              pays(other))),
      ),
    ];
  }, [account, accounts, currency, investmentHoldings, rateTable, value]);
  const label = String(I18n.t(type === 'buy' ? 'investments.paid_from' : 'investments.paid_to'));
  const selected = value ?? NOT_TRACKED;
  const choice = choices.find((item) => item.value === selected);
  const picked = payable.find(({ id }) => id === selected);
  const shown = choice?.label ?? picked?.name ?? String(I18n.t('ui.select.placeholder'));
  return (
    <View>
      <Text variant="label" tone="muted" className="mb-2.5 px-1">
        {label}
      </Text>
      <Pressable
        onPress={() => {
          void triggerHaptic('selection');
          setOpen(true);
        }}
        accessibilityRole="button"
        accessibilityLabel={`${label}, ${shown}`}
        className="h-[54px] flex-row items-center gap-3 rounded-[22px] border border-border/30 bg-card px-4"
      >
        {choice?.icon ??
          (picked ? (
            <AccountLogo
              logoId={picked.logoId}
              type={picked.type}
              goalEmoji={picked.goalEmoji}
              size={ACCOUNT_PICKER_ICON_SIZE}
            />
          ) : null)}
        <Text variant="body" numberOfLines={1} className="flex-1">
          {shown}
        </Text>
        <ChevronRight size={16} color={themeColors.textMuted} />
      </Pressable>
      <AccountPickerSheet
        title={label}
        visible={open}
        onClose={() => setOpen(false)}
        choices={choices}
        accounts={payable}
        accountGroups={accountGroups}
        // The investment account's own cash can pay even when it stands alone.
        includeSolo
        selectedAccountId={selected}
        onSelect={(next) => {
          onChange(next === NOT_TRACKED ? null : next);
          setOpen(false);
        }}
      />
    </View>
  );
}

/** The income category money paid out is filed under. */
export function IncomeCategoryField({
  value,
  error,
  onChange,
}: {
  value: string | null;
  error?: string;
  onChange: (categoryId: string) => void;
}) {
  const { categories } = useApp();
  const themeColors = useThemeColors();
  const [open, setOpen] = useState(false);
  const income = useMemo(
    () => categories.filter((category) => category.type === 'income'),
    [categories],
  );
  const options = useMemo(() => buildCategoryPickerOptions(income), [income]);
  const picked = income.find((category) => category.id === value);
  const label = String(I18n.t('transactions.editor.category'));
  return (
    <View>
      <Text variant="label" tone="muted" className="mb-2.5 px-1">
        {label}
      </Text>
      <Pressable
        onPress={() => {
          void triggerHaptic('selection');
          setOpen(true);
        }}
        accessibilityRole="button"
        accessibilityLabel={`${label}, ${picked?.name ?? I18n.t('transactions.editor.choose_category')}`}
        className="h-[54px] flex-row items-center gap-3 rounded-[22px] border border-border/30 bg-card px-4"
      >
        {picked ? <CategoryEmoji icon={picked.icon} size={22} /> : null}
        <Text
          variant="body"
          tone={picked ? undefined : 'muted'}
          numberOfLines={1}
          className="flex-1"
        >
          {picked?.name ?? I18n.t('transactions.editor.choose_category')}
        </Text>
        <ChevronRight size={16} color={themeColors.textMuted} />
      </Pressable>
      {error ? (
        <Text variant="caption" className="mt-1.5 px-1 text-destructive">
          {error}
        </Text>
      ) : null}
      <CategoryPickerSheet
        allowParentSelection
        visible={open}
        onClose={() => setOpen(false)}
        parents={options.parents}
        childByParent={options.childByParent}
        selectedCategoryId={value}
        onSelect={(categoryId) => {
          onChange(categoryId);
          setOpen(false);
        }}
      />
    </View>
  );
}
