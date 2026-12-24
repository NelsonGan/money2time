import React from 'react';
import { View } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';

import { Mascot, type MascotName } from '~/components/feedback/Mascot';
import { TurningText } from '~/components/ui/turning-text';

/** Shared mascot size so every onboarding page matches. */
export const ONBOARDING_HEADER_MASCOT_SIZE = 64;

/** A title that takes more or fewer lines in a new language moves what is below it. */
export const HEADER_SHIFT = LinearTransition.duration(240);

interface OnboardingStepHeaderProps {
  title: string;
  subtitle?: string;
  mascot?: MascotName;
}

/**
 * Every step opens the same way: a small mascot sticker, a large left-aligned
 * title, and at most one short line under it.
 */
export function OnboardingStepHeader({ title, subtitle, mascot }: OnboardingStepHeaderProps) {
  return (
    <View className="pt-2">
      {/* Still, not bobbing: onboarding pages are a reading task, and a mascot
          drifting up and down pulls the eye off the title. */}
      {mascot ? (
        <View className="mb-3 self-start">
          <Mascot size={ONBOARDING_HEADER_MASCOT_SIZE} name={mascot} animate={false} />
        </View>
      ) : null}
      {/* They change in front of the user on the step that picks the language. */}
      <TurningText variant="title" className="text-foreground" accessibilityRole="header">
        {title}
      </TurningText>
      {subtitle ? (
        <Animated.View className="mt-2" layout={HEADER_SHIFT}>
          <TurningText variant="friendly" tone="muted" delay={60}>
            {subtitle}
          </TurningText>
        </Animated.View>
      ) : null}
    </View>
  );
}
