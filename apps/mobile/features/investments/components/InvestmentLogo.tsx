import React from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { AccountLogo } from '~/components/ui/AccountLogo';
import { CategoryEmoji } from '~/components/ui/CategoryEmoji';
import { INVESTMENT_KIND_ICONS, resolveInvestmentLogoSource } from '~/constants/investmentAssets';
import { useThemeColors } from '~/hooks/useThemeColors';
import { isCustomLogoId } from '~/services/userAssets';
import type { InvestmentKind } from '~/types';

/** What is owned: its own logo, one the user uploaded, or its kind's icon. */
export const InvestmentLogo = React.memo(function InvestmentLogoImpl({
  logoId,
  kind,
  size = 40,
}: {
  logoId: string | null;
  kind: InvestmentKind;
  size?: number;
}) {
  const themeColors = useThemeColors();
  if (isCustomLogoId(logoId)) return <AccountLogo logoId={logoId} size={size} />;
  const source = resolveInvestmentLogoSource(logoId);
  const box = { width: size, height: size, borderRadius: Math.round(size * 0.24) };
  // Metals are cut-out art like the kind icons, so they sit on the same tile.
  if (source && kind !== 'metal') {
    return (
      <Image
        source={source}
        style={[styles.logo, box, { borderColor: themeColors.border }]}
        resizeMode="cover"
      />
    );
  }
  return (
    <View style={[styles.tile, box, { backgroundColor: themeColors.primarySoft }]}>
      {source ? (
        <Image source={source} style={{ width: size * 0.84, height: size * 0.84 }} />
      ) : (
        <CategoryEmoji icon={INVESTMENT_KIND_ICONS[kind]} size={Math.round(size * 0.7)} />
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  logo: { borderWidth: StyleSheet.hairlineWidth },
  tile: { alignItems: 'center', justifyContent: 'center' },
});
