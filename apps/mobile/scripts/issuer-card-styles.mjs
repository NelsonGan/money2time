// Original treatments of card families seen in the public catalogues below.
// The artwork never includes payment details, wordmarks or network badges.
// https://ringgitplus.com/en/credit-card/ (Maybank 2, Reserve, UOB Lady's, HSBC Signature)
// https://creditcards.chase.com/all-credit-cards (Sapphire and Freedom)
// https://www.icici.bank.in/personal-banking/cards/credit-card (Sapphiro, Rubyx, Coral)
// https://wise.com/us/card/ and https://nubank.com.br/nu/cartao (digital cards)
import sharp from 'sharp';

// These families assign motifs only to new logos. Existing assignments are
// pinned in issuer-card-motifs.txt because the motif is part of the saved id.
const families = [
  ['silk', 'beams', 'glass', 'fold', 'dots'],
  ['earth', 'eclipse', 'peaks', 'wave', 'ship'],
  ['orbit', 'aurora', 'infinity', 'contour', 'vinyl'],
  ['rosette', 'deco', 'crystal', 'rose', 'feather'],
];

// Each entry is a motif with optional gradient stops (hex sRGB).
const featured = {
  'australia/hsbc-australia': [
    'crystal 111216 595b61',
    'fold 0d0b0f 403d42',
    'glass e44153 153379',
    'rosette 888a8e efefef',
  ],
  'hong-kong/hsbc-hong-kong': [
    'crystal 111216 595b61',
    'fold 0d0b0f 403d42',
    'orbit e44153 153379',
    'rosette 888a8e efefef',
  ],
  'indonesia/maybank-indonesia': [
    'tiger ffe88a f3a400',
    'skyline 080809 353334',
    'orbit 271811 9e5b23',
    'rose 939598 f9f7f4',
  ],
  'philippines/cimb-philippines': [
    'aurora b40024 f94945',
    'earth 001224 15476a',
    'infinity 191e35 47516b',
    'rosette fc87aa 61d2f2',
  ],
  'thailand/uob-thailand': ['silk 032063 087fc4', 'earth', 'rose 301477 dc4883', 'rosette'],
  'singapore/maybank-singapore': [
    'tiger ffdd76 cb8222',
    'ship 090c14 243341',
    'beams 3e2913 bd8543',
    'deco',
  ],
  'singapore/cimb-singapore': ['silk af1216 ff505c', 'earth', 'orbit', 'glass'],
  'singapore/grabpay': ['fold 00a35a 24d080', 'wave', 'infinity', 'dots'],
  'singapore/ocbc': ['ship 9c0a08 ef3030', 'earth', 'contour', 'silk'],
  'singapore/uob': ['beams 031949 1f81e5', 'peaks', 'rose 561767 a0137b', 'vinyl'],
  'singapore/shopeepay': ['silk', 'earth', 'infinity', 'fold'],
  'philippines/shopeepay-philippines': ['glass', 'wave', 'aurora', 'dots'],
  'vietnam/shopeepay-vietnam': ['fold', 'peaks', 'orbit', 'feather'],
  'singapore/hsbc-singapore': ['crystal 101318 6a777a', 'wave', 'beams', 'deco'],
  'mexico/hsbc-mexico': ['fold b21121 fd4848', 'eclipse', 'aurora', 'crystal'],
  'taiwan/hsbc-taiwan': ['beams', 'earth', 'contour', 'crystal'],
  'united-states/hsbc': ['crystal 141622 888a96', 'earth', 'silk', 'beams'],
  ibercaja: ['fold 0f3867 0069aa', 'peaks', 'contour', 'beams'],
  'lh-bank': ['fold 16492f 489347', 'wave', 'infinity', 'dots'],
  rappicard: ['glass 16141c 43383b', 'eclipse', 'silk b21230 ff7636', 'crystal'],
  truemoney: ['silk e74014 ff9b00', 'wave', 'infinity', 'glass'],
  'paypay-bank': ['beams cd0029 fc434b', 'fuji', 'contour', 'dots'],
  'rakuten-bank': ['glass 9c0018 eb0035', 'fuji', 'orbit', 'deco'],
  seabank: ['rose 820416 cc1832', 'wave', 'silk', 'dots'],
  maybank: [
    'tiger ffe88a f3a400',
    'skyline 080809 353334',
    'orbit 271811 9e5b23',
    'crystal 939598 f9f7f4',
  ],
  cimb: [
    'aurora b40024 f94945',
    'earth 001224 15476a',
    'infinity 191e35 47516b',
    'glass fc87aa 61d2f2',
  ],
  'touch-n-go-ewallet': [
    'beams 102bb9 00bdf1',
    'skyline 031854 056ad8',
    'orbit 11245d 22c6ed',
    'fold ffd627 ff9337',
  ],
  'rhb-bank': ['contour 001241 0866ab', 'earth 050613 164cad', 'aurora 140518 b51a3c', 'deco'],
  'public-bank': ['fold', 'peaks 100d12 45404b', 'infinity 141115 76141d', 'rosette f7ddb0 d7986a'],
  'hong-leong-bank': ['glass 0c367b 71b7ed', 'skyline', 'beams', 'feather'],
  'affin-bank': ['peaks 063482 6aa9da', 'fold', 'silk', 'crystal eab956 87561c'],
  'alliance-bank': ['silk 9bace9 ffe1dc', 'fold', 'contour', 'glass'],
  ambank: ['rosette', 'silk', 'orbit 0a0909 3b3738', 'beams'],
  'bank-islam': ['earth 17150e b39044', 'skyline', 'aurora', 'deco'],
  'boost-bank': ['glass 1d1821 443b3e', 'eclipse', 'infinity', 'beams'],
  bigpay: ['fold 09c1d0 64e4ec', 'earth', 'orbit', 'glass'],
  'ryt-bank': ['glass 889bff ffe1e7', 'eclipse', 'aurora', 'silk'],
  gxbank: ['dots 351281 9559fe', 'skyline', 'aurora', 'glass'],
  grabpay: ['contour 007e49 00ca70', 'earth', 'infinity', 'glass'],
  shopeepay: ['fold f34618 ff9220', 'eclipse', 'silk', 'deco'],
  hsbc: [
    'crystal 111216 595b61',
    'fold 0d0b0f 403d42',
    'glass e44153 153379',
    'peaks 888a8e efefef',
  ],
  uob: ['silk 032063 087fc4', 'earth', 'rose 301477 dc4883', 'dots'],
  ocbc: ['ship a00a16 ef2634', 'eclipse', 'vinyl 005168 159dc0', 'deco'],
  'dbs-bank': ['beams 980017 f32f38', 'earth', 'contour', 'crystal'],
  'american-express': [
    'rosette 898c94 e1e0de',
    'deco 17181c 424247',
    'orbit 95612b f0d89a',
    'feather 226853 91dab1',
  ],
  chase: ['beams 001338 0074b5', 'eclipse 020714 10203f', 'aurora 08276d 049ea8', 'glass'],
  'capital-one': ['silk 051939 105683', 'earth', 'orbit', 'beams'],
  'bank-of-america': ['fold', 'eagle', 'beams', 'glass'],
  'td-bank': ['dots 202329 505761', 'peaks', 'contour', 'deco'],
  'icici-bank': ['crystal 021251 166bcd', 'eclipse 830b05 ef6217', 'vinyl 30020c b11036', 'beams'],
  'bank-central-asia': ['feather 250b0a 7a443b', 'eagle 181446 49365a', 'orbit', 'deco'],
  nubank: ['glass 530098 a53bed', 'eclipse', 'silk', 'dots'],
  wise: ['contour 8fe24a c5ff65', 'earth', 'glass 268dff 59ed9a', 'dots'],
  revolut: ['glass 293296 ef6282', 'eclipse', 'vinyl', 'silk'],
  paypal: ['glass 063099 00a4ed', 'wave', 'contour', 'dots'],
  'apple-pay': ['silk f7f7f8 ccced3', 'eclipse', 'glass c7e1ff fbc0ce', 'beams'],
  'gxs-bank': ['silk 461365 f048bc', 'eclipse', 'aurora', 'glass'],
  maya: ['glass 06161b 036346', 'eclipse', 'contour', 'fold'],
  phonepe: ['aurora 150f23 5b24a6', 'eclipse', 'infinity', 'dots'],
  halkbank: ['earth 171c23 777b83', 'wave', 'vinyl', 'crystal'],
  'alior-bank': ['glass 513591 bb86c3', 'eclipse', 'contour', 'fold'],
  'nordea-norge': ['silk b58840 ffe8a2', 'wave', 'vinyl', 'beams'],
  'intesa-sanpaolo': ['deco 31151a 831c26', 'earth', 'vinyl', 'rosette'],
  merpay: ['vinyl c99a5e fff2cf', 'fuji', 'orbit', 'silk'],
  n26: ['glass 050809 172326', 'peaks', 'contour', 'dots'],
  stripe: ['aurora 5727ff ff1b8d', 'eclipse', 'orbit', 'silk'],
  gcash: ['orbit 004bd5 0c9cfc', 'wave', 'aurora', 'glass'],
};

// Sample the most common saturated colour. Ignore transparent margins, white
// tiles and dark lettering, falling back to graphite for monochrome logos.
async function logoColour(file) {
  const pixels = await sharp(file).resize(48, 48).ensureAlpha().raw().toBuffer();
  const colours = new Map();
  for (let i = 0; i < pixels.length; i += 4) {
    const [r, g, b, a] = pixels.subarray(i, i + 4);
    if (a < 180 || Math.max(r, g, b) - Math.min(r, g, b) < 30) continue;
    const key = (r >> 4) * 256 + (g >> 4) * 16 + (b >> 4);
    const bucket = colours.get(key) ?? { sum: [0, 0, 0], count: 0 };
    bucket.count++;
    bucket.sum[0] += r;
    bucket.sum[1] += g;
    bucket.sum[2] += b;
    colours.set(key, bucket);
  }
  const best = [...colours.values()].sort((a, b) => b.count - a.count)[0];
  return best ? best.sum.map((v) => Math.round(v / best.count)) : [61, 68, 86];
}

export async function issuerStyles(logoId, file, pinned) {
  const [country, brand] = logoId.split('/');
  const colour = await logoColour(file);
  const mix = (target, weight) =>
    colour
      .map((v, i) =>
        Math.round(v * (1 - weight) + target[i] * weight)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('');
  const ink = [9, 12, 26];
  const pearl = [246, 244, 239];
  const gradients = [
    [mix(ink, 0.23), mix(pearl, 0.16)],
    [mix(ink, 0.94), mix(ink, 0.55)],
    [mix(ink, 0.65), mix(pearl, 0.05)],
    [mix(pearl, 0.55), mix(pearl, 0.94)],
  ];
  const seed = [...logoId].reduce((n, ch) => (Math.imul(n, 31) + ch.charCodeAt(0)) >>> 0, 0);
  const choices =
    featured[logoId] ?? featured[brand] ?? featured[brand.replace(new RegExp(`-${country}$`), '')];
  return families.map((family, index) => {
    const fallback =
      country === 'japan' && index === 1 ? 'fuji' : family[(seed >>> (index * 8)) % family.length];
    const [chosen, from, to] = (choices?.[index] ?? '').split(' ');
    const motif = pinned?.[index] ?? (chosen || fallback);
    if (chosen && chosen !== motif) {
      throw new Error(`Cannot replace saved motif ${motif} for ${logoId} with ${chosen}`);
    }
    return { motif, colors: from ? [from, to] : gradients[index] };
  });
}
