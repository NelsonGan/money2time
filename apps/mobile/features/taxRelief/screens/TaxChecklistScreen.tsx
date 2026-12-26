import * as Clipboard from 'expo-clipboard';
import { CalendarClock, CircleCheck, Copy, ExternalLink, FileText } from 'lucide-react-native';
import React from 'react';
import { Alert, Linking, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TabletContentContainer } from '~/components/layout/TabletContentContainer';
import { FatButton, FormSwitchRow, SettingsHeader, Text } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { useProGate } from '~/hooks/useProGate';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { triggerHaptic } from '~/services/haptics';
import { dayKeyFromDateLocal } from '~/utils/formatters';
import { nowIso } from '~/utils/id';

import { TaxSectionLabel } from '../components/TaxUi';
import { useTaxProfileView } from '../hooks/useTaxProfileView';
import { useTaxRemindersSetting } from '../hooks/useTaxReminders';
import { copyText, countryText } from '../lib/copy';
import type { TaxCopy } from '../lib/country';
import { formatTaxDate } from '../lib/format';
import { filingSummaryText } from '../lib/summary';

interface TaxChecklistScreenProps {
  profileId: string;
  onClose: () => void;
}

/**
 * Filing a return: its form and deadline, how to file step by step, what to
 * gather, the instalment dates still ahead, reminders, the filing summary to
 * copy into e-Filing (Pro), and marking it filed (the filing history).
 */
export function TaxChecklistScreen({ profileId, onClose }: TaxChecklistScreenProps) {
  const insets = useSafeAreaInsets();
  const themeColors = useThemeColors();
  const { requirePro } = useProGate();
  const { updateTaxProfile } = useApp();
  const view = useTaxProfileView(profileId);
  const [remindersOn, setRemindersOn] = useTaxRemindersSetting();
  const today = dayKeyFromDateLocal(new Date());

  if (!view) {
    return (
      <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
        <SettingsHeader
          className="px-5 pt-5 pb-3"
          title={I18n.t('tax_relief.filing.title')}
          onBack={onClose}
        />
      </View>
    );
  }
  const { filing, profile } = view;
  const filed = !!profile.filedAt;
  // Only the dates still ahead: a list of past instalments is noise.
  // The next few: where tax is paid monthly there are twelve.
  const upcoming = filing.schedule.filter((deadline) => deadline.date >= today).slice(0, 8);

  const copySummary = async () => {
    if (!requirePro('tax_summary')) return;
    await Clipboard.setStringAsync(filingSummaryText(view));
    void triggerHaptic('success');
    Alert.alert(I18n.t('tax_relief.filing.copied'));
  };

  const markFiled = (value: boolean) => {
    void triggerHaptic(value ? 'success' : 'selection');
    updateTaxProfile(profile.id, { filedAt: value ? nowIso() : null });
    if (value) {
      void trackEvent(AnalyticsEvents.TAX_RETURN_FILED, {
        country: profile.country,
        year: profile.year,
        form: filing.form,
      });
    }
  };

  const numbered = (items: readonly TaxCopy[]) =>
    items.map((item, index) => (
      <View
        key={item.key}
        className={`flex-row items-start gap-3 px-4 py-3 ${index > 0 ? 'border-t border-border/20' : ''}`}
      >
        <View className="h-6 w-6 items-center justify-center rounded-full bg-primary/10">
          <Text variant="caption" tone="primary" className="font-semibold">
            {index + 1}
          </Text>
        </View>
        <Text variant="body" className="flex-1">
          {copyText(item)}
        </Text>
      </View>
    ));

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
      <TabletContentContainer style={{ flex: 1 }}>
        <SettingsHeader
          className="px-5 pt-5 pb-3"
          title={I18n.t('tax_relief.filing.title')}
          infoTooltip={countryText(view.country, 'disclaimer')}
          onBack={onClose}
        />
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}
        >
          <View
            className={`gap-1 rounded-3xl border px-4 py-4 ${
              filed ? 'border-success/20 bg-success/10' : 'border-primary/15 bg-primary/10'
            }`}
          >
            <View className="flex-row items-center gap-2">
              {filed ? (
                <CircleCheck size={20} color={themeColors.success} />
              ) : (
                <FileText size={20} color={themeColors.primary} />
              )}
              <Text variant="heading" className="flex-1">
                {copyText(filing.formCopy)}
              </Text>
            </View>
            {filed && profile.filedAt ? (
              <Text variant="bodyStrong" tone="success" className="mt-1">
                {I18n.t('tax_relief.filing.filed_on', {
                  date: formatTaxDate(profile.filedAt),
                })}
              </Text>
            ) : (
              <>
                <Text variant="bodyStrong" className="mt-1">
                  {I18n.t('tax_relief.filing.due', {
                    date: formatTaxDate(filing.dueDate),
                  })}
                </Text>
                {filing.graceDate ? (
                  <Text variant="caption" tone="muted">
                    {I18n.t('tax_relief.filing.grace', {
                      date: formatTaxDate(filing.graceDate),
                    })}
                  </Text>
                ) : null}
              </>
            )}
          </View>

          <TaxSectionLabel title={I18n.t('tax_relief.filing.how_to_file')} />
          <View className="overflow-hidden rounded-3xl border border-border/30 bg-card">
            {numbered(filing.guide)}
            <Pressable
              onPress={() => {
                void triggerHaptic('selection');
                void Linking.openURL(filing.filingUrl).catch(() => undefined);
              }}
              accessibilityRole="link"
              className="flex-row items-center justify-center gap-2 border-t border-border/20 py-3 active:opacity-70"
            >
              <ExternalLink size={16} color={themeColors.primary} />
              <Text variant="bodyStrong" tone="primary">
                {I18n.t('tax_relief.filing.open_site', {
                  site: filing.filingUrl.replace(/^https?:\/\//, ''),
                })}
              </Text>
            </Pressable>
          </View>

          <TaxSectionLabel title={I18n.t('tax_relief.filing.gather')} />
          <View className="overflow-hidden rounded-3xl border border-border/30 bg-card">
            {filing.checklist.map((item, index) => (
              <View
                key={item.key}
                className={`flex-row items-start gap-3 px-4 py-3 ${index > 0 ? 'border-t border-border/20' : ''}`}
              >
                <FileText size={18} color={themeColors.textMuted} />
                <Text variant="body" className="flex-1">
                  {copyText(item)}
                </Text>
              </View>
            ))}
          </View>

          {upcoming.length > 0 ? (
            <>
              <TaxSectionLabel title={countryText(view.country, 'deadlinesSection')} />
              <View className="overflow-hidden rounded-3xl border border-border/30 bg-card">
                {upcoming.map((deadline, index) => (
                  <View
                    key={`${deadline.date}-${deadline.copy.key}`}
                    className={`flex-row items-center gap-3 px-4 py-3 ${index > 0 ? 'border-t border-border/20' : ''}`}
                  >
                    <CalendarClock size={18} color={themeColors.primary} />
                    <Text variant="body" className="flex-1">
                      {copyText(deadline.copy)}
                    </Text>
                    <Text variant="caption" tone="muted">
                      {formatTaxDate(deadline.date)}
                    </Text>
                  </View>
                ))}
              </View>
            </>
          ) : null}

          <View className="mt-6 rounded-3xl border border-border/30 bg-card px-4 py-1.5">
            <FormSwitchRow
              label={I18n.t('tax_relief.reminders.toggle')}
              info={I18n.t('tax_relief.reminders.toggle_info')}
              value={remindersOn}
              onValueChange={(on) => void setRemindersOn(on)}
            />
          </View>
        </ScrollView>
        <View
          className="gap-1 border-t border-border/20 bg-background px-5 pt-3"
          style={{ paddingBottom: Math.max(insets.bottom, 12) }}
        >
          <FatButton
            label={I18n.t('tax_relief.filing.copy_summary')}
            onPress={() => void copySummary()}
            leading={<Copy size={18} color={themeColors.background} />}
            haptic="selection"
          />
          <Pressable
            onPress={() => markFiled(!filed)}
            accessibilityRole="button"
            className="items-center py-2"
          >
            <Text variant="bodyStrong" tone="primary">
              {I18n.t(filed ? 'tax_relief.filing.mark_unfiled' : 'tax_relief.filing.mark_filed')}
            </Text>
          </Pressable>
        </View>
      </TabletContentContainer>
    </View>
  );
}
