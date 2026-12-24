/**
 * The upgrade page's questions, each with `pro.faq.items.<key>.q` and `.a` in
 * the locales.
 */
export const PAYWALL_FAQ_KEYS = [
  'restore',
  'other_phone',
  'lifetime_once',
  'lifetime_switch',
] as const;

export type PaywallFaqKey = (typeof PAYWALL_FAQ_KEYS)[number];

/** For a page that does not sell Lifetime. */
export const PAYWALL_FAQ_KEYS_WITHOUT_LIFETIME: readonly PaywallFaqKey[] = [
  'restore',
  'other_phone',
];

/** For a subscriber's Lifetime offer: they have Pro, so nothing to get back. */
export const LIFETIME_UPGRADE_FAQ_KEYS: readonly PaywallFaqKey[] = [
  'lifetime_switch',
  'lifetime_once',
  'other_phone',
];

/** The tutorial with the steps, for the questions that have one. */
export function paywallFaqTutorials(os: string): Partial<Record<PaywallFaqKey, string>> {
  return {
    restore: os === 'ios' ? 'restore-pro-on-iphone' : 'restore-pro-on-android',
    other_phone: 'pro-on-iphone-and-android',
  };
}
