import { Image } from 'expo-image';
import { Link2, Plus } from 'lucide-react-native';
import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { getReceiptUri, isPdfReceipt } from '~/services/userAssets';

import { CategoryEmoji } from './CategoryEmoji';
import { REPLAY_PRIVATE } from './replayPrivacy';
import { Text } from './text';

export interface ReceiptThumbnail {
  /** The stored path (`receipts/x.jpg`, `receipts/y.pdf`). */
  path: string;
  /** Kept elsewhere (a tagged entry's own receipt): marked, and not this list's to remove. */
  linked?: boolean;
  /** Read after its label by screen readers (where a linked one is kept). */
  hint?: string;
}

interface ReceiptThumbnailStripProps {
  receipts: readonly ReceiptThumbnail[];
  /** Opens one receipt (to view, replace or remove it). */
  onPressReceipt: (index: number) => void;
  /** Adds more; no Add tile when absent. */
  onAdd?: () => void;
  /** Thumbnail edge in points. */
  size?: number;
  testID?: string;
}

/**
 * A row of receipt thumbnails (a photo, or a document tile for a PDF), with a
 * dashed Add tile after them: how an entry or a tax amount shows the several
 * receipts it keeps. Scrolls sideways once they no longer fit.
 */
export function ReceiptThumbnailStrip({
  receipts,
  onPressReceipt,
  onAdd,
  size = 64,
  testID,
}: ReceiptThumbnailStripProps) {
  const themeColors = useThemeColors();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ gap: 8 }}
      testID={testID}
    >
      {receipts.map((receipt, index) => {
        const fileUri = getReceiptUri(receipt.path);
        const pdf = isPdfReceipt(receipt.path);
        return (
          <Pressable
            key={receipt.path}
            onPress={() => {
              void triggerHaptic('selection');
              onPressReceipt(index);
            }}
            accessibilityRole="imagebutton"
            accessibilityLabel={I18n.t('transactions.editor.receipt.thumbnail_label', {
              index: index + 1,
              count: receipts.length,
            })}
            accessibilityHint={receipt.hint}
            className="overflow-hidden rounded-xl border border-border/40 bg-secondary/60 active:opacity-70"
            style={{ width: size, height: size }}
          >
            {pdf || !fileUri ? (
              <View className="flex-1 items-center justify-center gap-0.5">
                <CategoryEmoji icon="document" size={Math.round(size * 0.45)} />
                {pdf ? (
                  <Text variant="label" tone="muted">
                    PDF
                  </Text>
                ) : null}
              </View>
            ) : (
              <Image
                source={{ uri: fileUri }}
                style={{ width: size, height: size }}
                contentFit="cover"
                {...REPLAY_PRIVATE}
              />
            )}
            {receipt.linked ? (
              <View className="absolute right-1 bottom-1 h-5 w-5 items-center justify-center rounded-full bg-card">
                <Link2 size={12} color={themeColors.textMuted} />
              </View>
            ) : null}
          </Pressable>
        );
      })}
      {onAdd ? (
        <Pressable
          onPress={onAdd}
          accessibilityRole="button"
          accessibilityLabel={I18n.t('transactions.editor.receipt.add_more')}
          testID={testID ? `${testID}-add` : undefined}
          className="items-center justify-center gap-0.5 rounded-xl border border-dashed border-border/70 bg-card active:opacity-70"
          style={{ width: size, height: size }}
        >
          <Plus size={18} color={themeColors.primary} />
          <Text variant="label" tone="primary" numberOfLines={1}>
            {I18n.t('transactions.editor.receipt.add')}
          </Text>
        </Pressable>
      ) : null}
    </ScrollView>
  );
}
