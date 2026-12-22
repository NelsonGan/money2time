import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";

import { ACCOUNT_LOGOS } from "./assets.generated.ts";
import { cardsForLogo, getIssuerCard } from "./issuer-cards.ts";

test("the dashboard can display and reselect every bank and wallet design stored by the phone", () => {
  const motifs = new Set<string>();
  for (const id of ACCOUNT_LOGOS) {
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
