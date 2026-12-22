import React from 'react';
import { KeyboardStickyView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** A form's buttons, kept above the keyboard: a number pad has no key of its own to close it. */
export function KeyboardFooter({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  // The buttons already clear the home indicator, which the keyboard covers.
  return <KeyboardStickyView offset={{ opened: insets.bottom }}>{children}</KeyboardStickyView>;
}

/** The footer's height, for a form to keep the focused field clear of it (`bottomOffset`). */
export const KEYBOARD_FOOTER_OFFSET = 100;
