import { ChevronRight, type LucideIcon } from 'lucide-react-native';
import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  type StyleProp,
  StyleSheet,
  Switch,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native';
import Animated, { FadeOut } from 'react-native-reanimated';

import { spacing } from '~/constants/designSystem';
import { useThemeColors } from '~/hooks/useThemeColors';
import { triggerHaptic } from '~/services/haptics';
import { takeSettingToShow } from '~/services/settingToShow';
import { cn } from '~/utils';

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

/** A page of settings: its header, then its groups of rows, evenly spaced. */
export function SettingsRowsPage({
  title,
  onBack,
  children,
  overlay,
}: {
  title: string;
  onBack: () => void;
  children: React.ReactNode;
  /** Sheets, and anything else that does not scroll. */
  overlay?: React.ReactNode;
}) {
  const bottomNavInset = useSettingsBottomNavInset();
  const scrollRef = useRef<ScrollViewInstance>(null);
  return (
    <SettingsPageLayout>
      <View style={styles.header}>
        <SettingsHeader className="px-0 pt-5 pb-3" onBack={onBack} title={title} />
      </View>
      <ScrollView
        ref={scrollRef}
        className="flex-1"
        contentContainerStyle={[styles.scrollContent, bottomNavInset]}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        <ShownSettingScope scrollRef={scrollRef} style={styles.groups}>
          {children}
        </ShownSettingScope>
      </ScrollView>
      {overlay}
    </SettingsPageLayout>
  );
}

/** Rows of settings on one card, with a hairline between them. */
export function SettingsRowGroup({
  title,
  children,
}: {
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <View>
      {title ? (
        <Text variant="label" tone="muted" className="mb-1.5 px-1 text-[12px] tracking-widest">
          {title}
        </Text>
      ) : null}
      <View className="overflow-hidden rounded-2xl border border-border/30 bg-card px-4">
        {/* Every row draws the line above it; the first one's is pushed out of the card. */}
        <View className="-mt-px">{children}</View>
      </View>
    </View>
  );
}

interface SettingsRowProps {
  icon?: LucideIcon;
  /** Drawn in place of `icon`, e.g. a category's own. */
  leading?: React.ReactNode;
  label: string;
  /** Explains the row behind an info button. Not for a row that is itself pressed. */
  info?: string;
  /** What is chosen now, in words. */
  value?: string;
  /** The same under the label, for a row whose end holds a switch. */
  detail?: string;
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
  info,
  value,
  detail,
  children,
  onPress,
  trailing,
  accessibilityValue = value ?? detail,
}: SettingsRowProps) {
  const themeColors = useThemeColors();
  const oneWord = label.length <= 28 && !/\s/.test(label);
  const content = (
    <>
      {leading ?? (Icon ? <Icon size={18} color={themeColors.primary} /> : null)}
      <View className="min-w-0 flex-1">
        <View className="flex-row items-center gap-1.5">
          <Text
            variant="body"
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
      {onPress ? <ChevronRight size={16} color={themeColors.textMuted} /> : null}
    </>
  );
  const className = 'min-h-[46px] flex-1 flex-row items-center gap-3 py-1.5';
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
          onPress={() => {
            void triggerHaptic('selection');
            onPress();
          }}
          className={`${className} active:opacity-60`}
        >
          {content}
        </Pressable>
      ) : (
        <View className={className}>{content}</View>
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
}: Pick<SettingsRowProps, 'icon' | 'label' | 'info' | 'detail' | 'onPress'> & {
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

/** A row that opens the select sheet; `infoTooltip` sits beside the sheet's title. */
export function SettingsSelectRow({
  icon,
  label,
  valueText,
  ...select
}: Pick<SettingsRowProps, 'icon' | 'label'> & {
  /** Shorter than the chosen option's label, for the row. */
  valueText?: string;
} & Pick<
    React.ComponentProps<typeof SelectField>,
    'value' | 'options' | 'onChange' | 'optionsLayout' | 'infoTooltip'
  >) {
  return (
    <SelectField
      {...select}
      sheetTitle={label}
      listItemAlignment="center"
      renderTrigger={(open, selectedLabel) => (
        <SettingsRow icon={icon} label={label} value={valueText ?? selectedLabel} onPress={open} />
      )}
    />
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: SETTINGS_HORIZONTAL_PADDING },
  scrollContent: {
    paddingHorizontal: SETTINGS_HORIZONTAL_PADDING,
    paddingTop: spacing.xs,
    paddingBottom: SETTINGS_FORM_BOTTOM_PADDING,
  },
  groups: { gap: spacing.md },
  switch: {
    alignSelf: 'center',
    // iOS's is large for a one-line row; Android's is small already.
    // Either way its edge lines up with the arrows of the other rows.
    ...(Platform.OS === 'ios'
      ? { transform: [{ scaleX: 0.85 }, { scaleY: 0.85 }], transformOrigin: 'right center' }
      : { marginRight: -4 }),
  },
});
