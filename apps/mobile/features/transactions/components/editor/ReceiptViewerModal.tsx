import * as Sharing from 'expo-sharing';
import {
  ChevronLeft,
  ChevronRight,
  Crop,
  Download,
  ImageOff,
  Share2,
  Trash2,
  X,
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Platform, Pressable, View } from 'react-native';

import { Text } from '~/components/ui';
import { ThemeModal } from '~/components/ui/theme-modal';
import { useStableSafeAreaInsets } from '~/hooks/useStableSafeAreaInsets';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { withReportedOverlay } from '~/services/overlayPresence';
import { saveReceiptToPhotoLibrary } from '~/services/receiptLibrary';
import { isPdfReceipt } from '~/services/userAssets';

import { ReceiptCropEditor } from './ReceiptCropEditor';
import { ReceiptPdfView } from './ReceiptPdfView';
import { ZoomableReceiptImage } from './ZoomableReceiptImage';

interface ReceiptViewerModalProps {
  visible: boolean;
  /** Resolved absolute file URI of the receipt image, or null. */
  fileUri: string | null;
  onClose: () => void;
  /** Replace the attachment (opens the picker). */
  onReplace: () => void;
  /** Persist a cropped temporary file as the new attachment. */
  onCrop: (croppedFileUri: string) => void | Promise<void>;
  /** Remove the attachment. */
  onRemove: () => void;
  /**
   * An entry with several receipts: which one is shown (0-based) of how many.
   * With `onChangeIndex` and more than one, a "1 / 3" pager steps through them.
   */
  index?: number;
  count?: number;
  onChangeIndex?: (index: number) => void;
  /**
   * Drawn as a full-screen view instead of its own Modal: for a viewer opened
   * from inside a sheet, where a second Modal never shows. Pass it in the
   * sheet's `overlay`.
   */
  inline?: boolean;
}

/**
 * Full-screen receipt preview. A transparent modal with an opaque black backdrop
 * (an opaque `transparent={false}` modal over the editor's own transparentModal
 * corrupts its safe area on dismiss). Opened from the editor's action-row receipt
 * button once an image is attached. A photo can be pinched or double-tapped to
 * zoom; an iOS PDF zooms in its own web view.
 */
export function ReceiptViewerModal({
  visible,
  fileUri,
  onClose,
  onReplace,
  onCrop,
  onRemove,
  index = 0,
  count = 1,
  onChangeIndex,
  inline = false,
}: ReceiptViewerModalProps) {
  // Stable insets, so the controls never tuck under the notch if the
  // in-modal context insets read 0.
  const insets = useStableSafeAreaInsets();
  const topInset = Math.max(insets.top, 12);
  const bottomInset = insets.bottom;
  // Skip a uri that failed to load natively; see CategoryEmoji for why.
  const [brokenUri, setBrokenUri] = useState<string | null>(null);
  const effectiveFileUri = fileUri !== brokenUri ? fileUri : null;
  const [isCropping, setIsCropping] = useState(false);
  const [cropSaving, setCropSaving] = useState(false);
  const [receiptSaving, setReceiptSaving] = useState(false);

  useEffect(() => {
    if (!visible) {
      setIsCropping(false);
      setCropSaving(false);
      setReceiptSaving(false);
    }
  }, [visible]);

  const pdf = isPdfReceipt(effectiveFileUri);
  const paged = !!onChangeIndex && count > 1;
  const stepTo = (next: number) => {
    if (!onChangeIndex || next < 0 || next >= count || next === index) return;
    void triggerHaptic('selection');
    onChangeIndex(next);
  };

  // A PDF goes out through the share sheet (Save to Files, a PDF app): it is
  // not a photo for the photo library.
  const handleSharePdf = async () => {
    if (!effectiveFileUri) return;
    void triggerHaptic('selection');
    try {
      if (!(await Sharing.isAvailableAsync())) return;
      await withReportedOverlay(() =>
        Sharing.shareAsync(effectiveFileUri, {
          mimeType: 'application/pdf',
          UTI: 'com.adobe.pdf',
        }),
      );
    } catch {
      // Dismissed or nothing to share with: the viewer stays as it was.
    }
  };

  const handleSaveReceipt = async () => {
    if (!effectiveFileUri || receiptSaving) return;

    void triggerHaptic('selection');
    setReceiptSaving(true);
    try {
      const result = await saveReceiptToPhotoLibrary(effectiveFileUri);
      if (result === 'saved') {
        void triggerHaptic('success');
        Alert.alert(I18n.t('transactions.editor.receipt.save_success'));
      } else {
        void triggerHaptic('warning');
        Alert.alert(I18n.t('transactions.editor.receipt.save_failed'));
      }
    } catch {
      void triggerHaptic('warning');
      Alert.alert(I18n.t('transactions.editor.receipt.save_failed'));
    } finally {
      setReceiptSaving(false);
    }
  };

  const closeOrCancelCrop = () => {
    if (receiptSaving) return;
    if (isCropping) {
      if (cropSaving) return;
      setIsCropping(false);
      setCropSaving(false);
      return;
    }
    onClose();
  };

  if (inline && !visible) return null;
  const Frame = inline ? InlineFrame : ThemeModal;

  return (
    <Frame visible={visible} animationType="fade" transparent onRequestClose={closeOrCancelCrop}>
      <View
        style={{
          flex: 1,
          backgroundColor: '#000',
          paddingTop: topInset,
          paddingBottom: bottomInset,
        }}
      >
        <View className="flex-row items-center justify-between px-5 py-3">
          <Pressable
            onPress={closeOrCancelCrop}
            disabled={cropSaving || receiptSaving}
            accessibilityRole="button"
            accessibilityLabel={I18n.t('common.close')}
            accessibilityState={{ disabled: cropSaving || receiptSaving }}
            hitSlop={8}
            className="h-10 w-10 items-center justify-center rounded-full bg-white/10"
          >
            <X size={18} color="#FFFFFF" />
          </Pressable>
          <Text variant="bodyStrong" style={{ color: '#FFFFFF' }}>
            {I18n.t(
              isCropping
                ? 'transactions.editor.receipt.crop_title'
                : 'transactions.editor.receipt.label',
            )}
          </Text>
          {isCropping ? (
            <View className="h-10 w-10" />
          ) : (
            <Pressable
              onPress={onRemove}
              disabled={receiptSaving}
              accessibilityRole="button"
              accessibilityLabel={I18n.t('transactions.editor.receipt.remove')}
              accessibilityState={{ disabled: receiptSaving }}
              hitSlop={8}
              className="h-10 w-10 items-center justify-center rounded-full bg-white/10"
            >
              <Trash2 size={18} color="#FF6B6B" />
            </Pressable>
          )}
        </View>
        {isCropping && effectiveFileUri ? (
          <ReceiptCropEditor
            fileUri={effectiveFileUri}
            onCancel={() => {
              setIsCropping(false);
              setCropSaving(false);
            }}
            onSavingChange={setCropSaving}
            onSave={async (croppedFileUri) => {
              await onCrop(croppedFileUri);
              setIsCropping(false);
              setCropSaving(false);
            }}
          />
        ) : (
          <>
            <View className="flex-1 items-center justify-center">
              {effectiveFileUri && pdf ? (
                // Keyed, so a replaced PDF loads afresh after one that failed.
                <ReceiptPdfView key={effectiveFileUri} fileUri={effectiveFileUri} />
              ) : effectiveFileUri ? (
                // Keyed, so a replaced or cropped receipt opens at 1x.
                <ZoomableReceiptImage
                  key={effectiveFileUri}
                  fileUri={effectiveFileUri}
                  onError={() => setBrokenUri(effectiveFileUri)}
                />
              ) : (
                // The file is missing on disk — show a placeholder rather than a
                // blank screen so Replace/Remove are still discoverable.
                <ImageOff size={48} color="rgba(255,255,255,0.5)" />
              )}
            </View>
            {paged ? (
              <View className="flex-row items-center justify-center gap-5 pt-3">
                <Pressable
                  onPress={() => stepTo(index - 1)}
                  disabled={index <= 0}
                  accessibilityRole="button"
                  accessibilityLabel={I18n.t('transactions.editor.receipt.previous')}
                  accessibilityState={{ disabled: index <= 0 }}
                  hitSlop={8}
                  className="h-10 w-10 items-center justify-center rounded-full bg-white/10"
                  style={{ opacity: index <= 0 ? 0.35 : 1 }}
                >
                  <ChevronLeft size={20} color="#FFFFFF" />
                </Pressable>
                <Text
                  variant="bodyStrong"
                  accessibilityLabel={I18n.t('transactions.editor.receipt.thumbnail_label', {
                    index: index + 1,
                    count,
                  })}
                  style={{ color: '#FFFFFF', fontVariant: ['tabular-nums'] }}
                >
                  {`${index + 1} / ${count}`}
                </Text>
                <Pressable
                  onPress={() => stepTo(index + 1)}
                  disabled={index >= count - 1}
                  accessibilityRole="button"
                  accessibilityLabel={I18n.t('transactions.editor.receipt.next')}
                  accessibilityState={{ disabled: index >= count - 1 }}
                  hitSlop={8}
                  className="h-10 w-10 items-center justify-center rounded-full bg-white/10"
                  style={{ opacity: index >= count - 1 ? 0.35 : 1 }}
                >
                  <ChevronRight size={20} color="#FFFFFF" />
                </Pressable>
              </View>
            ) : null}
            <View className="flex-row gap-3 px-5 py-4">
              {effectiveFileUri && pdf ? (
                <Pressable
                  onPress={() => void handleSharePdf()}
                  accessibilityRole="button"
                  accessibilityLabel={I18n.t('transactions.editor.receipt.share')}
                  className="flex-1 flex-row items-center justify-center gap-2 rounded-2xl bg-white/15 py-3.5"
                >
                  <Share2 size={16} color="#FFFFFF" />
                  <Text variant="bodyStrong" style={{ color: '#FFFFFF' }}>
                    {I18n.t('transactions.editor.receipt.share')}
                  </Text>
                </Pressable>
              ) : null}
              {effectiveFileUri && !pdf && Platform.OS !== 'web' ? (
                <Pressable
                  onPress={() => void handleSaveReceipt()}
                  disabled={receiptSaving}
                  accessibilityRole="button"
                  accessibilityLabel={I18n.t('transactions.editor.receipt.save_to_photos')}
                  accessibilityState={{ disabled: receiptSaving }}
                  className="flex-1 flex-row items-center justify-center gap-2 rounded-2xl bg-white/15 py-3.5 disabled:opacity-50"
                >
                  {receiptSaving ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Download size={16} color="#FFFFFF" />
                  )}
                  <Text variant="bodyStrong" style={{ color: '#FFFFFF' }}>
                    {I18n.t('common.save')}
                  </Text>
                </Pressable>
              ) : null}
              {effectiveFileUri && !pdf && Platform.OS !== 'web' ? (
                <Pressable
                  onPress={() => {
                    void triggerHaptic('selection');
                    setIsCropping(true);
                  }}
                  disabled={receiptSaving}
                  accessibilityRole="button"
                  accessibilityLabel={I18n.t('transactions.editor.receipt.crop')}
                  accessibilityState={{ disabled: receiptSaving }}
                  className="flex-1 flex-row items-center justify-center gap-2 rounded-2xl bg-white/15 py-3.5"
                >
                  <Crop size={16} color="#FFFFFF" />
                  <Text variant="bodyStrong" style={{ color: '#FFFFFF' }}>
                    {I18n.t('transactions.editor.receipt.crop')}
                  </Text>
                </Pressable>
              ) : null}
              <Pressable
                onPress={onReplace}
                disabled={receiptSaving}
                accessibilityRole="button"
                accessibilityLabel={I18n.t('transactions.editor.receipt.replace')}
                accessibilityState={{ disabled: receiptSaving }}
                className="flex-1 items-center rounded-2xl bg-white/15 py-3.5"
              >
                <Text variant="bodyStrong" style={{ color: '#FFFFFF' }}>
                  {I18n.t('transactions.editor.receipt.replace')}
                </Text>
              </Pressable>
            </View>
          </>
        )}
      </View>
    </Frame>
  );
}

/** The viewer's frame inside another modal: a view over the whole screen. */
function InlineFrame({ children }: { children: React.ReactNode } & Record<string, unknown>) {
  return (
    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 200 }}>
      {children}
    </View>
  );
}
