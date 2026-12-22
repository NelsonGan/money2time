import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { ACCOUNT_LOGOS } from '~/constants/accountLogos';
import {
  cardDesignAnalytics,
  getCardDesignTemplate,
  resolveCardDesignAppearance,
} from '~/constants/cardDesigns';
import { CARD_MOTIFS } from '~/constants/cardDesigns.generated';
import { cardsForLogo, initialCardFilter } from '~/constants/issuerCards';
import { ISSUER_STYLES } from '~/constants/issuerStyles.generated';

describe('bank and wallet artwork', () => {
  it('covers the exact set of bundled logos with four distinct designs each', () => {
    expect(Object.keys(ISSUER_STYLES).sort()).toEqual(ACCOUNT_LOGOS.map(({ id }) => id).sort());
    const ids = new Set<string>();
    const sets = new Set<string>();
    for (const logo of ACCOUNT_LOGOS) {
      const cards = cardsForLogo(logo.id);
      expect(new Set(cards.map((card) => card.motif)).size).toBe(4);
      sets.add(
        cards
          .map(({ motif, colors }) => [motif, ...colors].join(':'))
          .sort()
          .join('|'),
      );
      for (const card of cards) {
        expect(card.logoId).toBe(logo.id);
        expect(card.id).toMatch(/^issuer\/[a-z0-9-]+$/);
        expect(card.id.length).toBeLessThanOrEqual(200);
        expect(getCardDesignTemplate(card.id)).toBe(card);
        expect(CARD_MOTIFS[card.motif]).toBeDefined();
        expect(card.scrim).toBeGreaterThanOrEqual(0.2);
        expect(card.scrim).toBeLessThanOrEqual(0.8);
        ids.add(card.id);
      }
    }
    expect(sets.size).toBe(ACCOUNT_LOGOS.length);
    expect(ids.size).toBe(ACCOUNT_LOGOS.length * 4);
    for (const motif of Object.keys(CARD_MOTIFS)) {
      expect(existsSync(resolve(__dirname, '../../assets/card-motifs', motif + '.webp'))).toBe(
        true,
      );
    }
  });

  it('resolves every saved id from the append-only motif list', () => {
    const list = readFileSync(resolve(__dirname, '../../scripts/issuer-card-motifs.txt'), 'utf8');
    const lines = list.trim().split(/\r?\n/);
    expect(lines).toHaveLength(ACCOUNT_LOGOS.length);
    for (const line of lines) {
      const [logo, ...motifs] = line.split(' ');
      const ids = motifs.map((motif) => `issuer/${logo.replace('/', '-')}-${motif}`);
      expect(cardsForLogo(logo).map((card) => card.id)).toEqual(ids);
    }
  });

  it('keeps the bank and artwork out of the apply event', () => {
    const anonymous = { designKind: 'template', genre: 'issuer', design: 'issuer' };
    for (const logo of ACCOUNT_LOGOS) {
      for (const card of cardsForLogo(logo.id))
        expect(cardDesignAnalytics(card.id)).toEqual(anonymous);
    }
    expect(cardDesignAnalytics('marble/black').design).toBe('marble/black');
    expect(cardDesignAnalytics(null).designKind).toBe('plain');
    expect(cardDesignAnalytics('custom:card-designs/my.jpg').design).toBe('none');
  });

  it('opens on suggestions for the current logo regardless of the saved design', () => {
    for (const { id } of ACCOUNT_LOGOS) {
      expect(initialCardFilter(null, id)).toBe('suggested');
    }
    const saved = 'issuer/malaysia-maybank-tiger';
    expect(initialCardFilter(saved, 'malaysia/maybank')).toBe('suggested');
    expect(initialCardFilter(saved, 'singapore/grabpay')).toBe('suggested');
    expect(initialCardFilter('marble/black', 'malaysia/maybank')).toBe('suggested');
    expect(initialCardFilter('custom:card-designs/photo.jpg', 'global/wise')).toBe('suggested');
  });

  it('falls back to All or the saved bank design when the logo has no suggestions', () => {
    expect(initialCardFilter('issuer/malaysia-maybank-tiger', null)).toBe('issuer');
    expect(initialCardFilter('marble/black', null)).toBe('all');
    expect(initialCardFilter(null, 'custom:account-logos/photo.png')).toBe('all');
    expect(initialCardFilter(null, 'unknown/maybank')).toBe('all');
  });

  it('restores a saved design without needing the original account logo or an uploaded file', () => {
    expect(resolveCardDesignAppearance('issuer/malaysia-maybank-tiger', () => null)).toMatchObject({
      source: CARD_MOTIFS.tiger,
      colors: ['#ffe88a', '#f3a400'],
      textTone: 'dark',
    });
    expect(cardsForLogo('malaysia/touch-n-go-ewallet')[0].motif).toBe('beams');
    expect(cardsForLogo('singapore/grabpay')[0].id).not.toBe(
      cardsForLogo('malaysia/grabpay')[0].id,
    );
  });

  it('offers no matches for absent, uploaded or unknown logos', () => {
    for (const id of [
      null,
      '',
      'custom:account-logos/photo.png',
      'unknown/maybank',
      'constructor',
    ]) {
      expect(cardsForLogo(id)).toEqual([]);
    }
    expect(getCardDesignTemplate('issuer/unknown-maybank-tiger')).toBeNull();
  });
});
