import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { X } from 'lucide-react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, AppState, Linking, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LoadingDots } from '~/components/feedback/LoadingDots';
import { TabletContentContainer } from '~/components/layout/TabletContentContainer';
import { Text } from '~/components/ui';
import { getThemePalette } from '~/constants/designSystem';
import { useApp } from '~/context/AppContext';
import { usePro } from '~/context/ProContext';
import { useResolvedTheme, useThemeColor } from '~/context/ThemeContext';
import { requestCloudSyncPrompt } from '~/features/cloudSync/lib/promptRequest';
import { useDeviceLayout } from '~/hooks/useDeviceLayout';
import { I18n } from '~/lib/i18n';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { reportError } from '~/services/errorReporting';
import {
  hasRedundantSubscription,
  isRevenueCatCustomerStateActive,
  isRevenueCatCustomerStateLifetime,
  isRevenueCatCustomerStateSubscriber,
} from '~/services/revenueCat';
import { recordProPurchase } from '~/services/reviewPrompt';
import { cn } from '~/utils';
import { darkenColor } from '~/utils/color';
import { FONT } from '~/utils/fonts';
import { formatMonthDayLong } from '~/utils/formatters';

import { SaleReceipt } from '../components/SaleReceipt';
import { usePaywallBack } from '../hooks/usePaywallBack';
import {
  isLifetimeSaleOpen,
  lifetimeSaleClosesAt,
  lifetimeSaleLastDay,
  type LifetimeSaleOffer,
  parseLifetimeSaleMetadata,
} from '../lib/lifetimeSale';
import { buildPurchaseAnalytics } from '../lib/paywallAnalytics';
import {
  getLifetimeSaleOffer,
  loadLifetimeSaleResult,
  markLifetimeSaleShown,
} from '../lifetimeSale';
import { isLifetimeUpgradePending } from '../lifetimeUpgrade';
import { markPaywallShown } from '../paywallReprompt';

const PRIVACY_POLICY_URL = 'https://www.money2time.com/privacy';
const VARIANT = 'lifetime_sale';

/**
 * The Lifetime sale: a receipt that prints the sale price off the regular one,
 * and the day it ends. When the store cannot sell it, `onUnavailable` opens the
 * ordinary paywall instead.
 */
export function LifetimeSaleScreen({
  source,
  onClose: closeScreen,
  onOtherPlans,
  onUnavailable,
  onHardwareBack,
}: {
  source: string;
  onClose: () => void;
  /** The monthly and annual plans, on the ordinary paywall. */
  onOtherPlans: () => void;
  onUnavailable: () => void;
  /** Android's Back, where no route handles it. */
  onHardwareBack?: () => void;
}) {
  const { settings } = useApp();
  const appUserId = settings.appUserId ?? null;
  const firstAppOpen = settings.firstAppOpen ?? null;
  const { isPro, isStatusKnown, customerState, purchasePackage, restorePurchases } = usePro();
  const isSubscriber = isRevenueCatCustomerStateSubscriber(customerState);
  const [openedAsPro] = useState(isPro);
  // Someone who came with a subscription can still move to Lifetime.
  const nothingToSell = isPro && !(openedAsPro && isSubscriber);
  // The same in light and dark: white text and paper need the deeper accent.
  const accent = getThemePalette(useThemeColor(), 'light').primary;
  // The iPhone Duo's clock sits in a strip beside the screen, on the app's own
  // background; everywhere else it is on the sale's colour.
  const { navPlacement, wideTabs } = useDeviceLayout();
  const clockBesideScreen = navPlacement === 'side' && !wideTabs;
  const isDark = useResolvedTheme() === 'dark';
  const insets = useSafeAreaInsets();
  const [offer, setOffer] = useState<LifetimeSaleOffer | null>(() =>
    getLifetimeSaleOffer(appUserId, firstAppOpen),
  );
  // Purchase stays disabled until a fresh store read confirms the displayed offer.
  const [verified, setVerified] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);
  const sale = offer?.sale ?? null;
  const [busy, setBusy] = useState<'purchase' | 'restore' | null>(null);
  // Set before React re-renders, so a double tap cannot start two purchases.
  const busyRef = useRef(false);
  usePaywallBack(onHardwareBack, busyRef);
  const onUnavailableRef = useRef(onUnavailable);
  onUnavailableRef.current = onUnavailable;
  // A purchase both closes the screen and makes the member Pro, which closes it
  // too: a second close would also close the screen below.
  const closedRef = useRef(false);
  const onClose = useCallback(() => {
    if (closedRef.current) return;
    closedRef.current = true;
    closeScreen();
  }, [closeScreen]);

  // Pro arrived some other way (a pending payment, another phone, the account).
  // A purchase or restore under way closes it itself.
  useEffect(() => {
    if (nothingToSell && busy === null) onClose();
  }, [busy, nothingToSell, onClose]);

  useEffect(() => {
    void trackEvent(AnalyticsEvents.PRO_PAYWALL_VIEWED, { source, variant: VARIANT });
    // It counts as a paywall, so the periodic one waits its three days.
    void markPaywallShown();
  }, [source]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') setRefreshTick((n) => n + 1);
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    let cancelled = false;
    setVerified(false);
    setLoadFailed(false);
    void loadLifetimeSaleResult(appUserId, firstAppOpen)
      .catch((error: unknown) => {
        reportError(error, { scope: 'lifetime_sale' });
        return { status: 'failed' as const };
      })
      .then((result) => {
        if (cancelled || result.status === 'superseded') return;
        if (result.status === 'available' && isLifetimeSaleOpen(result.offer.sale, new Date())) {
          setOffer(result.offer);
          setVerified(true);
          setLoadFailed(false);
          // However it was opened, it need not open itself later.
          void markLifetimeSaleShown(result.offer.sale);
          return;
        }
        if (result.status === 'failed') {
          setVerified(false);
          setLoadFailed(true);
          return;
        }
        void trackEvent(AnalyticsEvents.PRO_PLANS_UNAVAILABLE, { source, variant: VARIANT });
        onUnavailableRef.current();
      });
    return () => {
      cancelled = true;
    };
  }, [appUserId, firstAppOpen, refreshTick, source]);

  // Left open past the last day: the receipt's price is gone. A purchase or
  // restore under way finishes first, and this looks again once it has.
  useEffect(() => {
    if (!offer || busy !== null) return undefined;
    const leaveIfOver = () => {
      if (busyRef.current || closedRef.current) return;
      if (isLifetimeSaleOpen(offer.sale, new Date())) return;
      closedRef.current = true;
      onUnavailableRef.current();
    };
    leaveIfOver();
    const timer = setTimeout(leaveIfOver, lifetimeSaleClosesAt(offer.sale).getTime() - Date.now());
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') leaveIfOver();
    });
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, [busy, offer]);

  const run = useCallback(async (kind: 'purchase' | 'restore', action: () => Promise<void>) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(kind);
    try {
      await action();
    } finally {
      busyRef.current = false;
      setBusy(null);
    }
  }, []);

  const buy = useCallback(() => {
    if (!offer || !verified || nothingToSell || !isStatusKnown) return;
    // Left open past the last day.
    if (!isLifetimeSaleOpen(offer.sale, new Date())) {
      onUnavailableRef.current();
      return;
    }
    void run('purchase', async () => {
      const analytics = buildPurchaseAnalytics({
        source,
        pkg: offer.salePackage,
        plan: 'lifetime',
        customerState,
      });
      void trackEvent(AnalyticsEvents.PRO_PURCHASE_STARTED, analytics);
      const result = await purchasePackage(offer.salePackage.identifier, offer.offeringIdentifier, {
        productIdentifier: offer.salePackage.productIdentifier,
        price: offer.salePackage.price,
        currencyCode: offer.salePackage.currencyCode,
        validateOffering: ({ identifier, metadata }) => {
          const liveSale = parseLifetimeSaleMetadata(identifier, metadata);
          return (
            liveSale !== null &&
            liveSale.id === offer.sale.id &&
            isLifetimeSaleOpen(liveSale, new Date())
          );
        },
      });
      if (result.status === 'not_found') {
        void trackEvent(AnalyticsEvents.PRO_PURCHASE_FAILED, {
          ...analytics,
          reason: result.status,
          error_code: result.errorCode ?? null,
        });
        // The store's live product, price or metadata changed: revalidate immediately.
        setRefreshTick((n) => n + 1);
        return;
      }
      if (result.reason === 'restored_owned_product') {
        void trackEvent(AnalyticsEvents.PRO_RESTORE_COMPLETED, { source, found: true });
        onClose();
        // Else `noteLifetimeUpgrade` says more.
        if (!hasRedundantSubscription(result.customerState)) {
          Alert.alert(I18n.t('pro.restore_success'));
        }
      } else if (result.status === 'success') {
        void trackEvent(AnalyticsEvents.PRO_PURCHASE_COMPLETED, {
          ...analytics,
          period_type: result.customerState?.periodType ?? null,
        });
        recordProPurchase();
        requestCloudSyncPrompt();
        onClose();
      } else if (result.status === 'pending') {
        void trackEvent(AnalyticsEvents.PRO_PURCHASE_PENDING, analytics);
        Alert.alert(
          I18n.t('pro.purchase_pending_title'),
          result.reason === 'payment_pending'
            ? I18n.t('pro.payment_pending_message')
            : (result.message ?? I18n.t('pro.purchase_pending_message')),
        );
      } else if (result.status === 'cancelled') {
        void trackEvent(AnalyticsEvents.PRO_PURCHASE_CANCELLED, analytics);
      } else {
        void trackEvent(AnalyticsEvents.PRO_PURCHASE_FAILED, {
          ...analytics,
          reason: result.status,
          error_code: result.errorCode ?? null,
        });
        Alert.alert(
          I18n.t('pro.purchase_failed'),
          result.reason === 'owned_product_not_restored'
            ? I18n.t('pro.already_owned_not_restored')
            : (result.message ?? I18n.t('errors.generic_operation_failed')),
        );
      }
    });
  }, [
    customerState,
    isStatusKnown,
    nothingToSell,
    offer,
    onClose,
    purchasePackage,
    run,
    source,
    verified,
  ]);

  const restore = useCallback(() => {
    void run('restore', async () => {
      void trackEvent(AnalyticsEvents.PRO_RESTORE_STARTED, { source });
      const result = await restorePurchases();
      if (result.status !== 'success') {
        void trackEvent(AnalyticsEvents.PRO_RESTORE_FAILED, {
          source,
          reason: result.status,
          error_code: result.errorCode ?? null,
        });
        Alert.alert(
          I18n.t('pro.restore_failed'),
          result.message ?? I18n.t('errors.generic_operation_failed'),
        );
        return;
      }
      const found = isRevenueCatCustomerStateActive(result.customerState);
      void trackEvent(AnalyticsEvents.PRO_RESTORE_COMPLETED, { source, found });
      if (await isLifetimeUpgradePending(appUserId, result.customerState)) {
        Alert.alert(I18n.t('pro.purchase_pending_title'), I18n.t('pro.purchase_pending_message'));
        return;
      }
      // Their own subscription coming back leaves Lifetime still to buy.
      if (found && (!isSubscriber || isRevenueCatCustomerStateLifetime(result.customerState))) {
        onClose();
      }
      if (!hasRedundantSubscription(result.customerState)) {
        Alert.alert(I18n.t(found ? 'pro.restore_success' : 'pro.restore_none'));
      }
    });
  }, [appUserId, isSubscriber, onClose, restorePurchases, run, source]);

  // Until Pro status and the live store offer are confirmed, block purchase.
  const canBuy = !!offer && verified && isStatusKnown && !nothingToSell && busy === null;
  const ground = [darkenColor(accent, 0.06), darkenColor(accent, 0.42)] as const;

  return (
    <LinearGradient colors={ground} style={{ flex: 1, paddingTop: insets.top }}>
      <StatusBar style={clockBesideScreen && !isDark ? 'dark' : 'light'} />
      <View className="flex-row justify-end px-5 pt-3">
        <Pressable
          onPress={onClose}
          disabled={busy !== null}
          accessibilityRole="button"
          accessibilityLabel={I18n.t('common.close')}
          accessibilityState={{ disabled: busy !== null }}
          hitSlop={12}
          className="h-9 w-9 items-center justify-center rounded-full bg-white/20 active:opacity-70"
        >
          <X size={18} color="#fff" />
        </Pressable>
      </View>

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerClassName="grow justify-center px-5 pb-4 pt-6"
      >
        <TabletContentContainer>
          <SaleReceipt offer={offer} accent={accent} />
        </TabletContentContainer>
      </ScrollView>

      <View className="px-5 pt-2" style={{ paddingBottom: Math.max(insets.bottom, 12) }}>
        <TabletContentContainer>
          <Text
            className="mb-3 text-center text-[15px] leading-6 text-white"
            style={{ fontFamily: FONT.bold, fontWeight: '700' }}
          >
            {sale
              ? I18n.t('pro.lifetime_sale_ends', {
                  date: formatMonthDayLong(lifetimeSaleLastDay(sale)),
                })
              : null}
          </Text>
          <Pressable
            onPress={loadFailed ? () => setRefreshTick((n) => n + 1) : buy}
            disabled={loadFailed ? busy !== null : !canBuy}
            accessibilityRole="button"
            accessibilityState={{
              disabled: loadFailed ? busy !== null : !canBuy,
              busy: busy === 'purchase',
            }}
            className="min-h-[54px] items-center justify-center rounded-full bg-white px-6 py-3 active:opacity-90"
            style={{ opacity: loadFailed || canBuy ? 1 : 0.6 }}
          >
            {busy === 'purchase' ? (
              <LoadingDots size="small" color={ground[1]} />
            ) : (
              <Text
                className="text-center text-lg leading-7"
                style={{ color: ground[1], fontFamily: FONT.extrabold, fontWeight: '800' }}
              >
                {I18n.t(loadFailed ? 'common.retry' : 'pro.lifetime_sale_cta')}
              </Text>
            )}
          </Pressable>
          {isSubscriber ? null : (
            <Pressable
              onPress={onOtherPlans}
              disabled={busy !== null}
              accessibilityRole="button"
              className="mt-1 min-h-[44px] items-center justify-center active:opacity-70"
            >
              <Text
                className="text-center text-[15px] leading-6 text-white"
                style={{ fontFamily: FONT.bold, fontWeight: '700' }}
              >
                {I18n.t('pro.lifetime_sale_other_plans')}
              </Text>
            </Pressable>
          )}
          <View
            className={cn(
              'flex-row flex-wrap items-center justify-center gap-x-6 gap-y-1',
              isSubscriber ? 'mt-5' : 'mt-1',
            )}
          >
            <Pressable
              onPress={restore}
              disabled={busy !== null}
              accessibilityRole="button"
              hitSlop={10}
            >
              <Text className="text-[13px] leading-5 text-white/85">
                {I18n.t(busy === 'restore' ? 'pro.restoring' : 'pro.restore')}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => void Linking.openURL(PRIVACY_POLICY_URL).catch(() => undefined)}
              accessibilityRole="link"
              hitSlop={10}
            >
              <Text className="text-[13px] leading-5 text-white/85">
                {I18n.t('pro.privacy_policy')}
              </Text>
            </Pressable>
          </View>
        </TabletContentContainer>
      </View>
    </LinearGradient>
  );
}
