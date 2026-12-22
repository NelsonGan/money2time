import { Bell, Check, Clock, Search } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AccountLogo, CategoryEmoji, Text } from '~/components/ui';
import { resolveCardDesignAppearance } from '~/constants/cardDesigns';
import { cardsForLogo } from '~/constants/issuerCards';
import { useApp } from '~/context/AppContext';
import { AllocationBar } from '~/features/investments/components/AllocationBar';
import { GainPill } from '~/features/investments/components/GainPill';
import { InvestmentLogo } from '~/features/investments/components/InvestmentLogo';
import { formatGainRatio } from '~/features/investments/lib/investmentFormat';
import {
  CardDesignBackground,
  CardDesignPreview,
} from '~/features/settings/components/AccountCardDesign';
import { billDueDaysBeforeLabel } from '~/features/settings/screens/notificationCopy';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { BILL_DUE_DAYS_BEFORE_OPTIONS } from '~/services/notifications.shared';
import { withColorAlpha } from '~/utils/color';
import { dayKeyFromDateLocal, formatShortDate, formatTimeOfDay } from '~/utils/formatters';

import { homeMoney } from './GroupsTimesReceiptsShowcases';

interface ShowcaseProps {
  width: number;
}

// The showcases draw the real screens in miniature, with the app's own copy.

function hairlineTop(color: string) {
  return { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: withColorAlpha(color, 0.3) };
}

const HOLDINGS = [
  { name: 'Apple', logoId: 'stock/apple', kind: 'stock', units: '25', value: 5240, invested: 4433 },
  {
    name: 'Bitcoin',
    logoId: 'crypto/bitcoin',
    kind: 'crypto',
    units: '0.02 BTC',
    value: 3180,
    invested: 2418,
  },
  { name: 'Gold', logoId: 'metal/gold', kind: 'metal', units: '15 g', value: 2060, invested: 2089 },
] as const;

/** A portfolio: its worth, its gain, how it splits, and what each holding made. */
export function InvestmentsShowcase({ width }: ShowcaseProps) {
  const colors = useThemeColors();
  const { settings } = useApp();
  const worth = HOLDINGS.reduce((sum, { value }) => sum + value, 0);
  const invested = HOLDINGS.reduce((sum, holding) => sum + holding.invested, 0);
  const gain = worth - invested;

  return (
    <View
      className="overflow-hidden rounded-[20px] border border-border/30 bg-card"
      style={[styles.lifted, { width }]}
    >
      <View className="gap-2 px-3.5 pt-3 pb-3">
        <Text variant="caption" tone="muted" numberOfLines={1}>
          {I18n.t('investments.total_value')}
        </Text>
        <View className="flex-row items-center gap-2">
          <Text
            variant="headingSm"
            className="min-w-0 flex-1"
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {homeMoney(worth, settings)}
          </Text>
          <GainPill amount={`+${homeMoney(gain, settings)}`} ratio={gain / invested} />
        </View>
        <AllocationBar
          legend={false}
          slices={HOLDINGS.map(({ kind, value }) => ({ kind, value, ratio: value / worth }))}
        />
      </View>
      {HOLDINGS.map((holding) => {
        const ratio = (holding.value - holding.invested) / holding.invested;
        return (
          <View key={holding.logoId} style={[styles.row, hairlineTop(colors.border)]}>
            <InvestmentLogo logoId={holding.logoId} kind={holding.kind} size={32} />
            <View className="min-w-0 flex-1">
              <Text variant="caption" className="font-semibold text-foreground" numberOfLines={1}>
                {holding.name}
              </Text>
              <Text className="text-[11px] leading-[15px] text-muted-foreground" numberOfLines={1}>
                {holding.units}
              </Text>
            </View>
            <View className="items-end">
              <Text variant="caption" className="font-bold text-foreground" numberOfLines={1}>
                {homeMoney(holding.value, settings)}
              </Text>
              <Text
                className="text-[11px] font-semibold leading-[15px]"
                style={{ color: ratio > 0 ? colors.success : colors.error }}
              >
                {formatGainRatio(ratio)}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

function MiniTag({ tag, count, on = false }: { tag: string; count?: number; on?: boolean }) {
  return (
    <View
      className={`flex-row items-center gap-1 rounded-full px-2.5 py-1 ${on ? 'bg-primary/10' : 'bg-secondary'}`}
    >
      <Text
        className={`text-[12px] font-semibold leading-[16px] ${on ? 'text-primary' : 'text-foreground'}`}
        numberOfLines={1}
      >
        {tag}
      </Text>
      {count != null ? (
        <Text
          className={`text-[12px] leading-[16px] ${on ? 'text-primary' : 'text-muted-foreground'}`}
        >
          {count}
        </Text>
      ) : null}
    </View>
  );
}

/** Calendar's search narrowed to one tag, and the entries that carry it. */
export function TransactionTagsShowcase({ width }: ShowcaseProps) {
  const colors = useThemeColors();
  const { settings } = useApp();
  const [work = '', travel = '', family = ''] = String(I18n.t('transactions.tags.examples')).split(
    ' ',
  );
  const rows = [
    { icon: '🏨', title: I18n.t('news.showcase.group_hotel'), amount: 420, tags: [travel, family] },
    { icon: '🚄', title: I18n.t('news.showcase.bulk_train'), amount: 210, tags: [travel, work] },
    { icon: '🍜', title: I18n.t('news.showcase.group_ramen'), amount: 32, tags: [travel] },
  ];

  return (
    <View
      className="overflow-hidden rounded-[20px] border border-border/30 bg-card"
      style={[styles.lifted, { width }]}
    >
      <View className="gap-2.5 p-3">
        <View className="flex-row items-center gap-2 rounded-full bg-secondary/70 px-3 py-2">
          <Search size={14} color={colors.textMuted} />
          <Text variant="caption" className="text-foreground" numberOfLines={1}>
            {travel}
          </Text>
        </View>
        <View className="flex-row flex-wrap gap-1.5">
          <MiniTag tag={travel} count={rows.length} on />
          <MiniTag tag={work} count={8} />
          <MiniTag tag={family} count={5} />
        </View>
      </View>
      {rows.map((row) => (
        <View key={row.icon} style={[styles.row, hairlineTop(colors.border)]}>
          <View className="h-8 w-8 items-center justify-center rounded-full bg-secondary/60">
            <CategoryEmoji icon={row.icon} size={17} />
          </View>
          <View className="min-w-0 flex-1">
            <Text variant="caption" className="font-semibold text-foreground" numberOfLines={1}>
              {row.title}
            </Text>
            <Text
              className="text-[11px] font-semibold leading-[15px] text-primary"
              numberOfLines={1}
            >
              {row.tags.join(' ')}
            </Text>
          </View>
          <Text variant="caption" className="font-bold text-foreground" numberOfLines={1}>
            {homeMoney(row.amount, settings)}
          </Text>
        </View>
      ))}
    </View>
  );
}

const BANK_LOGO = 'malaysia/maybank';

/** The design picker on one bank: the card it makes, and its four designs. */
export function BankDesignsShowcase({ width }: ShowcaseProps) {
  const colors = useThemeColors();
  const { settings } = useApp();
  // Bundled designs only: there is no upload to resolve.
  const designs = cardsForLogo(BANK_LOGO).flatMap(({ id }) => {
    const appearance = resolveCardDesignAppearance(id, () => null);
    return appearance ? [{ id, appearance }] : [];
  });
  const picked = designs[0];
  if (!picked) return null;
  const thumb = Math.floor((width - 3 * 8) / 4);

  return (
    <View className="gap-3" style={{ width }}>
      <View style={styles.lifted}>
        <CardDesignPreview
          value={picked.id}
          appearance={picked.appearance}
          accountName="Maybank"
          logoId={BANK_LOGO}
          accountType="debit"
          balanceLabel={homeMoney(4820.5, settings)}
          height={Math.round(width * 0.5)}
        />
      </View>
      <Text variant="caption" className="font-bold text-foreground" numberOfLines={1}>
        {I18n.t('accounts.card_design.suggested', { name: 'Maybank' })}
      </Text>
      <View className="flex-row gap-2">
        {designs.map(({ id, appearance }) => (
          <View
            key={id}
            style={[
              styles.thumb,
              {
                width: thumb,
                height: Math.round(thumb * 0.63),
                borderColor: id === picked.id ? colors.primary : withColorAlpha(colors.text, 0.12),
              },
            ]}
          >
            <CardDesignBackground value={id} appearance={appearance} variant="thumb" />
          </View>
        ))}
      </View>
    </View>
  );
}

/** A day some months from today, on the first, written the app's way. */
function firstOfMonth(monthsAhead: number, locale: string) {
  const now = new Date();
  return formatShortDate(
    dayKeyFromDateLocal(new Date(now.getFullYear(), now.getMonth() + monthsAhead, 1)),
    locale,
  );
}

/** One card's reminder as it arrives, over the days and time it was set to. */
export function BillRemindersShowcase({ width }: ShowcaseProps) {
  const colors = useThemeColors();
  const { settings } = useApp();
  const due = new Date();
  due.setDate(due.getDate() + 3);

  return (
    <View className="gap-2" style={{ width }}>
      <View
        className="flex-row items-center gap-2.5 rounded-[20px] bg-card px-3 py-2.5"
        style={styles.lifted}
      >
        <AccountLogo logoId={BANK_LOGO} type="credit" size={32} />
        <View className="min-w-0 flex-1">
          <Text variant="caption" className="font-bold text-foreground" numberOfLines={2}>
            {I18n.t('notifications.content.bill_due_title_3_days', { name: 'Maybank' })}
          </Text>
          <Text className="text-[12px] leading-[16px] text-muted-foreground" numberOfLines={2}>
            {I18n.t('notifications.content.bill_due_body', {
              amount: homeMoney(1280, settings),
              date: formatShortDate(dayKeyFromDateLocal(due), settings.locale),
            })}
          </Text>
        </View>
        <Bell size={16} color={colors.sky} />
      </View>
      <View
        className="overflow-hidden rounded-[20px] border border-border/30 bg-card"
        style={styles.lifted}
      >
        {BILL_DUE_DAYS_BEFORE_OPTIONS.map((day, index) => (
          <View key={day} style={[styles.setting, index > 0 ? hairlineTop(colors.border) : null]}>
            <Text variant="caption" className="min-w-0 flex-1 text-foreground" numberOfLines={1}>
              {billDueDaysBeforeLabel(day)}
            </Text>
            {day === 3 || day === 1 ? (
              <Check size={16} color={colors.primary} strokeWidth={2.5} />
            ) : null}
          </View>
        ))}
        <View style={[styles.setting, hairlineTop(colors.border)]}>
          <Text
            variant="caption"
            className="min-w-0 flex-1 font-bold text-foreground"
            numberOfLines={1}
          >
            {formatTimeOfDay(9, 0)}
          </Text>
          <Clock size={15} color={colors.textMuted} />
        </View>
      </View>
    </View>
  );
}

const LOAN = { paid: 18400, owed: 28950, left: 30020 };

/** A loan paid ahead: the date it is covered to, where Overdue used to show. */
export function LoansAheadShowcase({ width }: ShowcaseProps) {
  const colors = useThemeColors();
  const { settings } = useApp();
  const percent = Math.round((LOAN.paid / (LOAN.paid + LOAN.left)) * 100);

  return (
    <View
      className="gap-3 rounded-[20px] border border-border/30 bg-card p-3.5"
      style={[styles.lifted, { width }]}
    >
      <View className="flex-row items-center gap-2.5">
        <AccountLogo type="loan" size={34} />
        <Text variant="bodyStrong" className="min-w-0 flex-1" numberOfLines={1}>
          {I18n.t('accounts.type_loan')}
        </Text>
        <View className="items-end">
          <Text variant="bodyStrong" numberOfLines={1}>
            {homeMoney(LOAN.left, settings)}
          </Text>
          <Text className="text-[11px] leading-[15px] text-muted-foreground" numberOfLines={1}>
            {I18n.t('accounts.loan.left_to_pay_label')}
          </Text>
        </View>
      </View>
      <View className="flex-row items-center gap-1.5 self-start rounded-full bg-success/15 px-2.5 py-1">
        <Check size={13} color={colors.success} strokeWidth={3} />
        <Text className="text-[12px] font-bold leading-[16px] text-success" numberOfLines={1}>
          {I18n.t('accounts.loan.paid_up_to_chip', { date: firstOfMonth(5, settings.locale) })}
        </Text>
      </View>
      <View className="gap-1.5">
        <View
          className="h-2 overflow-hidden rounded-full"
          style={{ backgroundColor: withColorAlpha(colors.primary, 0.15) }}
        >
          <View
            className="h-2 rounded-full"
            style={{ width: `${percent}%`, backgroundColor: colors.primary }}
          />
        </View>
        <View className="flex-row flex-wrap justify-between gap-x-3">
          <Text className="text-[12px] font-semibold leading-[16px] text-foreground">
            {I18n.t('accounts.loan.percent_repaid', { percent })}
          </Text>
          <Text className="text-[12px] leading-[16px] text-muted-foreground">
            {I18n.t('accounts.loan.paid_off_by_date', { date: firstOfMonth(41, settings.locale) })}
          </Text>
        </View>
      </View>
      <View className="flex-row gap-2">
        {(
          [
            ['accounts.loan.paid_so_far_label', LOAN.paid],
            ['accounts.loan.balance_owed_label', LOAN.owed],
          ] as const
        ).map(([label, amount]) => (
          <View key={label} className="min-w-0 flex-1 rounded-xl bg-secondary/60 px-2.5 py-2">
            <Text className="text-[11px] leading-[15px] text-muted-foreground" numberOfLines={1}>
              {I18n.t(label)}
            </Text>
            <Text variant="caption" className="font-bold text-foreground" numberOfLines={1}>
              {homeMoney(amount, settings)}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  lifted: {
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  setting: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 34,
    paddingHorizontal: 14,
  },
  thumb: {
    borderRadius: 10,
    borderWidth: 2,
    overflow: 'hidden',
  },
});
