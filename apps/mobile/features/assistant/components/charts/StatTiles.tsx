import { ArrowDown, ArrowUp } from 'lucide-react-native';
import { View } from 'react-native';

import { Text } from '~/components/ui';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { useThemeColors } from '~/hooks/useThemeColors';
import { withColorAlpha } from '~/utils/color';

import type { StatItem } from '../../answer/parse';
import { formatPercent, formatStat } from '../format';

/**
 * One to three headline figures side by side. The first is the answer's key
 * figure and gets the accent; a change shows as an arrow pill (spending up is
 * the warning colour, since every tile here is about money going out unless
 * the model says otherwise).
 */
export function StatTiles({ items, symbol }: { items: StatItem[]; symbol: string }) {
  const colors = useThemeColors();
  return (
    <View className="flex-row gap-2">
      {items.map((item, index) => {
        const lead = index === 0 && items.length > 1;
        const change = item.change ?? null;
        const up = change !== null && change > 0;
        const tone = up ? colors.error : colors.success;
        return (
          <View
            key={`${item.label}-${index}`}
            className="min-w-0 flex-1 rounded-2xl border px-3 py-2.5"
            style={{
              borderColor: lead
                ? withColorAlpha(colors.primary, 0.35)
                : withColorAlpha(colors.border, 0.45),
              backgroundColor: lead ? withColorAlpha(colors.primary, 0.08) : colors.card,
            }}
          >
            <Text variant="caption" tone="muted" numberOfLines={2}>
              {item.label}
            </Text>
            <Text
              {...REPLAY_PRIVATE}
              variant="subheading"
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
              style={lead ? { color: colors.primary } : undefined}
            >
              {formatStat(item.value, item.unit, symbol)}
            </Text>
            {change !== null && Math.abs(change) >= 0.005 ? (
              <View
                className="mt-1 flex-row items-center self-start rounded-full px-1.5 py-0.5"
                style={{ backgroundColor: withColorAlpha(tone, 0.12) }}
              >
                {up ? <ArrowUp size={12} color={tone} /> : <ArrowDown size={12} color={tone} />}
                <Text variant="caption" style={{ color: tone }}>
                  {formatPercent(Math.abs(change))}
                </Text>
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}
