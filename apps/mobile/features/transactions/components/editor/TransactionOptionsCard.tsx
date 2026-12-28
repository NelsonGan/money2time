import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Check,
  FileText,
  Images,
  MapPin,
  Tag,
  Undo2,
  Wallet,
  X,
} from 'lucide-react-native';
import React from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CategoryEmoji, Text } from '~/components/ui';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { BelongsToPicker } from '~/features/sharedLedgers/components/BelongsToPicker';
import type { LedgerPeople } from '~/features/sharedLedgers/lib/ledgerPeople';
import { useSheetColumnStyle } from '~/hooks/useSheetColumnStyle';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import type { TransactionType } from '~/types';

import { OptionRow, OptionsCard } from './OptionRow';

interface TransactionOptionsCardProps {
  type: TransactionType;
  /** The longer note, previewed on one line; tapping it expands it for typing. */
  details: string;
  /** Absent when the entry keeps no longer note (a recurring rule's). */
  onEditDetails?: () => void;
  /** Shared ledgers: whose entry this is (null = the owner) and who added it. */
  people: LedgerPeople | null;
  memberId: string | null;
  createdBy?: string | null;
  onSelectMember: (memberId: string | null) => void;
  /** Expenses: the reimbursement switch, read-only once the money came back. */
  reimbursable: boolean;
  isReimbursed: boolean;
  partReimbursed: boolean;
  onToggleReimbursable: () => void;
  reporting: TransferReportingChoice;
  onPickReporting: () => void;
  category: { name: string; icon: string | null | undefined } | null;
  onPickCategory: () => void;
  /**
   * Expenses and income: where it happened. Absent when the row is not
   * offered; `placeName` is null with no place yet.
   */
  location?: { placeName: string | null; onPress: () => void };
  /**
   * The album (or group) it is in, by name (null: none). Absent when the row
   * is not offered (a new entry goes to the active album).
   */
  album?: { name: string | null; onPress: () => void };
}

/**
 * The transaction editor's options panel (the More button): every option is
 * a row of one card, all alike, shown by type and by whether the ledger is
 * shared.
 */
export function TransactionOptionsCard({
  type,
  details,
  onEditDetails,
  people,
  memberId,
  createdBy,
  onSelectMember,
  reimbursable,
  isReimbursed,
  partReimbursed,
  onToggleReimbursable,
  reporting,
  onPickReporting,
  category,
  onPickCategory,
  location,
  album,
}: TransactionOptionsCardProps) {
  const themeColors = useThemeColors();
  const tile = { size: 16, color: themeColors.primary };
  const trimmedDetails = details.trim();

  return (
    <OptionsCard>
      {onEditDetails ? (
        <OptionRow
          icon={<FileText {...tile} />}
          label={I18n.t('transactions.editor.details.title')}
          accessibilityValue={trimmedDetails || undefined}
          value={
            <Text variant="body" tone="muted" numberOfLines={1} className="shrink">
              {trimmedDetails || I18n.t('transactions.editor.details.empty')}
            </Text>
          }
          onPress={onEditDetails}
        />
      ) : null}
      {people ? (
        <BelongsToPicker
          divider
          people={people}
          memberId={memberId}
          createdBy={createdBy}
          onSelect={onSelectMember}
        />
      ) : null}
      {type === 'expense' ? (
        <OptionRow
          divider
          icon={<Undo2 {...tile} />}
          label={
            isReimbursed
              ? I18n.t('reimbursements.editor_reimbursed_label')
              : partReimbursed
                ? I18n.t('transactions.settleUp.part_paid')
                : I18n.t('reimbursements.editor_label')
          }
          info={{
            title: I18n.t('reimbursements.editor_label'),
            tooltip: I18n.t('reimbursements.editor_tooltip'),
          }}
          disabled={isReimbursed || partReimbursed}
          switchValue={reimbursable}
          onToggle={onToggleReimbursable}
        />
      ) : null}
      {location ? (
        <OptionRow
          divider
          icon={<MapPin {...tile} />}
          label={I18n.t('locations.picker_title')}
          accessibilityValue={location.placeName ?? undefined}
          value={
            <Text
              variant="body"
              tone="muted"
              numberOfLines={1}
              className="shrink"
              {...REPLAY_PRIVATE}
            >
              {location.placeName ?? I18n.t('locations.add')}
            </Text>
          }
          onPress={location.onPress}
        />
      ) : null}
      {album ? (
        <OptionRow
          divider
          icon={<Images {...tile} />}
          label={I18n.t('albums.title')}
          accessibilityValue={album.name ?? I18n.t('common.none')}
          value={
            <Text variant="body" tone="muted" numberOfLines={1} className="shrink">
              {album.name ?? I18n.t('common.none')}
            </Text>
          }
          onPress={album.onPress}
        />
      ) : null}
      {type === 'transfer' ? (
        <TransferReportingRow
          divider={!!onEditDetails}
          value={reporting}
          onPress={onPickReporting}
        />
      ) : null}
      {type === 'transfer' && reporting !== 'none' ? (
        /* The category a counted transfer is filed under: a row rather than the
           page's category grid, since a transfer's page has no category slot. */
        <OptionRow
          divider
          icon={<Tag {...tile} />}
          label={I18n.t('transactions.editor.category')}
          accessibilityValue={category?.name}
          value={
            category ? (
              <>
                <CategoryEmoji icon={category.icon} size={18} />
                <Text variant="body" tone="muted" numberOfLines={1} className="shrink">
                  {category.name}
                </Text>
              </>
            ) : null
          }
          onPress={onPickCategory}
        />
      ) : null}
    </OptionsCard>
  );
}

export type TransferReportingChoice = 'none' | 'expense' | 'income';

function reportingLabel(value: TransferReportingChoice) {
  return I18n.t(
    value === 'none'
      ? 'common.none'
      : value === 'expense'
        ? 'categories.expense'
        : 'categories.income',
  );
}

function TransferReportingRow({
  divider,
  value,
  onPress,
}: {
  divider: boolean;
  value: TransferReportingChoice;
  onPress: () => void;
}) {
  const colors = useThemeColors();
  const label = reportingLabel(value);
  return (
    <OptionRow
      divider={divider}
      icon={<Wallet size={16} color={colors.primary} />}
      label={I18n.t('transactions.editor.transfer_count_as')}
      accessibilityValue={label}
      value={
        <Text variant="body" tone="muted" numberOfLines={1} className="shrink">
          {label}
        </Text>
      }
      onPress={onPress}
    />
  );
}

export function TransferReportingChoices({
  value,
  onChange,
  onClose,
}: {
  value: TransferReportingChoice;
  onChange: (choice: TransferReportingChoice) => void;
  onClose: () => void;
}) {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const column = useSheetColumnStyle({ onTablet: true });
  const options = [
    { key: 'none', Icon: ArrowLeftRight, color: colors.textMuted },
    { key: 'expense', Icon: ArrowUpRight, color: colors.error },
    { key: 'income', Icon: ArrowDownLeft, color: colors.success },
  ] as const;
  return (
    <Pressable accessible={false} className="flex-1 justify-end bg-black/40" onPress={onClose}>
      <Pressable
        accessible={false}
        onPress={(event) => event.stopPropagation()}
        style={[column, { paddingBottom: Math.max(insets.bottom, 16) }]}
        className="rounded-t-[28px] bg-card px-4 pt-4"
      >
        <View className="flex-row items-center justify-between px-1 pb-3">
          <Text variant="subheading">{I18n.t('transactions.editor.transfer_count_as')}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={I18n.t('common.close')}
            onPress={onClose}
            hitSlop={8}
            className="h-9 w-9 items-center justify-center rounded-full bg-secondary/50"
          >
            <X size={18} color={colors.textMuted} />
          </Pressable>
        </View>
        {options.map(({ key, Icon, color }) => {
          const selected = key === value;
          return (
            <Pressable
              key={key}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              accessibilityLabel={reportingLabel(key)}
              onPress={() => {
                void triggerHaptic('selection');
                if (selected) onClose();
                else onChange(key);
              }}
              className={`min-h-[52px] flex-row items-center gap-3 rounded-2xl px-3 py-2 active:opacity-70 ${selected ? 'bg-primary/10' : ''}`}
            >
              <Icon size={19} color={color} />
              <Text variant="body" className="flex-1">
                {reportingLabel(key)}
              </Text>
              {selected ? <Check size={19} color={colors.primary} /> : null}
            </Pressable>
          );
        })}
      </Pressable>
    </Pressable>
  );
}
