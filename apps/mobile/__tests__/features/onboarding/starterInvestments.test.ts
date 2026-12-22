import {
  ACCOUNT_LOGO_COUNTRIES,
  getAccountLogoMeta,
  INVESTING_LOGO_IDS,
} from '~/constants/accountLogos';
import { PRO_LIMITS } from '~/constants/proLimits';
import { starterAccountSeeds } from '~/features/onboarding/lib/starterAccounts';
import {
  MAX_STARTER_INVESTMENTS,
  STARTER_INVESTMENT_LISTS,
  starterInvestmentsForCountry,
} from '~/features/onboarding/lib/starterInvestments';

describe('starter investment lists', () => {
  it('name only logos the app ships', () => {
    const missing = Object.entries(STARTER_INVESTMENT_LISTS).flatMap(([country, lists]) =>
      Object.values(lists)
        .flat()
        .map((entry) => (entry.includes('/') ? entry : `${country}/${entry}`))
        .filter((id) => getAccountLogoMeta(id) === null),
    );
    expect(missing).toEqual([]);
  });

  it('cover every country the logo picker offers, each brand once', () => {
    for (const { slug } of ACCOUNT_LOGO_COUNTRIES) {
      expect(Object.keys(STARTER_INVESTMENT_LISTS)).toContain(slug);
      const names = starterInvestmentsForCountry(slug).flatMap(({ logos }) =>
        logos.map(({ name }) => name),
      );
      expect(names.length).toBeGreaterThan(0);
      expect(new Set(names).size).toBe(names.length);
    }
  });

  it('offer every local place the investing logos have', () => {
    for (const id of INVESTING_LOGO_IDS) {
      const country = id.split('/')[0]!;
      // Not every international brand, and not the banks that also invest.
      if (country === 'global' || id === 'united-states/sofi') continue;
      const offered = starterInvestmentsForCountry(country).flatMap(({ logos }) =>
        logos.map((logo) => logo.id),
      );
      expect(offered).toContain(id);
    }
  });

  it('fall back to the international brands', () => {
    expect(starterInvestmentsForCountry('nowhere')).toEqual(starterInvestmentsForCountry('global'));
  });
});

describe('investment seeds', () => {
  it('makes investment accounts in their own group, as many as the free plan has', () => {
    const picks = ['Moomoo', 'moomoo ', 'Versa', 'My broker', 'One too many'].map((name) => ({
      kind: 'investment' as const,
      logoId: null,
      name,
    }));
    const seeds = starterAccountSeeds(
      picks,
      { cash: 'Cash', card: (brand) => `${brand} Card` },
      MAX_STARTER_INVESTMENTS,
    );
    expect(PRO_LIMITS.FREE_MAX_INVESTMENT_ACCOUNTS).toBe(3);
    expect(seeds).toEqual(
      ['Moomoo', 'Versa', 'My broker'].map((name) => ({
        name,
        type: 'investment',
        accountGroup: 'Investments',
        logoId: null,
      })),
    );
  });
});
