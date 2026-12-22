import { useMemo } from 'react';

import { AccountLogo } from '~/components/ui/AccountLogo';
import {
  type LogoCatalog,
  LogoPickerSheet,
  type LogoPickerSheetProps,
} from '~/components/ui/LogoPickerSheet';
import {
  ACCOUNT_LOGO_COUNTRIES,
  DEFAULT_LOGO_COUNTRY,
  getCountryFlag,
  getInvestingLogos,
  getLogosForCountry,
  INVESTING_LOGO_GROUP,
  regionToCountrySlug,
  searchAccountLogos,
} from '~/constants/accountLogos';
import { useProGate } from '~/hooks/useProGate';
import { I18n } from '~/lib/i18n';
import { listCustomAccountLogos, saveCustomAccountLogo } from '~/services/userAssets';

/** Bank logos for an account; brokers and exchanges first for an investment (`investing`). */
export function AccountLogoPickerSheet({
  investing = false,
  ...props
}: LogoPickerSheetProps & { investing?: boolean }) {
  const { checkLimit } = useProGate();
  const catalog = useMemo<LogoCatalog>(
    () => ({
      countries: [
        { slug: INVESTING_LOGO_GROUP, name: String(I18n.t('accounts.logo.investing')) },
        ...ACCOUNT_LOGO_COUNTRIES,
      ],
      defaultCountry: DEFAULT_LOGO_COUNTRY,
      getFlag: getCountryFlag,
      getLogosForCountry: (slug) =>
        slug === INVESTING_LOGO_GROUP ? getInvestingLogos() : getLogosForCountry(slug),
      search: searchAccountLogos,
      regionToCountry: regionToCountrySlug,
      countrySetting: 'accountLogoCountry',
      Logo: AccountLogo,
      listCustom: listCustomAccountLogos,
      saveCustom: saveCustomAccountLogo,
      // Free users can keep up to FREE_MAX_CUSTOM_LOGOS uploads.
      canUpload: (customCount) => checkLimit('custom_logos', customCount),
      uploadLabelKey: 'accounts.logo.upload',
      searchPlaceholderKey: 'accounts.logo.search_placeholder',
    }),
    [checkLimit],
  );
  return (
    <LogoPickerSheet
      catalog={catalog}
      initialCountry={investing ? INVESTING_LOGO_GROUP : undefined}
      {...props}
    />
  );
}
