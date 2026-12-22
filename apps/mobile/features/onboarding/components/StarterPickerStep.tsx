import { Check, ChevronDown, Plus, Search, X } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import type { MascotName } from '~/components/feedback/Mascot';
import { AccountLogo, CategoryEmoji, Text } from '~/components/ui';
import { LogoCountryPickerModal } from '~/components/ui/LogoCountryPickerModal';
import {
  ACCOUNT_LOGO_COUNTRIES,
  type AccountLogoMeta,
  getCountryFlag,
  searchAccountLogos,
} from '~/constants/accountLogos';
import { ONBOARDING_CARD, ONBOARDING_CARD_SELECTED } from '~/features/onboarding/constants/styles';
import {
  type StarterKind,
  type StarterSelection,
  starterSelectionKey,
} from '~/features/onboarding/lib/starterAccounts';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import type { AccountType } from '~/types';
import { cn } from '~/utils';

import { OnboardingStepLayout } from './OnboardingStepLayout';

/** Search shows this many logos at most; the rest are a sharper query away. */
const MAX_SEARCH_RESULTS = 24;
const COLUMNS = 3;
const TILE_GAP = 8;

/**
 * A tile takes a third of its row: a 30% basis puts three on a line, and
 * growing shares out the rest, so a line always adds up to exactly the grid.
 * Tiles measured to a third of the grid wrapped the third one onto its own
 * line whenever the grid came out a hair narrower (the 430 pt iPhone Pro Max).
 */
const TILE_STYLE = { flexBasis: '30%', flexGrow: 1 } as const;

/** Pads the last line with spacers, so its tiles keep a third of the width. */
function withSpacers(items: React.ReactNode[]): React.ReactNode[] {
  const tiles = items.filter((item) => item != null && item !== false);
  const spacers = (COLUMNS - (tiles.length % COLUMNS)) % COLUMNS;
  for (let index = 0; index < spacers; index++) {
    tiles.push(<View key={`spacer-${index}`} style={TILE_STYLE} />);
  }
  return tiles;
}

/** A tile's caption: a card says "Maybank card" where the account is "Maybank Card". */
function captionOf({ kind, name }: StarterSelection): string {
  return kind === 'card' ? I18n.t('onboarding.accounts.card_tile', { name }) : name;
}

/** The account's type, for the icon of one without a logo. */
const LOGO_TYPE = {
  cash: 'debit',
  wallet: 'debit',
  bank: 'debit',
  card: 'credit',
  investment: 'investment',
} as const satisfies Record<StarterKind, AccountType>;

export interface StarterPickerSection {
  title: string;
  selections: StarterSelection[];
}

/** What the flow passes to each step built on this one. */
export interface StarterPickerStepNavigation {
  country: string;
  onCountryChange: (country: string) => void;
  selections: StarterSelection[];
  onSelectionsChange: (selections: StarterSelection[]) => void;
  onBack: () => void;
  onContinue: () => void;
  onSkip: () => void;
}

interface StarterPickerStepProps extends StarterPickerStepNavigation {
  title: string;
  mascot: MascotName;
  searchPlaceholder: string;
  skipLabel: string;
  /** How many can be picked. */
  max: number;
  /** Why a tap at `max` did nothing; without it the count is highlighted. */
  limitLabel?: string;
  /** What the country offers, most used first. */
  sections: StarterPickerSection[];
  /** What a logo found by search is picked as. */
  kindForLogo: (logoId: string) => StarterKind;
  /** What a name without a logo is picked as. */
  typedKind: StarterKind;
}

/**
 * A step that sets up accounts: the popular places of the user's country, one
 * tap each, with the rest a search away. The accounts are created when
 * onboarding finishes.
 */
export function StarterPickerStep({
  title,
  mascot,
  searchPlaceholder,
  skipLabel,
  max,
  limitLabel,
  sections,
  kindForLogo,
  typedKind,
  country,
  onCountryChange,
  selections,
  onSelectionsChange,
  onBack,
  onContinue,
  onSkip,
}: StarterPickerStepProps) {
  const themeColors = useThemeColors();
  const [query, setQuery] = useState('');
  const [showCountries, setShowCountries] = useState(false);
  const [limitHit, setLimitHit] = useState(false);

  const selectedKeys = useMemo(() => new Set(selections.map(starterSelectionKey)), [selections]);
  const countryName =
    ACCOUNT_LOGO_COUNTRIES.find((entry) => entry.slug === country)?.name ?? country;
  const trimmedQuery = query.trim();

  // Picks that the page is not showing (another country's, or found by
  // search) stay in view at the top, so they can be taken back.
  const otherPicks = useMemo(() => {
    const shown = new Set(
      sections.flatMap((section) => section.selections.map(starterSelectionKey)),
    );
    return selections.filter((selection) => !shown.has(starterSelectionKey(selection)));
  }, [sections, selections]);

  const results = useMemo(() => {
    // A brand in two countries (Mercado Pago) makes one account, so it shows once.
    const seen = new Set<string>();
    return searchAccountLogos(trimmedQuery)
      .map(
        ({ id, name }: AccountLogoMeta): StarterSelection => ({
          kind: kindForLogo(id),
          logoId: id,
          name,
        }),
      )
      .filter((selection) => {
        const key = starterSelectionKey(selection);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .slice(0, MAX_SEARCH_RESULTS);
  }, [kindForLogo, trimmedQuery]);

  /** Picks or unpicks; false when the pick was refused at the limit. */
  const toggle = (selection: StarterSelection): boolean => {
    const key = starterSelectionKey(selection);
    if (selectedKeys.has(key)) {
      void triggerHaptic('selection');
      setLimitHit(false);
      onSelectionsChange(selections.filter((item) => starterSelectionKey(item) !== key));
      return true;
    }
    if (selections.length >= max) {
      void triggerHaptic('warning');
      setLimitHit(true);
      return false;
    }
    void triggerHaptic('light');
    onSelectionsChange([...selections, selection]);
    return true;
  };

  // A name the set has, typed in full, is that result: it takes its logo,
  // and no "Add" tile repeats it.
  const exact = trimmedQuery
    ? results.find(({ name }) => name.toLowerCase() === trimmedQuery.toLowerCase())
    : undefined;

  // A name the logo set does not have becomes an account without a logo.
  // The field keeps the name when the limit refuses it.
  const addTyped = () => {
    if (!trimmedQuery) return;
    const typed: StarterSelection = exact ?? {
      kind: typedKind,
      logoId: null,
      name: trimmedQuery,
    };
    // Already picked (typed before, or a logo of that name): adding again
    // must not take it back.
    if (selectedKeys.has(starterSelectionKey(typed)) || toggle(typed)) setQuery('');
  };

  const renderTile = (selection: StarterSelection) => {
    const caption = captionOf(selection);
    const key = starterSelectionKey(selection);
    const selected = selectedKeys.has(key);
    return (
      <Pressable
        key={`${key}|${selection.logoId ?? ''}`}
        onPress={() => toggle(selection)}
        style={TILE_STYLE}
        className={cn(
          'items-center gap-2 px-1.5 pb-2.5 pt-3',
          selected ? ONBOARDING_CARD_SELECTED : ONBOARDING_CARD,
        )}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: selected }}
        accessibilityLabel={caption}
      >
        {selection.kind === 'cash' ? (
          <View className="h-10 w-10 items-center justify-center">
            <CategoryEmoji icon="wallet" size={36} />
          </View>
        ) : (
          <AccountLogo logoId={selection.logoId} type={LOGO_TYPE[selection.kind]} size={40} />
        )}
        <Text
          variant="caption"
          numberOfLines={2}
          className={cn('text-center text-[12px] leading-[16px]', selected && 'text-primary')}
        >
          {caption}
        </Text>
        {selected ? (
          <View className="absolute right-1.5 top-1.5 h-5 w-5 items-center justify-center rounded-full bg-primary">
            <Check size={12} strokeWidth={3} color={themeColors.card} />
          </View>
        ) : null}
      </Pressable>
    );
  };

  const count = selections.length;

  // How many are picked sits beside the first section's title; at the limit
  // it says why a tap did nothing.
  const counter = (
    <Text
      variant="caption"
      tone={limitHit ? 'default' : 'muted'}
      numberOfLines={2}
      className={cn('flex-shrink text-right', limitHit && 'text-primary')}
      accessibilityLiveRegion="polite"
    >
      {limitHit && limitLabel ? limitLabel : I18n.t('onboarding.accounts.count', { count, max })}
    </Text>
  );

  const renderGrid = (
    heading: string,
    picks: StarterSelection[],
    options: { first?: boolean; extra?: React.ReactNode } = {},
  ) => (
    <View className="mt-5" key={heading}>
      <View className="mb-2.5 flex-row items-center justify-between gap-3">
        <Text variant="label" tone="muted">
          {heading}
        </Text>
        {options.first ? counter : null}
      </View>
      <View className="flex-row flex-wrap" style={{ gap: TILE_GAP }}>
        {withSpacers([...picks.map(renderTile), options.extra])}
      </View>
    </View>
  );

  return (
    <OnboardingStepLayout
      title={title}
      subtitle={I18n.t('onboarding.accounts.subtitle', { max })}
      mascot={mascot}
      onBack={onBack}
      primaryLabel={
        count === 0
          ? I18n.t('onboarding.accounts.add_none')
          : I18n.t(count === 1 ? 'onboarding.accounts.add_one' : 'onboarding.accounts.add_other', {
              count,
            })
      }
      primaryDisabled={count === 0}
      onPrimary={() => {
        void triggerHaptic('medium');
        onContinue();
      }}
      secondary={{ label: skipLabel, onPress: onSkip }}
    >
      {/* The country rides in the search field, as in the logo pickers. */}
      <View
        className={cn('h-12 flex-row items-center gap-2 px-3.5', ONBOARDING_CARD, 'rounded-2xl')}
      >
        <Pressable
          onPress={() => {
            void triggerHaptic('selection');
            setShowCountries(true);
          }}
          hitSlop={6}
          className="flex-row items-center gap-0.5"
          accessibilityRole="button"
          accessibilityLabel={`${I18n.t('accounts.logo.country')}: ${countryName}`}
        >
          <Text className="text-[18px]">{getCountryFlag(country)}</Text>
          <ChevronDown size={13} color={themeColors.textMuted} />
        </Pressable>
        <View className="my-3 w-px self-stretch bg-border" />
        <Search size={16} color={themeColors.textMuted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={searchPlaceholder}
          placeholderTextColor={themeColors.textMuted}
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="done"
          onSubmitEditing={() => {
            if (results.length === 0 || exact) addTyped();
          }}
          className="flex-1 text-[16px] text-foreground"
          style={{ paddingVertical: 0 }}
        />
        {query.length > 0 ? (
          <Pressable
            onPress={() => setQuery('')}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={I18n.t('common.clear')}
          >
            <X size={16} color={themeColors.textMuted} />
          </Pressable>
        ) : null}
      </View>

      <View>
        {trimmedQuery ? (
          renderGrid(I18n.t('onboarding.accounts.section_results'), results, {
            first: true,
            extra: exact ? null : (
              <Pressable
                key="add-typed"
                onPress={addTyped}
                style={TILE_STYLE}
                className={cn(
                  'items-center gap-2 px-1.5 pb-2.5 pt-3',
                  ONBOARDING_CARD,
                  'border-dashed',
                )}
                accessibilityRole="button"
                accessibilityLabel={I18n.t('onboarding.accounts.add_typed', { name: trimmedQuery })}
              >
                <View className="h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                  <Plus size={20} color={themeColors.primary} />
                </View>
                <Text
                  variant="caption"
                  numberOfLines={2}
                  className="text-center text-[12px] leading-[16px] text-primary"
                >
                  {I18n.t('onboarding.accounts.add_typed', { name: trimmedQuery })}
                </Text>
              </Pressable>
            ),
          })
        ) : (
          <>
            {otherPicks.length > 0
              ? renderGrid(I18n.t('onboarding.accounts.section_picked'), otherPicks, {
                  first: true,
                })
              : null}
            {sections.map((section, index) =>
              renderGrid(section.title, section.selections, {
                first: index === 0 && otherPicks.length === 0,
              }),
            )}
          </>
        )}
      </View>

      <LogoCountryPickerModal
        visible={showCountries}
        onClose={() => setShowCountries(false)}
        countries={ACCOUNT_LOGO_COUNTRIES}
        activeCountry={country}
        getFlag={getCountryFlag}
        onSelect={(slug) => {
          void triggerHaptic('selection');
          setShowCountries(false);
          setQuery('');
          onCountryChange(slug);
        }}
      />
    </OnboardingStepLayout>
  );
}
