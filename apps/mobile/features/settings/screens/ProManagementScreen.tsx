import { AlertTriangle, ArrowUpCircle, Crown, ExternalLink } from 'lucide-react-native';
import React, { useEffect, useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Mascot } from '~/components/feedback/Mascot';
import {
  SETTINGS_HORIZONTAL_PADDING,
  SettingsHeader,
  SettingsPageLayout,
  Text,
} from '~/components/ui';
import { spacing } from '~/constants/designSystem';
import { useApp } from '~/context/AppContext';
import { usePro } from '~/context/ProContext';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { reportError } from '~/services/errorReporting';
import {
  hasRedundantSubscription,
  isRevenueCatCustomerStateSubscriber,
} from '~/services/revenueCat';
import { FONT } from '~/utils/fonts';
import { openStoreSubscriptions } from '~/utils/subscriptionSettings';

import { LifetimeSaleRow } from '../components/LifetimeSaleRow';
import { useLifetimeSale } from '../hooks/useLifetimeSale';
import { loadLifetimeSaleOffer } from '../lifetimeSale';

interface ProManagementScreenProps {
  onBack: () => void;
  onOpenPaywall: () => void;
  onOpenLifetimeSale: () => void;
}

function formatDate(isoDate: string, locale: string): string {
  const date = new Date(isoDate);
  return date.toLocaleDateString(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function getPlanLabel(productIdentifier: string | null): string {
  if (!productIdentifier) return '—';
  const id = productIdentifier.toLowerCase();
  if (id.includes('lifetime')) return I18n.t('pro.plan_lifetime');
  if (id.includes('annual') || id.includes('year')) return I18n.t('pro.plan_annual');
  if (id.includes('month')) return I18n.t('pro.plan_monthly');
  return productIdentifier;
}

export function ProManagementScreen({
  onBack,
  onOpenPaywall,
  onOpenLifetimeSale,
}: ProManagementScreenProps) {
  const { isPro, customerState } = usePro();
  const { settings } = useApp();
  const appUserId = settings.appUserId ?? null;
  const firstAppOpen = settings.firstAppOpen ?? null;
  const sale = useLifetimeSale();
  const { activeSale } = sale;
  useEffect(() => {
    if (!sale.eligible) return;
    if (sale.availability === 'unknown' || sale.availability === 'failed') {
      void loadLifetimeSaleOffer(appUserId, firstAppOpen).catch(reportError);
    }
  }, [appUserId, firstAppOpen, sale.availability, sale.eligible]);
  const themeColors = useThemeColors();
  const activeLocale = I18n.locale ?? I18n.defaultLocale ?? 'en';

  const isLifetime = useMemo(() => {
    if (!customerState?.activeProductIdentifier) return false;
    return customerState.expirationDate === null;
  }, [customerState]);

  const isSubscriber = useMemo(
    () => isRevenueCatCustomerStateSubscriber(customerState),
    [customerState],
  );

  // Lifetime owner who still has a subscription billing in the background —
  // they're paying for access they already own. Nudge them to cancel.
  const showRedundantSubWarning = useMemo(
    () => hasRedundantSubscription(customerState),
    [customerState],
  );

  if (!isPro) {
    return (
      <SettingsPageLayout>
        <View style={styles.headerWrap}>
          <SettingsHeader
            className="px-0 pt-5 pb-3"
            onBack={onBack}
            title={I18n.t('pro.manage_subscription')}
          />
        </View>
        <View style={styles.centeredContainer}>
          <Mascot size={120} name="celebrating" animate />
          <Text
            variant="subheading"
            className="mt-4 text-center"
            style={{ fontFamily: FONT.extrabold, fontWeight: '800' }}
          >
            {I18n.t('pro.upgrade')}
          </Text>
          <Text variant="friendly" tone="muted" className="mt-1 text-center text-sm">
            {I18n.t('pro.upgrade_subtitle')}
          </Text>
          <Pressable
            onPress={onOpenPaywall}
            className="mt-6 rounded-xl px-6 py-3"
            style={{ backgroundColor: themeColors.primary }}
          >
            <Text
              className="font-bold"
              style={{ color: '#fff', fontFamily: FONT.extrabold, fontWeight: '800' }}
            >
              {I18n.t('pro.upgrade')}
            </Text>
          </Pressable>
        </View>
      </SettingsPageLayout>
    );
  }

  return (
    <SettingsPageLayout>
      <View style={styles.headerWrap}>
        <SettingsHeader
          className="px-0 pt-5 pb-3"
          onBack={onBack}
          title={I18n.t('pro.manage_subscription')}
        />
      </View>

      <View style={styles.content}>
        <View className="items-center py-6">
          <View className="relative items-center justify-center">
            <Mascot size={110} name="thumbs-up" animate />
            <View
              className="absolute -top-1 -right-1 rounded-full items-center justify-center"
              style={{
                width: 32,
                height: 32,
                backgroundColor: themeColors.primary,
              }}
            >
              <Crown size={18} color="#fff" fill="#fff" />
            </View>
          </View>
          <View className="flex-row items-center gap-1.5 mt-3">
            <Text variant="subheading" className="text-lg">
              Money2Time
            </Text>
            <View
              className="rounded-md px-1.5 py-0.5"
              style={{ backgroundColor: themeColors.primary }}
            >
              <Text className="text-[10px] font-extrabold tracking-wide" style={{ color: '#fff' }}>
                PRO
              </Text>
            </View>
          </View>
          <Text variant="friendly" tone="muted" className="mt-1 text-sm">
            {I18n.t('pro.active_subtitle')}
          </Text>
        </View>

        <View
          className="rounded-2xl border border-border/40 bg-surface overflow-hidden"
          style={styles.detailCard}
        >
          <View style={styles.detailRow}>
            <Text variant="friendly" tone="muted" className="text-sm">
              {I18n.t('pro.plan_label')}
            </Text>
            <Text variant="subheading" className="text-sm">
              {getPlanLabel(customerState?.activeProductIdentifier ?? null)}
            </Text>
          </View>

          {customerState?.activatedAt ? (
            <View
              style={[
                styles.detailRow,
                styles.detailRowBorder,
                { borderColor: themeColors.border },
              ]}
            >
              <Text variant="friendly" tone="muted" className="text-sm">
                {I18n.t('pro.member_since')}
              </Text>
              <Text className="text-sm">{formatDate(customerState.activatedAt, activeLocale)}</Text>
            </View>
          ) : null}

          {!isLifetime && customerState?.expirationDate ? (
            <View
              style={[
                styles.detailRow,
                styles.detailRowBorder,
                { borderColor: themeColors.border },
              ]}
            >
              <Text variant="friendly" tone="muted" className="text-sm">
                {I18n.t('pro.expires_on')}
              </Text>
              <Text className="text-sm">
                {formatDate(customerState.expirationDate, activeLocale)}
              </Text>
            </View>
          ) : null}
        </View>

        {isLifetime ? (
          showRedundantSubWarning ? (
            <View className="mt-6 gap-3">
              <View
                className="flex-row gap-2.5 rounded-2xl border p-4"
                style={{
                  borderColor: themeColors.coral,
                  backgroundColor: `${themeColors.coral}1A`,
                }}
              >
                <AlertTriangle size={18} color={themeColors.coral} style={{ marginTop: 1 }} />
                <View className="flex-1">
                  <Text
                    className="text-sm"
                    style={{ fontFamily: FONT.extrabold, fontWeight: '800' }}
                  >
                    {I18n.t('pro.lifetime_sub_warning_title')}
                  </Text>
                  <Text variant="friendly" tone="muted" className="mt-1 text-sm">
                    {I18n.t('pro.lifetime_sub_warning_body')}
                  </Text>
                </View>
              </View>
              <Pressable
                onPress={() => {
                  void trackEvent(AnalyticsEvents.PRO_REDUNDANT_SUB_CANCEL_TAPPED);
                  openStoreSubscriptions();
                }}
                className="flex-row items-center justify-center gap-2 rounded-xl px-4 py-3.5"
                style={{ backgroundColor: themeColors.primary }}
              >
                <ExternalLink size={16} color="#fff" />
                <Text
                  className="text-sm font-bold"
                  style={{ color: '#fff', fontFamily: FONT.extrabold, fontWeight: '800' }}
                >
                  {I18n.t('pro.cancel_subscription')}
                </Text>
              </Pressable>
            </View>
          ) : (
            <View className="mt-4 px-2">
              <Text variant="friendly" tone="muted" className="text-center text-sm">
                {I18n.t('pro.lifetime_access')}
              </Text>
            </View>
          )
        ) : (
          <View className="mt-6 gap-3">
            {activeSale ? (
              <LifetimeSaleRow sale={activeSale} onPress={onOpenLifetimeSale} />
            ) : isSubscriber ? (
              <Pressable
                onPress={onOpenPaywall}
                className="flex-row items-center justify-center gap-2 rounded-xl px-4 py-3.5"
                style={{ backgroundColor: themeColors.primary }}
              >
                <ArrowUpCircle size={16} color="#fff" />
                <Text
                  className="text-sm font-bold"
                  style={{ color: '#fff', fontFamily: FONT.extrabold, fontWeight: '800' }}
                >
                  {I18n.t('pro.switch_to_lifetime')}
                </Text>
              </Pressable>
            ) : null}
            <Pressable
              onPress={openStoreSubscriptions}
              className="flex-row items-center justify-center gap-2 rounded-xl border border-border/40 bg-surface px-4 py-3.5"
            >
              <ExternalLink size={16} color={themeColors.text} />
              <Text className="text-sm font-semibold">{I18n.t('pro.cancel_subscription')}</Text>
            </Pressable>
            <Text variant="friendly" tone="muted" className="text-center text-xs px-4">
              {I18n.t('pro.cancel_subscription_note')}
            </Text>
          </View>
        )}
      </View>
    </SettingsPageLayout>
  );
}

const styles = StyleSheet.create({
  headerWrap: {
    paddingHorizontal: SETTINGS_HORIZONTAL_PADDING,
  },
  content: {
    paddingHorizontal: spacing.screenHorizontal,
    paddingBottom: spacing.xl,
  },
  centeredContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingTop: 80,
  },
  detailCard: {
    marginTop: spacing.sm,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  detailRowBorder: {
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
