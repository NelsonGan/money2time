import { readdirSync } from 'node:fs';
import path from 'node:path';

import {
  LIFETIME_UPGRADE_FAQ_KEYS,
  PAYWALL_FAQ_KEYS,
  PAYWALL_FAQ_KEYS_WITHOUT_LIFETIME,
  paywallFaqTutorials,
} from '~/features/settings/lib/paywallFaq';
import { getTutorial } from '~/features/tutorials/content/tutorials';
import en from '~/lib/i18n/locales/en';

describe('paywall FAQ', () => {
  it('has a question and an answer for every item, and nothing extra', () => {
    const items = (en as unknown as { pro: { faq: { items: object } } }).pro.faq.items;
    expect(Object.keys(items)).toEqual([...PAYWALL_FAQ_KEYS]);
  });

  it('leaves Lifetime out where it is not sold, and restoring out for a subscriber', () => {
    expect(PAYWALL_FAQ_KEYS_WITHOUT_LIFETIME.some((key) => key.startsWith('lifetime'))).toBe(false);
    expect(LIFETIME_UPGRADE_FAQ_KEYS).not.toContain('restore');
  });

  it('never names Google Play, in any language', () => {
    const files = readdirSync(path.join(__dirname, '../../lib/i18n/locales'));
    const named = files.filter((file) => {
      const locale = jest.requireActual<{ default: { pro: { faq: object } } }>(
        `../../lib/i18n/locales/${file}`,
      ).default;
      return /google.?play|play store/i.test(JSON.stringify(locale.pro.faq));
    });
    expect(files.length).toBeGreaterThan(20);
    expect(named).toEqual([]);
  });

  it.each(['ios', 'android'])('links to tutorials that exist on %s', (os) => {
    for (const id of Object.values(paywallFaqTutorials(os))) expect(getTutorial(id)).toBeDefined();
  });

  it('sends each platform to its own restore steps', () => {
    expect(paywallFaqTutorials('ios').restore).toBe('restore-pro-on-iphone');
    expect(paywallFaqTutorials('android').restore).toBe('restore-pro-on-android');
  });
});
