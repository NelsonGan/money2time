import { Camera, FolderOpen, Images, type LucideIcon } from 'lucide-react-native';
import { useEffect, useRef } from 'react';
import {
  Animated as RNAnimated,
  Easing as RNEasing,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';

import { Text } from '~/components/ui';
import { ThemeModal } from '~/components/ui/theme-modal';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { withColorAlpha } from '~/utils/color';

import type { AttachmentSource } from '../lib/attachmentPicker';
import { GlassSurface } from './GlassSurface';

/** Where the + sits on screen (measureInWindow), so the menu grows out of it. */
export interface AttachMenuAnchor {
  x: number;
  y: number;
  width: number;
  height: number;
}

const OPTIONS: { source: AttachmentSource; icon: LucideIcon; label: string }[] = [
  { source: 'camera', icon: Camera, label: 'transactions.editor.receipt.take_photo' },
  { source: 'library', icon: Images, label: 'transactions.editor.receipt.choose_from_library' },
  { source: 'file', icon: FolderOpen, label: 'transactions.editor.receipt.choose_file' },
];

const GAP = 8;
const SIDE = 16;
const RADIUS = 22;

/**
 * The question box's + menu: a small glass card that grows out of the + (above
 * it, since the box sits at the bottom), with an icon per source, like the
 * attach menus of ChatGPT, Claude and iOS itself. A tap outside closes it.
 */
export function AttachMenu({
  anchor,
  onPick,
  onClose,
}: {
  /** The + button's frame; null hides the menu. */
  anchor: AttachMenuAnchor | null;
  onPick: (source: AttachmentSource) => void;
  onClose: () => void;
}) {
  const colors = useThemeColors();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const entrance = useRef(new RNAnimated.Value(0)).current;
  const visible = anchor !== null;

  useEffect(() => {
    if (!visible) return;
    entrance.setValue(0);
    RNAnimated.timing(entrance, {
      toValue: 1,
      duration: 170,
      easing: RNEasing.out(RNEasing.cubic),
      useNativeDriver: true,
    }).start();
  }, [visible, entrance]);

  if (!anchor) return null;
  const left = Math.max(SIDE, Math.min(anchor.x, screenWidth - SIDE - 220));
  const bottom = screenHeight - anchor.y + GAP;
  const scale = entrance.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] });

  return (
    <ThemeModal visible transparent animationType="none" onRequestClose={onClose}>
      <Pressable
        className="absolute inset-0"
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel={I18n.t('common.close')}
      />
      <RNAnimated.View
        accessibilityLabel={I18n.t('assistant.attach_title')}
        style={{
          position: 'absolute',
          left,
          bottom,
          minWidth: 220,
          maxWidth: screenWidth - left - SIDE,
          opacity: entrance,
          transform: [{ scale }],
          transformOrigin: 'bottom left',
        }}
      >
        <GlassSurface radius={RADIUS} style={{ paddingVertical: 6 }}>
          {/* Frosted: the rows stay readable over whatever text is behind. */}
          <View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: withColorAlpha(colors.card, 0.72) },
            ]}
          />
          {OPTIONS.map(({ source, icon: Icon, label }) => (
            <Pressable
              key={source}
              accessibilityRole="button"
              onPress={() => onPick(source)}
              className="mx-1.5 flex-row items-center gap-3.5 rounded-2xl px-3.5 py-3"
              style={({ pressed }) =>
                pressed ? { backgroundColor: withColorAlpha(colors.text, 0.08) } : null
              }
            >
              <View className="w-6 items-center">
                <Icon size={21} color={colors.text} strokeWidth={1.8} />
              </View>
              <Text numberOfLines={1} className="flex-shrink text-[16px] text-foreground">
                {I18n.t(label)}
              </Text>
            </Pressable>
          ))}
        </GlassSurface>
      </RNAnimated.View>
    </ThemeModal>
  );
}
