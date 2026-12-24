import {
  ACCOUNT_LOGO_COUNTRIES,
  type AccountLogoMeta,
  getAccountLogoMeta,
  getLogosForCountry,
  shippedCountryForRegion,
} from '~/constants/accountLogos';
import type { AccountType } from '~/types';

/**
 * The onboarding accounts step: a new user taps the wallets, banks and cards
 * they really use and the app creates them with the right logos. The lists are
 * the popular ones in each country the logo set covers, most used first; every
 * other logo is a search away.
 */

/** How many accounts the step creates at most; one under the free plan's six. */
export const MAX_STARTER_ACCOUNTS = 5;

/** The slug of the bucket of international brands (PayPal, Wise, Visa...). */
export const GLOBAL_COUNTRY = 'global';

export type StarterKind = 'cash' | 'wallet' | 'bank' | 'card' | 'investment';

interface CountryStarters {
  wallets: readonly string[];
  banks: readonly string[];
  cards: readonly string[];
}

/**
 * Popular accounts per country, as brand slugs in that country's logo folder
 * or full `global/<slug>` ids. A card entry is the bank's (or network's) credit
 * card. Lists may name a logo that is not shipped; those are dropped.
 */
export const STARTER_ACCOUNT_LISTS: Record<string, CountryStarters> = {
  malaysia: {
    wallets: ['touch-n-go-ewallet', 'grabpay', 'shopeepay', 'boost-bank', 'bigpay'],
    banks: [
      'maybank',
      'cimb',
      'public-bank',
      'rhb-bank',
      'hong-leong-bank',
      'gxbank',
      'ambank',
      'bank-islam',
      'ryt-bank',
      'aeon-bank',
      'uob-malaysia',
      'ocbc-malaysia',
    ],
    cards: [
      'maybank',
      'cimb',
      'public-bank',
      'hong-leong-bank',
      'uob-malaysia',
      'global/american-express',
    ],
  },
  singapore: {
    wallets: ['grabpay', 'shopeepay', 'youtrip', 'global/revolut', 'global/paypal'],
    banks: [
      'dbs-bank',
      'posb',
      'ocbc',
      'uob',
      'maribank',
      'gxs-bank',
      'standard-chartered-singapore',
      'citibank-singapore',
      'hsbc-singapore',
      'maybank-singapore',
      'cimb-singapore',
    ],
    cards: [
      'dbs-bank',
      'ocbc',
      'uob',
      'citibank-singapore',
      'standard-chartered-singapore',
      'global/american-express',
    ],
  },
  'united-states': {
    wallets: ['global/paypal', 'venmo', 'cash-app'],
    banks: [
      'chase',
      'bank-of-america',
      'wells-fargo',
      'capital-one',
      'chime',
      'sofi',
      'pnc-bank',
      'td-bank',
      'navy-federal-credit-union',
      'truist',
      'citizens-bank',
      'fifth-third-bank',
    ],
    cards: [
      'chase',
      'capital-one',
      'global/american-express',
      'discover',
      'bank-of-america',
      'wells-fargo',
    ],
  },
  'united-kingdom': {
    wallets: ['global/paypal', 'global/revolut', 'global/wise', 'curve'],
    banks: [
      'monzo',
      'barclays',
      'lloyds-bank',
      'hsbc-uk',
      'natwest',
      'starling-bank',
      'nationwide',
      'santander-uk',
      'halifax',
      'chase-uk',
      'tsb',
      'first-direct',
    ],
    cards: ['barclays', 'american-express-uk', 'monzo', 'hsbc-uk', 'natwest', 'tesco-bank'],
  },
  australia: {
    wallets: ['global/paypal', 'afterpay', 'zip'],
    banks: [
      'commonwealth-bank',
      'westpac',
      'nab',
      'anz',
      'macquarie',
      'ing-australia',
      'up',
      'ubank',
      'bankwest',
      'stgeorge-bank',
      'bendigo-bank',
      'suncorp-bank',
    ],
    cards: ['commonwealth-bank', 'anz', 'westpac', 'nab', 'global/american-express'],
  },
  'new-zealand': {
    wallets: ['global/paypal', 'global/wise'],
    banks: [
      'anz-new-zealand',
      'asb-bank',
      'bnz',
      'westpac-new-zealand',
      'kiwibank',
      'tsb-new-zealand',
      'rabobank-new-zealand',
      'heartland-bank',
    ],
    cards: ['anz-new-zealand', 'asb-bank', 'bnz', 'westpac-new-zealand', 'global/american-express'],
  },
  canada: {
    wallets: ['global/paypal', 'interac', 'koho'],
    banks: [
      'rbc',
      'td-canada-trust',
      'scotiabank',
      'bmo',
      'cibc',
      'tangerine',
      'national-bank-of-canada',
      'desjardins',
      'eq-bank',
      'simplii-financial',
      'wealthsimple',
      'pc-financial',
    ],
    cards: [
      'rbc',
      'td-canada-trust',
      'scotiabank',
      'bmo',
      'cibc',
      'global/american-express',
      'canadian-tire-bank',
    ],
  },
  'hong-kong': {
    wallets: ['alipayhk', 'octopus', 'china/wechat-pay'],
    banks: [
      'hsbc-hong-kong',
      'hang-seng-bank',
      'bank-of-china-hong-kong',
      'standard-chartered-hong-kong',
      'za-bank',
      'mox-bank',
      'bank-of-east-asia',
      'citibank-hong-kong',
      'dbs-hong-kong',
      'livi-bank',
      'welab-bank',
    ],
    cards: [
      'hsbc-hong-kong',
      'hang-seng-bank',
      'standard-chartered-hong-kong',
      'citibank-hong-kong',
      'global/american-express',
    ],
  },
  ireland: {
    wallets: ['global/revolut', 'global/paypal'],
    banks: ['aib', 'bank-of-ireland', 'permanent-tsb', 'an-post-money', 'global/n26'],
    cards: ['aib', 'bank-of-ireland', 'avant-money', 'permanent-tsb'],
  },
  switzerland: {
    wallets: ['twint', 'global/revolut', 'global/paypal'],
    banks: [
      'ubs',
      'postfinance',
      'raiffeisen-switzerland',
      'zurcher-kantonalbank',
      'neon-switzerland',
      'yuh',
      'migros-bank',
      'alpian',
    ],
    cards: ['ubs', 'postfinance', 'global/american-express'],
  },
  austria: {
    wallets: ['global/paypal', 'global/revolut', 'global/klarna'],
    banks: [
      'erste-bank',
      'raiffeisen-austria',
      'bank-austria',
      'bawag',
      'easybank',
      'global/n26',
      'oberbank',
      'volksbank',
    ],
    cards: ['erste-bank', 'raiffeisen-austria', 'bank-austria', 'global/american-express'],
  },
  belgium: {
    wallets: ['payconiq', 'global/paypal', 'global/revolut'],
    banks: [
      'kbc',
      'belfius',
      'bnp-paribas-fortis',
      'ing-belgium',
      'argenta',
      'crelan',
      'beobank',
      'keytrade-bank',
    ],
    cards: ['kbc', 'belfius', 'ing-belgium', 'bnp-paribas-fortis'],
  },
  finland: {
    wallets: ['mobilepay-finland', 'global/paypal', 'global/revolut'],
    banks: [
      'nordea-finland',
      'danske-bank-finland',
      's-pankki',
      'aktia',
      'saastopankki',
      'pop-pankki',
      'alandsbanken',
    ],
    cards: ['nordea-finland', 's-pankki'],
  },
  'united-arab-emirates': {
    wallets: ['careem-pay', 'global/paypal', 'global/apple-pay'],
    banks: [
      'emirates-nbd',
      'first-abu-dhabi-bank',
      'abu-dhabi-commercial-bank',
      'dubai-islamic-bank',
      'mashreq',
      'abu-dhabi-islamic-bank',
      'rakbank',
      'wio-bank',
      'commercial-bank-of-dubai',
    ],
    cards: [
      'emirates-nbd',
      'first-abu-dhabi-bank',
      'mashreq',
      'rakbank',
      'abu-dhabi-commercial-bank',
    ],
  },
  'saudi-arabia': {
    wallets: ['stc-pay', 'urpay', 'tamara'],
    banks: [
      'al-rajhi-bank-saudi-arabia',
      'saudi-national-bank',
      'riyad-bank',
      'alinma-bank',
      'sab',
      'banque-saudi-fransi',
      'arab-national-bank',
      'bank-albilad',
      'd360-bank',
    ],
    cards: ['al-rajhi-bank-saudi-arabia', 'saudi-national-bank', 'riyad-bank', 'alinma-bank'],
  },
  'south-africa': {
    wallets: ['snapscan', 'global/paypal'],
    banks: [
      'capitec',
      'standard-bank',
      'fnb',
      'nedbank',
      'tymebank',
      'discovery-bank',
      'investec',
      'african-bank',
      'bank-zero',
    ],
    cards: ['fnb', 'discovery-bank', 'standard-bank', 'nedbank'],
  },
  philippines: {
    wallets: ['gcash', 'maya', 'grabpay-ph', 'shopeepay-philippines'],
    banks: [
      'bdo-unibank',
      'bpi',
      'metrobank',
      'security-bank',
      'unionbank',
      'gotyme-bank',
      'rcbc',
      'pnb',
      'china-bank',
      'tonik',
      'psbank',
      'uniondigital-bank',
    ],
    cards: ['bdo-unibank', 'bpi', 'metrobank', 'security-bank', 'rcbc', 'unionbank'],
  },
  indonesia: {
    wallets: [],
    banks: [
      'bank-central-asia',
      'bank-mandiri',
      'bank-negara-indonesia',
      'bank-jago',
      'bank-syariah-indonesia',
      'cimb-niaga',
      'bank-danamon',
      'jenius',
      'bank-btn',
      'ocbc-indonesia',
      'bank-neo-commerce',
      'bank-mega',
    ],
    cards: [
      'bank-central-asia',
      'bank-mandiri',
      'bank-negara-indonesia',
      'cimb-niaga',
      'bank-danamon',
    ],
  },
  thailand: {
    wallets: ['truemoney', 'shopeepay-thailand'],
    banks: [
      'kasikornbank',
      'bangkok-bank',
      'krungsri',
      'ttb-bank',
      'government-savings-bank',
      'baac',
      'kiatnakin-phatra',
      'ghb',
      'lh-bank',
    ],
    cards: ['kasikornbank', 'bangkok-bank', 'krungsri', 'ttb-bank'],
  },
  vietnam: {
    wallets: ['momo', 'zalopay', 'viettel-money', 'shopeepay-vietnam', 'vnpay'],
    banks: [
      'vietcombank',
      'techcombank',
      'bidv',
      'vietinbank',
      'vpbank',
      'acb',
      'tpbank',
      'sacombank',
      'hdbank',
      'seabank',
      'nam-a-bank',
    ],
    cards: ['vietcombank', 'techcombank', 'vpbank', 'tpbank', 'sacombank'],
  },
  india: {
    wallets: ['paytm', 'phonepe', 'mobikwik', 'bhim'],
    banks: [
      'state-bank-of-india',
      'hdfc-bank',
      'icici-bank',
      'axis-bank',
      'kotak-mahindra-bank',
      'punjab-national-bank',
      'bank-of-baroda',
      'canara-bank',
      'idfc-first-bank',
      'union-bank-of-india',
      'yes-bank',
      'indusind-bank',
    ],
    cards: [
      'hdfc-bank',
      'icici-bank',
      'state-bank-of-india',
      'axis-bank',
      'kotak-mahindra-bank',
      'global/american-express',
    ],
  },
  china: {
    wallets: ['alipay', 'wechat-pay'],
    banks: [
      'icbc',
      'china-construction-bank',
      'agricultural-bank-of-china',
      'bank-of-china',
      'china-merchants-bank',
      'bank-of-communications',
      'postal-savings-bank-of-china',
      'ping-an-bank',
      'industrial-bank',
      'china-citic-bank',
      'webank',
    ],
    cards: [
      'china-merchants-bank',
      'icbc',
      'china-construction-bank',
      'bank-of-china',
      'ping-an-bank',
    ],
  },
  taiwan: {
    wallets: ['line-pay', 'jkopay', 'easycard', 'icash-pay', 'pxpay-plus'],
    banks: [
      'ctbc-bank',
      'cathay-united-bank',
      'esun-bank',
      'fubon-bank',
      'taishin-bank',
      'bank-of-taiwan',
      'first-bank',
      'mega-bank',
      'land-bank-of-taiwan',
      'hua-nan-bank',
      'bank-sinopac',
      'richart',
    ],
    cards: ['ctbc-bank', 'cathay-united-bank', 'esun-bank', 'fubon-bank', 'taishin-bank'],
  },
  japan: {
    wallets: ['paypay', 'merpay', 'waon'],
    banks: [
      'mizuho-bank',
      'japan-post-bank',
      'rakuten-bank',
      'sbi-sumishin-net-bank',
      'resona-bank',
      'paypay-bank',
      'aeon-bank',
    ],
    cards: ['jcb', 'rakuten-bank', 'aeon-bank', 'global/american-express', 'global/visa'],
  },
  'south-korea': {
    wallets: ['toss', 'ssgpay'],
    banks: [
      'kb-kookmin-bank',
      'shinhan-bank',
      'woori-bank',
      'hana-bank',
      'nonghyup-bank',
      'kakaobank',
      'toss-bank',
      'ibk',
      'busan-bank',
    ],
    cards: ['kb-kookmin-bank', 'shinhan-bank', 'hana-bank', 'woori-bank', 'nonghyup-bank'],
  },
  brazil: {
    wallets: ['mercado-pago', 'picpay', 'pagbank'],
    banks: [
      'nubank',
      'banco-do-brasil',
      'bradesco',
      'caixa-economica-federal',
      'santander-brasil',
      'c6-bank',
      'banco-pan',
      'neon',
      'sicoob',
      'sicredi',
      'banco-original',
      'will-bank',
    ],
    cards: ['nubank', 'banco-do-brasil', 'bradesco', 'santander-brasil', 'c6-bank'],
  },
  mexico: {
    wallets: ['mercado-pago', 'global/paypal'],
    banks: [
      'banorte',
      'santander-mexico',
      'nu-mexico',
      'banco-azteca',
      'hsbc-mexico',
      'scotiabank-mexico',
      'inbursa',
      'bancoppel',
      'banbajio',
      'albo',
      'klar',
      'uala',
    ],
    cards: [
      'nu-mexico',
      'banorte',
      'santander-mexico',
      'stori',
      'rappicard',
      'global/american-express',
    ],
  },
  spain: {
    wallets: ['bizum', 'global/paypal', 'global/revolut'],
    banks: [
      'santander',
      'bbva',
      'caixabank',
      'banco-sabadell',
      'bankinter',
      'ing-espana',
      'openbank',
      'unicaja-banco',
      'abanca',
      'kutxabank',
      'imagin',
      'ibercaja',
    ],
    cards: [
      'bbva',
      'santander',
      'caixabank',
      'banco-sabadell',
      'wizink',
      'global/american-express',
    ],
  },
  portugal: {
    wallets: ['mb-way', 'global/revolut', 'global/paypal'],
    banks: [
      'caixa-geral-de-depositos',
      'millennium-bcp',
      'novobanco',
      'santander-portugal',
      'activobank',
      'credito-agricola',
      'bankinter-portugal',
      'banco-ctt',
      'moey',
      'banco-montepio',
    ],
    cards: [
      'caixa-geral-de-depositos',
      'millennium-bcp',
      'santander-portugal',
      'novobanco',
      'cofidis',
    ],
  },
  germany: {
    wallets: ['global/paypal', 'global/revolut', 'global/klarna'],
    banks: [
      'sparkasse',
      'deutsche-bank',
      'commerzbank',
      'ing-deutschland',
      'dkb',
      'postbank',
      'comdirect',
      'global/n26',
      'trade-republic',
      'hypovereinsbank',
      'consorsbank',
      'sparda-bank',
    ],
    cards: ['dkb', 'ing-deutschland', 'sparkasse', 'global/american-express', 'global/mastercard'],
  },
  france: {
    wallets: ['lydia', 'global/paypal', 'global/revolut'],
    banks: [
      'bnp-paribas',
      'credit-agricole',
      'societe-generale',
      'la-banque-postale',
      'credit-mutuel',
      'lcl',
      'boursorama',
      'banque-populaire',
      'hello-bank',
      'fortuneo',
      'nickel',
      'monabanq',
    ],
    cards: [
      'bnp-paribas',
      'credit-agricole',
      'societe-generale',
      'boursorama',
      'global/american-express',
    ],
  },
  italy: {
    wallets: ['satispay', 'postepay', 'hype', 'global/paypal'],
    banks: [
      'intesa-sanpaolo',
      'unicredit',
      'poste-italiane',
      'bper-banca',
      'bnl',
      'finecobank',
      'banca-mediolanum',
      'credem',
      'banca-sella',
      'illimity',
      'widiba',
    ],
    cards: ['nexi', 'intesa-sanpaolo', 'unicredit', 'buddybank', 'global/american-express'],
  },
  netherlands: {
    wallets: ['tikkie', 'global/paypal', 'global/revolut'],
    banks: [
      'ing',
      'rabobank',
      'abn-amro',
      'sns',
      'asn-bank',
      'bunq',
      'knab',
      'triodos-bank',
      'regiobank',
    ],
    cards: ['ing', 'rabobank', 'abn-amro', 'global/american-express'],
  },
  denmark: {
    wallets: ['mobilepay'],
    banks: [
      'danske-bank',
      'nordea',
      'jyske-bank',
      'sydbank',
      'nykredit',
      'arbejdernes-landsbank',
      'spar-nord',
      'lunar',
      'coop-bank',
    ],
    cards: ['danske-bank', 'nordea', 'jyske-bank', 'lunar'],
  },
  norway: {
    wallets: ['global/revolut', 'global/paypal'],
    banks: [
      'dnb',
      'sparebank-1',
      'nordea-norge',
      'handelsbanken',
      'danske-bank',
      'sbanken',
      'storebrand',
      'sparebanken-vest',
      'bn-bank',
    ],
    cards: ['bank-norwegian', 'dnb', 'sparebank-1', 'instabank'],
  },
  sweden: {
    wallets: ['global/klarna', 'global/paypal', 'global/revolut'],
    banks: [
      'swedbank',
      'handelsbanken',
      'nordea',
      'sbab',
      'ica-banken',
      'lansforsakringar',
      'skandia',
      'avanza',
      'sparbanken-syd',
    ],
    cards: ['swedbank', 'handelsbanken', 'nordea', 'ica-banken', 'resurs-bank'],
  },
  poland: {
    wallets: ['blik', 'global/revolut', 'global/paypal'],
    banks: [
      'mbank',
      'bank-millennium',
      'alior-bank',
      'citi-handlowy',
      'nest-bank',
      'getin-bank',
      'plus-bank',
    ],
    cards: ['mbank', 'bank-millennium', 'alior-bank', 'citi-handlowy'],
  },
  russia: {
    wallets: ['yoomoney'],
    banks: [
      'sberbank',
      'vtb',
      'alfa-bank',
      'gazprombank',
      'rosbank',
      'sovcombank',
      'otkritie',
      'mts-bank',
      'uralsib',
    ],
    cards: ['sberbank', 'alfa-bank', 'vtb', 'sovcombank', 'home-credit-bank'],
  },
  turkey: {
    wallets: ['papara', 'ininal'],
    banks: [
      'ziraat-bankas',
      'isbank',
      'garanti-bbva',
      'akbank',
      'yap-kredi',
      'vak-fbank',
      'halkbank',
      'qnb-finansbank',
      'denizbank',
      'enpara',
      'teb',
      'kuveyt-turk',
    ],
    cards: ['garanti-bbva', 'yap-kredi', 'akbank', 'isbank', 'qnb-finansbank'],
  },
  ukraine: {
    wallets: [],
    banks: [
      'privat24',
      'monobank',
      'a-bank',
      'pumb',
      'raiffeisen-bank-ukraine',
      'sense-bank',
      'ukrsibbank',
      'ukrgasbank',
      'credit-agricole-ukraine',
      'ukreximbank',
    ],
    cards: ['monobank', 'privat24', 'a-bank', 'pumb'],
  },
  global: {
    wallets: ['paypal', 'revolut', 'wise', 'payoneer', 'skrill'],
    banks: ['n26'],
    cards: ['visa', 'mastercard', 'american-express'],
  },
};

/**
 * Currencies used by one country the logo set covers. The shared ones (USD,
 * EUR) say nothing about where someone banks, so they are left to the device
 * region.
 */
export const CURRENCY_COUNTRY: Record<string, string> = {
  MYR: 'malaysia',
  SGD: 'singapore',
  PHP: 'philippines',
  IDR: 'indonesia',
  THB: 'thailand',
  VND: 'vietnam',
  INR: 'india',
  CNY: 'china',
  TWD: 'taiwan',
  JPY: 'japan',
  KRW: 'south-korea',
  BRL: 'brazil',
  MXN: 'mexico',
  ZAR: 'south-africa',
  SAR: 'saudi-arabia',
  AED: 'united-arab-emirates',
  CHF: 'switzerland',
  HKD: 'hong-kong',
  CAD: 'canada',
  NZD: 'new-zealand',
  AUD: 'australia',
  GBP: 'united-kingdom',
  DKK: 'denmark',
  NOK: 'norway',
  SEK: 'sweden',
  PLN: 'poland',
  RUB: 'russia',
  TRY: 'turkey',
  UAH: 'ukraine',
};

const SHIPPED_COUNTRIES = new Set(ACCOUNT_LOGO_COUNTRIES.map((country) => country.slug));

/**
 * The user's own country, which the step opens on: the country of a currency
 * only one country uses, else the device region, else the international
 * brands. The country the logo pickers last browsed is not used: browsing
 * another country's logos (or a test run) does not make it the user's.
 */
export function resolveStarterCountry({
  currencyCode,
  regionCode,
}: {
  currencyCode?: string | null;
  regionCode?: string | null;
}): string {
  const byCurrency = currencyCode ? CURRENCY_COUNTRY[currencyCode.toUpperCase()] : undefined;
  if (byCurrency && SHIPPED_COUNTRIES.has(byCurrency)) return byCurrency;
  const byRegion = shippedCountryForRegion(regionCode);
  if (byRegion && SHIPPED_COUNTRIES.has(byRegion)) return byRegion;
  return GLOBAL_COUNTRY;
}

export function resolveLogos(country: string, entries: readonly string[]): AccountLogoMeta[] {
  const logos: AccountLogoMeta[] = [];
  const seen = new Set<string>();
  for (const entry of entries) {
    const id = entry.includes('/') ? entry : `${country}/${entry}`;
    const meta = getAccountLogoMeta(id);
    if (!meta || seen.has(meta.id)) continue;
    seen.add(meta.id);
    logos.push(meta);
  }
  return logos;
}

export interface StarterSection {
  kind: Exclude<StarterKind, 'cash' | 'investment'>;
  logos: AccountLogoMeta[];
}

/**
 * The wallets, banks and cards offered for a country, in that order and most
 * popular first. A country without a list offers all its logos as banks.
 * Empty sections are left out.
 */
export function starterSectionsForCountry(country: string): StarterSection[] {
  const starters = STARTER_ACCOUNT_LISTS[country];
  const sections: StarterSection[] = starters
    ? [
        { kind: 'wallet', logos: resolveLogos(country, starters.wallets) },
        { kind: 'bank', logos: resolveLogos(country, starters.banks) },
        { kind: 'card', logos: resolveLogos(country, starters.cards) },
      ]
    : [{ kind: 'bank', logos: getLogosForCountry(country) }];
  return sections.filter((section) => section.logos.length > 0);
}

function listedIds(pick: (starters: CountryStarters) => readonly string[]): Set<string> {
  return new Set(
    Object.entries(STARTER_ACCOUNT_LISTS).flatMap(([country, starters]) =>
      pick(starters).map((entry) => (entry.includes('/') ? entry : `${country}/${entry}`)),
    ),
  );
}

const WALLET_LOGO_IDS = listedIds((starters) => starters.wallets);
const BANK_LOGO_IDS = listedIds((starters) => starters.banks);
const CARD_LOGO_IDS = listedIds((starters) => starters.cards);

/**
 * What a logo found by search becomes: a wallet when it is one on some list,
 * a card when it is only ever a card (JCB, Visa, Nexi), else a bank.
 */
export function starterKindForLogo(logoId: string): StarterSection['kind'] {
  if (WALLET_LOGO_IDS.has(logoId)) return 'wallet';
  if (CARD_LOGO_IDS.has(logoId) && !BANK_LOGO_IDS.has(logoId)) return 'card';
  return 'bank';
}

export interface StarterSelection {
  kind: StarterKind;
  /** Null for cash and for one typed by name that has no logo. */
  logoId: string | null;
  /** The brand's name, or what the user typed. */
  name: string;
}

/**
 * One key per account a pick creates, so two tiles that would make the same
 * account count once: a brand on two lists (Revolut as a wallet and a bank)
 * or in two countries (Danske Bank), or a typed name the set has. A bank and
 * its card are two accounts. There is one cash account, whatever language
 * its name was given in.
 */
export function starterSelectionKey(selection: StarterSelection) {
  if (selection.kind === 'cash') return 'cash';
  const name = selection.name.trim().toLowerCase();
  return selection.kind === 'card' ? `card:${name}` : `account:${name}`;
}

/** The account groups the starter accounts go in; all but the last are the default set's. */
const STARTER_GROUP_BY_KIND = {
  cash: 'Cash',
  wallet: 'Cash',
  bank: 'Bank Accounts',
  card: 'Credit Cards',
  investment: 'Investments',
} as const satisfies Record<StarterKind, string>;

const STARTER_TYPE_BY_KIND = {
  cash: 'debit',
  wallet: 'debit',
  bank: 'debit',
  card: 'credit',
  investment: 'investment',
} as const satisfies Record<StarterKind, AccountType>;

export interface StarterAccountSeed {
  name: string;
  type: Extract<AccountType, 'debit' | 'credit' | 'investment'>;
  accountGroup: string;
  logoId: string | null;
}

/**
 * The accounts to create for what one step picked, in the order picked, at
 * most `max`. Cash takes `names.cash`, in the language the user
 * finished in, and a card is named "<brand> Card" through `names.card`, so a
 * bank and its card can both be picked without clashing.
 */
export function starterAccountSeeds(
  selections: readonly StarterSelection[],
  names: { cash: string; card: (brand: string) => string },
  max: number = MAX_STARTER_ACCOUNTS,
): StarterAccountSeed[] {
  const seen = new Set<string>();
  const seeds: StarterAccountSeed[] = [];
  for (const selection of selections) {
    const key = starterSelectionKey(selection);
    if (seen.has(key)) continue;
    seen.add(key);
    const brand = selection.kind === 'cash' ? names.cash.trim() : selection.name.trim();
    if (!brand) continue;
    seeds.push({
      name: selection.kind === 'card' ? names.card(brand) : brand,
      type: STARTER_TYPE_BY_KIND[selection.kind],
      accountGroup: STARTER_GROUP_BY_KIND[selection.kind],
      logoId: selection.logoId,
    });
    if (seeds.length >= max) break;
  }
  return seeds;
}
