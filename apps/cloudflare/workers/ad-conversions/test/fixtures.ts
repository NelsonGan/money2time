// RevenueCat webhook bodies shaped like the ones its docs and dashboard show
// (https://www.revenuecat.com/docs/integrations/webhooks/sample-events).

export const IOS_APP_ID = '7715053784212258837';
export const ANDROID_APP_ID = '7715054297922256916';

export const env = {
  REVENUECAT_WEBHOOK_AUTH: 'Bearer webhook-secret',
  TIKTOK_ACCESS_TOKEN: 'tiktok-token',
  TIKTOK_IOS_APP_ID: IOS_APP_ID,
  TIKTOK_ANDROID_APP_ID: ANDROID_APP_ID,
  TIKTOK_TEST_EVENT_CODE: '',
};

export function webhook(event: Record<string, unknown> = {}) {
  return {
    api_version: '1.0',
    event: {
      id: 'CD489E0E-5D52-4B3D-A6D8-4C8E1A4C5E3F',
      type: 'RENEWAL',
      is_trial_conversion: true,
      app_id: 'app1234',
      app_user_id: 'm2t_3f6c1a2b-9d8e-4f00-8a1b-2c3d4e5f6a7b',
      original_app_user_id: 'm2t_3f6c1a2b-9d8e-4f00-8a1b-2c3d4e5f6a7b',
      aliases: ['m2t_3f6c1a2b-9d8e-4f00-8a1b-2c3d4e5f6a7b'],
      environment: 'PRODUCTION',
      store: 'APP_STORE',
      period_type: 'NORMAL',
      product_id: 'money2time_pro_yearly',
      transaction_id: '2000000999999999',
      country_code: 'MY',
      currency: 'MYR',
      price: 21.17,
      price_in_purchased_currency: 99.9,
      is_family_share: false,
      purchased_at_ms: 1_764_729_600_000,
      event_timestamp_ms: 1_764_729_605_000,
      subscriber_attributes: {
        tiktok_app_id: { value: IOS_APP_ID, updated_at_ms: 1_764_700_000_000 },
        $ip: { value: '203.0.113.7', updated_at_ms: 1_764_700_000_000 },
        $idfv: { value: '0F1E2D3C-4B5A-6978-8796-A5B4C3D2E1F0', updated_at_ms: 1 },
        $email: { value: 'someone@example.com', updated_at_ms: 1 },
      },
      ...event,
    },
  };
}
