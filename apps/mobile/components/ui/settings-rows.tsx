import { Check, ChevronRight, type LucideIcon } from 'lucide-react-native';
import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  Switch,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native';
import Animated, { type AnimatedRef, FadeOut, useAnimatedRef } from 'react-native-reanimated';

import { spacing } from '~/constants/designSystem';
import { useStableSafeAreaInsets } from '~/hooks/useStableSafeAreaInsets';
import { useThemeColors } from '~/hooks/useThemeColors';
import { triggerHaptic } from '~/services/haptics';
import { takeSettingToShow } from '~/services/settingToShow';
import { cn } from '~/utils';
import { isSingleWord } from '~/utils/singleWord';

import { InfoTooltipButton } from './info-tooltip';
import { SelectField } from './select';
import {
  SETTINGS_FORM_BOTTOM_PADDING,
  SETTINGS_HORIZONTAL_PADDING,
  SettingsHeader,
  SettingsPageLayout,
  useSettingsBottomNavInset,
} from './settings';
import { Text } from './text';

/** The setting the search opened the page for, and how to bring it into view. */
const ShownSettingContext = createContext<{
  label: string | null;
  scrollTo: (target: ViewInstance) => void;
}>({ label: null, scrollTo: () => {} });

/** Below the top of the page, so the title of its group shows too. */
const SHOWN_OFFSET = 60;
/** After the page has slid in. */
const SHOW_DELAY_MS = 450;
const SHOWN_MS = 1600;

/**
 * The content of a page the settings search can open, inside its scroll view:
 * scrolls to the `ShownSetting` that was looked for.
 */
export function ShownSettingScope({
  scrollRef,
  style,
  children,
}: {
  scrollRef: React.RefObject<{
    scrollTo: (to: { y: number; animated: boolean }) => void;
  } | null>;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}) {
  const contentRef = useRef<ViewInstance>(null);
  // Taken once, so coming back to the page later does not point at it again.
  const [label] = useState(takeSettingToShow);
  const shown = useMemo(
    () => ({
      label,
      scrollTo: (target: ViewInstance) => {
        if (!contentRef.current) return;
        target.measureLayout(contentRef.current, (_x, y) => {
          scrollRef.current?.scrollTo({ y: Math.max(0, y - SHOWN_OFFSET), animated: true });
        });
      },
    }),
    [label, scrollRef],
  );
  return (
    <View ref={contentRef} collapsable={false} style={style}>
      <ShownSettingContext.Provider value={shown}>{children}</ShownSettingContext.Provider>
    </View>
  );
}

/** Something the search can point at by its label: scrolled to, and lit up for a moment. */
export function ShownSetting({
  label,
  className,
  litClassName = 'inset-0 rounded-2xl',
  children,
}: {
  label: string;
  className?: string;
  /** Where the light reaches. */
  litClassName?: string;
  children: React.ReactNode;
}) {
  const targetRef = useRef<ViewInstance>(null);
  const shown = useContext(ShownSettingContext);
  const isShown = shown.label === label;
  const [lit, setLit] = useState(false);

  useEffect(() => {
    if (!isShown) return undefined;
    const start = setTimeout(() => {
      if (targetRef.current) shown.scrollTo(targetRef.current);
      setLit(true);
    }, SHOW_DELAY_MS);
    const end = setTimeout(() => setLit(false), SHOW_DELAY_MS + SHOWN_MS);
    return () => {
      clearTimeout(start);
      clearTimeout(end);
    };
  }, [isShown, shown]);

  return (
    <View ref={targetRef} collapsable={false} className={className}>
      {children}
      {lit ? (
        <Animated.View
          exiting={FadeOut.duration(400)}
          pointerEvents="none"
          className={cn('absolute bg-primary/15', litClassName)}
        />
      ) : null}
    </View>
  );
}

/** What every row of settings is laid out with, so all of them are the same height everywhere. */
export const SETTINGS_ROW_CLASS = 'min-h-[52px] flex-1 flex-row items-center gap-3 py-2.5';

/** A page of settings: its header, then its groups of rows, evenly spaced. */
export function SettingsRowsPage({
  title,
  info,
  onBack,
  children,
  overlay,
  rightAccessory,
  scrollRef: givenScrollRef,
}: {
  title: string;
  /** Explains the page behind an info button beside its title. */
  info?: string;
  onBack: () => void;
  children: React.ReactNode;
  /** Sheets, and anything else that does not scroll. */
  overlay?: React.ReactNode;
  rightAccessory?: React.ReactNode;
  /** For rows that are dragged, which scroll the page at its ends. */
  scrollRef?: AnimatedRef<Animated.ScrollView>;
}) {
  const bottomNavInset = useSettingsBottomNavInset();
  // Outside the tabs there is no bar to clear, but there is the system's own.
  const insets = useStableSafeAreaInsets();
  const bottomInset = bottomNavInset ?? {
    paddingBottom: SETTINGS_FORM_BOTTOM_PADDING + insets.bottom,
  };
  const ownScrollRef = useAnimatedRef<Animated.ScrollView>();
  const scrollRef = givenScrollRef ?? ownScrollRef;
  return (
    <SettingsPageLayout>
      <View style={styles.header}>
        <SettingsHeader
          className="px-0 pt-5 pb-3"
          onBack={onBack}
          title={title}
          infoTooltip={info}
          rightAccessory={rightAccessory}
        />
      </View>
      <Animated.ScrollView
        ref={scrollRef}
        className="flex-1"
        contentContainerStyle={[styles.scrollContent, bottomInset]}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        <ShownSettingScope scrollRef={scrollRef} style={styles.groups}>
          {children}
        </ShownSettingScope>
      </Animated.ScrollView>
      {overlay}
    </SettingsPageLayout>
  );
}

/** The heading of a group, for one whose content is not rows on a card. */
export function SettingsGroupTitle({ children }: { children: string }) {
  return (
    <Text variant="label" tone="muted" className="shrink text-[12px] tracking-widest">
      {children}
    </Text>
  );
}

/** Rows of settings on one card, with a hairline between them. */
export function SettingsRowGroup({
  title,
  info,
  action,
  footer,
  children,
}: {
  title?: string;
  /** Explains the group behind an info button beside its title. Without one, use a row's. */
  info?: string;
  /** Beside the title, at the other end, e.g. a refresh button. */
  action?: React.ReactNode;
  /** Under the card. Only for what has to be read without a tap: a limit, a fix. Else `info`. */
  footer?: string;
  children: React.ReactNode;
}) {
  return (
    <View>
      {title ? (
        <View className="mb-1.5 flex-row items-center justify-between gap-3 px-1">
          <View className="min-w-0 shrink flex-row items-center gap-1.5">
            <SettingsGroupTitle>{title}</SettingsGroupTitle>
            {info ? <InfoTooltipButton title={title} infoTooltip={info} iconSize={14} /> : null}
          </View>
          {action}
        </View>
      ) : null}
      <View className="overflow-hidden rounded-2xl border border-border/30 bg-card px-4">
        {/* Every row draws the line above it; the first one's is pushed out of the card. */}
        <View className="-mt-px">{children}</View>
      </View>
      {footer ? (
        <Text variant="caption" tone="muted" className="mt-1.5 px-1">
          {footer}
        </Text>
      ) : null}
    </View>
  );
}

interface SettingsRowProps {
  icon?: LucideIcon;
  /** Drawn in place of `icon`, e.g. a category's own. */
  leading?: React.ReactNode;
  label: string;
  /** Names the group it is at the top of, so it stands out from the rows under it. */
  heading?: boolean;
  /** Explains the row behind an info button. A pressed row also says it to a screen reader. */
  info?: string;
  /** What is chosen now, in words. */
  value?: string;
  /** The same under the label, for a row whose end holds a switch. */
  detail?: string;
  /** All of it shown under the label. Only for a warning to read before pressing. Else `info`. */
  note?: string;
  /** Something that cannot be undone. */
  danger?: boolean;
  disabled?: boolean;
  /** What it does is under way. */
  busy?: boolean;
  /** What sits at the end of the row, before the arrow of one that is pressed. */
  children?: React.ReactNode;
  onPress?: () => void;
  /** A control of its own at the very end, e.g. the switch of a row that also opens a page. */
  trailing?: React.ReactNode;
  /** Says a choice that `children` only draw. */
  accessibilityValue?: string;
}

/** One line: what it is on the left, what it is set to on the right. */
export function SettingsRow({
  icon: Icon,
  leading,
  label,
  heading = false,
  info,
  value,
  detail,
  note,
  danger = false,
  disabled = false,
  busy = false,
  children,
  onPress,
  trailing,
  accessibilityValue = [value, detail].filter(Boolean).join(', '),
}: SettingsRowProps) {
  const themeColors = useThemeColors();
  const oneWord = isSingleWord(label);
  const content = (
    <>
      {leading ??
        (Icon ? <Icon size={18} color={danger ? themeColors.error : themeColors.primary} /> : null)}
      <View className="min-w-0 flex-1">
        <View className="flex-row items-center gap-1.5">
          <Text
            variant={heading ? 'bodyStrong' : 'body'}
            tone={danger ? 'error' : 'default'}
            className="shrink"
            // One long word would break in the middle, so it shrinks to fit instead.
            numberOfLines={oneWord ? 1 : 2}
            adjustsFontSizeToFit={oneWord}
            minimumFontScale={0.75}
          >
            {label}
          </Text>
          {info ? <InfoTooltipButton title={label} infoTooltip={info} /> : null}
        </View>
        {detail ? (
          <Text variant="caption" tone="muted" numberOfLines={1}>
            {detail}
          </Text>
        ) : null}
        {note ? (
          <Text variant="caption" tone="muted" className="pb-0.5">
            {note}
          </Text>
        ) : null}
      </View>
      {value ? (
        <Text
          variant="body"
          tone="muted"
          className="max-w-[45%] shrink-0 text-right"
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.75}
        >
          {value}
        </Text>
      ) : null}
      {children}
      {busy ? (
        <ActivityIndicator size="small" color={themeColors.primary} />
      ) : onPress ? (
        <ChevronRight size={16} color={themeColors.textMuted} />
      ) : null}
    </>
  );
  return (
    <ShownSetting
      label={label}
      className="flex-row items-center gap-3 border-t border-border/40"
      // Out to the edges of the card, past its padding.
      litClassName="-left-4 -right-4 bottom-0 top-0"
    >
      {onPress ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label}
          accessibilityValue={accessibilityValue ? { text: accessibilityValue } : undefined}
          accessibilityHint={note ?? info}
          accessibilityState={{ disabled, busy }}
          disabled={disabled}
          onPress={() => {
            void triggerHaptic(danger ? 'warning' : 'selection');
            onPress();
          }}
          className={cn(SETTINGS_ROW_CLASS, disabled && !busy ? 'opacity-50' : 'active:opacity-60')}
        >
          {content}
        </Pressable>
      ) : (
        <View className={SETTINGS_ROW_CLASS}>{content}</View>
      )}
      {trailing}
    </ShownSetting>
  );
}

/** A setting that is on or off. With `onPress` the rest of the row opens its details. */
export function SettingsSwitchRow({
  value,
  onValueChange,
  disabled,
  silent = false,
  extra,
  ...row
}: Pick<SettingsRowProps, 'icon' | 'leading' | 'label' | 'info' | 'detail' | 'note' | 'onPress'> & {
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
  /** Another control, before the switch. */
  extra?: React.ReactNode;
  /** No haptic of its own, when what it turns on gives one. */
  silent?: boolean;
}) {
  const themeColors = useThemeColors();
  return (
    <SettingsRow
      {...row}
      trailing={
        <>
          {extra}
          <Switch
            style={styles.switch}
            accessibilityLabel={row.label}
            value={value}
            disabled={disabled}
            onValueChange={(next) => {
              if (!silent) void triggerHaptic('selection');
              onValueChange(next);
            }}
            trackColor={{
              // On Android the white thumb needs a darker track to be seen.
              false: Platform.OS === 'android' ? themeColors.textMuted : `${themeColors.border}80`,
              true: themeColors.primary,
            }}
            // Android's default thumb is the Material accent, not the theme's.
            thumbColor="#FFFFFF"
          />
        </>
      }
    />
  );
}

/** One of a list to tick: a single choice, or any number of them with `many`. */
export function SettingsCheckRow({
  leading,
  label,
  detail,
  selected,
  many = false,
  locked = false,
  disabled = false,
  busy = false,
  trailing,
  onPress,
}: Pick<SettingsRowProps, 'leading' | 'label' | 'detail' | 'disabled' | 'busy' | 'trailing'> & {
  selected: boolean;
  many?: boolean;
  /** Cannot be changed now. Said to a screen reader; a tap still answers with a haptic. */
  locked?: boolean;
  /** Gives its own haptic, since a tick can be refused. */
  onPress: () => void;
}) {
  const themeColors = useThemeColors();
  return (
    <View className="flex-row items-center gap-3 border-t border-border/40">
      <Pressable
        accessibilityRole={many ? 'checkbox' : 'radio'}
        accessibilityLabel={detail ? `${label}, ${detail}` : label}
        accessibilityState={{ checked: selected, disabled: disabled || locked, busy }}
        disabled={disabled}
        onPress={onPress}
        className={cn(
          SETTINGS_ROW_CLASS,
          disabled && !selected && !busy ? 'opacity-50' : 'active:opacity-60',
        )}
      >
        {leading}
        <View className="min-w-0 flex-1">
          <Text variant="body" numberOfLines={2}>
            {label}
          </Text>
          {detail ? (
            <Text variant="caption" tone="muted" numberOfLines={1}>
              {detail}
            </Text>
          ) : null}
        </View>
        {busy ? (
          <ActivityIndicator size="small" color={themeColors.primary} />
        ) : selected ? (
          <Check size={18} color={themeColors.primary} strokeWidth={2.4} />
        ) : null}
      </Pressable>
      {trailing}
    </View>
  );
}

/** A row that opens the select sheet. */
export function SettingsSelectRow({
  icon,
  label,
  ...select
}: Pick<SettingsRowProps, 'icon' | 'label'> &
  Pick<
    React.ComponentProps<typeof SelectField>,
    'value' | 'options' | 'onChange' | 'optionsLayout'
  >) {
  return (
    <SelectField
      {...select}
      sheetTitle={label}
      listItemAlignment="center"
      renderTrigger={(open, selectedLabel) => (
        <SettingsRow icon={icon} label={label} value={selectedLabel} onPress={open} />
      )}
    />
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: SETTINGS_HORIZONTAL_PADDING },
  scrollContent: {
    paddingHorizontal: SETTINGS_HORIZONTAL_PADDING,
    paddingTop: spacing.xs,
  },
  // Enough that a footer reads as its own group's, not the next one's title.
  groups: { gap: 20 },
  switch: {
    alignSelf: 'center',
    // iOS's is large for a one-line row; Android's is small already.
    // Either way its edge lines up with the arrows of the other rows.
    ...(Platform.OS === 'ios'
      ? { transform: [{ scaleX: 0.85 }, { scaleY: 0.85 }], transformOrigin: 'right center' }
      : { marginRight: -4 }),
  },
});
