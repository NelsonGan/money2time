import { useMemo } from 'react';
import { Pressable, View } from 'react-native';

import { AccountLogo, CategoryEmoji, SubscriptionLogo, Text } from '~/components/ui';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { useApp, useTransactions } from '~/context/AppContext';
import { TransactionItem } from '~/features/transactions/components';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import type { AccountType, TransactionWithRelations } from '~/types';
import { withColorAlpha } from '~/utils/color';

import type { Dataset } from '../../engine/types';
import { formatCell, formatDayKey, formatMoney, formatPercent } from '../format';

/**
 * Entries as the Calendar shows them: the app's own transaction rows, looked
 * up by id so they carry the icon, account, hours and split badge, and open
 * the entry when tapped.
 */
export function TransactionRows({
  dataset,
  limit,
  onOpenTransaction,
}: {
  dataset: Dataset;
  limit?: number;
  onOpenTransaction: (transaction: TransactionWithRelations) => void;
}) {
  const { settings, getTrueHourlyRateForDate } = useApp();
  const { transactions } = useTransactions();
  const byId = useMemo(() => new Map(transactions.map((tx) => [tx.id, tx])), [transactions]);
  const display = useMemo(
    () => ({
      currencySymbol: settings.currencySymbol,
      displayMode: settings.displayMode,
      workdayDisplayEnabled: settings.workdayDisplayEnabled,
      workingHoursPerDay: settings.workingHoursPerDay,
    }),
    [
      settings.currencySymbol,
      settings.displayMode,
      settings.workdayDisplayEnabled,
      settings.workingHoursPerDay,
    ],
  );
  const rows = dataset.rows
    .map((row) => (typeof row._id === 'string' ? byId.get(row._id) : undefined))
    .filter((tx): tx is TransactionWithRelations => !!tx)
    .slice(0, limit ?? 8);
  return (
    <View>
      {rows.map((tx) => (
        <TransactionItem
          key={tx.id}
          transaction={tx}
          onPressTransaction={onOpenTransaction}
          showDateInSubtitle
          compact
          hideAccent
          disableAnimations
          settings={display}
          getTrueHourlyRateForDate={getTrueHourlyRateForDate}
        />
      ))}
    </View>
  );
}

function Progress({ value, color }: { value: number; color: string }) {
  return (
    <View
      className="h-2 overflow-hidden rounded-full"
      style={{ backgroundColor: withColorAlpha(color, 0.14) }}
    >
      <View
        className="h-2 rounded-full"
        style={{ width: `${Math.min(100, Math.max(2, value * 100))}%`, backgroundColor: color }}
      />
    </View>
  );
}

/** Budget lines with how much of each is used; over budget in the warning colour. */
export function BudgetBars({
  dataset,
  symbol,
  limit,
}: {
  dataset: Dataset;
  symbol: string;
  limit?: number;
}) {
  const colors = useThemeColors();
  const meta = dataset.meta;
  const totalUsed = typeof meta.used === 'number' ? meta.used : null;
  const timeUsed = typeof meta.time_used === 'number' ? meta.time_used : null;
  const lines = dataset.rows.filter((row) => typeof row.used === 'number').slice(0, limit ?? 8);
  const tone = (used: number) =>
    used > 1 ? colors.error : used > (timeUsed ?? 1) + 0.1 ? colors.accent : colors.success;
  return (
    <View className="gap-3" {...REPLAY_PRIVATE}>
      {totalUsed !== null ? (
        <View className="gap-1.5">
          <View className="flex-row items-baseline justify-between">
            <Text variant="bodyStrong">
              {`${formatMoney(Number(meta.spent) || 0, symbol)} / ${formatMoney(Number(meta.total_budget) || 0, symbol)}`}
            </Text>
            <Text variant="caption" style={{ color: tone(totalUsed) }}>
              {formatPercent(totalUsed)}
            </Text>
          </View>
          <Progress value={totalUsed} color={tone(totalUsed)} />
        </View>
      ) : null}
      {lines.map((row, index) => {
        const used = Number(row.used);
        return (
          <View
            key={`${String(row._key ?? row.label)}-${index}`}
            className="flex-row items-center gap-2.5"
          >
            <View className="h-7 w-7 items-center justify-center">
              <CategoryEmoji icon={typeof row._icon === 'string' ? row._icon : null} size={22} />
            </View>
            <View className="min-w-0 flex-1 gap-1">
              <View className="flex-row items-baseline gap-2">
                <Text
                  variant="caption"
                  numberOfLines={1}
                  className="min-w-0 flex-1"
                  style={{ color: colors.text }}
                >
                  {String(row.label)}
                </Text>
                <Text variant="caption" tone="muted">
                  {`${formatMoney(Number(row.spent) || 0, symbol)} / ${formatMoney(Number(row.budget) || 0, symbol)}`}
                </Text>
                <Text
                  variant="caption"
                  style={{ color: tone(used), minWidth: 36, textAlign: 'right' }}
                >
                  {formatPercent(used)}
                </Text>
              </View>
              <Progress value={used} color={tone(used)} />
            </View>
          </View>
        );
      })}
    </View>
  );
}

const ACCOUNT_TYPES: AccountType[] = ['debit', 'credit', 'goal', 'loan'];

/** Balances, savings goals with their progress, and what is owed on cards and loans. */
export function AccountsList({
  dataset,
  symbol,
  limit,
}: {
  dataset: Dataset;
  symbol: string;
  limit?: number;
}) {
  const colors = useThemeColors();
  const { accounts } = useApp();
  const byId = useMemo(() => new Map(accounts.map((a) => [a.id, a])), [accounts]);
  const rows = dataset.rows.slice(0, limit ?? 10);
  return (
    <View className="gap-3" {...REPLAY_PRIVATE}>
      {rows.map((row, index) => {
        const account = typeof row._id === 'string' ? byId.get(row._id) : undefined;
        const type = ACCOUNT_TYPES.includes(row.type as AccountType)
          ? (row.type as AccountType)
          : 'debit';
        const owed = row.owed === true;
        const progress = typeof row.progress === 'number' ? row.progress : null;
        const currency = typeof row.currency === 'string' ? row.currency : undefined;
        const balance = Number(row.balance) || 0;
        return (
          <View key={`${String(row._id ?? row.name)}-${index}`} className="gap-1.5">
            <View className="flex-row items-center gap-2.5">
              <AccountLogo
                logoId={account?.logoId ?? null}
                type={type}
                goalEmoji={account?.goalEmoji ?? null}
                size={28}
              />
              <Text
                variant="caption"
                numberOfLines={1}
                className="min-w-0 flex-1"
                style={{ color: colors.text }}
              >
                {String(row.name)}
              </Text>
              <Text variant="caption" style={{ color: owed ? colors.error : colors.text }}>
                {`${owed ? '−' : ''}${formatCell(Math.abs(balance), 'money', currency && currency !== dataset.meta.currency ? `${currency} ` : symbol)}`}
              </Text>
            </View>
            {progress !== null ? (
              <View className="flex-row items-center gap-2 pl-[38px]">
                <View className="flex-1">
                  <Progress
                    value={progress}
                    color={progress >= 1 ? colors.success : colors.primary}
                  />
                </View>
                <Text variant="caption" tone="muted">
                  {`${formatPercent(progress)} · ${formatMoney(Number(row.target) || 0, symbol)}`}
                </Text>
              </View>
            ) : null}
          </View>
        );
      })}
      {typeof dataset.meta.net_worth === 'number' ? (
        <View className="flex-row items-baseline justify-between border-t border-border/40 pt-2.5">
          <Text variant="caption" tone="muted">
            {I18n.t('assistant.net_worth')}
          </Text>
          <Text variant="bodyStrong">{formatMoney(dataset.meta.net_worth, symbol)}</Text>
        </View>
      ) : null}
    </View>
  );
}

/** Subscriptions and bills: logo, how often, next date and amount, with the monthly total. */
export function RecurringList({
  dataset,
  symbol,
  limit,
  onOpenRule,
}: {
  dataset: Dataset;
  symbol: string;
  limit?: number;
  onOpenRule?: (ruleId: string) => void;
}) {
  const colors = useThemeColors();
  const rows = dataset.rows.slice(0, limit ?? 8);
  return (
    <View className="gap-1" {...REPLAY_PRIVATE}>
      {rows.map((row, index) => {
        const logo = typeof row._logo === 'string' ? row._logo : null;
        const icon = typeof row._icon === 'string' ? row._icon : null;
        const next = typeof row.next === 'string' ? formatDayKey(row.next) : null;
        return (
          <Pressable
            key={`${String(row._id ?? row.name)}-${index}`}
            accessibilityRole={onOpenRule && typeof row._id === 'string' ? 'button' : undefined}
            disabled={!onOpenRule || typeof row._id !== 'string'}
            onPress={() => typeof row._id === 'string' && onOpenRule?.(row._id)}
            className="flex-row items-center gap-2.5 py-1.5"
          >
            <View className="h-8 w-8 items-center justify-center">
              {logo ? (
                <SubscriptionLogo logoId={logo} size={28} />
              ) : (
                <CategoryEmoji icon={icon} size={24} />
              )}
            </View>
            <View className="min-w-0 flex-1">
              <Text variant="caption" numberOfLines={1} style={{ color: colors.text }}>
                {String(row.name)}
              </Text>
              {next ? (
                <Text variant="caption" tone="muted" numberOfLines={1}>
                  {I18n.t('assistant.next_on', { date: next })}
                </Text>
              ) : null}
            </View>
            <View className="items-end">
              <Text variant="caption" style={{ color: colors.text }}>
                {formatMoney(Number(row.amount) || 0, symbol)}
              </Text>
              {/* The monthly cost only when it differs (a yearly or weekly payment). */}
              {Math.abs((Number(row.per_month) || 0) - (Number(row.amount) || 0)) >= 0.01 ? (
                <Text variant="caption" tone="muted">
                  {I18n.t('assistant.per_month_short', {
                    amount: formatMoney(Number(row.per_month) || 0, symbol),
                  })}
                </Text>
              ) : null}
            </View>
          </Pressable>
        );
      })}
      {typeof dataset.meta.per_month_total === 'number' ? (
        <View className="mt-1 flex-row items-baseline justify-between border-t border-border/40 pt-2.5">
          <Text variant="caption" tone="muted">
            {I18n.t('assistant.per_month_total')}
          </Text>
          <Text variant="bodyStrong">{formatMoney(dataset.meta.per_month_total, symbol)}</Text>
        </View>
      ) : null}
    </View>
  );
}
