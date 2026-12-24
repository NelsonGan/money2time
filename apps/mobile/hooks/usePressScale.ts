import { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import { springToPressIn, springToRest } from '~/constants/motion';

interface UsePressScaleOptions {
  depth?: number;
}

export function usePressScaleValue(options: UsePressScaleOptions = {}) {
  const { depth = 0.96 } = options;
  const scale = useSharedValue(1);

  const handlePressIn = () => {
    scale.value = springToPressIn(depth);
  };

  const handlePressOut = () => {
    scale.value = springToRest();
  };

  return { scale, handlePressIn, handlePressOut };
}

export function usePressScale(options: UsePressScaleOptions = {}) {
  const press = usePressScaleValue(options);
  const { scale } = press;
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return { ...press, animatedStyle };
}
