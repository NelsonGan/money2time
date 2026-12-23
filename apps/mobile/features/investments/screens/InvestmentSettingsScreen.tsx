import { type LucideIcon, Sigma, WalletCards } from 'lucide-react-native';
import React from 'react';
import { ScrollView, StyleSheet, Switch, View } from 'react-native';

import {
  SettingsHeader,
  SettingsPageLayout,
  Text,
  useSettingsBottomNavInset,
} from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';

const styles = StyleSheet.create({ content: { paddingBottom: 48 } });

function SwitchRow({
  icon: Icon,
  label,
  value,
  onValueChange,
}: {
  icon: LucideIcon;
  label: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
}) {
  const themeColors = useThemeColors();
  return (
    <View className="flex-row items-center gap-3 px-4 py-3.5">
      <View className="h-10 w-10 items-center justify-center rounded-[14px] bg-primary/10">
        <Icon size={18} color={themeColors.primary} />
      </View>
      <Text variant="body" className="min-w-0 flex-1">
        {label}
      </Text>
      <Switch
        value={value}
        onValueChange={(next) => {
          void triggerHaptic('selection');
          onValueChange(next);
        }}
        accessibilityLabel={label}
        trackColor={{ false: themeColors.border, true: themeColors.primary }}
      />
    </View>
  );
}

/** Preferences for investments, from the gear on their tab and from Settings. */
export function InvestmentSettingsScreen({ onBack }: { onBack: () => void }) {
  const { settings, updateSettings } = useApp();
  const bottomNavInset = useSettingsBottomNavInset();
  return (
    <SettingsPageLayout>
      <ScrollView className="flex-1" contentContainerStyle={[styles.content, bottomNavInset]}>
        <View className="px-5">
          <SettingsHeader
            className="px-0 pt-5 pb-3"
            onBack={onBack}
            title={I18n.t('assets.tab_investments')}
          />
          <View className="mt-4 rounded-2xl border border-border/30 bg-card">
            <SwitchRow
              icon={WalletCards}
              label={String(I18n.t('investments.show_in_accounts'))}
              value={settings.showInvestmentsInAccounts}
              onValueChange={(value) => updateSettings({ showInvestmentsInAccounts: value })}
            />
            <View className="mx-4 h-px bg-border/30" />
            <SwitchRow
              icon={Sigma}
              label={String(I18n.t('investments.include_in_net_assets'))}
              value={settings.includeInvestmentsInTotals}
              onValueChange={(value) => updateSettings({ includeInvestmentsInTotals: value })}
            />
          </View>
        </View>
      </ScrollView>
    </SettingsPageLayout>
  );
}
