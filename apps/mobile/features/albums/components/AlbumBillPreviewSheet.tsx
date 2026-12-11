import React from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, CategoryEmoji, Text } from '~/components/ui';
import { BottomSheetModal } from '~/components/ui/bottom-sheet-modal';
import { PersonAvatar } from '~/features/transactions/components/PersonAvatar';
import { debtPartyKey } from '~/features/transactions/lib/debtParty';
import { avatarColor } from '~/features/transactions/lib/personAvatar';
import { useSelfPerson } from '~/hooks/useSelfPerson';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import type { AlbumExpense } from '~/types';
import { currencySymbolForCode } from '~/utils/currency';
import {
  dateFromDayKeyLocal,
  dayKeyFromIsoLocal,
  formatCurrency,
  formatWeekdayMonthDay,
} from '~/utils/formatters';

import { sharePercents } from '../lib/sharePercents';

export interface AlbumBillPreview {
  bill: AlbumExpense;
  /** The bill's note, else its category's name. */
  title: string;
  categoryIcon: string | null;
  /** Each member's name by id, left members too. */
  names: ReadonlyMap<string, string>;
  /** The user's own member id. */
  selfId: string | null;
}

interface Person {
  name: string;
  self: boolean;
}

function BillPersonAvatar({ person, size }: { person: Person; size: number }) {
  const me = useSelfPerson();
  return (
    <PersonAvatar
      name={person.self ? me.name : person.name}
      partyKey={person.self ? null : debtPartyKey(person.name)}
      size={size}
      imageUri={person.self ? me.avatarUri : null}
    />
  );
}

/**
 * A group bill the user is not on, read-only: who paid it and how it was
 * split. It opens from the bill's "Not involved" row, which has no entry of
 * the user's to edit.
 */
export function AlbumBillPreviewSheet({
  visible,
  preview,
  onClose,
}: {
  visible: boolean;
  preview: AlbumBillPreview;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  return (
    <BottomSheetModal
      visible={visible}
      onClose={onClose}
      maxHeight="85%"
      style={{ paddingBottom: Math.max(insets.bottom, 16) + 4 }}
    >
      <View className="items-center pt-2.5">
        <View className="h-1 w-10 rounded-full bg-border/60" />
      </View>
      <BillPreviewBody preview={preview} onClose={onClose} />
    </BottomSheetModal>
  );
}

function BillPreviewBody({ preview, onClose }: { preview: AlbumBillPreview; onClose: () => void }) {
  const themeColors = useThemeColors();
  const { bill, names, selfId } = preview;
  const symbol = currencySymbolForCode(bill.currency);
  const personOf = (memberId: string): Person => ({
    name: names.get(memberId) || String(I18n.t('transactions.settleUp.someone')),
    self: memberId === selfId,
  });
  const payer = personOf(bill.paidBy);
  const shares = bill.shares.filter((share) => share.amount > 0);
  // The bars and percentages are of the shares, which make up the bill.
  const sharesTotal = shares.reduce((sum, share) => sum + share.amount, 0);
  const percents = sharePercents(shares.map((share) => share.amount));
  // The day the bill's row is listed under, read the way the list reads it.
  const day = dateFromDayKeyLocal(dayKeyFromIsoLocal(bill.date));
  return (
    <ScrollView bounces={false} contentContainerClassName="px-5 pt-5" testID="album-bill-preview">
      <View className="items-center">
        <View className="h-16 w-16 items-center justify-center rounded-3xl bg-secondary/50">
          <CategoryEmoji icon={preview.categoryIcon} size={40} className="text-[32px]" />
        </View>
        <Text variant="headingSm" className="mt-3 text-center" numberOfLines={3}>
          {preview.title}
        </Text>
        <View className="mt-1.5 flex-row items-center gap-2">
          <Text variant="caption" tone="muted">
            {formatWeekdayMonthDay(day)}
          </Text>
          <Text variant="caption" tone="muted">
            ·
          </Text>
          <View className="rounded-full bg-secondary/70 px-2.5 py-0.5">
            <Text variant="caption" tone="muted">
              {I18n.t('albums.bill.not_involved_tag')}
            </Text>
          </View>
        </View>
        <Text
          variant="display"
          className="mt-3 text-center"
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.6}
        >
          {formatCurrency(bill.amount, symbol)}
        </Text>
      </View>

      <View className="mt-5 flex-row items-center gap-3 rounded-2xl bg-secondary/40 px-4 py-3">
        <Text variant="body" tone="muted" className="flex-1">
          {I18n.t('transactions.editor.split.paid_by_label')}
        </Text>
        <BillPersonAvatar person={payer} size={28} />
        <Text variant="bodyStrong" numberOfLines={1} className="max-w-[55%] shrink">
          {payer.name}
        </Text>
      </View>

      {shares.length > 0 ? (
        <>
          {shares.length > 1 ? (
            <Text variant="bodyStrong" className="mb-2 ml-1 mt-5">
              {I18n.t('albums.bill.people_count', { count: shares.length })}
            </Text>
          ) : (
            <View className="h-3" />
          )}
          <View className="rounded-2xl border border-border/40 bg-card">
            {shares.map((share, index) => {
              const person = personOf(share.memberId);
              const ratio = sharesTotal > 0 ? share.amount / sharesTotal : 0;
              const tint = person.self
                ? themeColors.primary
                : avatarColor(debtPartyKey(person.name));
              return (
                <View
                  key={share.memberId}
                  className={
                    index > 0
                      ? 'flex-row items-center gap-3 border-t border-border/30 px-4 py-3'
                      : 'flex-row items-center gap-3 px-4 py-3'
                  }
                >
                  <BillPersonAvatar person={person} size={36} />
                  <View className="flex-1 gap-1.5">
                    <Text variant="body" numberOfLines={1}>
                      {person.name}
                    </Text>
                    <View className="h-1.5 overflow-hidden rounded-full bg-border/40">
                      <View
                        className="h-full rounded-full"
                        style={{ width: `${ratio * 100}%`, backgroundColor: tint }}
                      />
                    </View>
                  </View>
                  <View className="items-end">
                    <Text variant="bodyStrong">{formatCurrency(share.amount, symbol)}</Text>
                    <Text variant="caption" tone="muted">
                      {percents[index]}%
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </>
      ) : null}

      <Button variant="secondary" className="mt-6" onPress={onClose}>
        <Text>{I18n.t('common.done')}</Text>
      </Button>
    </ScrollView>
  );
}
