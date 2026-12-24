import React, { useCallback, useEffect, useRef } from 'react';
import type { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import {
  KeyboardAwareScrollView,
  type KeyboardAwareScrollViewRef,
} from 'react-native-keyboard-controller';

import type { FormValidation } from './form-validation';

type FormScrollViewProps = React.ComponentProps<typeof KeyboardAwareScrollView> & {
  /**
   * The form's validator (`useFormValidation`). Passing it lets a failed save
   * scroll to the first field that needs attention.
   */
  form?: FormValidation;
};

/** Gap kept between the top of the keyboard and the focused field. */
const DEFAULT_BOTTOM_OFFSET = 28;
/** Room left above a field scrolled to, so its label shows too. */
const REVEAL_TOP_MARGIN = 56;

/**
 * The standard scroll container for form screens (editors with Inputs).
 * A plain ScrollView lets the system keyboard cover whichever field sits in
 * the lower half of the screen; this wraps react-native-keyboard-controller's
 * KeyboardAwareScrollView (the KeyboardProvider is mounted at the app root)
 * so the focused input is always scrolled above the keyboard with a small
 * gap. Use this instead of ScrollView whenever the content contains text
 * inputs; all ScrollView props pass through.
 */
export function FormScrollView({
  bottomOffset = DEFAULT_BOTTOM_OFFSET,
  keyboardShouldPersistTaps = 'handled',
  showsVerticalScrollIndicator = false,
  form,
  ref,
  onScroll,
  ...props
}: FormScrollViewProps) {
  const scrollRef = useRef<KeyboardAwareScrollViewRef | null>(null);
  const offsetRef = useRef(0);

  const setRef = useCallback(
    (node: KeyboardAwareScrollViewRef | null) => {
      scrollRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) (ref as React.RefObject<KeyboardAwareScrollViewRef | null>).current = node;
    },
    [ref],
  );

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      offsetRef.current = event.nativeEvent.contentOffset.y;
      onScroll?.(event);
    },
    [onScroll],
  );

  useEffect(() => {
    if (!form) return;
    const scroller = form.scrollerRef;
    scroller.current = {
      revealWindowY: (fieldY, fieldHeight) => {
        const view = scrollRef.current;
        if (!view) return;
        view.measureInWindow((_x, viewY, _width, viewHeight) => {
          // Already in sight, label and all: leave the scroll where it is.
          const visible =
            fieldY - REVEAL_TOP_MARGIN >= viewY && fieldY + fieldHeight <= viewY + viewHeight;
          if (visible) return;
          view.scrollTo({
            y: Math.max(0, offsetRef.current + fieldY - viewY - REVEAL_TOP_MARGIN),
            animated: true,
          });
        });
      },
    };
    return () => {
      scroller.current = null;
    };
  }, [form]);

  return (
    <KeyboardAwareScrollView
      ref={setRef}
      bottomOffset={bottomOffset}
      keyboardShouldPersistTaps={keyboardShouldPersistTaps}
      showsVerticalScrollIndicator={showsVerticalScrollIndicator}
      // Only a form that can be scrolled to needs the offset; others keep
      // scroll events off the JS thread.
      onScroll={form ? handleScroll : onScroll}
      {...props}
    />
  );
}
