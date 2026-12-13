import { ArrowLeftRight, UserRound } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

import type { AlbumBillView } from '../lib/albumBillSides';

const OPTIONS = [
  { value: 'owed', Icon: ArrowLeftRight, label: 'albums.bill.view_owed' },
  { value: 'share', Icon: UserRound, label: 'albums.bill.day_share' },
] as const;

/**
 * Two small icons that switch a shared album's bill rows and day totals
 * between what is owed on each bill and the user's own share; their names are
 * read out.
 */
export function AlbumBillViewToggle({
  value,
  onChange,
  shareLabel,
}: {
  value: AlbumBillView;
  shareLabel?: string;
  onChange: (value: AlbumBillView) => void;
}) {
  const themeColors = useThemeColors();
  return (
    <View className="flex-row items-center rounded-full border border-border/30 bg-secondary/50 p-0.5">
      {OPTIONS.map(({ value: option, Icon, label }) => {
        const active = option === value;
        return (
          <Pressable
            key={option}
            accessibilityRole="button"
            accessibilityLabel={option === 'share' && shareLabel ? shareLabel : I18n.t(label)}
            accessibilityState={{ selected: active }}
            hitSlop={4}
            testID={`album-bill-view-${option}`}
            onPress={() => {
              if (active) return;
              void triggerHaptic('selection');
              onChange(option);
            }}
            className="h-7 w-9 items-center justify-center"
          >
            {/* Its own view: a class that adds a shadow on press would make
                NativeWind swap the button out mid-render. */}
            {active ? <View className="absolute inset-0 rounded-full bg-card shadow-soft" /> : null}
            <Icon
              size={15}
              strokeWidth={active ? 2.25 : 2}
              color={active ? themeColors.text : themeColors.textMuted}
            />
          </Pressable>
        );
      })}
    </View>
  );
}
