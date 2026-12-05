import {
  ArrowDownRight,
  ArrowUpRight,
  ChevronRight,
  Eye,
  EyeOff,
  FileSpreadsheet,
  Settings2,
  Share2,
  Wallet,
} from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AccountLogo, CategoryEmoji, Text } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { money } from '~/features/budget/lib/format';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { withColorAlpha } from '~/utils/color';

interface ShowcaseProps {
  width: number;
}

// The showcases draw the real screens in miniature, with the app's own copy.
// Bank names are sample data, the same in every language.

const ACCOUNT_NOTES_ROWS = [
  {
    key: 'maybank',
    logoId: 'malaysia/maybank',
    name: 'Maybank',
    noteKey: 'news.showcase.account_note_joint',
    balance: 4280,
  },
  {
    key: 'cimb',
    logoId: 'malaysia/cimb',
    name: 'CIMB Savings',
    noteKey: 'news.showcase.account_note_mom',
    balance: 1950,
  },
] as const;

/** The Account Editor's Note field above a preview of how notes sit right under
 *  each account name on cards and pickers. */
export function AccountNotesShowcase({ width }: ShowcaseProps) {
  const colors = useThemeColors();
  const { settings } = useApp();
  const amount = (value: number) => money(value, settings);
  const firstNote = I18n.t(ACCOUNT_NOTES_ROWS[0].noteKey);

  return (
    <View
      className="gap-2.5 rounded-[20px] border border-border/30 bg-background p-3"
      style={{ width }}
    >
      {/* Miniature account editor showing the new Note input */}
      <View className="gap-2.5 rounded-2xl border border-border/30 bg-card px-3.5 py-3">
        <View className="flex-row items-center gap-2.5">
          <AccountLogo logoId="malaysia/maybank" type="debit" size={26} />
          <Text variant="bodyStrong" numberOfLines={1} className="flex-1 text-foreground">
            Maybank
          </Text>
        </View>
        <View className="gap-1">
          <Text
            variant="caption"
            numberOfLines={1}
            style={{ color: colors.primary, fontWeight: '600' }}
          >
            {I18n.t('accounts.note_label')}
          </Text>
          <View
            className="rounded-xl px-3 py-2"
            style={{
              borderWidth: 1.5,
              borderColor: withColorAlpha(colors.primary, 0.7),
              backgroundColor: withColorAlpha(colors.primary, 0.06),
            }}
          >
            <Text variant="caption" numberOfLines={1} className="font-medium text-foreground">
              {firstNote}
            </Text>
          </View>
        </View>
      </View>

      {/* Account rows showing each note directly under the account name */}
      <View className="overflow-hidden rounded-2xl border border-border/30 bg-card">
        {ACCOUNT_NOTES_ROWS.map((row, index) => (
          <View
            key={row.key}
            style={[
              styles.accountRow,
              index > 0
                ? {
                    borderTopWidth: StyleSheet.hairlineWidth,
                    borderTopColor: withColorAlpha(colors.border, 0.25),
                  }
                : null,
            ]}
          >
            <AccountLogo logoId={row.logoId} type="debit" size={26} />
            <View className="min-w-0 flex-1">
              <Text variant="caption" numberOfLines={1} className="font-semibold text-foreground">
                {row.name}
              </Text>
              <Text className="text-[11px] leading-[14px] text-muted-foreground" numberOfLines={1}>
                {I18n.t(row.noteKey)}
              </Text>
            </View>
            <Text variant="caption" numberOfLines={1} className="font-semibold text-foreground">
              {amount(row.balance)}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const PENDING_CLAIMS = [
  {
    key: 'flight',
    icon: 'plane',
    labelKey: 'news.showcase.reimbursement_flight',
    amount: 390,
  },
  {
    key: 'lunch',
    icon: 'meal',
    labelKey: 'news.showcase.reimbursement_lunch',
    amount: 95,
  },
] as const;

const PENDING_TOTAL = PENDING_CLAIMS.reduce((sum, item) => sum + item.amount, 0);

const EXPORT_COLUMNS = [
  'data_management.excel.column_date',
  'data_management.excel.column_category',
  'data_management.excel.column_amount',
  'data_management.excel.column_receipt',
] as const;

/** A miniature Reimbursements page with the highlighted top-right Share button,
 *  two pending claims, and the exported .xlsx spreadsheet summary below. */
export function ReimbursementExportShowcase({ width }: ShowcaseProps) {
  const colors = useThemeColors();
  const { settings } = useApp();
  const amount = (value: number) => money(value, settings);

  return (
    <View
      className="gap-2.5 rounded-[20px] border border-border/30 bg-background p-3"
      style={{ width }}
    >
      {/* Header row with highlighted Share button next to Settings */}
      <View className="flex-row items-center justify-between gap-2 px-0.5">
        <Text variant="bodyStrong" numberOfLines={1} className="min-w-0 flex-1 text-foreground">
          {I18n.t('reimbursements.title')}
        </Text>
        <View className="flex-row items-center gap-1.5">
          <View
            style={[
              styles.highlightCircle,
              {
                backgroundColor: withColorAlpha(colors.sky, 0.18),
                borderColor: withColorAlpha(colors.sky, 0.65),
              },
            ]}
          >
            <Share2 size={14} color={colors.sky} strokeWidth={2.3} />
          </View>
          <View
            style={[styles.subtleCircle, { backgroundColor: withColorAlpha(colors.text, 0.06) }]}
          >
            <Settings2 size={14} color={colors.textMuted} strokeWidth={2} />
          </View>
        </View>
      </View>

      {/* Pending section header + claim rows */}
      <View className="gap-1.5">
        <View className="flex-row items-center justify-between gap-2 px-0.5">
          <Text
            className="min-w-0 flex-1 text-[11px] font-medium leading-[14px] text-muted-foreground"
            numberOfLines={1}
          >
            {I18n.t('reimbursements.pending_title')}
          </Text>
          <Text variant="caption" numberOfLines={1} className="font-bold text-foreground">
            {amount(PENDING_TOTAL)}
          </Text>
        </View>

        <View className="overflow-hidden rounded-2xl border border-border/30 bg-card">
          {PENDING_CLAIMS.map((claim, index) => (
            <View
              key={claim.key}
              style={[
                styles.claimRow,
                index > 0
                  ? {
                      borderTopWidth: StyleSheet.hairlineWidth,
                      borderTopColor: withColorAlpha(colors.border, 0.25),
                    }
                  : null,
              ]}
            >
              <View
                className="h-7 w-7 items-center justify-center rounded-full"
                style={{
                  backgroundColor: withColorAlpha(index === 0 ? colors.sky : colors.primary, 0.14),
                }}
              >
                <CategoryEmoji icon={claim.icon} size={16} />
              </View>
              <Text
                variant="caption"
                numberOfLines={1}
                className="min-w-0 flex-1 font-medium text-foreground"
              >
                {I18n.t(claim.labelKey)}
              </Text>
              <Text variant="caption" numberOfLines={1} className="font-semibold text-foreground">
                {amount(claim.amount)}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* Exported Excel sheet preview */}
      <View className="gap-2 rounded-2xl border border-border/30 bg-card px-3 py-2.5">
        <View className="flex-row items-center gap-2">
          <View
            className="h-7 w-7 items-center justify-center rounded-lg"
            style={{ backgroundColor: withColorAlpha(colors.success, 0.14) }}
          >
            <FileSpreadsheet size={15} color={colors.success} strokeWidth={2.2} />
          </View>
          <Text
            variant="caption"
            numberOfLines={1}
            className="min-w-0 flex-1 font-semibold text-foreground"
          >
            {I18n.t('reimbursements.title')}
          </Text>
          <View
            className="rounded-full px-2 py-0.5"
            style={{ backgroundColor: withColorAlpha(colors.success, 0.14) }}
          >
            <Text
              className="text-[10px] font-semibold leading-[13px]"
              style={{ color: colors.success }}
            >
              .xlsx
            </Text>
          </View>
        </View>
        <View className="flex-row flex-wrap gap-1.5">
          {EXPORT_COLUMNS.map((columnKey) => (
            <View
              key={columnKey}
              className="rounded-full px-2 py-0.5"
              style={{ backgroundColor: withColorAlpha(colors.text, 0.05) }}
            >
              <Text className="text-[10px] leading-[13px] text-muted-foreground" numberOfLines={1}>
                {I18n.t(columnKey)}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const MASKED_VALUE = '••••';
const SAMPLE_NET_ASSETS = 4600;
const SAMPLE_ASSETS = 5200;
const SAMPLE_DEBT = 600;

/** A miniature Accounts overview: the Net Assets card starts masked via its own
 *  eye button (tap to toggle live) while individual account balances below stay
 *  visible. Uses static styles for toggled state inside a Modal. */
export function HideNetAssetsShowcase({ width }: ShowcaseProps) {
  const colors = useThemeColors();
  const { settings } = useApp();
  const [hidden, setHidden] = useState(true);
  const amount = (value: number) => money(value, settings);

  return (
    <View
      className="gap-2.5 rounded-[20px] border border-border/30 bg-background p-3"
      style={{ width }}
    >
      {/* Net Assets summary card matching AccountsSummaryBlock */}
      <View className="overflow-hidden rounded-2xl border border-border/30 bg-card">
        <View className="relative px-3.5 pb-2.5 pt-3">
          <View className="flex-row items-center gap-1 pr-9">
            <Wallet size={11} color={colors.text} strokeWidth={2.4} />
            <Text variant="label" numberOfLines={1} className="shrink text-[10px] text-foreground">
              {I18n.t('accounts.net_assets')}
            </Text>
            <ChevronRight size={11} color={colors.text} strokeWidth={2.4} />
          </View>
          <Text
            variant="monoLg"
            numberOfLines={1}
            className="mt-1 text-[20px] leading-[24px] text-foreground"
          >
            {hidden ? MASKED_VALUE : amount(SAMPLE_NET_ASSETS)}
          </Text>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={I18n.t(
              hidden ? 'accounts.show_net_assets' : 'accounts.hide_net_assets',
            )}
            hitSlop={8}
            onPress={() => {
              void triggerHaptic('selection');
              setHidden((prev) => !prev);
            }}
            style={[
              styles.eyeButton,
              {
                backgroundColor: withColorAlpha(colors.lavender, hidden ? 0.2 : 0.1),
                borderColor: withColorAlpha(colors.lavender, hidden ? 0.65 : 0.3),
              },
            ]}
          >
            {hidden ? (
              <EyeOff size={14} color={colors.lavender} strokeWidth={2.3} />
            ) : (
              <Eye size={14} color={colors.lavender} strokeWidth={2.3} />
            )}
          </Pressable>
        </View>

        <View className="h-px bg-border/30" />

        <View className="flex-row">
          <View className="flex-1 px-3.5 py-2">
            <View className="flex-row items-center gap-1">
              <ArrowUpRight size={11} color={colors.success} strokeWidth={2.4} />
              <Text variant="label" numberOfLines={1} className="shrink text-[10px] text-success">
                {I18n.t('accounts.assets')}
              </Text>
            </View>
            <Text variant="mono" numberOfLines={1} className="mt-0.5 text-success">
              {hidden ? MASKED_VALUE : amount(SAMPLE_ASSETS)}
            </Text>
          </View>
          <View className="w-px bg-border/30" />
          <View className="flex-1 px-3.5 py-2">
            <View className="flex-row items-center gap-1">
              <ArrowDownRight size={11} color={colors.error} strokeWidth={2.4} />
              <Text
                variant="label"
                numberOfLines={1}
                className="shrink text-[10px] text-destructive"
              >
                {I18n.t('accounts.debt')}
              </Text>
            </View>
            <Text variant="mono" numberOfLines={1} className="mt-0.5 text-destructive">
              {hidden ? MASKED_VALUE : amount(SAMPLE_DEBT)}
            </Text>
          </View>
        </View>
      </View>

      {/* Individual accounts below keep their balances visible */}
      <View className="overflow-hidden rounded-2xl border border-border/30 bg-card">
        <View style={styles.accountRow}>
          <AccountLogo logoId="malaysia/maybank" type="debit" size={24} />
          <Text
            variant="caption"
            numberOfLines={1}
            className="min-w-0 flex-1 font-semibold text-foreground"
          >
            Maybank
          </Text>
          <Text variant="caption" numberOfLines={1} className="font-semibold text-foreground">
            {amount(4280)}
          </Text>
        </View>
        <View
          style={[
            styles.accountRow,
            {
              borderTopWidth: StyleSheet.hairlineWidth,
              borderTopColor: withColorAlpha(colors.border, 0.25),
            },
          ]}
        >
          <View
            className="h-6 w-6 items-center justify-center rounded-full"
            style={{ backgroundColor: withColorAlpha(colors.text, 0.06) }}
          >
            <CategoryEmoji icon="cash" size={16} />
          </View>
          <Text
            variant="caption"
            numberOfLines={1}
            className="min-w-0 flex-1 font-semibold text-foreground"
          >
            {I18n.t('onboarding.accounts.cash')}
          </Text>
          <Text variant="caption" numberOfLines={1} className="font-semibold text-foreground">
            {amount(320)}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  claimRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  highlightCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subtleCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyeButton: {
    position: 'absolute',
    right: 12,
    top: 10,
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
