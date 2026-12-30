import { useCallback, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Keyboard } from 'react-native';

import { triggerHaptic } from '~/services/haptics';
import { cn } from '~/utils';

import { Text } from './text';

/** Anything on screen that can say where it is: an Input's TextInput or a View. */
export interface MeasurableField {
  measureInWindow: (
    callback: (x: number, y: number, width: number, height: number) => void,
  ) => void;
  /** An Input's TextInput has it; a View does not. */
  focus?: () => void;
}

/** What a form's scroll view offers the validator: scroll a field into view. */
export interface FormScroller {
  /** Brings a field whose top sits at `windowY` (in window coordinates) into view. */
  revealWindowY: (windowY: number, height: number) => void;
}

/** A field's message, or nothing when the field is fine. */
export type FieldError = string | false | null | undefined;

export interface FormValidation {
  /**
   * Whether Save has been tried yet. Fields only turn red after that, so a
   * form the user has just opened does not start out shouting at them.
   */
  showErrors: boolean;
  /** The message to show under a field: the error once Save was tried, else nothing. */
  errorFor: (error: FieldError) => string | undefined;
  /** A ref for the field `key`, so a failed save can scroll to it. */
  field: (key: string) => (node: MeasurableField | null) => void;
  /** Moves to the field `key`, for the keyboard's Next key. */
  focus: (key: string) => void;
  /**
   * Call from Save with every field's error, keyed like {@link field}. Returns
   * true when there are none. Otherwise it turns the errors on, closes the
   * keyboard, buzzes and scrolls to the failing field highest on screen.
   */
  validate: (errors: Record<string, FieldError>) => boolean;
  /** Back to the untouched state, for a sheet that stays mounted between uses. */
  reset: () => void;
  /** Set by {@link FormScrollView} when it is passed this form. */
  scrollerRef: React.MutableRefObject<FormScroller | null>;
}

/**
 * Save-time validation for a form: the Save button stays tappable, and tapping
 * it with something missing says what and where instead of doing nothing.
 *
 * ```tsx
 * const form = useFormValidation();
 * const errors = { name: name.trim() ? null : I18n.t('form_errors.name_required') };
 * const handleSave = () => { if (!form.validate(errors)) return; ... };
 * <FormScrollView form={form}>
 *   <Input ref={form.field('name')} error={form.errorFor(errors.name)} ... />
 * ```
 */
export function useFormValidation(): FormValidation {
  const [showErrors, setShowErrors] = useState(false);
  const fieldsRef = useRef(new Map<string, MeasurableField>());
  const refCallbacks = useRef(new Map<string, (node: MeasurableField | null) => void>());
  const scrollerRef = useRef<FormScroller | null>(null);

  const field = useCallback((key: string) => {
    // One stable callback per key, so React does not detach and reattach the
    // ref on every render.
    let callback = refCallbacks.current.get(key);
    if (!callback) {
      callback = (node: MeasurableField | null) => {
        if (node) fieldsRef.current.set(key, node);
        else fieldsRef.current.delete(key);
      };
      refCallbacks.current.set(key, callback);
    }
    return callback;
  }, []);

  const focus = useCallback((key: string) => fieldsRef.current.get(key)?.focus?.(), []);

  const validate = useCallback((errors: Record<string, FieldError>) => {
    const failing = Object.keys(errors).filter((key) => !!errors[key]);
    if (failing.length === 0) return true;
    setShowErrors(true);
    void triggerHaptic('warning');

    // Measured rather than declared, so the order is whatever the screen shows.
    const revealTopField = () => {
      const measured = failing
        .map((key) => ({ key, node: fieldsRef.current.get(key) }))
        .filter((entry): entry is { key: string; node: MeasurableField } => entry.node != null);
      let pending = measured.length;
      let top: { key: string; y: number; height: number } | null = null;
      const finish = () => {
        // The red outline says nothing to a screen reader; the message of the
        // field the screen moves to does.
        AccessibilityInfo.announceForAccessibility(String(errors[top?.key ?? failing[0]]));
        if (top) scrollerRef.current?.revealWindowY(top.y, top.height);
      };
      if (pending === 0) {
        finish();
        return;
      }
      for (const { key, node } of measured) {
        node.measureInWindow((_x, y, _width, height) => {
          // A field that is not laid out (hidden, unmounted) measures as zero.
          if (height > 0 && (top == null || y < top.y)) top = { key, y, height };
          pending -= 1;
          if (pending === 0) finish();
        });
      }
    };

    // With the keyboard up, the scroll view scrolls itself back as it closes,
    // which would undo the reveal: wait for it to be gone first.
    if (!Keyboard.isVisible()) {
      revealTopField();
      return false;
    }
    let done = false;
    const run = () => {
      if (done) return;
      done = true;
      subscription.remove();
      clearTimeout(fallback);
      requestAnimationFrame(revealTopField);
    };
    const subscription = Keyboard.addListener('keyboardDidHide', run);
    const fallback = setTimeout(run, 600);
    Keyboard.dismiss();
    return false;
  }, []);

  const reset = useCallback(() => setShowErrors(false), []);

  const errorFor = useCallback(
    (error: FieldError) => (showErrors && error ? error : undefined),
    [showErrors],
  );

  return useMemo(
    () => ({ showErrors, errorFor, field, focus, validate, reset, scrollerRef }),
    [errorFor, field, focus, reset, showErrors, validate],
  );
}

/**
 * Red border and wash for a field that is not an Input (a picker row, a chip
 * group's frame), matching Input's own error state.
 */
export function fieldErrorClassName(error: string | undefined, className?: string) {
  return cn(className, error ? 'border-destructive/40 bg-destructive/5' : undefined);
}

/** The message under a field that is not an Input, styled like Input's own. */
export function FormFieldError({ message, className }: { message?: string; className?: string }) {
  if (!message) return null;
  return (
    <Text variant="caption" tone="error" className={cn('px-1', className)}>
      {message}
    </Text>
  );
}
