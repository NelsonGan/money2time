import type { AccountLogoMeta } from '~/constants/accountLogos';
import { PRO_LIMITS } from '~/constants/proLimits';

import { resolveLogos } from './starterAccounts';

/**
 * The onboarding investments step: where people of each country invest, most
 * used first. Every other logo is a search away.
 */

/** The step fills the free plan's investment accounts, and never meets the paywall. */
export const MAX_STARTER_INVESTMENTS = PRO_LIMITS.FREE_MAX_INVESTMENT_ACCOUNTS;

export type StarterInvestmentKind = 'brokers' | 'crypto' | 'funds';

type CountryInvestments = Partial<Record<StarterInvestmentKind, readonly string[]>>;

/** Offered where nothing local is listed for crypto. */
const CRYPTO = ['global/binance', 'global/coinbase', 'global/kraken', 'global/ledger'];
const EUROPE_CRYPTO = [
  'global/coinbase',
  'global/kraken',
  'global/binance',
  'germany/bitpanda',
  'global/ledger',
];

/** Brand slugs in that country's logo folder, or full ids, as in STARTER_ACCOUNT_LISTS. */
export const STARTER_INVESTMENT_LISTS: Record<string, CountryInvestments> = {
  malaysia: {
    brokers: [
      'global/moomoo',
      'rakuten-trade',
      'global/webull',
      'global/interactive-brokers',
      'kenanga',
      'mplus',
      'fsmone-malaysia',
    ],
    crypto: ['hata', 'global/binance', 'global/ledger'],
    funds: [
      'epf-kwsp',
      'stashaway',
      'versa',
      'wahed',
      'public-gold',
      'tabung-haji',
      'kenanga-digital-investing',
      'public-mutual',
      'principal-malaysia',
      'eastspring',
    ],
  },
  singapore: {
    brokers: [
      'global/moomoo',
      'global/tiger-brokers',
      'global/interactive-brokers',
      'global/webull',
      'global/longbridge',
      'global/saxo',
      'fsmone',
      'poems',
      'uob-kay-hian',
    ],
    crypto: ['coinhako', 'independent-reserve', 'global/coinbase', 'global/cryptocom'],
    funds: ['cpf-board', 'endowus', 'syfe', 'stashaway', 'chocolate-finance', 'autowealth'],
  },
  'united-states': {
    brokers: [
      'fidelity',
      'charles-schwab',
      'vanguard',
      'robinhood',
      'e-trade',
      'merrill',
      'global/webull',
      'global/interactive-brokers',
      'public',
      'tastytrade',
      'firstrade',
      'edward-jones',
    ],
    crypto: ['global/coinbase', 'global/kraken', 'global/gemini', 'global/ledger'],
    funds: [
      'betterment',
      'wealthfront',
      'acorns',
      'empower',
      'tiaa',
      't-rowe-price',
      'stash',
      'ellevest',
      'fundrise',
      'treasurydirect',
    ],
  },
  'united-kingdom': {
    brokers: [
      'hargreaves-lansdown',
      'global/trading-212',
      'aj-bell',
      'freetrade',
      'interactive-investor',
      'vanguard-uk',
      'fidelity-uk',
      'global/interactive-brokers',
    ],
    crypto: ['global/coinbase', 'global/kraken', 'global/etoro', 'global/ledger'],
    funds: ['nutmeg', 'moneybox', 'wealthify', 'pensionbee', 'plum', 'chip', 'ns-i'],
  },
  australia: {
    brokers: [
      'stake',
      'selfwealth',
      'cmc-markets',
      'superhero',
      'pearler',
      'nabtrade',
      'global/moomoo',
      'global/interactive-brokers',
    ],
    crypto: ['coinspot', 'swyftx', 'global/coinbase', 'global/ledger'],
    funds: [
      'raiz',
      'spaceship',
      'australiansuper',
      'australian-retirement-trust',
      'aware-super',
      'hostplus',
      'unisuper',
      'stockspot',
      'vanguard-australia',
      'betashares',
    ],
  },
  'new-zealand': {
    brokers: ['sharesies', 'hatch', 'global/tiger-brokers', 'global/interactive-brokers'],
    crypto: ['easy-crypto', 'global/binance', 'global/ledger'],
    funds: ['investnow', 'kernel', 'simplicity', 'milford', 'fisher-funds'],
  },
  canada: {
    brokers: [
      'wealthsimple',
      'questrade',
      'qtrade',
      'global/interactive-brokers',
      'global/webull',
      'global/moomoo',
    ],
    crypto: ['shakepay', 'newton', 'bitbuy', 'global/kraken'],
    funds: ['ci-direct-investing', 'moka', 'sun-life', 'manulife'],
  },
  'hong-kong': {
    brokers: [
      'futu',
      'bright-smart-securities',
      'global/tiger-brokers',
      'global/interactive-brokers',
      'global/longbridge',
      'global/webull',
    ],
    crypto: ['hashkey-exchange', 'global/okx', 'global/ledger'],
    funds: ['syfe-hong-kong', 'stashaway-hong-kong', 'manulife-hong-kong', 'aia'],
  },
  ireland: {
    brokers: [
      'global/degiro',
      'germany/trade-republic',
      'global/trading-212',
      'global/interactive-brokers',
      'davy',
      'global/etoro',
    ],
    crypto: [
      'global/coinbase',
      'global/kraken',
      'global/binance',
      'germany/bitpanda',
      'global/ledger',
    ],
    funds: ['irish-life', 'zurich-ireland'],
  },
  switzerland: {
    brokers: [
      'global/swissquote',
      'global/saxo',
      'global/interactive-brokers',
      'global/degiro',
      'yuh',
    ],
    crypto: ['bitcoin-suisse', 'relai', 'global/kraken', 'global/ledger'],
    funds: ['viac', 'finpension', 'frankly', 'true-wealth', 'selma'],
  },
  austria: {
    brokers: [
      'flatex',
      'dadat',
      'germany/trade-republic',
      'germany/scalable-capital',
      'global/interactive-brokers',
    ],
    crypto: [
      'global/coinbase',
      'global/kraken',
      'global/binance',
      'germany/bitpanda',
      'global/ledger',
    ],
    funds: ['generali'],
  },
  belgium: {
    brokers: [
      'bolero',
      'keytrade-bank',
      'medirect',
      'global/degiro',
      'global/saxo',
      'germany/trade-republic',
    ],
    crypto: [
      'global/coinbase',
      'global/kraken',
      'global/binance',
      'germany/bitpanda',
      'global/ledger',
    ],
  },
  finland: {
    brokers: ['nordnet-finland', 'global/interactive-brokers', 'global/degiro', 'global/etoro'],
    crypto: [
      'global/coinbase',
      'global/kraken',
      'global/binance',
      'germany/bitpanda',
      'global/ledger',
    ],
    funds: ['evli'],
  },
  'united-arab-emirates': {
    brokers: ['baraka', 'global/interactive-brokers', 'global/etoro', 'global/saxo'],
    crypto: ['bitoasis', 'global/binance', 'global/bybit'],
    funds: ['sarwa', 'stashaway-mena', 'national-bonds'],
  },
  'saudi-arabia': {
    brokers: [
      'derayah',
      'al-rajhi-bank-saudi-arabia',
      'global/interactive-brokers',
      'global/etoro',
    ],
  },
  'south-africa': {
    brokers: ['easyequities', 'global/interactive-brokers', 'global/etoro'],
    crypto: ['global/binance', 'global/ledger'],
    funds: ['satrix', 'allan-gray', '10x-investments', 'sygnia', 'old-mutual'],
  },
  philippines: {
    brokers: [
      'col-financial',
      'global/interactive-brokers',
      'global/etoro',
      'dragonfi',
      'bpi-trade',
      'first-metro-securities',
    ],
    crypto: ['global/coinbase', 'global/ledger', 'global/metamask', 'coinsph', 'pdax'],
    funds: ['atram', 'seedbox'],
  },
  indonesia: {
    brokers: [
      'stockbit',
      'ajaib',
      'pluang',
      'global/interactive-brokers',
      'mirae-asset-sekuritas',
      'ipot',
      'nanovest',
    ],
    crypto: ['indodax', 'global/binance', 'global/okx', 'tokocrypto'],
    funds: ['bibit'],
  },
  thailand: {
    brokers: [
      'global/webull',
      'global/interactive-brokers',
      'innovestx',
      'bualuang-securities',
      'liberator',
    ],
    crypto: ['bitkub', 'global/binance', 'global/ledger'],
    funds: ['finnomena', 'jitta', 'dime', 'robowealth'],
  },
  vietnam: {
    brokers: ['finhay', 'global/interactive-brokers', 'tcbs', 'dnse', 'hsc'],
    crypto: ['global/binance', 'global/okx', 'global/bybit'],
    funds: ['fmarket', 'dragon-capital', 'infina', 'tikop'],
  },
  india: {
    brokers: [
      'groww',
      'zerodha',
      'upstox',
      'angel-one',
      'global/interactive-brokers',
      'dhan',
      '5paisa',
      'indmoney',
      'icici-direct',
      'hdfc-securities',
      'kotak-securities',
      'paytm-money',
    ],
    crypto: ['coindcx', 'wazirx', 'global/binance', 'coinswitch', 'zebpay'],
    funds: [
      'kuvera',
      'et-money',
      'smallcase',
      'sbi-mutual-fund',
      'hdfc-mutual-fund',
      'nippon-india-mutual-fund',
      'lic',
      'india-post',
    ],
  },
  china: {
    brokers: [
      'global/moomoo',
      'global/tiger-brokers',
      'global/longbridge',
      'global/interactive-brokers',
      'east-money',
      'huatai-securities',
      'guotai-junan',
      'flush',
    ],
    funds: ['tianhong-asset-management'],
  },
  taiwan: {
    brokers: ['kgi-securities', 'global/interactive-brokers', 'fubon-securities'],
    crypto: ['bitopro', 'global/binance', 'global/okx'],
  },
  japan: {
    brokers: [
      'nomura',
      'global/moomoo',
      'global/webull',
      'global/interactive-brokers',
      'sbi-securities',
      'rakuten-securities',
      'matsui-securities',
    ],
    crypto: ['bitflyer', 'coincheck', 'global/ledger'],
    funds: ['wealthnavi'],
  },
  'south-korea': {
    brokers: [
      'toss',
      'mirae-asset',
      'global/interactive-brokers',
      'kiwoom-securities',
      'nh-investment-securities',
      'kb-securities',
      'meritz-securities',
      'toss-securities',
    ],
    crypto: ['upbit', 'bithumb', 'global/ledger', 'coinone', 'korbit'],
  },
  brazil: {
    brokers: [
      'xp-investimentos',
      'btg-pactual',
      'nubank',
      'global/interactive-brokers',
      'rico',
      'clear',
      'toro-investimentos',
      'avenue',
      'banco-inter',
      'nomad',
      'agora',
    ],
    crypto: ['mercado-bitcoin', 'foxbit', 'global/binance', 'novadax'],
    funds: ['tesouro-direto', 'warren', 'kinvo', 'guide-investimentos'],
  },
  mexico: {
    brokers: [
      'global/webull',
      'global/interactive-brokers',
      'global/etoro',
      'gbm',
      'kuspit',
      'actinver',
      'flink',
    ],
    crypto: ['bitso', ...CRYPTO],
    funds: ['fintual', 'finsus', 'kubo-financiero', 'afore-xxi-banorte'],
  },
  spain: {
    brokers: [
      'myinvestor',
      'germany/trade-republic',
      'global/degiro',
      'global/interactive-brokers',
      'global/xtb',
      'global/etoro',
      'renta-4',
      'singular-bank',
      'andbank',
    ],
    crypto: ['bit2me', ...EUROPE_CRYPTO],
    funds: ['indexa-capital', 'finizens', 'inbestme', 'finect', 'tesoro-publico'],
  },
  portugal: {
    brokers: [
      'global/degiro',
      'global/xtb',
      'germany/trade-republic',
      'global/trading-212',
      'global/interactive-brokers',
      'global/etoro',
      'banco-best',
      'banco-invest',
      'activobank',
    ],
    crypto: EUROPE_CRYPTO,
    funds: ['casa-de-investimentos', 'golden-sgf'],
  },
  germany: {
    brokers: [
      'trade-republic',
      'scalable-capital',
      'comdirect',
      'consorsbank',
      'global/interactive-brokers',
      'global/trading-212',
      'flatex',
      'smartbroker',
      'finanzennet-zero',
      'justtrade',
    ],
    crypto: ['bitpanda', 'global/coinbase', 'global/kraken', 'global/ledger', 'bitcoinde'],
    funds: ['quirion', 'oskar', 'growney', 'deka', 'dws'],
  },
  france: {
    brokers: [
      'boursorama',
      'germany/trade-republic',
      'fortuneo',
      'global/degiro',
      'global/interactive-brokers',
      'global/etoro',
      'saxo-banque-france',
    ],
    crypto: ['paymium', ...EUROPE_CRYPTO],
    funds: [
      'yomoni',
      'nalo',
      'goodvest',
      'ramify',
      'linxea',
      'amundi',
      'cashbee',
      'mon-petit-placement',
      'placement-direct',
    ],
  },
  italy: {
    brokers: [
      'finecobank',
      'germany/trade-republic',
      'global/degiro',
      'germany/scalable-capital',
      'global/interactive-brokers',
      'global/etoro',
      'banca-generali',
      'azimut',
    ],
    crypto: ['young-platform', 'conio', ...EUROPE_CRYPTO],
    funds: ['moneyfarm', 'gimme5'],
  },
  netherlands: {
    brokers: [
      'global/degiro',
      'germany/trade-republic',
      'global/saxo',
      'global/interactive-brokers',
      'global/etoro',
      'bux',
    ],
    crypto: ['bitvavo', ...EUROPE_CRYPTO],
    funds: ['meesman', 'centraal-beheer', 'nationale-nederlanden', 'peaks'],
  },
  denmark: {
    brokers: ['nordnet-denmark', 'saxo-bank', 'global/interactive-brokers', 'global/etoro'],
    crypto: EUROPE_CRYPTO,
    funds: ['sparinvest', 'pfa', 'pensiondanmark', 'danica', 'velliv'],
  },
  norway: {
    brokers: ['nordnet-norway', 'dnb', 'global/interactive-brokers', 'global/etoro'],
    crypto: ['firi', ...EUROPE_CRYPTO],
    funds: ['kron', 'skagen'],
  },
  sweden: {
    brokers: [
      'avanza',
      'nordnet',
      'global/interactive-brokers',
      'global/etoro',
      'savr',
      'levler',
      'montrose',
    ],
    crypto: ['safello', ...EUROPE_CRYPTO],
    funds: ['lysa', 'opti', 'folksam', 'amf', 'alecta'],
  },
  poland: {
    brokers: [
      'global/xtb',
      'mbank',
      'global/interactive-brokers',
      'global/trading-212',
      'global/etoro',
      'bossa',
      'noble-securities',
    ],
    crypto: ['zonda', 'kanga-exchange', ...EUROPE_CRYPTO],
    funds: ['finax', 'pzu', 'obligacje-skarbowe'],
  },
  russia: {
    brokers: ['sberbank', 'vtb', 'alfa-bank', 't-bank-tinkoff', 'finam', 'bcs'],
    crypto: ['global/bybit', 'global/ledger'],
  },
  turkey: {
    brokers: [
      'midas',
      'global/interactive-brokers',
      'is-yat-r-m',
      'garanti-bbva-yat-r-m',
      'yap-kredi-yat-r-m',
      'gedik-yat-r-m',
      'osmanl-yat-r-m',
      'tera-yat-r-m',
    ],
    crypto: ['paribu', 'global/binance', 'global/okx', 'bitci'],
  },
  ukraine: {
    brokers: ['global/interactive-brokers', 'global/etoro', 'icu'],
    crypto: ['whitebit', 'kuna', ...CRYPTO],
  },
  global: {
    brokers: ['interactive-brokers', 'etoro', 'trading-212', 'moomoo', 'webull', 'saxo'],
    crypto: ['binance', 'coinbase', 'kraken', 'okx', 'ledger', 'metamask'],
  },
};

/** What the step offers for a country; one without a list gets the international brands. */
export function starterInvestmentsForCountry(
  country: string,
): { kind: StarterInvestmentKind; logos: AccountLogoMeta[] }[] {
  const listed = country in STARTER_INVESTMENT_LISTS ? country : 'global';
  return (['brokers', 'crypto', 'funds'] as const)
    .map((kind) => ({
      kind,
      logos: resolveLogos(listed, STARTER_INVESTMENT_LISTS[listed]![kind] ?? []),
    }))
    .filter(({ logos }) => logos.length > 0);
}
