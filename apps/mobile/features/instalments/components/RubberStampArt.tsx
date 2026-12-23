import React from 'react';
import Svg, {
  Defs,
  Ellipse,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';

/** The art's own box, and how far down it its rubber meets the paper. */
export const STAMPER_WIDTH = 78;
export const STAMPER_HEIGHT = 104;
export const STAMPER_FOOT = 97;

/**
 * An office rubber stamp in the colours of the app's clay icons: a honey wood
 * handle on a rosewood base.
 */
export const RubberStampArt = React.memo(function RubberStampArtImpl() {
  return (
    <Svg
      width={STAMPER_WIDTH}
      height={STAMPER_HEIGHT}
      viewBox={`0 0 ${STAMPER_WIDTH} ${STAMPER_HEIGHT}`}
    >
      <Defs>
        <RadialGradient id="knob" cx="36%" cy="28%" rx="75%" ry="80%">
          <Stop offset="0" stopColor="#FBDCA6" />
          <Stop offset="0.45" stopColor="#E9B570" />
          <Stop offset="1" stopColor="#B97A3A" />
        </RadialGradient>
        <LinearGradient id="neck" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#D79E5A" />
          <Stop offset="0.36" stopColor="#F6CF93" />
          <Stop offset="1" stopColor="#AD6E33" />
        </LinearGradient>
        <LinearGradient id="collar" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#E2A94A" />
          <Stop offset="0.36" stopColor="#FFE6A6" />
          <Stop offset="1" stopColor="#B87F2C" />
        </LinearGradient>
        <LinearGradient id="base" x1="0" y1="0" x2="1" y2="0.35">
          <Stop offset="0" stopColor="#D9808A" />
          <Stop offset="0.4" stopColor="#BD5A67" />
          <Stop offset="1" stopColor="#8E3945" />
        </LinearGradient>
        <LinearGradient id="rubber" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#6A4A4B" />
          <Stop offset="1" stopColor="#352325" />
        </LinearGradient>
      </Defs>
      <Rect x="10" y="85" width="58" height="12" rx="5" fill="url(#rubber)" />
      <Path
        d="M20 64h38c8 0 13 5 13 12v7c0 4-3 7-7 7H14c-4 0-7-3-7-7v-7c0-7 5-12 13-12Z"
        fill="url(#base)"
      />
      <Path
        d="M14 76c1-5 4-7 9-7h20"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity={0.34}
        strokeWidth={3}
        strokeLinecap="round"
      />
      <Path
        d="M31 27c1 9 1 15-2 22-2 5-5 8-6 12h32c-1-4-4-7-6-12-3-7-3-13-2-22Z"
        fill="url(#neck)"
      />
      <Rect x="20" y="58" width="38" height="8" rx="4" fill="url(#collar)" />
      <Ellipse cx="39" cy="19" rx="19" ry="17.5" fill="url(#knob)" />
      <Ellipse cx="32" cy="11.5" rx="6.5" ry="3.8" fill="#FFFFFF" opacity={0.42} />
    </Svg>
  );
});
