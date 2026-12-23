import React, { useCallback, useRef, useState } from 'react';
import { type LayoutChangeEvent, View, type ViewInstance } from 'react-native';

import { placeForCurrency, placeForLocale } from '~/components/postcard/places';
import { Postcard } from '~/components/postcard/Postcard';
import { MorphMenu, type MorphMenuOption, MorphMenuPill } from '~/components/ui/morph-menu';
import { ThemeColorSwatches } from '~/components/ui/theme-color-swatches';
import { TurningText } from '~/components/ui/turning-text';
import { MAJOR_CURRENCIES } from '~/constants/appDefaults';
import { OnboardingStepLayout } from '~/features/onboarding/components/OnboardingStepLayout';
import { ONBOARDING_CARD } from '~/features/onboarding/constants/styles';
import {
  getDeviceRegionCode,
  getLocaleLabel,
  I18n,
  orderedLocales,
  SUPPORTED_LOCALES,
} from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import type { ThemeColor } from '~/types';

interface OnboardingPreferencesStepProps {
  locale: string;
  currencyCode: string;
  currencySymbol: string;
  themeColor: ThemeColor;
  onLocaleChange: (locale: string) => void;
  onCurrencyChange: (currency: { code: string; symbol: string }) => void;
  onThemeColorChange: (themeColor: ThemeColor) => void;
  onBack: () => void;
  onContinue: () => void;
}

type Choice = 'language' | 'currency';

const CURRENCY_BY_CODE = new Map(MAJOR_CURRENCIES.map((item) => [item.code, item]));

/** One line of the card: what it is, and what it is set to. */
function ChoiceRow({
  label,
  delay,
  children,
}: React.PropsWithChildren<{ label: string; delay: number }>) {
  return (
    <View className="min-h-[58px] flex-row items-center justify-between gap-3 border-t border-border/40 py-2.5">
      <TurningText variant="body" delay={delay} containerStyle={{ flexShrink: 1 }}>
        {label}
      </TurningText>
      {children}
    </View>
  );
}

/**
 * Language, currency and color, under a postcard from the place they belong to.
 * Picking one changes the page in front of the user: every word turns over into
 * the new language, and the place on the card gives way to the next.
 */
export function OnboardingPreferencesStep({
  locale,
  currencyCode,
  currencySymbol,
  themeColor,
  onLocaleChange,
  onCurrencyChange,
  onThemeColorChange,
  onBack,
  onContinue,
}: OnboardingPreferencesStepProps) {
  const selectedLocale = SUPPORTED_LOCALES.includes(locale) ? locale : 'en';
  const currency =
    CURRENCY_BY_CODE.get(currencyCode) ??
    MAJOR_CURRENCIES.find(({ symbol }) => symbol === currencySymbol) ??
    MAJOR_CURRENCIES[0]!;
  const region = getDeviceRegionCode();
  // The card opens on the currency's country, which follows the phone's region:
  // home. After that it goes where the last choice belongs.
  const [last, setLast] = useState<Choice>('currency');
  const place =
    last === 'language'
      ? placeForLocale(selectedLocale, region)
      : placeForCurrency(currency.code, selectedLocale, region);

  const rootRef = useRef<ViewInstance>(null);
  const pillRefs = { language: useRef<ViewInstance>(null), currency: useRef<ViewInstance>(null) };
  const [frame, setFrame] = useState({ width: 0, height: 0 });
  // The options are the ones it opened with: the choice moves to the top of the list
  // only the next time.
  const [menu, setMenu] = useState<{
    choice: Choice;
    options: MorphMenuOption[];
    from: { x: number; y: number; width: number; height: number };
  } | null>(null);

  const optionsFor = (choice: Choice): MorphMenuOption[] =>
    choice === 'language'
      ? orderedLocales(selectedLocale).map((item) => ({ value: item, label: getLocaleLabel(item) }))
      : [currency, ...MAJOR_CURRENCIES.filter(({ code }) => code !== currency.code)].map(
          ({ code, symbol, name }) => ({ value: code, label: code, detail: name, mark: symbol }),
        );

  const openMenu = (choice: Choice) => {
    const root = rootRef.current;
    const pill = pillRefs[choice].current;
    if (!root || !pill || menu) return;
    void triggerHaptic('selection');
    pill.measureLayout(root, (x, y, width, height) =>
      setMenu({ choice, options: optionsFor(choice), from: { x, y, width, height } }),
    );
  };
  const handleMenuClosed = useCallback(() => setMenu(null), []);

  const handleSelect = (value: string) => {
    if (!menu) return;
    setLast(menu.choice);
    if (menu.choice === 'language') {
      onLocaleChange(value);
      return;
    }
    const found = CURRENCY_BY_CODE.get(value);
    if (found) onCurrencyChange({ code: found.code, symbol: found.symbol });
  };

  const languageLabel = I18n.t('onboarding.preferences.language_label');
  const currencyLabel = I18n.t('onboarding.preferences.currency_label');

  return (
    <View
      ref={rootRef}
      className="flex-1"
      collapsable={false}
      onLayout={(event: LayoutChangeEvent) => {
        const { width, height } = event.nativeEvent.layout;
        setFrame({ width, height });
      }}
    >
      {/* A screen reader stays in the menu while it is open. */}
      <View
        className="flex-1"
        accessibilityElementsHidden={menu !== null}
        importantForAccessibility={menu ? 'no-hide-descendants' : 'auto'}
      >
        <OnboardingStepLayout
          title={I18n.t('onboarding.preferences.title')}
          subtitle={I18n.t('onboarding.preferences.subtitle')}
          onBack={onBack}
          primaryLabel={I18n.t('common.continue')}
          turning
          onPrimary={() => {
            void triggerHaptic('medium');
            onContinue();
          }}
        >
          <View className={`overflow-hidden ${ONBOARDING_CARD}`}>
            <Postcard
              place={place}
              locale={selectedLocale}
              currencyCode={currency.code}
              currencySymbol={currency.symbol}
            />
            <View className="px-4">
              <ChoiceRow label={languageLabel} delay={60}>
                <MorphMenuPill
                  ref={pillRefs.language}
                  name={languageLabel}
                  label={getLocaleLabel(selectedLocale)}
                  onPress={() => openMenu('language')}
                />
              </ChoiceRow>
              <ChoiceRow label={currencyLabel} delay={110}>
                <MorphMenuPill
                  ref={pillRefs.currency}
                  name={currencyLabel}
                  label={currency.code}
                  mark={currency.symbol}
                  onPress={() => openMenu('currency')}
                />
              </ChoiceRow>
              <ChoiceRow label={I18n.t('settings.theme_color')} delay={160}>
                <ThemeColorSwatches value={themeColor} onChange={onThemeColorChange} />
              </ChoiceRow>
            </View>
          </View>
        </OnboardingStepLayout>
      </View>
      {menu ? (
        <MorphMenu
          key={menu.choice}
          from={menu.from}
          frame={frame}
          title={menu.choice === 'language' ? languageLabel : currencyLabel}
          options={menu.options}
          value={menu.choice === 'language' ? selectedLocale : currency.code}
          width={menu.choice === 'language' ? 236 : 292}
          onSelect={handleSelect}
          onClosed={handleMenuClosed}
        />
      ) : null}
    </View>
  );
}
