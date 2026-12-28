import React from 'react';
import { StyleSheet, Text } from 'react-native';

import { FONT } from '~/utils/fonts';

import { evenLines } from '../lib/posterText';
import { useWrappedStory } from '../story';
import { Appear } from './Appear';

/** The small print of a poster: a sentence that says what the big type counts. */
export function Note({
  children,
  color,
  align = 'left',
  width,
  delay = 0,
}: {
  children: string;
  color: string;
  align?: 'left' | 'right';
  /** Narrower than the measure, to wrap sooner. */
  width?: number;
  delay?: number;
}) {
  const { stage } = useWrappedStory();
  const size = 17 * stage.u;
  return (
    <Appear delay={delay}>
      <Text
        allowFontScaling={false}
        style={[styles.note, { color, fontSize: size, lineHeight: size * 1.32, textAlign: align }]}
      >
        {evenLines(children, (width ?? stage.measure) / size)}
      </Text>
    </Appear>
  );
}

const styles = StyleSheet.create({
  note: { fontFamily: FONT.semibold, fontWeight: '600', includeFontPadding: false },
});
