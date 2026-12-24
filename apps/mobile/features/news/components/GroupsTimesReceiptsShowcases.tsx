import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Bell,
  CalendarDays,
  Clock,
} from 'lucide-react-native';
import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { CategoryEmoji, Text } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { AlbumLineIcon } from '~/features/albums/components/AlbumLineIcon';
import { PersonAvatar } from '~/features/transactions/components/PersonAvatar';
import { debtPartyKey } from '~/features/transactions/lib/debtParty';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { withColorAlpha } from '~/utils/color';
import { currencySymbolForCode } from '~/utils/currency';
import { formatCurrency, formatTimeOfDay } from '~/utils/formatters';

interface ShowcaseProps {
  width: number;
}

// The showcases draw the real screens in miniature, with the app's own copy.
// Person names are sample data, the same in every language.

/** Whether a currency has no cents (yen, won); two decimals when unsure. */
function hasNoCents(currencyCode: string): boolean {
  try {
    return (
      new Intl.NumberFormat('en', { style: 'currency', currency: currencyCode }).resolvedOptions()
        .maximumFractionDigits === 0
    );
  } catch {
    return false;
  }
}

/** An amount in a given currency, whole when it has no cents ("¥5,400"). */
function moneyIn(
  amount: number,
  currencyCode: string,
  symbol: string = currencySymbolForCode(currencyCode),
): string {
  const text = formatCurrency(hasNoCents(currencyCode) ? Math.round(amount) : amount, symbol);
  return text.endsWith('.00') ? text.slice(0, -3) : text;
}

/**
 * A sample amount in the user's own currency and symbol, like the other
 * showcases. A currency without cents gets it 100 times over, so a coffee is
 * ¥1,250 rather than ¥13.
 */
export function homeMoney(
  amount: number,
  settings: { currencyCode: string; currencySymbol: string },
) {
  const scaled = hasNoCents(settings.currencyCode) ? amount * 100 : amount;
  return moneyIn(scaled, settings.currencyCode, settings.currencySymbol);
}

/** The trip's currency: yen, unless yen is already the user's own. */
function tripCurrency(homeCurrency: string): string {
  return homeCurrency === 'JPY' ? 'KRW' : 'JPY';
}

function hairlineTop(color: string) {
  return { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: withColorAlpha(color, 0.3) };
}

/**
 * A group's page in miniature, showing what changed at once: the push when a
 * bill includes you, the new Insights tab, bills in their own currency that
 * say what you lend or owe, and a payment between two other members.
 */
export function GroupsUpdateShowcase({ width }: ShowcaseProps) {
  const colors = useThemeColors();
  const { settings } = useApp();
  const trip = tripCurrency(settings.currencyCode);
  const ramen = I18n.t('news.showcase.group_ramen');
  const tripName = I18n.t('news.showcase.album_trip');
  const tabs = [
    { key: 'transactions', label: I18n.t('albums.tab_transactions') },
    { key: 'balances', label: I18n.t('albums.balances.tab') },
    { key: 'insights', label: I18n.t('albums.tab_insights') },
  ];
  const bills = [
    {
      key: 'ramen',
      icon: '🍜',
      title: ramen,
      total: moneyIn(5400, trip),
      side: 'owe' as const,
      sideAmount: moneyIn(1800, trip),
    },
    {
      key: 'hotel',
      icon: '🏨',
      title: I18n.t('news.showcase.group_hotel'),
      total: homeMoney(1260, settings),
      side: 'lend' as const,
      sideAmount: homeMoney(840, settings),
    },
  ];

  return (
    <View className="items-center gap-2" style={{ width }}>
      {/* The push a member gets when someone adds a bill they are on. */}
      <View
        className="flex-row items-center gap-2 rounded-2xl bg-card px-3 py-2"
        style={[styles.lifted, { maxWidth: width * 0.94 }]}
      >
        <View className="h-6 w-6 items-center justify-center rounded-lg bg-primary/15">
          <Bell size={13} color={colors.primary} />
        </View>
        <Text variant="caption" className="shrink text-foreground" numberOfLines={3}>
          {I18n.t('notifications.group_activity.push.bill_added', {
            actor: 'Ben',
            title: ramen,
            money: moneyIn(1800, trip),
          })}
        </Text>
      </View>

      <View
        className="overflow-hidden rounded-[20px] border border-border/30 bg-card"
        style={[styles.lifted, { width }]}
      >
        <View className="flex-row items-center gap-2.5 px-3 pt-3 pb-1.5">
          <View className="h-7 w-7 items-center justify-center rounded-full bg-secondary/70">
            <AlbumLineIcon album={{ name: tripName, icon: 'plane' }} size={17} />
          </View>
          <Text variant="bodyStrong" numberOfLines={1} className="min-w-0 flex-1">
            {tripName}
          </Text>
          <View className="flex-row items-center">
            {['Aisha', 'Ben', 'Chen'].map((name, index) => (
              <View
                key={name}
                className="rounded-full"
                style={{
                  marginLeft: index === 0 ? 0 : -6,
                  borderWidth: 1.5,
                  borderColor: colors.card,
                }}
              >
                <PersonAvatar name={name} partyKey={debtPartyKey(name)} size={20} />
              </View>
            ))}
          </View>
        </View>

        {/* The page's tabs, with Insights new beside Transactions and Balances. */}
        <View className="flex-row gap-3.5 px-3">
          {tabs.map((tab) => {
            const active = tab.key === 'transactions';
            return (
              <View key={tab.key} className="shrink">
                <View className="flex-row items-center gap-1 pt-1">
                  <Text
                    numberOfLines={1}
                    className={
                      active
                        ? 'shrink text-[13px] font-bold text-foreground'
                        : 'shrink text-[13px] font-semibold text-muted-foreground'
                    }
                  >
                    {tab.label}
                  </Text>
                  {tab.key === 'insights' ? (
                    <View className="rounded-full bg-primary px-1.5">
                      <Text
                        className="text-[10px] font-bold leading-[14px]"
                        style={{ color: '#fff' }}
                      >
                        {I18n.t('news.badge.new')}
                      </Text>
                    </View>
                  ) : null}
                </View>
                <View
                  className="mt-1 h-0.5 rounded-full"
                  style={{ backgroundColor: active ? colors.primary : 'transparent' }}
                />
              </View>
            );
          })}
        </View>

        {bills.map((bill) => {
          const tone = bill.side === 'lend' ? colors.success : colors.error;
          return (
            <View key={bill.key} style={[styles.row, hairlineTop(colors.border)]}>
              <View className="h-8 w-8 items-center justify-center rounded-full bg-secondary/60">
                <CategoryEmoji icon={bill.icon} size={17} />
              </View>
              <Text
                variant="caption"
                className="min-w-0 flex-1 font-semibold text-foreground"
                numberOfLines={1}
              >
                {bill.title}
              </Text>
              <View className="items-end gap-0.5">
                <Text variant="caption" className="font-bold text-foreground" numberOfLines={1}>
                  {bill.total}
                </Text>
                <View
                  className="rounded-md px-1.5"
                  style={{ backgroundColor: withColorAlpha(tone, 0.12) }}
                >
                  <Text
                    className="text-[11px] font-semibold leading-[16px]"
                    style={{ color: tone }}
                    numberOfLines={1}
                  >
                    {`${I18n.t(bill.side === 'lend' ? 'albums.bill.lent_line' : 'albums.bill.owe_line')} ${bill.sideAmount}`}
                  </Text>
                </View>
              </View>
            </View>
          );
        })}

        {/* A payment between two other members, a row of its own. */}
        <View style={[styles.row, hairlineTop(colors.border)]}>
          <View className="h-8 w-8 items-center justify-center rounded-full bg-secondary/60">
            <ArrowLeftRight size={15} color={colors.textMuted} />
          </View>
          <Text
            variant="caption"
            className="min-w-0 flex-1 text-muted-foreground"
            numberOfLines={1}
          >
            {I18n.t('news.showcase.group_payment', { from: 'Chen', to: 'Aisha' })}
          </Text>
          <Text variant="caption" className="font-bold text-foreground" numberOfLines={1}>
            {moneyIn(3000, trip)}
          </Text>
        </View>
      </View>
    </View>
  );
}

/**
 * A day of transactions with the time each happened after its title, and the
 * date sheet's Today and time chips set on the last one.
 */
export function TransactionTimeShowcase({ width }: ShowcaseProps) {
  const colors = useThemeColors();
  const { settings } = useApp();
  const rows = [
    {
      key: 'coffee',
      icon: '☕',
      title: I18n.t('news.showcase.time_coffee'),
      amount: 12.5,
      at: [8, 15],
    },
    {
      key: 'lunch',
      icon: '🍜',
      title: I18n.t('news.showcase.time_lunch'),
      amount: 18.9,
      at: [12, 40],
    },
    {
      key: 'groceries',
      icon: '🛒',
      title: I18n.t('news.showcase.time_groceries'),
      amount: 86.3,
      at: [18, 5],
    },
  ] as const;
  const last = rows[rows.length - 1]!;

  return (
    <View style={{ width, paddingBottom: 22 }}>
      <View
        className="overflow-hidden rounded-[20px] border border-border/30 bg-card pt-2.5"
        style={styles.lifted}
      >
        <Text variant="caption" className="px-3 pb-1 font-bold text-foreground" numberOfLines={1}>
          {I18n.t('common.today')}
        </Text>
        {rows.map((row, index) => {
          const picked = row.key === last.key;
          return (
            <View
              key={row.key}
              style={[
                styles.row,
                index > 0 ? hairlineTop(colors.border) : null,
                picked ? { backgroundColor: withColorAlpha(colors.primary, 0.07) } : null,
              ]}
            >
              <View className="h-9 w-9 items-center justify-center rounded-full bg-secondary/60">
                <CategoryEmoji icon={row.icon} size={19} />
              </View>
              {/* Where the row shows it: right after the title, never shrinking. */}
              <View className="min-w-0 flex-1 flex-row items-center gap-1.5">
                <Text
                  variant="body"
                  className="shrink font-semibold text-foreground"
                  numberOfLines={1}
                >
                  {row.title}
                </Text>
                <Text
                  className="shrink-0 text-[12px] leading-[16px]"
                  style={{
                    color: picked ? colors.primary : colors.textMuted,
                    fontWeight: picked ? '600' : '400',
                  }}
                  numberOfLines={1}
                >
                  {formatTimeOfDay(row.at[0], row.at[1])}
                </Text>
              </View>
              <Text variant="body" className="font-bold text-foreground" numberOfLines={1}>
                {homeMoney(row.amount, settings)}
              </Text>
            </View>
          );
        })}
      </View>

      {/* The date sheet's day and its new time, floating over the picked row. */}
      <View
        className="absolute bottom-0 right-2 flex-row items-center gap-1.5 rounded-2xl bg-card p-1.5"
        style={styles.lifted}
      >
        <View className="flex-row items-center gap-1.5 rounded-xl bg-secondary/70 px-2.5 py-1.5">
          <CalendarDays size={13} color={colors.textMuted} />
          <Text variant="caption" className="font-semibold text-foreground" numberOfLines={1}>
            {I18n.t('common.today')}
          </Text>
        </View>
        <View className="flex-row items-center gap-1.5 rounded-xl bg-primary px-2.5 py-1.5">
          <Clock size={13} color="#fff" />
          <Text variant="caption" className="font-bold" style={{ color: '#fff' }} numberOfLines={1}>
            {formatTimeOfDay(last.at[0], last.at[1])}
          </Text>
        </View>
      </View>
    </View>
  );
}

/**
 * The receipt viewer zoomed in on a receipt's lines: the black viewer, the
 * paper filling it large, the zoom level, and the two fingers that got there.
 */
export function ReceiptZoomShowcase({ width }: ShowcaseProps) {
  const colors = useThemeColors();
  const { settings } = useApp();
  const lines = [
    { key: 'pasta', label: I18n.t('news.showcase.receipt_pasta'), amount: 32 },
    { key: 'wine', label: I18n.t('news.showcase.receipt_wine'), amount: 18 },
  ];
  const height = Math.round(width * 0.6);
  const paperInset = Math.round(width * 0.1);

  return (
    <View
      className="overflow-hidden rounded-[20px]"
      style={[styles.lifted, { width, height, backgroundColor: '#111' }]}
    >
      {/* The paper, zoomed in so it runs past the viewer's top and bottom,
          its lines at the top and the pinch below them. */}
      <View style={[styles.paper, { marginHorizontal: paperInset }]}>
        <View style={styles.paperRule} />
        {lines.map((line) => (
          <View key={line.key} className="flex-row items-baseline justify-between gap-3">
            <Text style={styles.paperText} numberOfLines={1} className="shrink">
              {line.label}
            </Text>
            <Text style={styles.paperText} numberOfLines={1}>
              {homeMoney(line.amount, settings)}
            </Text>
          </View>
        ))}
        <View style={styles.paperRule} />
        <View className="flex-row items-baseline justify-between gap-3">
          <Text style={[styles.paperText, styles.paperTotal]} numberOfLines={1} className="shrink">
            {I18n.t('transactions.receiptSplit.total_label').toUpperCase()}
          </Text>
          <Text style={[styles.paperText, styles.paperTotal]} numberOfLines={1}>
            {homeMoney(50, settings)}
          </Text>
        </View>
        <View style={styles.paperRule} />
      </View>

      <View
        className="absolute bottom-2.5 rounded-full bg-black/70 px-2 py-0.5"
        style={{ left: paperInset + 10 }}
      >
        <Text className="text-[12px] font-bold leading-[16px]" style={{ color: '#fff' }}>
          2×
        </Text>
      </View>

      {/* Two fingertips spreading apart. */}
      <View
        pointerEvents="none"
        style={[styles.finger, { left: width * 0.38, top: height * 0.76 }]}
      >
        <ArrowDownLeft size={15} color={colors.textMuted} />
      </View>
      <View
        pointerEvents="none"
        style={[styles.finger, { left: width * 0.52, top: height * 0.62 }]}
      >
        <ArrowUpRight size={15} color={colors.textMuted} />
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
  paper: {
    flex: 1,
    backgroundColor: '#F7F5F0',
    paddingHorizontal: 16,
    paddingTop: 10,
    gap: 3,
  },
  paperText: {
    color: '#2B2A27',
    fontFamily: Platform.select({ ios: 'Menlo', default: 'monospace' }),
    fontSize: 16,
    lineHeight: 21,
  },
  paperTotal: {
    fontWeight: '700',
  },
  // iOS draws a dashed border only on all four sides, so the rule is a
  // zero-height box whose collapsed border reads as one dashed line.
  paperRule: {
    height: 0,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#A9A397',
    marginVertical: 3,
  },
  finger: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.08)',
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
});
