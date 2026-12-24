import { Image } from 'expo-image';
import { Files, ImageOff, SquarePen } from 'lucide-react-native';
import { memo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { CategoryEmoji, Text, TimeValueInline } from '~/components/ui';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { usePdfPreview } from '~/hooks/usePdfPreview';
import { usePressScale } from '~/hooks/usePressScale';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { isPdfReceipt } from '~/services/userAssets';
import type { TransactionWithRelations } from '~/types';
import { formatShortDate } from '~/utils/formatters';

interface ReceiptCardProps {
  transaction: TransactionWithRelations;
  /** Receipt image file URI, pre-resolved by the parent (null when missing on disk). */
  receiptFileUri: string | null;
  /** How many receipts the entry keeps: above one, a badge shows the count. */
  receiptCount?: number;
  /** Amount already formatted for the active display mode (money or time). */
  amountText: string;
  isTimeMode: boolean;
  /** Tap the image → open the receipt viewer (replace / remove / close). */
  onOpenReceipt: (transaction: TransactionWithRelations) => void;
  /** Tap the top-right button → open the transaction editor. */
  onOpenTransaction: (transaction: TransactionWithRelations) => void;
}

// Colors that read on the dark scrim: mint for income, red for expense, and a
// neutral white for transfers / balance adjustments (no expense/income direction).
const INCOME_COLOR = '#5BE3A3';
const EXPENSE_COLOR = '#FF6B6B';
const NEUTRAL_COLOR = '#FFFFFF';

/**
 * A photo tile for the 2-column receipts grid: the receipt image fills the tile,
 * with the date, note and amount overlaid on a bottom scrim and a single edit
 * button pinned to the top-right. Tapping the image opens the receipt viewer.
 */
export const ReceiptCard = memo(function ReceiptCardImpl({
  transaction,
  receiptFileUri,
  receiptCount = 1,
  amountText,
  isTimeMode,
  onOpenReceipt,
  onOpenTransaction,
}: ReceiptCardProps) {
  const { animatedStyle, handlePressIn, handlePressOut } = usePressScale({ depth: 0.97 });

  // Skip a uri that failed to load natively; see CategoryEmoji for why.
  const [brokenUri, setBrokenUri] = useState<string | null>(null);
  const effectiveReceiptFileUri = receiptFileUri !== brokenUri ? receiptFileUri : null;
  const pdf = !!effectiveReceiptFileUri && isPdfReceipt(effectiveReceiptFileUri);
  // A PDF shows its first page once drawn; the document tile until then.
  // Sized for the grid's half-width tile, filled by the page's width.
  const pdfPreview = usePdfPreview(pdf ? effectiveReceiptFileUri : null, 240, { cover: true });

  const locale = I18n.locale ?? 'en';
  const title =
    transaction.note?.trim() || transaction.categoryName || I18n.t('receipts.title') || '';
  const amountColor =
    transaction.type === 'income'
      ? INCOME_COLOR
      : transaction.type === 'expense'
        ? EXPENSE_COLOR
        : NEUTRAL_COLOR;

  return (
    <Pressable
      onPress={() => {
        void triggerHaptic('selection');
        onOpenReceipt(transaction);
      }}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      accessibilityRole="button"
      accessibilityLabel={I18n.t('receipts.view_receipt')}
      accessibilityValue={
        receiptCount > 1
          ? { text: I18n.t('receipts.count_label', { count: receiptCount }) }
          : undefined
      }
    >
      <Animated.View
        style={[animatedStyle, { aspectRatio: 3 / 4 }]}
        className="overflow-hidden rounded-2xl border border-border/40 shadow-soft"
      >
        {/* Receipt image, a PDF's first page (a document tile until it is
            drawn), or a placeholder when the file is missing. */}
        {pdf && pdfPreview.uri ? (
          <View style={StyleSheet.absoluteFill} className="bg-white">
            <Image
              {...REPLAY_PRIVATE}
              source={{ uri: pdfPreview.uri }}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              contentPosition="top"
              transition={120}
              onError={pdfPreview.onError}
            />
          </View>
        ) : pdf ? (
          <View className="flex-1 items-center justify-center gap-1 bg-secondary pb-10">
            <CategoryEmoji icon="document" size={56} />
            <Text variant="label" tone="muted">
              PDF
            </Text>
          </View>
        ) : effectiveReceiptFileUri ? (
          <Image
            {...REPLAY_PRIVATE}
            source={{ uri: effectiveReceiptFileUri }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={120}
            onError={() => setBrokenUri(effectiveReceiptFileUri)}
          />
        ) : (
          <View className="flex-1 items-center justify-center bg-secondary">
            <ImageOff size={28} color="rgba(120,120,120,0.9)" />
            <Text variant="label" tone="muted" className="mt-1">
              {I18n.t('receipts.image_missing')}
            </Text>
          </View>
        )}

        {/* Several receipts: their count, top-left. The viewer pages through them. */}
        {receiptCount > 1 ? (
          <View
            className="absolute left-2 top-2 h-8 flex-row items-center gap-1 rounded-full px-2.5"
            style={{ backgroundColor: 'rgba(0,0,0,0.45)' }}
            testID="receipt-card-count"
          >
            <Files size={13} color="#FFFFFF" />
            <Text
              variant="label"
              className="font-semibold text-white"
              style={{ fontVariant: ['tabular-nums'] }}
            >
              {receiptCount}
            </Text>
          </View>
        ) : null}

        {/* Edit button pinned to the top-right → opens the transaction. */}
        <Pressable
          onPress={() => {
            void triggerHaptic('selection');
            onOpenTransaction(transaction);
          }}
          accessibilityRole="button"
          accessibilityLabel={I18n.t('receipts.view_transaction')}
          hitSlop={8}
          className="absolute right-2 top-2 h-8 w-8 items-center justify-center rounded-full"
          style={{ backgroundColor: 'rgba(0,0,0,0.45)' }}
        >
          <SquarePen size={15} color="#FFFFFF" />
        </Pressable>

        {/* Bottom scrim: date on top, then the note (left, truncated) with the
            amount aligned to its bottom-right. */}
        <View
          className="absolute inset-x-0 bottom-0 px-3 pb-2 pt-3"
          style={{ backgroundColor: 'rgba(0,0,0,0.55)' }}
        >
          <Text variant="label" numberOfLines={1} className="text-white/70">
            {formatShortDate(transaction.date, locale)}
          </Text>
          <View className="mt-0.5 flex-row items-end justify-between gap-2">
            <Text variant="bodyStrong" numberOfLines={1} className="flex-1 text-white">
              {title}
            </Text>
            {isTimeMode ? (
              <TimeValueInline
                value={amountText}
                variant="bodyStrong"
                textClassName="text-[14px]"
                numberOfLines={1}
                iconSize={13}
                iconColor={amountColor}
                style={{ color: amountColor }}
              />
            ) : (
              <Text
                variant="bodyStrong"
                numberOfLines={1}
                className="text-[14px]"
                style={{ color: amountColor }}
              >
                {amountText}
              </Text>
            )}
          </View>
        </View>
      </Animated.View>
    </Pressable>
  );
});
