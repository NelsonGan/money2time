import { View } from 'react-native';

import { cn } from '~/utils';
import { withColorAlpha } from '~/utils/color';

/** A rounded bar filled to `value` (0 to 1) on a faint track of its colour. */
export function ProgressBar({
  value,
  color,
  thin,
  track = true,
}: {
  value: number;
  color: string;
  /** The credits box's slimmer bar. */
  thin?: boolean;
  /** The faint full-width track; off where two bars are compared side by side. */
  track?: boolean;
}) {
  const percent = value > 0 ? Math.min(100, Math.max(2, value * 100)) : 0;
  const height = thin ? 'h-1.5' : 'h-2';
  return (
    <View
      className={cn(height, 'overflow-hidden rounded-full')}
      style={{ backgroundColor: track ? withColorAlpha(color, 0.12) : 'transparent' }}
    >
      <View
        className={cn(height, 'rounded-full')}
        style={{ width: `${percent}%`, backgroundColor: color }}
      />
    </View>
  );
}
