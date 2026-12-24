import { CameraView, useCameraPermissions } from 'expo-camera';
import { Image } from 'expo-image';
import { FileText, Images, type LucideIcon, X } from 'lucide-react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, View } from 'react-native';

import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { Text } from '~/components/ui/text';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { downscaleReceiptForStorage } from '~/services/receiptImage';
import {
  pickAndSaveReceiptImage,
  pickAndSaveReceipts,
  type PickedReceiptAsset,
  pickReceiptAssets,
  saveReceiptAsset,
} from '~/services/receiptPicker';
import { saveReceiptImage } from '~/services/userAssets';

interface InlineReceiptCameraProps {
  /** Height of the viewfinder box. The control row sits below it. */
  viewfinderHeight: number;
  /**
   * A capture (or library pick) that has been downscaled and written to the
   * receipt store. `path` is the stored relative path.
   */
  onCaptured: (path: string, source: 'camera' | 'library') => void;
  /**
   * Most receipts the album may pick at once (default 1). Above 1, and with
   * `onPickedBatch` set, the album opens in multi-select: one pick still ends
   * in `onCaptured`, several go to `onPickedBatch` unsaved.
   */
  albumPickLimit?: number;
  /** Several album picks, in the order picked, not yet in the receipt store. */
  onPickedBatch?: (assets: PickedReceiptAsset[]) => void;
  /**
   * A receipt picked from Files (a PDF or an image), already in the receipt
   * store. When set, a Files button sits beside the album: for attaching a
   * receipt, not for scanning, which reads photos only.
   */
  onFilePicked?: (path: string) => void;
  /**
   * Attaching several receipts: when set, the album and a Files button each
   * take up to `albumPickLimit` (photos, or PDFs and images from Files),
   * stored in the order picked and handed over here in place of
   * `onCaptured` / `onFilePicked`. The camera still takes one, to `onCaptured`.
   */
  onSavedMany?: (paths: string[], source: 'library' | 'file') => void;
  /** Dismiss without capturing. When omitted, no close control is drawn — the
   *  host supplies its own (e.g. the sheet header's back button). */
  onClose?: () => void;
  /** Horizontal inset around the viewfinder and controls. */
  horizontalInset?: number;
}

const VIEWFINDER_BG = '#14100F';
const BRACKET_COLOR = 'rgba(255,255,255,0.75)';

const styles = StyleSheet.create({
  viewfinder: {
    borderRadius: 22,
    backgroundColor: VIEWFINDER_BG,
    overflow: 'hidden',
  },
  fill: StyleSheet.absoluteFill,
  bracket: {
    position: 'absolute',
    width: 26,
    height: 26,
    borderColor: BRACKET_COLOR,
  },
});

/** One of the four framing corners drawn inside the viewfinder. */
function Bracket({ top, left }: { top: boolean; left: boolean }) {
  return (
    <View
      pointerEvents="none"
      style={[
        styles.bracket,
        top ? { top: 14 } : { bottom: 14 },
        left ? { left: 14 } : { right: 14 },
        top ? { borderTopWidth: 2 } : { borderBottomWidth: 2 },
        left ? { borderLeftWidth: 2 } : { borderRightWidth: 2 },
        {
          borderTopLeftRadius: top && left ? 8 : 0,
          borderTopRightRadius: top && !left ? 8 : 0,
          borderBottomLeftRadius: !top && left ? 8 : 0,
          borderBottomRightRadius: !top && !left ? 8 : 0,
        },
      ]}
    />
  );
}

/** Room for a control and its caption; two each side and the shutter fit the narrowest phone. */
const CONTROL_WIDTH = 54;

/** A round button beside the shutter, named by the caption under it. */
function CameraControl({
  icon: Icon,
  caption,
  accessibilityLabel = caption,
  onPress,
  disabled,
}: {
  icon: LucideIcon;
  caption: string;
  accessibilityLabel?: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  const themeColors = useThemeColors();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      className="items-center gap-1 active:opacity-70"
      style={{ width: CONTROL_WIDTH }}
    >
      <View className="h-11 w-11 items-center justify-center rounded-full border border-border/50 bg-secondary/60">
        <Icon size={20} color={themeColors.text} />
      </View>
      <Text variant="caption" tone="muted" numberOfLines={1} adjustsFontSizeToFit>
        {caption}
      </Text>
    </Pressable>
  );
}

/**
 * The receipt viewfinder, sized to sit *inside* whatever is hosting it — the
 * add sheet, or the transaction editor's numpad slot — rather than as its own
 * pushed screen. Keeping it in place means the user never loses sight of what
 * they were doing, and the shot lands back in the same surface.
 *
 * Snapping holds the photo for confirmation (Retake / Use photo); only
 * confirming downscales it, writes it to the receipt store and calls
 * `onCaptured`. A library pick skips confirmation — the picker was the review
 * step — and reports `source: 'library'`.
 *
 * **expo-camera is a native module**, so this file must never be imported
 * eagerly: every host loads it through `React.lazy` behind an error boundary,
 * or a dev client that has not been rebuilt crashes at startup.
 */
export function InlineReceiptCamera({
  viewfinderHeight,
  onCaptured,
  albumPickLimit = 1,
  onPickedBatch,
  onFilePicked,
  onSavedMany,
  onClose,
  horizontalInset = 16,
}: InlineReceiptCameraProps) {
  const themeColors = useThemeColors();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  // Which action is in flight. Both disable the controls, but only a capture
  // shows the shutter spinner — opening the album must not flash it.
  const [busyAction, setBusyAction] = useState<'capture' | 'album' | 'file' | null>(null);
  const busy = busyAction != null;
  // True once the preview is ready — takePictureAsync before this can reject on
  // some devices, so the shutter stays disabled until then.
  const [ready, setReady] = useState(false);
  // Guards the single-use handoff so a slow capture and a fast album pick can't
  // both report a result.
  const doneRef = useRef(false);
  // Synchronous re-entrancy guard. `busy` is React state, so two taps in the
  // same frame both read it as false — a ref blocks the second capture before
  // it saves a second (orphaned) receipt file.
  const inFlightRef = useRef(false);
  // A snapped (not yet confirmed) photo. While set, the viewfinder shows the
  // capture with Retake / Use photo instead of the live controls.
  const [capturedUri, setCapturedUri] = useState<string | null>(null);
  // Source dimensions of the held capture, so the downscaler can cap the long
  // edge without a second decode. A ref — it never needs to re-render.
  const capturedDimsRef = useRef<{ width: number; height: number } | null>(null);

  // Ask for camera access once on mount when we can still prompt. The album
  // button keeps working even if the user declines, so this never blocks them.
  useEffect(() => {
    if (permission && !permission.granted && permission.canAskAgain) {
      void requestPermission();
    }
  }, [permission, requestPermission]);

  const finishWith = useCallback(
    (path: string, source: 'camera' | 'library') => {
      if (doneRef.current) return;
      doneRef.current = true;
      onCaptured(path, source);
    },
    [onCaptured],
  );

  const handleCapture = useCallback(async () => {
    if (inFlightRef.current || doneRef.current) return;
    const camera = cameraRef.current;
    if (!camera) return;
    inFlightRef.current = true;
    setBusyAction('capture');
    void triggerHaptic('medium');
    try {
      const photo = await camera.takePictureAsync({ quality: 0.7 });
      // Hold the shot for confirmation — nothing is saved until "Use photo".
      if (photo?.uri) {
        capturedDimsRef.current = { width: photo.width, height: photo.height };
        setCapturedUri(photo.uri);
      }
    } catch {
      Alert.alert(I18n.t('accounts.logo.upload_failed'));
    }
    inFlightRef.current = false;
    setBusyAction(null);
  }, []);

  const handleRetake = useCallback(() => {
    if (inFlightRef.current || doneRef.current) return;
    void triggerHaptic('selection');
    setCapturedUri(null);
  }, []);

  const handleUsePhoto = useCallback(async () => {
    if (inFlightRef.current || doneRef.current || !capturedUri) return;
    inFlightRef.current = true;
    void triggerHaptic('medium');
    try {
      // Downscale + re-encode before storing, so the one stored copy is small
      // enough for both the attachment view and the scan upload.
      const downscaled = await downscaleReceiptForStorage(
        capturedUri,
        capturedDimsRef.current ?? undefined,
      );
      // finishWith tears this host down, so the guard is never cleared.
      finishWith(saveReceiptImage(downscaled), 'camera');
    } catch {
      Alert.alert(I18n.t('accounts.logo.upload_failed'));
      inFlightRef.current = false;
    }
  }, [capturedUri, finishWith]);

  const handleAlbum = useCallback(async () => {
    if (inFlightRef.current || doneRef.current) return;
    inFlightRef.current = true;
    void triggerHaptic('selection');
    setBusyAction('album');
    if (onSavedMany) {
      const saved = await pickAndSaveReceipts('library', albumPickLimit);
      if (saved.status === 'saved' && !doneRef.current) {
        doneRef.current = true;
        onSavedMany(saved.paths, 'library');
        return;
      }
      inFlightRef.current = false;
      setBusyAction(null);
      return;
    }
    if (albumPickLimit > 1 && onPickedBatch) {
      const batch = await pickReceiptAssets(albumPickLimit);
      if (batch.status === 'picked' && batch.assets.length > 1) {
        // The host scans and stores them in the background, so close now.
        if (!doneRef.current) {
          doneRef.current = true;
          onPickedBatch(batch.assets);
        }
        return;
      }
      if (batch.status === 'picked') {
        // One pick takes the single-receipt path (the picker just needs Done).
        try {
          finishWith(await saveReceiptAsset(batch.assets[0]!), 'library');
          return;
        } catch {
          Alert.alert(I18n.t('accounts.logo.upload_failed'));
        }
      }
      inFlightRef.current = false;
      setBusyAction(null);
      return;
    }
    // `library` handles its own permission + save; on cancel/denied/failed we
    // stay on the viewfinder (the picker already alerted for denied/failed).
    const picked = await pickAndSaveReceiptImage('library');
    if (picked.status === 'saved') {
      // finishWith tears this host down, so the guard is intentionally left set.
      finishWith(picked.path, 'library');
      return;
    }
    inFlightRef.current = false;
    setBusyAction(null);
  }, [albumPickLimit, finishWith, onPickedBatch, onSavedMany]);

  const handleFile = useCallback(async () => {
    if (inFlightRef.current || doneRef.current || !(onFilePicked || onSavedMany)) return;
    inFlightRef.current = true;
    void triggerHaptic('selection');
    setBusyAction('file');
    if (onSavedMany) {
      const saved = await pickAndSaveReceipts('file', albumPickLimit);
      if (saved.status === 'saved' && !doneRef.current) {
        doneRef.current = true;
        onSavedMany(saved.paths, 'file');
        return;
      }
      inFlightRef.current = false;
      setBusyAction(null);
      return;
    }
    const picked = await pickAndSaveReceiptImage('file');
    if (picked.status === 'saved' && !doneRef.current) {
      doneRef.current = true;
      onFilePicked?.(picked.path);
      return;
    }
    inFlightRef.current = false;
    setBusyAction(null);
  }, [albumPickLimit, onFilePicked, onSavedMany]);

  // The side slots match, so the shutter stays centred with the Files button.
  const showFiles = !!(onFilePicked || onSavedMany);
  const sideWidth = CONTROL_WIDTH * (showFiles ? 2 : 1);
  const granted = permission?.granted ?? false;
  const holding = capturedUri != null;

  return (
    <View style={{ paddingHorizontal: horizontalInset }}>
      <View style={[styles.viewfinder, { height: viewfinderHeight }]}>
        {holding ? (
          <Image
            {...REPLAY_PRIVATE}
            source={{ uri: capturedUri }}
            style={styles.fill}
            contentFit="contain"
          />
        ) : granted ? (
          <>
            <CameraView
              {...REPLAY_PRIVATE}
              ref={cameraRef}
              style={styles.fill}
              facing="back"
              onCameraReady={() => setReady(true)}
            />
            <Bracket top left />
            <Bracket top left={false} />
            <Bracket top={false} left />
            <Bracket top={false} left={false} />
            <View className="absolute inset-x-0 bottom-4 items-center" pointerEvents="none">
              <Text className="rounded-full bg-black/45 px-3 py-1.5 text-center text-xs text-white/90">
                {I18n.t('receiptScan.camera_hint')}
              </Text>
            </View>
          </>
        ) : (
          <View className="flex-1 items-center justify-center px-8">
            {permission == null ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Text className="text-center text-base font-semibold text-white">
                  {I18n.t('receiptScan.camera_permission_title')}
                </Text>
                <Text className="mt-2 text-center text-xs text-white/70">
                  {I18n.t('receiptScan.camera_permission_body')}
                </Text>
                {permission.canAskAgain ? (
                  <Pressable
                    onPress={() => void requestPermission()}
                    accessibilityRole="button"
                    className="mt-4 rounded-full bg-white px-5 py-2.5 active:opacity-80"
                  >
                    <Text className="text-sm font-semibold text-black">
                      {I18n.t('receiptScan.camera_permission_grant')}
                    </Text>
                  </Pressable>
                ) : null}
              </>
            )}
          </View>
        )}
      </View>

      {holding ? (
        <View className="flex-row items-center justify-between gap-3 pt-4">
          <Pressable
            onPress={handleRetake}
            accessibilityRole="button"
            className="h-12 flex-1 items-center justify-center rounded-full border border-border/50 bg-secondary/60 active:opacity-70"
          >
            <Text variant="bodyStrong">{I18n.t('receiptScan.camera_retake')}</Text>
          </Pressable>
          <Pressable
            onPress={() => void handleUsePhoto()}
            accessibilityRole="button"
            className="h-12 flex-1 items-center justify-center rounded-full bg-primary active:opacity-90"
          >
            <Text variant="bodyStrong" className="text-primary-foreground">
              {I18n.t('receiptScan.camera_use_photo')}
            </Text>
          </Pressable>
        </View>
      ) : (
        <View className="flex-row items-center pt-4">
          <View className="flex-row" style={{ width: sideWidth }}>
            <CameraControl
              icon={Images}
              caption={I18n.t('receiptScan.camera_album')}
              onPress={() => void handleAlbum()}
              disabled={busy}
            />
            {showFiles ? (
              <CameraControl
                icon={FileText}
                caption="PDF"
                accessibilityLabel={I18n.t('transactions.editor.receipt.choose_file')}
                onPress={() => void handleFile()}
                disabled={busy}
              />
            ) : null}
          </View>

          <View className="flex-1 items-center">
            <Pressable
              onPress={() => void handleCapture()}
              disabled={!granted || !ready || busy}
              accessibilityRole="button"
              accessibilityLabel={I18n.t('receiptScan.camera_capture')}
              className="h-[68px] w-[68px] items-center justify-center rounded-full border-[3px] active:opacity-80"
              style={{
                borderColor: `${themeColors.text}29`,
                opacity: granted && ready ? 1 : 0.4,
              }}
            >
              {busyAction === 'capture' ? (
                <ActivityIndicator color={themeColors.primary} />
              ) : (
                <View
                  className="h-[54px] w-[54px] rounded-full"
                  style={{ backgroundColor: themeColors.primary }}
                />
              )}
            </Pressable>
          </View>

          <View className="items-end" style={{ width: sideWidth }}>
            {onClose ? (
              <CameraControl
                icon={X}
                caption={I18n.t('receiptScan.camera_close')}
                onPress={onClose}
              />
            ) : null}
          </View>
        </View>
      )}
    </View>
  );
}
