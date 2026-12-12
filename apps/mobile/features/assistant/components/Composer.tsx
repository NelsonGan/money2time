import { ArrowUp, Plus } from 'lucide-react-native';
import { type ReactNode, type Ref, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Keyboard,
  Pressable,
  TextInput,
  type TextInputInstance,
  View,
  type ViewInstance,
} from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';

import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import { withColorAlpha } from '~/utils/color';
import { FONT } from '~/utils/fonts';

import { discardAttachment, discardCacheFile } from '../lib/attachmentFiles';
import { type AttachmentSource, pdfAttachment, pickAttachments } from '../lib/attachmentPicker';
import {
  type AttachmentProblem,
  type ChatAttachment,
  MAX_ATTACHMENT_BYTES,
  MAX_ATTACHMENTS,
  MAX_PDF_MB,
  MAX_PDF_PAGES,
} from '../lib/attachmentRules';
import { ComposerAttachments } from './Attachments';
import { AttachMenu, type AttachMenuAnchor } from './AttachMenu';
import { GlassSurface } from './GlassSurface';
import { type LockedPdf, PdfPasswordSheet } from './PdfPasswordSheet';

/** The longest question the box takes. */
export const MAX_QUESTION = 500;
/** The question box's corner radius; one line high, it is a pill. */
const COMPOSER_RADIUS = 26;
/** The box closing (LinearTransition below) after the keyboard went down. */
const BOX_SETTLE_MS = 220;
/** The + menu's window leaving before a picker is shown. */
const MENU_CLOSE_MS = 300;

/** Why a file was not attached, as the person reads it. */
function showAttachmentProblem(problem: AttachmentProblem | 'limit' | 'total') {
  void triggerHaptic('warning');
  const title = I18n.t('assistant.attach_problem_title');
  const message =
    problem === 'too_large'
      ? I18n.t('assistant.attach_too_large', { size: MAX_PDF_MB })
      : problem === 'total'
        ? I18n.t('assistant.attach_total_too_large', {
            size: MAX_ATTACHMENT_BYTES / (1024 * 1024),
          })
        : problem === 'too_many_pages'
          ? I18n.t('assistant.attach_too_many_pages', { count: MAX_PDF_PAGES })
          : problem === 'limit'
            ? I18n.t('assistant.attach_limit', { count: MAX_ATTACHMENTS })
            : I18n.t('assistant.attach_unreadable');
  Alert.alert(title, message);
}

/**
 * The question box, floating over the chat on glass. Resting, it is one pill:
 * + (attach a photo or PDF), the field and send. Typing or with files waiting,
 * it opens to the files, the text, and a row under it with +, the credits
 * left and send. It keeps its own text and files, so typing does not redraw
 * the chat above.
 */
export function Composer({
  busy = false,
  placeholder,
  footer,
  autoFocus = false,
  inputRef,
  onSend,
}: {
  busy?: boolean;
  /** Default "Ask about your money". */
  placeholder?: string;
  /** Focus the field, and bring up the keyboard, as the box appears. */
  autoFocus?: boolean;
  /** The field, for a caller that focuses it again later. */
  inputRef?: Ref<TextInputInstance>;
  /** Beside the + while the box is open (the chat's credits). */
  footer?: ReactNode;
  /** True when the question went: the box then empties. */
  onSend: (question: string, attachments: ChatAttachment[]) => boolean;
}) {
  const colors = useThemeColors();
  const attachRef = useRef<ViewInstance>(null);
  const [menuAnchor, setMenuAnchor] = useState<AttachMenuAnchor | null>(null);
  const [draft, setDraft] = useState('');
  const [attachments, setAttachments] = useState<ChatAttachment[]>([]);
  const [picking, setPicking] = useState(false);
  const [focused, setFocused] = useState(false);
  const [locked, setLocked] = useState<LockedPdf | null>(null);
  // Files still in the box (or a locked PDF waiting for its password) when the
  // box goes away: their temporary copies go with it.
  const leftovers = useRef<{ attachments: ChatAttachment[]; locked: LockedPdf | null }>({
    attachments: [],
    locked: null,
  });
  useEffect(() => {
    leftovers.current = { attachments, locked };
  }, [attachments, locked]);
  // A timer or keyboard listener still waiting to open the menu or a picker.
  const pending = useRef<(() => void) | null>(null);
  const mounted = useRef(true);
  useEffect(
    () => () => {
      mounted.current = false;
      pending.current?.();
      leftovers.current.attachments.forEach(discardAttachment);
      if (leftovers.current.locked) discardCacheFile(leftovers.current.locked.uri);
    },
    [],
  );
  const later = (run: () => void, ms: number) => {
    const timer = setTimeout(() => {
      pending.current = null;
      run();
    }, ms);
    pending.current = () => clearTimeout(timer);
  };
  const expanded = focused || draft.length > 0 || attachments.length > 0;
  const canSend = (draft.trim().length > 0 || attachments.length > 0) && !busy && !picking;
  const send = () => {
    if (!canSend) return;
    if (onSend(draft, attachments)) {
      // Sent: the chat keeps these now, so leaving must not delete them.
      leftovers.current = { attachments: [], locked: leftovers.current.locked };
      setDraft('');
      setAttachments([]);
    }
  };
  const room = MAX_ATTACHMENTS - attachments.length;
  /** Adds picked files, unless they would take the question over its size. */
  const add = (files: ChatAttachment[]) => {
    const all = [...attachments, ...files];
    const next = all.slice(0, MAX_ATTACHMENTS);
    if (next.reduce((sum, file) => sum + file.size, 0) > MAX_ATTACHMENT_BYTES) {
      files.forEach(discardAttachment);
      showAttachmentProblem('total');
    } else {
      all.slice(MAX_ATTACHMENTS).forEach(discardAttachment);
      setAttachments(next);
    }
  };
  const pick = async (source: AttachmentSource) => {
    setPicking(true);
    try {
      const result = await pickAttachments(source, room);
      if (!mounted.current) {
        // The box went away while the picker was up: nothing keeps these.
        if (result.status === 'picked') result.attachments.forEach(discardAttachment);
        if (result.status === 'locked') discardCacheFile(result.uri);
        return;
      }
      if (result.status === 'denied') {
        Alert.alert(
          I18n.t(
            source === 'camera'
              ? 'receiptScan.camera_permission_title'
              : 'accounts.logo.permission_title',
          ),
          I18n.t(
            source === 'camera'
              ? 'assistant.attach_camera_denied'
              : 'assistant.attach_photos_denied',
          ),
        );
      } else if (result.status === 'problem') {
        showAttachmentProblem(result.problem);
      } else if (result.status === 'locked') {
        setLocked({ name: result.name, uri: result.uri });
      } else if (result.status === 'picked') {
        // The box cannot change while a picker is up: `attachments` is current.
        add(result.attachments);
      }
    } finally {
      setPicking(false);
    }
  };
  const attach = () => {
    void triggerHaptic('selection');
    if (room <= 0) {
      showAttachmentProblem('limit');
      return;
    }
    // The menu grows out of the + where it rests: with the keyboard up, it
    // goes down first and the box settles (it closes when empty) before the
    // + is measured.
    const open = () =>
      attachRef.current?.measureInWindow((x, y, width, height) =>
        setMenuAnchor({ x, y, width, height }),
      );
    if (Keyboard.isVisible()) {
      pending.current?.();
      const hidden = Keyboard.addListener('keyboardDidHide', () => {
        hidden.remove();
        later(open, BOX_SETTLE_MS);
      });
      pending.current = () => hidden.remove();
      Keyboard.dismiss();
    } else {
      open();
    }
  };
  const choose = (source: AttachmentSource) => {
    setMenuAnchor(null);
    // The menu's window goes first: iOS cannot show a picker while it leaves.
    setPicking(true);
    later(() => void pick(source), MENU_CLOSE_MS);
  };
  const attachButton = (
    <Pressable
      ref={attachRef}
      accessibilityRole="button"
      accessibilityLabel={I18n.t('assistant.attach')}
      accessibilityHint={I18n.t('assistant.attach_title')}
      onPress={attach}
      disabled={picking}
      hitSlop={8}
      className="h-9 w-9 items-center justify-center rounded-full active:opacity-60"
      style={{ backgroundColor: withColorAlpha(colors.text, 0.06) }}
    >
      <Plus size={19} color={colors.text} />
    </Pressable>
  );
  const sendButton = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={I18n.t('assistant.send')}
      disabled={!canSend}
      onPress={send}
      hitSlop={8}
      className="h-9 w-9 items-center justify-center rounded-full"
      style={{
        backgroundColor: canSend ? colors.primary : withColorAlpha(colors.primary, 0.25),
      }}
    >
      <ArrowUp size={18} color={colors.background} />
    </Pressable>
  );
  return (
    <>
      <GlassSurface radius={COMPOSER_RADIUS}>
        <Animated.View
          layout={LinearTransition.duration(180)}
          style={{ paddingHorizontal: 8, paddingVertical: 6 }}
        >
          <ComposerAttachments
            attachments={attachments}
            onRemove={(id) => {
              attachments.filter((file) => file.id === id).forEach(discardAttachment);
              setAttachments((list) => list.filter((file) => file.id !== id));
            }}
          />
          {/* The field keeps its place in this row, so it keeps focus as the box opens. */}
          <View className="flex-row items-center gap-1.5">
            {expanded ? null : attachButton}
            <TextInput
              {...REPLAY_PRIVATE}
              ref={inputRef}
              value={draft}
              onChangeText={setDraft}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              autoFocus={autoFocus}
              placeholder={placeholder ?? I18n.t('assistant.placeholder')}
              placeholderTextColor={colors.textMuted}
              multiline
              maxLength={MAX_QUESTION}
              submitBehavior="submit"
              returnKeyType="send"
              onSubmitEditing={send}
              style={{
                flex: 1,
                maxHeight: 110,
                minHeight: 36,
                paddingVertical: 7,
                paddingHorizontal: 6,
                fontFamily: FONT.regular,
                fontSize: 16,
                color: colors.text,
              }}
            />
            {expanded ? null : sendButton}
          </View>
          {expanded ? (
            <Animated.View
              entering={FadeIn.duration(160)}
              className="flex-row items-center justify-between pt-1"
            >
              <View className="flex-row items-center gap-2">
                {attachButton}
                {footer}
              </View>
              {sendButton}
            </Animated.View>
          ) : null}
        </Animated.View>
      </GlassSurface>
      <AttachMenu anchor={menuAnchor} onPick={choose} onClose={() => setMenuAnchor(null)} />
      <PdfPasswordSheet
        pdf={locked}
        onClose={() => {
          // The picker's copy of the locked PDF: closed without opening it.
          if (locked) discardCacheFile(locked.uri);
          setLocked(null);
        }}
        onResult={(pdf, result) => {
          // Opened (an open copy is attached) or refused: its locked copy goes.
          discardCacheFile(pdf.uri);
          setLocked(null);
          if (result.status === 'unlocked') {
            add([pdfAttachment(pdf.name, result.uri, result.size)]);
          } else {
            showAttachmentProblem(result.problem);
          }
        }}
      />
    </>
  );
}
