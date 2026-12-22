// Pure TypeScript so the dashboard can use the same ids, colours and matches.
import { ISSUER_STYLES } from './issuerStyles.generated';

export interface IssuerCard {
  id: string;
  genre: 'issuer';
  logoId: string;
  motif: string;
  colors: [string, string];
  textTone: 'light' | 'dark';
  scrim: number;
  number: number;
}

const byLogo = new Map<string, IssuerCard[]>();
const byId = new Map<string, IssuerCard>();
for (const [logoId, styles] of Object.entries(ISSUER_STYLES)) {
  const cards = styles.map(
    ([motif, from, to, textTone, scrim], index): IssuerCard => ({
      // A storeable template id. It stays independent of the account's current logo.
      id: `issuer/${logoId.replace('/', '-')}-${motif}`,
      genre: 'issuer',
      logoId,
      motif,
      colors: [from, to],
      textTone,
      scrim,
      number: index + 1,
    }),
  );
  byLogo.set(logoId, cards);
  for (const card of cards) byId.set(card.id, card);
}

export function cardsForLogo(logoId?: string | null): readonly IssuerCard[] {
  return (logoId && byLogo.get(logoId)) || [];
}

// The saved artwork can belong to a different institution than the current logo.
export function initialCardFilter(design: string | null, logoId: string | null | undefined) {
  const card = design && byId.get(design);
  if (!card) return 'all';
  return card.logoId === logoId ? 'suggested' : 'issuer';
}

export function getIssuerCard(id: string): IssuerCard | undefined {
  return byId.get(id);
}
