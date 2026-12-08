import { File } from 'expo-file-system/next';
import { Eye, EyeOff, LockKeyhole } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FatButton, Text } from '~/components/ui';
import { BottomSheetModal } from '~/components/ui/bottom-sheet-modal';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { withColorAlpha } from '~/utils/color';
import { FONT } from '~/utils/fonts';

import { unlockPdf, type UnlockResult } from '../lib/pdfUnlock';

export interface LockedPdf {
  name: string;
  uri: string;
}

/** Deletes an open copy nobody will attach: it must not linger in the cache. */
function discardUnlocked(uri: string) {
  try {
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {
    // The system clears its cache in time.
  }
}

/**
 * Asks for a locked PDF's password and opens it on the phone. A wrong password
 * says so under the field and keeps the sheet up; any other outcome closes it.
 */
export function PdfPasswordSheet({
  pdf,
  onClose,
  onResult,
}: {
  /** The PDF waiting for its password; null hides the sheet. */
  pdf: LockedPdf | null;
  onClose: () => void;
  /** Unlocked, or a problem with the opened PDF (too long, unreadable). */
  onResult: (pdf: LockedPdf, result: Exclude<UnlockResult, { status: 'wrong_password' }>) => void;
}) {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const [password, setPassword] = useState('');
  const [shown, setShown] = useState(false);
  const [wrong, setWrong] = useState(false);
  const [busy, setBusy] = useState(false);

  // A new PDF starts with an empty field.
  useEffect(() => {
    if (!pdf) return;
    setPassword('');
    setShown(false);
    setWrong(false);
    setBusy(false);
  }, [pdf]);

  // The PDF on screen now: one closed while it was unlocking is not attached.
  const shownPdf = useRef(pdf);
  shownPdf.current = pdf;

  const unlock = async () => {
    if (!pdf || !password || busy) return;
    setBusy(true);
    const result: UnlockResult = await unlockPdf(pdf.uri, password).catch(() => ({
      status: 'problem',
      problem: 'unreadable',
    }));
    setBusy(false);
    if (shownPdf.current !== pdf) {
      if (result.status === 'unlocked') discardUnlocked(result.uri);
      return;
    }
    if (result.status === 'wrong_password') {
      void triggerHaptic('error');
      setWrong(true);
      return;
    }
    void triggerHaptic(result.status === 'unlocked' ? 'success' : 'warning');
    onResult(pdf, result);
  };

  return (
    <BottomSheetModal
      visible={pdf !== null}
      onClose={onClose}
      avoidKeyboard
      style={{ paddingBottom: Math.max(insets.bottom, 16) + 4 }}
    >
      <View className="items-center pt-2.5">
        <View className="h-1 w-10 rounded-full bg-border/60" />
      </View>
      <View className="gap-4 px-6 pt-4">
        <View className="flex-row items-center gap-3">
          <View
            className="h-11 w-11 items-center justify-center rounded-2xl"
            style={{ backgroundColor: withColorAlpha(colors.primary, 0.12) }}
          >
            <LockKeyhole size={20} color={colors.primary} />
          </View>
          <Text variant="heading" className="flex-1">
            {I18n.t('assistant.attach_locked_title')}
          </Text>
        </View>
        <Text variant="body" tone="muted">
          {I18n.t('assistant.pdf_password_message', { name: pdf?.name ?? '' })}
        </Text>
        <View className="gap-1.5">
          <View
            className="flex-row items-center rounded-2xl border bg-card pl-4 pr-2"
            style={{
              borderColor: wrong
                ? withColorAlpha(colors.error, 0.6)
                : withColorAlpha(colors.border, 0.4),
            }}
          >
            <TextInput
              {...REPLAY_PRIVATE}
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                setWrong(false);
              }}
              placeholder={I18n.t('assistant.pdf_password_placeholder')}
              placeholderTextColor={colors.textMuted}
              secureTextEntry={!shown}
              autoFocus
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="off"
              textContentType="password"
              returnKeyType="done"
              submitBehavior="submit"
              onSubmitEditing={() => void unlock()}
              accessibilityLabel={I18n.t('assistant.pdf_password_placeholder')}
              style={{
                flex: 1,
                paddingVertical: 12,
                fontFamily: FONT.regular,
                fontSize: 16,
                color: colors.text,
              }}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={I18n.t(
                shown ? 'assistant.pdf_password_hide' : 'assistant.pdf_password_show',
              )}
              onPress={() => setShown((value) => !value)}
              hitSlop={8}
              className="h-9 w-9 items-center justify-center"
            >
              {shown ? (
                <EyeOff size={18} color={colors.textMuted} />
              ) : (
                <Eye size={18} color={colors.textMuted} />
              )}
            </Pressable>
          </View>
          {wrong ? (
            <Text
              variant="caption"
              style={{ color: colors.error }}
              accessibilityLiveRegion="polite"
            >
              {I18n.t('assistant.pdf_password_wrong')}
            </Text>
          ) : null}
        </View>
        <FatButton
          label={I18n.t('assistant.pdf_password_unlock')}
          onPress={() => void unlock()}
          disabled={!password}
          loading={busy}
        />
      </View>
    </BottomSheetModal>
  );
}
