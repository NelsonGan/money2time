import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";

import { ACCOUNT_LOGOS, SUBSCRIPTION_LOGOS } from "./assets.generated.ts";
import { cardsForLogo, getIssuerCard, initialCardFilter } from "./issuer-cards.ts";
import { ACCOUNT_LOGO_NAMES, SUBSCRIPTION_LOGO_NAMES } from "./logo-names.generated.ts";

test("suggestions use the full display name for every bundled logo, including apostrophes", () => {
  assert.equal(ACCOUNT_LOGO_NAMES["malaysia/touch-n-go-ewallet"], "Touch 'n Go eWallet");
  for (const id of ACCOUNT_LOGOS) assert.ok(ACCOUNT_LOGO_NAMES[id], id);
  for (const id of SUBSCRIPTION_LOGOS) assert.ok(SUBSCRIPTION_LOGO_NAMES[id], id);
});

test("the dashboard can display and reselect every bank and wallet design stored by the phone", () => {
  const motifs = new Set<string>();
  for (const id of ACCOUNT_LOGOS) {
    assert.equal(initialCardFilter(null, id), "suggested", id);
    const cards = cardsForLogo(id);
    assert.equal(cards.length, 4, id);
    for (const card of cards) {
      assert.equal(getIssuerCard(card.id)?.logoId, id);
      motifs.add(card.motif);
    }
  }
  for (const motif of motifs) {
    assert.ok(existsSync(`public/dashboard-assets/card-motifs/${motif}.webp`), motif);
  }
  assert.deepEqual(cardsForLogo(null), []);
  assert.equal(getIssuerCard("marble/black"), undefined);
  assert.equal(getIssuerCard("issuer/malaysia-maybank-tiger")?.motif, "tiger");
});
